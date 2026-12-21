'use strict';
// World-scale props use the same jump, bite and impact coordinates as the UI.
function pondCat(pose){
  const {x,y,sx,sy,jump,chew,headX,headY}=pose;
  const g=ctx,{fill,stroke,silk,oval,box}=pondPaint(g);
  const dark='#603332',fur='#e27832',stripe='#a64820',bib='#fff1cd';
  g.save();g.lineJoin='round';g.lineCap='round';g.translate(x,kitten.y);
  oval('#52323c3d',-8,0,26-8*jump,5);
  oval('#4c362e50',-6,-1,17-6*jump,3.4-2*jump);
  g.translate(0,y-kitten.y);g.scale(sx,sy);
  const flick=sin(t*2.95)*3-8*jump;
  const tail='M-8 -6 Q-34 1 '+(-29+flick)+' '+(-14+sin(t*2.1)*4+12*jump);
  stroke(tail,dark,6.6);stroke(tail,fur,5.09);
  stroke('M-16 -7 L-15 -3 M-21 -7 L-21 -3 M-26 -8 L-27 -4',stripe,1.59);
  oval(bib,-29+flick,-14+sin(t*2.1)*4+12*jump,2.75,2.6);
  fill('M-15 -2 Q-19 -11 -12 -17 Q-9 -21 -4 -20 L3 -24 L10 -19 Q12 -14 8 -8 L3 -3 L-1 -1Z',
    silk(-12,-18,6,-4,'#fff1a2','#f69437','#d65d24','#a23f22'),dark,1.07);
  fill('M4 -18 L10 -20 L9 -13 L6 -7 L3 -9 L0 -14 L2 -12Z',bib);
  stroke('M-11 -18 L-10 -13 L-8 -12 M-6 -20 L-6 -16 M-14 -14 L-12 -12',stripe,1.84);
  fill('M-6 -4 Q-4 -14 -12 -11 Q-17 -8 -13 -2 L-7 0 L-1 -1 L-1 -3Z',fur,dark);
  stroke('M-13 -9 L-11 -8 M-14 -6 L-11 -5',stripe,1.6);
  oval(bib,-4,-1.32,4.2,1.52);
  for(let k=1;k>=0;k--){
    const paw=[5+4*k+(12-k*2)*jump,-2-jump*(19-6*k)];
    const arm='M'+(2+5*k)+' -11 L'+paw.join(' ');
    stroke(arm,dark,5);stroke(arm,k?'#d27b3e':'#ffedc4',3.46);
    oval(bib,paw[0]+1,paw[1],2.83,1.84)
  }
  g.translate(headX,headY);
  const twitch=Math.pow(.5+.5*cos(3.34*t),11)*2.4;
  fill('M-4 -22 L-6 '+(-35+twitch)+' L2 -31 L7 -31 L13 -35 L14 -26 L16 -22 L13 -18 L7 -16 L0 -17 L-6 -20 L-3 -21Z',
    silk(2,-32,5,-18,'#ffb245','#f38a39','#ed6d2f'),dark,1);
  fill('M-4 -26 L-4 -32 L0 -29Z M10 -30 L12 -32 L12 -28Z','#eb8161');
  stroke('M-4 -32 L-4 -28 M2 -30 L7 -30','#ffefb4',1.3);
  fill('M0 -19 L5 -22 L8 -27 L11 -23 L16 -22 L15 -19 L10 -16 L4 -17Z',bib);
  stroke('M-3 -25 L0 -24 M-3 -22 L0 -22 M3 -30 L5 -27 M7 -30 L7 -29',stripe,1.47);
  for(const px of [4,12]){
    if(t%4.1<.18||chew>.33)stroke('M'+(px-1.1)+' -23 q1 -1.6 2.5 0',dark,1.18);
    else{
      oval('#402429',px,-24,1.66,2.08);
      box('#fffdc8',px,-25,1.07,1.04)
    }
  }
  oval('#793630',10,-21,1.65,1.04);
  stroke('M10 -20.3 L9 -19.3 L7.8 -19.6 M10 -20.3 L11 -19.2 L12 -19.5',dark,.68);
  stroke('M4 -20 L-4 -20 M4 -19 L-2 -17 M14 -20 L20 -21 M14 -19 L20 -18','#fff4d9',.69);
  stroke('M-1 -17 L5 -15 L9 -16','#b9271c',2.3);
  oval('#9a4d1d',6,-14.3,2.13,2.12);oval('#ffcc37',6,-14.8,1.81,1.81);box('#fff8ca',5,-16);
  g.restore()
}

