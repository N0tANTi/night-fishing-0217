'use strict';
// Small palettes, faceted planes and dither drawn once per outcrop.
function basalt(seed,w,h,grass){
  const rand=prng(seed), image=sheet(w,h);
  const g=image.getContext('2d'),{box,poly,oval,line}=pen(g);
  const dark='#091222',shale='#111e33',ridge='#223552',rim='#485f81';
  function rock(x,y,r){
    const H=r*(.39+.47*rand());
    const left=[x-r,y-.06*H],right=[x+r,y-.1*H],shelf=[x+r*.36,y-H*.55];
    const top=[x+r*(rand()-.6),y-H],p=[x-r*.64,y-H*.78],cut=[x+r*.62,y-H*.78];
    const lower=[x-r*.25,y+.12*H];
    oval('#09152885',x-r*.17,y+2,r*1.11,r*.29);
    poly(dark,left,p,top,cut,right,[x+r*.73,y+H*.21],lower);
    poly(shale,left,p,shelf,lower);
    poly('#15253d',shelf,cut,right,[x+r*.69,y+H*.15]);
    poly(ridge,p,top,cut,shelf,[x-r*.2,y-H*.36]);
    poly('#2f4462',p,top,cut,[x+r*.28,y-H*.72]);
    line(rim,1.15,p,top,cut);
    line('#354d70',1.12,cut,[x+r*.85,y-H*.38],right);
    for(let i=0;i<r*1.74;i++){
      const px=x+(rand()-.5)*1.52*r,py=y-rand()*H*.68;
      box(rand()>.33?'#080f1e80':'#7893b451',px,py,1+rand()*2,1)
    }
    for(let i=0;i<5;i++)box('#8092a796',cut[0]-rand()*.8*r,cut[1]+rand()*2,1.6,1)
  }
  function reeds(x,y,size){
    for(let i=0;i<33;i++){
      const dx=rand()*size*.65,dy=(rand()*.78+.22)*size,base=x+rand()*size*.6;
      const p=[base-dx,y-dy],q=[base-dx*.22,y-dy*.58];
      poly(['#1c3143','#0b1627','#3c4d53','#344359','#19273c'][i%5],[base-1.3,y],q,p,[q[0]+2,q[1]],[base+1.2,y]);
      if(i%5===0)line('#9c8c777f',.99,q,p);
      if(i%8===0)line('#c8ab83a3',1.5,p,[p[0]-2.6,p[1]-5])
    }
  }
  for(let j=0;j<100;j++){
    const x=w*rand(),y=h*(.5+rand()*.48),r=rand()**3*5+.67;
    oval('#0a15289c',x,y,r,r*.42);box('#687d9885',x,y-r*.4,r,1)
  }
  if(grass)reeds(w*.47,h*.65,h*.53);
  for(let j=0;j<13;j++){
    const x=w*(.26+.54*rand()),y=h*(.54+j*.026);
    const r=Math.min(w*.18,h*.44)*(.27+.8*rand())*Math.min(1,(16-j)/9);
    if(grass&&j%4===0)reeds(x,y,h*.23);
    rock(x,y,r)
  }
  for(let j=0;j<9;j++)rock(w*(.07+rand()*.82),h*(.77+.15*rand()),3+rand()*7);
  return image
}
const outcrops=[
  [-327,-76,278,207],[-257,22,188,98],[-310,134,246,173,1],
  [-214,365,191,113,1],[-84,522,210,124,1],[48,766,302,161,1],
  [226,725,135,80,1],[505,952,239,160,1],[831,1145,218,158,1],
  [966,1246,180,106,1],[1171,1081,153,78],[1283,1069,201,155],
  [8,-93,114,64],[81,24,84,43],[137,-8,48,29],[-71,-97,97,69]
].map(([x,y,w,h,dry],i)=>({x,y,w,h,dry,img:basalt(i*2039+17,w,h,dry)}));
function landscape(){
  for(const {x,y,w,h,dry,img} of outcrops){
    if(x+w/2<v.x||x-w/2>v.x+v.w||y+h*.34<v.y||y-h>v.y+v.h)continue;
    const top=y-h*.79;
    if(!dry){
      ctx.save();ctx.globalAlpha=.39;
      for(let i=0;i<h*.48;i+=2){
        ctx.drawImage(img,0,h*.78-i*1.2,w,2,x-w/2+sin(i*.68+t*3)*(2+i*.16),y+i,w,1.5)
      }
      ctx.restore();
    }
    ctx.drawImage(img,Math.round(x-w/2),Math.round(top));
    if(!dry){
      for(let i=0;i<3;i++)ring(x,y+3,(.19+.06*i+.03*sin(t*1.8))*w,.11+.085*cos(i+t*2))
    }
  }
  // Broken blue crests and faint drifters in the eastern shallows.
  if(v.x+v.w<690)return;
  const rand=prng(817);
  for(let i=0;i<128;i++){
    const x=700+rand()*785+sin(t*.5+i)*4,y=.79*x+34-rand()*183+cos(t+i*3)*5;
    if(x>v.x+v.w||y>v.y+v.h||y<v.y)continue;
    const lum=clamp(sin(t*1.7+i*37))**2*ease(640,945,x);
    if(lum<.04)continue;
    ctx.globalAlpha=lum;
    glow(x,y,10,'#00eaff69');box('#7fffff',x,y,2+rand()*2,1.3)
  }
  ctx.globalAlpha=1;
  for(let i=0;i<6;i++){
    const x=909+i*74+23*sin(.35*t+i),y=.79*x-176+86*sin(i*2.6)+24*cos(.61*t+i);
    if(x>v.x+v.w+50||y>v.y+v.h||y<v.y-40)continue;
    const pulse=sin(2.45*t+i),r=8+3*cos(i)+pulse;
    ctx.save();ctx.translate(x,y);ctx.rotate(.29*sin(.87*t+i)+.2);
    ctx.globalAlpha=.56+.15*pulse;ctx.globalCompositeOperation='lighter';
    glow(0,2,r*3.6,'#009fc792');
    for(let n=-2;n<=2;n++){
      const tendril=[];
      for(let k=0;k<8;k++)tendril.push([r*.32*n+sin(t*3+n-k*.7)*(.5+k*.4),k*(2.5+cos(n)*.66)]);
      line('#6cf5fc85',.95,...tendril)
    }
    ctx.beginPath();ctx.ellipse(0,0,r,r*.8,0,PI,TAU);
    ctx.fillStyle='#4ef3f996';ctx.fill();
    line('#82ffff',1,[-r,0],[-r*.7,-r*.63],[0,-r*.84],[r*.7,-r*.63],[r,0]);
    oval('#e4faffbb',-2,-3,3,1.4);ctx.restore()
  }
}
