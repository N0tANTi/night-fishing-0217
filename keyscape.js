'use strict';
// The keyboard is drawn in two oblique axes. The pond floor uses the same
// key moulds, individually rotated, then refracted by the water shader.
const summer=new URLSearchParams(location.search).get('scene')==='keys' ||
  (document.documentElement.hasAttribute('data-keys')&&!location.search);
const deckKeys=[];
const keyProjection=(u,d,z=0)=>[76+58*u-42*d,419-25*u-40*d-z];
const pondEdge=(x)=>419-(x-76)*25/58;
function keyGarden(land,bed,bounds){
  const rand=prng(57211),range=(a,b)=>mix(a,b,rand());
  const {x:X,y:Y,w:W,h:H}=bounds;
  function face(g,col,pts,width=0,stroke='#52371f'){
    g.beginPath();for(const p of pts)g.lineTo(...p);
    g.closePath();g.fillStyle=col;g.fill();if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function ramp(g,x,y,u,v,...inks){
    const grad=g.createLinearGradient(x,y,u,v);
    inks.forEach((col,i)=>grad.addColorStop(i/(inks.length-1),col));
    return grad
  }
  function path(g,c,w,...pts){
    g.beginPath();for(const p of pts)g.lineTo(...p);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function mote(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function speckle(g,x,y,w,h,n){
    for(let i=0;i<n;i++){
      mote(g,x+rand()*w,y+rand()*h,.45+rand()*1.3,.38+rand()*1.2,i%3?'#fff7bb25':'#30190930')
    }
  }
  // Quadratic shoulders soften the corners of the moulded keys.
  function rim(width,r){
    const pts=[];
    for(const [x,y] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
      const a=Math.atan2(y,x);
      for(let i=0;i<=4;i++){
        const angle=a+PI*(.25-i/8);
        pts.push([x*(width*.5-r)+r*cos(angle),y*(.5-r)+r*sin(angle)])
      }
    }
    return pts
  }
  function cap(g,name,x,y,width,z,water=false){
    g.save();g.translate(x,y);
    const base=rim(width,.112),top=rim(width,.146);
    const color=water?'#807536':'#634526',lx=width*27;
    const project=([u,v],h)=>[(58*u+42*v)*(h?1-.15/width:.99),(-25*u+40*v)*(h?.82:.99)-h];
    const foot=base.map(q=>project(q,0)),lid=top.map(q=>project(q,z));
    face(g,'#3a311c6e',foot.map(([x,y])=>[x+7,y+6]),4,'#3c371c60');
    face(g,water?'#898043':'#c4a467',foot,.95,color);
    const side=ramp(g,-lx,0,lx,0,'#b0955e','#ccb379','#d7be87','#c3a770');
    // Each visible side is a strip between corresponding corners.
    for(let i=0;i<20;i++){
      const k=(i+1)%20,p=foot[i],q=foot[k];
      if(q[0]-p[0]<-.04)continue;
      const mat=water?'#afa562':i===4?side:i===19?'#bba16b':
        ['#c4ac74','#dec892','#faf0ca','#ddc289','#cfb27a','#c1a66e','#a18654','#866e46'][i]||'#b19560';
      face(g,mat,[p,q,lid[k],lid[i]],.8,mat);
      if(i===4||i===19){
        for(let j=0;j<18*width;j++){
          const kx=rand(),sy=rand()*.86;
          const start=[mix(p[0],q[0],kx),mix(p[1],q[1],kx)],end=[mix(lid[i][0],lid[k][0],kx),mix(lid[i][1],lid[k][1],kx)];
          const seg=a=>[mix(start[0],end[0],a),mix(start[1],end[1],a)];
          path(g,j%3?'#fff4b928':'#916b3938',range(.4,2.7),seg(sy),seg(Math.min(1,sy+range(.09,.67))))
        }
      }
    }
    const cream=water?ramp(g,-19,-22,30,9,'#ddda76','#f3ed96','#e0d983'):
      ramp(g,-lx,-z-5,lx*.46,-z+16,'#f2d295','#ffebbc','#f8dcaa','#ffedbf');
    face(g,cream,lid,1.12,color);
    path(g,'#fffbd8',1.45,...lid.slice(1,7));
    path(g,'#fff0bb',.9,lid[19],lid[0],lid[1]);
    path(g,'#fff1bcbb',1.65,lid[2],foot[2]);
    path(g,'#fbe6b5',.76,lid[6],foot[6]);
    g.save();g.beginPath();for(const p of lid)g.lineTo(...p);g.closePath();g.clip();
    speckle(g,-lx-21,-z-29,lx*2+42,60,60*width);
    if(!water){
      for(let i=0;i<7*width;i++){
        const xx=range(-lx-6,lx+8),yy=-z+range(-27,25);
        path(g,'#fff2c455',rand()*2.9,[xx,yy],[xx+8,yy-3.5])
      }
    }
    if(name){
      g.translate(-5-(width-1)*24,-z-3+(width-1)*10);
      g.transform(.91,-.393,.72,.71,0,0);
      g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+(name.length>1?12:water?19:16)+'px "Courier New",monospace';
      g.fillStyle='#fffadd96';g.fillText(name,.8,1);
      g.fillStyle=water?'#404327':'#344236';g.fillText(name,0,0)
    }
    g.restore();g.restore()
  }
  // Pond floor, glass pebbles and a forgotten second set of keycaps.
  let g=bed;
  g.fillStyle=ramp(g,0,Y,0,Y+H,'#224836','#58835a','#547a52','#214e46');g.fillRect(X,Y,W,H);
  for(let i=0;i<W*H/145;i++){
    const x=range(X,X+W),y=range(Y,Y+H),r=3+rand()**4*45;
    const m=['#c4cc632c','#071f2556','#86b46b2a','#21857b33','#fffda924'][i%5];
    g.fillStyle=m;g.beginPath();g.ellipse(x,y,r,r*.6,range(-.6,.1),0,TAU);g.fill()
  }
  for(let i=0;i<W*H/11;i++){
    const x=range(X,X+W),y=range(Y,Y+H);
    mote(g,x,y,range(.5,4),range(.6,2.4),i%3?'#0b393233':'#ecdf803d')
  }
  const alphabet='QWERTYUIOPASDFGHJKLZXCVBNM1234567890';
  const bottom=[];
  for(let j=-5;j<18;j++)for(let i=-19;i<26;i++){
    const x=368+i*45+j*18+range(-8,8),y=473-i*15+j*34+range(-7,7);
    if(x<X-40||x>X+W+44||y<Y-40||y>Y+H+60||rand()<.47)continue;
    bottom.push([x,y,alphabet[Math.floor(rand()*alphabet.length)]])
  }
  bottom.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,c] of bottom){
    g.save();g.translate(x,y);g.rotate(range(-.42,.43));g.scale(range(.45,.62),range(.48,.69));
    g.globalAlpha=range(.74,1);cap(g,c,0,0,1,range(17,34),true);g.restore()
  }
  // An ivory shell with a turquoise submerged skirt.
  g=land;g.lineJoin='round';g.lineCap='round';deckKeys.length=0;
  const pt=keyProjection;
  const A=pt(0,0),B=pt(16,0),C=pt(16,6.43),D=pt(0,6.43);
  const below=([x,y])=>[x+2,y+43];
  face(g,'#719c89',[D,A,B,below(B),below(A),below(D)],1.4,'#394e42');
  face(g,ramp(g,73,424,91,466,'#c4ce9e','#659383','#59887f','#326960'),[A,B,below(B),below(A)]);
  face(g,'#53857d',[A,D,below(D),below(A)]);
  for(let i=0;i<4200;i++){
    const n=rand()<.75?rand()*16:-rand()*6.43;
    const [x,y]=n>0?pt(n,0):pt(0,-n),f=rand();
    const w=range(.4,3.3);
    path(g,i%3?'#eff6b539':'#24595040',rand()*1.8,[x,y+40*f],[x+w,y+40*f+(n>0?-.42:.93)*w])
  }
  face(g,'#f7e7bb',[A,B,C,D],1.7,'#84764a');
  path(g,'#fffbd8',2,D,A,B);
  face(g,'#56532a',[pt(.13,.15),pt(15.87,.15),pt(15.87,6.28),pt(.13,6.28)]);
  function moss(x,y,r,flower){
    const tone=['#3a5218','#536d15','#819417','#9aae1b','#bacc35','#deeb5d','#f4f880'];
    g.fillStyle=tone[0];g.beginPath();g.ellipse(x,y,r,r*.61,-.25,0,TAU);g.fill();
    for(let j=0;j<r*3;j++){
      const a=rand()*TAU,b=r*Math.sqrt(rand()),dx=cos(a)*b,dy=sin(a)*.52*b-dx*.23;
      const px=x+dx,py=y+dy-r*.17;
      const h=range(1.4,4.3);
      const k=Math.floor(clamp(1.6-dy/r*3+range(-.8,2.7),1,5));
      const d=range(-3,3);
      path(g,tone[k-1],2.2,[px,py+1.2],[px+d,py-h*.73]);
      path(g,tone[k],1.85,[px,py],[px+d,py-h]);
      mote(g,px+d,py-h,1.4,1,tone[k+1])
    }
    if(flower){
      const h=range(7,16);
      path(g,'#658434',1,[x,y],[x+2,y-h]);
      for(let i=0;i<5;i++)mote(g,x+1+2*cos(i*1.256),y-h-1+sin(i*1.256)*2,2.5,2.5,'#fffde2');
      mote(g,x+1,y-h-1,2,2,'#ffba3d')
    }
  }
  for(let j=0;j<850;j++){
    const [x,y]=pt(range(.17,15.8),range(.2,6.2));
    moss(x,y,range(4,14),j%31===0)
  }
  const split=s=>s.split(' ');
  const rows=[
    [['CTRL',1.23],['WIN',1.16],['ALT',1.15],['',6.32],['ALT',1.15],['FN',1.1],['☰',1.1],['CTRL',1.36]],
    [['SHIFT',2.25],...split('Z X . . B N M , . /'),['SHIFT',2.4]],
    [['CAPS',1.75],...split('A S . F . H J K L ;'),['ENTER',2.78]],
    [['TAB',1.5],...split('Q W E R T Y U I O P [ ]'),['|',1.32]],
    split('~ 1 2 3 4 5 6 7 8 9 0 - = DEL'),
    split('ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 INS END')
  ];
  for(let j=5;j>=0;j--){
    let cursor=.19;
    for(const [n,item] of rows[j].entries()){
      const [label,w]=Array.isArray(item)?item:[item,1],u=cursor+w/2,d=j+.78;
      cursor+=w;
      const [x,y]=pt(u,d);
      if(x<-400||y<-220)continue;
      const z=label===''?21:range(24,30);
      if(label==='.'){
        moss(x,y+2,16,true);
        g.save();g.translate(x,y);
        for(const [size,up,col] of [[15,1,'#533b21'],[15,6,'#d2bb7a'],[12,7,'#766137'],[9,7,'#b09556'],[5,15,'#fbdf95']]){
          face(g,col,[[-size,-up+2],[1,-up-size*.6],[size,-up-2],[1,-up+size*.6]],1,'#70512f')
        }
        path(g,'#7e6031',1.8,[-4,-14],[4,-16]);path(g,'#7e6031',1.8,[-2,-17],[2,-13]);g.restore()
      }else{
        cap(g,label,x,y,w-.052,z);
        deckKeys.push({x,y:y-z,u,d,z,w,label:label||'SPACE',note:[62,64,66,69,71,74,76,78][(j+n)%8]})
      }
      if(j<4&&u<13){
        const k=pt(u+w*.45,d-.48);moss(...k,range(4,9),rand()<.19)
      }
    }
  }
  for(let i=0;i<96;i++){
    const u=range(.12,15.8);
    if((u>5.55&&u<9.65||u>11.9)&&rand()>.09)continue;
    const [x,y]=pt(u,range(.05,.18));moss(x,y,range(4,12),rand()<.16)
  }
  for(let i=0;i<30;i++)moss(...pt(range(2.5,4.8),range(.03,.27)),range(4,12),rand()<.09);
  keyFlowers(g)
}