function pondBasket(open){
  const g=ctx,{fill,stroke,silk,oval,line,box}=pondPaint(g);
  const wood='#4a3025';
  g.save();g.lineJoin='round';g.lineCap='round';
  fill('M-17 -19 L17 -19 L14 -4 Q12 1 -6 0 L-14 -3Z',
    silk(-17,0,17,0,'#995333','#ecaa4b','#eda54b','#854629'),wood,1.12);
  for(let i=0;i<5;i++){
    for(let j=-4;j<=4;j++){
      const u=j*3.1+i%2*1.3,yy=-16+i*2.83-u*u*.0072;
      line((j+i)%2?'#864528':'#ffda76',1.52,[u-1,yy+.6],[u+1,yy-.6])
    }
  }
  stroke('M-14 -4 Q0 0 14 -4 M-14 -8 Q0 -4 14 -8','#703921');
  stroke('M-15 -19 L-13 -4 M13 -17 L12 -4','#59312b',2.37);
  oval(wood,0,-19,18,4.2);oval('#ffcb63',0,-20,17.52,4);
  oval('#412128',0,-20,15.5,3.5);
  g.save();g.translate(0,-22);g.transform(1,0,0,1-open*.64,0,-9*open);
  stroke('M-12 -1 C-11 -15 10 -15 12 -1',wood,3.8);
  stroke('M-12 -2 C-11 -15 10 -15 12 -2','#f4ab52',1.63);
  fill('M-18 3 L-18 0 Q0 -9 18 0 L18 3 Q0 10 -18 3',
    silk(0,-4,0,7,'#ffe997','#d79143','#9e5638'),wood,1.05);
  stroke('M-16 1 Q0 6 16 1','#ffdf85',1.22);
  fill('M-3 4 L3 4 L3 11 L-3 11Z','#6c3829',wood);
  oval('#f9b54e',.1,8,1.95,1.85);box('#fffac5',0,7);
  g.restore();g.restore()
}

// Little islands of wild chamomile take root between the switches.
// Painted onto the keyboard once per resize so they share the moving shade.
function keyFlowers(g){
  const r=prng(626),{line,oval,poly,box,glow}=pondPaint(g);
  function leaf(x,y,dx,dy,base,tip){
    const px=-dy*.3,py=dx*.3,u=x+dx*.54,v=y+dy*.54;
    poly(base,[x,y],[u+px,v+py],[x+dx,y+dy],[u-px,v-py]);
    poly(tip,[x,y],[u+px,v+py],[x+dx,y+dy])
  }
  function clump(x,y,size,count){
    g.save();g.translate(x,y);g.scale(size,size);
    oval('#243a2682',0,0,16,4);
    for(let i=0;i<31;i++){
      const x0=r()*27-13,y0=r()*6-3;
      const height=3+r()*12;
      leaf(x0,y0,x0*.4+r()*12-6,-height,i%3?'#416b19':'#1d5028',i%2?'#acbe24':'#739922');
      box(i%3?'#fff790':'#d6ef41',x0,y0-height*.63,1.42,1.13)
    }
    for(let i=0;i<count;i++){
      const a=(i%2?1:-1)*i*4,h=10+11*r(),dx=a-r()*5;
      line('#4e7e20',1,[a*.4,0],[a*.64,-h*.72],[dx,-h]);
      leaf(a*.64,-h*.56,6,-3.4,'#75951f','#cddf3c');
      const rad=(.6+r()*.48)*(i?.86:1.25);
      oval('#7a551caa',dx,-h+1,4*rad,2.7*rad);
      for(let j=0;j<6;j++){
        const angle=j*1.047+.1;
        oval(j<3?'#ffe5ac':'#fffdef',dx+cos(angle)*rad*2.47,-h+sin(angle)*rad*2,1.76*rad,1.64*rad)
      }
      oval('#ec8215',dx,-h,1.82*rad,1.45*rad);
      box('#ffdf24',dx-1,-h-1,2,1.8)
    }
    g.restore()
  }
  for(const [x,s,count] of [[-99,.88,5],[109,1,4],[205,.68,3],[371,.83,4],[553,.78,5],[598,1.31,6],[828,1,4]]){
    if(x<76)clump(x,419+.95238*(x-76)-5,s,count);
    else clump(x,pondEdge(x)-5,s,count)
  }
  for(const a of [[201,192,.78,3],[331,162,1,4],[348,195,.54,3],[677,92,.8,3]])clump(...a);
  for(const x of [90,218,391,595,768]){
    const start=pondEdge(x)-4;
    for(let j=0;j<2;j++){
      const len=(j?6:11)*(.66+r()*.66);
      for(let i=0;i<len;i++){
        const side=i%2?1:-1;
        const xx=x+sin(i*1.04)*2+j*9,yy=start+i*2.4;
        const k=7-3*i/len;
        line('#63872c',1.15,[xx,yy],[xx+1,yy+3.6]);
        leaf(xx,yy,side*k,2+r()*3,'#34652c',i%3?'#84ad24':'#dfe933')
      }
    }
  }
  glow(586,pondEdge(586)-14,28,'#ffeb7432')
}

