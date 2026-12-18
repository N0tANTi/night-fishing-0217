'use strict';
// Coordinates relative to the near heel. Draw at twice the design resolution,
// then pass the same pose to the renderer for the broken reflection.
const sprite=sheet(384,336), brush=sprite.getContext('2d');
const heel=[394,511];
function figure(time,dt){
  const {poly:p,line:l,box,glow}=pen(brush);
  brush.setTransform(2,0,0,2,224,320);brush.clearRect(-112,-160,192,168);
  brush.lineCap='round';brush.lineJoin='round';
  const t=time*TAU/20, age=time-gesture.start, doing=gesture.name;
  const pulse=(a,b,c,d)=>ease(a,b,age)*(1-ease(c,d,age));
  const drink=doing==='V'?pulse(.08,.78,2.3,3.04):0;
  const stretch=doing==='Q'?pulse(0,.86,2.1,3):0;
  const toss=doing==='B'?pulse(.01,.42,.46,.85):0;
  const pitch=doing==='B'?pulse(.45,.73,.9,1.43):0;
  const smokeAge=time-gear.lit, lit=gear.lit>=0, puff=time-gear.puff;
  const ignition=lit?ease(.57,.68,smokeAge)*(1-ease(1.02,1.24,smokeAge)):0;
  const tuck=doing==='C'?pulse(0,.46,1.2,1.94):0;
  const drag=lit?ease(.1,.75,puff)*(1-ease(.86,1.5,puff)):0;
  const {cast,pull,charge,lift}=rig;
  const stride=walk.phase,pace=walk.pace,side=walk.face;
  const swing=sin(stride)*pace, bounce=sin(stride*2-.5)*1.72*pace;
  const recoil=cast*6-4*lift;
  const reachRod=charge+lift*.5;
  const gestureBlend=1-ease(0,.24,fish.age)*Number(fish.state==='fight');
  const sit=gear.seat, bend=charge*.45+pull*.5;
  const wind=.51+.11*pace+.09*cast+.23*sin(3*t-2)+.13*cos(7*t)+.1*sin(9*t+.7);
  const sx=1.5*sin(2*t+.5)-3*bend+4*pitch-10*sit+recoil+pace*3+swing*.86;
  const sy=-89+.8*cos(5*t)+.27*sin(8*t)+27*sit-4*stretch+bounce+pace*1.6+1.8*cast-2*lift;
  const neck=[sx+3,sy-10];
  const a=(7+7*sin(2*t-1)-26*drink-18*stretch-13*drag-10*charge+8*tuck+5*pace+3*cast-7*lift+sin(2*stride)*pace*1.7)*PI/180;
  const head=(x,y)=>[neck[0]+x*cos(a)-y*sin(a),neck[1]+x*sin(a)+y*cos(a)];
  const face=(col,...pts)=>p(col,...pts.map(q=>head(...q)));
  const mouth=head(8,-3), tip=[mouth[0]+10,mouth[1]+2-4*drag];
  const at=(q)=>[q[0]*rig.dir+heel[0],q[1]+heel[1]];
  const arm=[sx-3,sy+5];
  const hand=[sx+28-9*reachRod-5*pull+cast*10-swing*4-7*walk.turn,
              sy+18-21*reachRod-11*pull+2*sin(4*t)-5*sit+4*cast-4*lift+swing*2];
  if(sit>.01){
    brush.save();brush.globalAlpha=ease(0,.48,sit);
    brush.scale(.38+.62*ease(0,.56,sit),.57+.43*ease(0,.5,sit));
    l('#111629',5,[-34,-32],[7,-2]);l('#a58677',2.1,[-34,-32],[7,-2]);
    l('#0c1421',5,[9,-32],[-36,-2]);l('#8e8292',2,[9,-32],[-36,-2]);
    l('#10182a',5,[-32,-32],[-40,-61]);l('#ac8664',2,[-32,-32],[-40,-61]);
    p('#134253',[-40,-60],[-9,-60],[-6,-45],[-36,-45]);
    l('#5e9ca2',2,[-40,-60],[-10,-60]);l('#204959',5,[-34,-32],[13,-32]);
    brush.restore();
  }
  // Bare legs and insteps remain planted while the knees bend.
  for(let i=0;i<2;i++){
    const phase=(stride/PI+i)%2, flight=phase>1?sin((phase-1)*PI):0;
    // Hold each sole on the sand for a half-cycle before lifting the heel.
    const along=pace*(phase<1?17-34*phase:-17+34*ease(1,2,phase));
    const foot=(i?3:-7),x=foot+along*walk.dirX*side;
    const y=(i?0:-3)+along*walk.dirY*.32-pace*flight*8;
    const toe=x+(i?11:9),roll=pace*flight*cos((phase-1)*PI)*4;
    const shin=[foot+16*sit+along*.43*walk.dirX*side+flight*pace*8,-32+sit*3+bounce];
    l('#211823',6,shin,[x,y-4],[toe,y+roll]);
    l(i?'#ae614d':'#814632',3,[mix(x,shin[0],.6),y-19],[x,y-4],[toe,y+roll-1]);
    l('#ffac78',1.5,[x+2,y-4],[toe,y+roll-1]);
  }
  let tail=-17-16*wind-2*sin(11*t)-pace*(3+3*sin(stride*2)),hem=-20-4*wind+1.8*cos(6*t)+bounce;
  const knee=14*sit+pace*(4+6*Math.abs(cos(stride))),h=sy+30;
  p('#060a16',[sx-10,h],[sx+8,h],[10+knee,-46+15*sit],[9+knee,-31+7*sit],[11+knee,-18+bounce],
    [6+knee,-16],[-2,-17],[-6,-16],[-14,-18],[-17,-17],[tail+7,hem+1],[tail,hem],[-19-5*wind,-35],[sx-14,h+9]);
  p('#111a2d',[sx-9,h+7],[-10,-33],[tail+7,hem],[tail,hem],[-18,-37]);
  p('#101629',[sx-2,h+8],[-4,-24],[-11,-18],[-7,-34]);
  l('#2b2a3c',1,[10+knee,-33],[10+knee,-19]);l('#28283c',1,[-6,-19],[4+knee,-18]);
  if(sit>.1)l('#233046',sit*2,[sx+2,h+2],[9+knee,-32],[10+knee,-26]);
  // Far hand carries the rod, leaving the other hand free.
  l('#070b15',11,[sx+3,sy+4],[sx+10,sy+21-9*charge],[hand[0]-4,hand[1]]);
  l('#804437',5,[hand[0]-4,hand[1]],hand);l('#f4ac75',2,[hand[0]-2,hand[1]-2],[hand[0]+2,hand[1]-1]);
  brush.save();brush.translate(sx,sy);
  p('#070b15',[-11,-1],[-5,-8],[5,-9],[11,-2],[12,6],[9,20],[11,34],[6,36],[-8,35],
    [-15,37],[-20-6*wind,35+sin(t*8)],[-15,18]);
  p('#141b2f',[-10,0],[1,-7],[-5,7],[-12,22],[-19-6*wind,34],[-17,22]);
  l('#33374d',1.4,[-12,4],[-17,23],[-20-6*wind,34]);
  p('#111628',[-6,9],[1,27],[-6,31],[-10,34]);l('#3a2933',1.2,[11,2],[12,6],[9,19]);
  brush.restore();
  p('#562f30',head(-3,-8),head(4,-6),[sx+7,sy-5],[sx-3,sy-8]);
  face('#985140',[-5,-14],[6,-14],[8,-10],[8,-7],[9.5,-5],[8,-4],[7,-1],[4,-1],[-3,-5]);
  face('#f09c76',[8,-9],[8,-7],[10,-5],[8,-5],[7,-2],[5,-2],[7,-7]);
  face('#341c28',[5,-9],[8,-9],[8,-8],[6,-8]);
  face('#070a13',[-8,0],[-11,-6],[-10,-14],[-7,-17],[-2,-19],[4,-18],[8,-15],[9,-10],[6,-12],[5,-9],[3,-10],[3,-5],[5,1],[-1,-3],[-4,1]);
  face('#23253a',[-8,-14],[-4,-18],[1,-18],[5,-15],[-1,-16]);
  face('#73423c',[3,-18],[6,-16],[8,-13],[5,-15]);
  function ribbon(path,col,width){
    p(col,...path,...path.map(([x,y],i)=>[x,y+width(i/(path.length-1))]).reverse())
  }
  for(let i=0;i<6;i++){
    const k=wind+.14*sin(i*2.3),path=[];
    for(let j=0;j<=16;j++){
      let u=j/16;
      path.push([neck[0]-6-(19+17*k+3*i)*u+3*sin(4*u+i+sin(5*t))*u,
        neck[1]-10+i*1.7+(24-19*k+i*.75)*u+(2+2*u)*sin(8*t-6*u+i*.46)*u]);
    }
    ribbon(path,['#151a2b','#090c17','#090b16','#060912','#0d1222','#101829'][i],u=>(1-u)*8+.6);
  }
  for(const short of [1,0]){
    const path=[];
    for(let j=0;j<=24;j++){
      const u=j/24, eddy=sin(t*9-6*u)+.42*sin(13*t-10*u+short);
      path.push([neck[0]-4-(31+25*wind-12*short)*u,
        neck[1]+3+u*(17-23*wind+8*short)+u*3.8*eddy+sin(6*u-6*t)*1.5]);
    }
    ribbon(path,short?'#722539':'#b33140',u=>2.8+sin(u*13-7*t));
    if(!short)l('#e86354',1,...path.slice(12,22))
  }
  l('#a6303b',5,[sx-6,sy-8],[sx,sy-6],[sx+7,sy-7]);l('#ef7655',1.6,[sx+8,sy-8],[sx+8,sy-6],[sx+3,sy-5]);
  // Solve the two-link elbow so the fingers can reach a cup, a match or the reel.
  let target=[sx+10+swing*14,sy+47-20*sit-Math.abs(swing)*6];
  function reach(to,w){target=target.map((v,i)=>mix(v,to[i],w))}
  reach([tip[0],tip[1]+5],tuck);reach([mouth[0]+5,mouth[1]+5+sin(age*9)*drink],drink);
  reach([sx-21,sy-36],stretch);reach([sx-21,sy-17],toss);reach([sx+38,sy-4],pitch);
  if(doing==='stub')reach([sx+16,sy+20],pulse(0,.3,.65,.95));
  const reeling=fish.state==='fight'?1:0;
  reach([hand[0]+reeling*5*cos(rig.turns),hand[1]+4+reeling*4*sin(rig.turns)],
    rig.brace*(1-Math.max(drink,tuck,stretch,pitch,toss)*gestureBlend));
  rig.armX=approach(rig.armX,target[0]-sx,22,dt);
  rig.armY=approach(rig.armY,target[1]-sy,22,dt);
  target=[sx+rig.armX,sy+rig.armY];
  const dx=target[0]-arm[0],dy=target[1]-arm[1],dist=Math.max(.1,Math.hypot(dx,dy));
  const flex=Math.sqrt(Math.max(0,23.5**2-(dist*.5)**2));
  const sign=1-2*ease(.31,.74,Math.max(stretch,toss));
  const elbow=[arm[0]+dx*.5-sign*dy/dist*flex,arm[1]+dy*.5+sign*dx/dist*flex];
  const cuff=[mix(target[0],elbow[0],.22),mix(target[1],elbow[1],.22)];
  l('#ae6047',4.3,cuff,target);l('#eea873',1.7,[cuff[0]+1,cuff[1]],target);
  l('#1e2437',13,arm,elbow);l('#0d1320',11.6,arm,elbow);l('#202438',10,elbow,cuff);l('#0b101d',8.8,elbow,cuff);
  if(doing==='V'&&age<3.07){
    brush.save();brush.globalAlpha=pulse(0,.18,2.89,3.07)*gestureBlend;brush.translate(...target);brush.rotate(drink*1.2);
    brush.drawImage(icon('V'),-9,-10,18,18);brush.restore();
  }
  if(doing==='B'&&age<.7)box('#9fb0b2',...target,5,4);
  if(lit&&smokeAge>.44){
    const park=ease(.05,.66,drink);
    const start=[mix(mouth[0],hand[0]+1,park),mix(mouth[1],hand[1]+2,park)];
    tip[0]=mix(tip[0],hand[0]+11,park);tip[1]=mix(tip[1],hand[1]+7,park);
    l('#eadcc6',1.8,start,tip);
    if(smokeAge>.62){
      box('#ff5323',tip[0]-1,tip[1]-1,3,2.5);
      if(drag>.25||ignition)box('#fff9a9',tip[0],tip[1]-1,2,2)
    }
    if(ignition>0){
      box('#b48c64',tip[0]-1,tip[1]+3,4,7);
      p('#ff9c26',[tip[0]-2,tip[1]+3],[tip[0]-3,tip[1]-2],[tip[0]-1+sin(69*time),tip[1]-9],[tip[0]+3,tip[1]],[tip[0]+1,tip[1]+3]);
      box('#fff7ad',tip[0]-1,tip[1]-2,3,5)
    }
  }
  if(ignition>0){
    brush.save();brush.globalCompositeOperation='source-atop';brush.globalAlpha=ignition*.87;
    glow(tip[0]-5,tip[1]-2,32,'#ff9425cf');brush.restore()
  }
  return {lightAngle:mix(-PI-rig.aim,rig.aim,(rig.dir+1)*.5),free:at(target),hand:at(hand),mouth:at(mouth),ember:at(tip),glow:ignition+.34*drag,cast,pull};
}