// Lilies bob independently on the water at the margins, away from the bite.
function pondLilies(){
  const g=ctx,{fill,stroke,silk,oval,line,glow}=pondPaint(g);
  function pad(x,y,size,angle){
    g.save();g.translate(x,y);g.scale(size,size*.58);g.rotate(angle);
    const p='M-2 0 L-20 -6 Q-18 -18 -4 -19 L0 -18 L3 -20 Q15 -20 20 -6 L19 0 L21 3 Q18 19 1 20 L-5 18 Q-19 16 -20 5Z';
    fill(p,silk(-9,-16,11,19,'#b2d734','#5baf45','#238462','#146048'),'#0c4941',1.38);
    for(let i=-4;i<=4;i++){
      const a=i*.637;
      line('#bde76178',.87,[-2,0],[9*cos(a),10*sin(a)],[17*cos(a+.07),17*sin(a+.07)])
    }
    stroke('M-20 -6 Q-18 -18 -4 -19 L0 -18 M4 -19 L10 -17 L16 -12 M-18 9 L-13 15','#e4f578',1.4);
    oval('#9bde5d',0,0,3.8,3);
    oval('#fffba1',0,0,1.5,1.5);oval('#e1fdeaac',9,-8,2.3,2.6);
    g.restore()
  }
  for(const [x,y,z,p] of [[-138,467,1,1.2],[38,570,.72,3],[589,403,.92,6.7],[885,302,.77,2]]){
    if(x<v.x-86||x>v.x+v.w+86)continue;
    g.save();g.translate(x+2*sin(t*.68+p),y+1.43*sin(t*1.55+p));
    g.scale(p===3?-z:z,z);g.lineCap='round';
    oval('#04363673',3,4,37,14);
    pad(-29,9,1.12,.66+.13*sin(t*.6));pad(-16,-11,.81,3.53);
    pad(28,-14,.87,2.42+.1*cos(t*.85));pad(9,3,1.24,2.13);
    pad(46,6,.52,1.14+.21*sin(t*.5+p));pad(-36,26,.45,-1.4);
    g.translate(1,-3+sin(t*1.9+p));
    glow(0,-4,22,'#ffce8161');
    for(const k of [0,-1,1,-2,2,-3,3]){
      g.save();g.rotate(k*.476);g.scale(1,1-.08*Math.abs(k));
      fill('M0 1 Q-8 -5 0 -19 Q7 -8 4 -4Z',
        silk(0,1,0,-18,p===3?'#db854b':'#ae3745',p===3?'#ffed9f':'#ff868a','#ffded2','#fffde2'),'#b0474a',.53);
      stroke('M-4 -8 L-2 -14 L0 -18','#fff6de',1.3);
      g.restore()
    }
    for(let i=0;i<9;i++)oval(i%3?'#ffb52c':'#fff384',cos(i*2.31)*4,-3+sin(i*1.59)*1.41,1.33,1.62);
    fill('M-13 -5 Q-3 -5 0 -1 Q6 -6 13 -6 Q9 4 1 2 L-6 1Z','#f9bbac','#fff8d4',.97);
    g.restore()
  }
}
