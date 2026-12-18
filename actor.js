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
  const hold=handling();
  const echoAge=echoes.active?.kind==='mirror'?time-echoes.active.start:-1;
  const brushHair=ease(1.6,2.28,echoAge)*ease(3.42,2.64,echoAge)*rig.idle;
  const toss=doing==='B'?pulse(.01,.42,.46,.85):0;
  const pitch=doing==='B'?pulse(.45,.73,.9,1.43):0;
  const smokeAge=time-gear.lit, lit=gear.lit>=0, puff=time-gear.puff;
  const ignition=lit?ease(.57,.68,smokeAge)*(1-ease(1.02,1.24,smokeAge)):0;
  const tuck=doing==='C'?pulse(0,.46,1.2,1.94):0;
  const drag=lit?ease(.1,.75,puff)*(1-ease(.86,1.5,puff)):0;
  const {cast,pull,charge,lift}=rig;
  const stride=walk.phase,pace=walk.pace,side=walk.face;
  const swing=sin(stride)*pace, bounce=sin(stride*2-.5)*1.72*pace;
  const reel=rig.winding;
  const recoil=cast*6-4*lift+reel*1.25*cos(rig.turns);
  const reachRod=charge+lift*.5;
  const gestureBlend=rig.gesture;
  const sit=gear.seat, bend=charge*.45+pull*.5;
  const wind=.51+.11*pace+.09*cast+.23*sin(3*t-2)+.13*cos(7*t)+.1*sin(9*t+.7);
  const sx=1.5*sin(2*t+.5)-3*bend+4*pitch-10*sit+recoil+pace*3+swing*.86+hold.lean-1.6*brushHair;
  const sy=-89+.8*cos(5*t)+.27*sin(8*t)+27*sit+Math.abs(hold.lean)*.44+bounce+pace*1.6+1.8*cast-2*lift;
  const neck=[sx+3-2*hold.turn,sy-10];
  const a=(7+7*sin(2*t-1)-26*drink*gestureBlend+hold.look+15*brushHair-13*drag-10*charge+8*tuck+5*pace+3*cast-7*lift+sin(2*stride)*pace*1.7)*PI/180;
  const head=(x,y)=>{
    const dx=x*(1-.25*hold.turn)-hold.turn*2;
    return [neck[0]+dx*cos(a)-y*sin(a),neck[1]+dx*sin(a)+y*cos(a)]
  };
  const face=(col,...pts)=>p(col,...pts.map(q=>head(...q)));
  const glance=ease(.25,.86,hold.turn);
  const mouth=head(8-17*glance,-3), tip=[mouth[0]+10-20*glance,mouth[1]+2-4*drag];
  const at=(q)=>[q[0]*rig.dir+heel[0],q[1]+heel[1]];
  const arm=[sx-3,sy+5];
  const hand=[sx+28-9*reachRod-5*pull+cast*10-swing*4-7*walk.turn+4*hold.turn,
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
    l(i?'#ffae7f':'#cb7759',1.4,[x+1,y-11],[x+1,y-5],[toe-1,y+roll-1]);
    l('#3d2631',1.4,[x-1,y-9],[x+2.5,y-8]);
    if(i)box('#f8c97d',x+1,y-8,1.7,1.8);
  }
  let tail=-17-16*wind-2*sin(11*t)-pace*(3+3*sin(stride*2)),hem=-20-4*wind+1.8*cos(6*t)+bounce;
  const knee=14*sit+pace*(4+6*Math.abs(cos(stride))),h=sy+30;
  p('#060a16',[sx-10,h],[sx+8,h],[10+knee,-46+15*sit],[9+knee,-31+7*sit],[11+knee,-18+bounce],
    [6+knee,-16],[-2,-17],[-6,-16],[-14,-18],[-17,-17],[tail+7,hem+1],[tail,hem],[-19-5*wind,-35],[sx-14,h+9]);
  p('#111a2d',[sx-9,h+7],[-10,-33],[tail+7,hem],[tail,hem],[-18,-37]);
  p('#101629',[sx-2,h+8],[-4,-24],[-11,-18],[-7,-34]);
  l('#2b2a3c',1,[10+knee,-33],[10+knee,-19]);l('#28283c',1,[-6,-19],[4+knee,-18]);
  const flutter=2.6*sin(t*7)+3.6*swing+1.8*lift;
  for(let j=0;j<3;j++){
    const x=-13+j*7+flutter*(.67-j*.12)+knee*.56;
    const y=-18+bounce*.38+sin(t*8-j)*1.5;
    p(j===1?'#1b273f':'#152036',[sx+j*4-8,h+1],[x+4,y-5],[x,y],[x-2,y-2]);
    l(j===2?'#394257':'#2e3e59',.86,[x-1,y-2],[x+4,y-1])
  }
  l('#4b607b',1.2,[tail,hem],[tail+7,hem+1],[-14,-18]);
  l('#b3654a',1.1,[10+knee,-26],[10+knee,-19],[8+knee,-18]);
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
  // Back yoke, brass snaps and split hem catch the cold and warm sides of the light.
  p('#1a2941',[-11,-1],[-4,-5],[0,-1],[-8,9],[-15,12]);
  l('#647895',1.3,[-14,9],[-11,1],[-6,-4]);
  l('#303d58',1.6,[-16,22],[-20-6*wind,34],[-12,33]);
  p('#25334b',[-16,24],[-9,23],[-13,31],[-19,32]);
  l('#4f6076',1.1,[-16,24],[-10,23]);
  l('#322835',2,[8,5],[7,24],[10,33]);
  for(let j=0;j<4;j++)box(j===0?'#f0b068':'#a66b55',8,6+j*7,1.5,1.7);
  l('#494159',1.7,[-15,20],[-3,23],[9,22]);box('#a57952',6,21,3,3);
  brush.restore();
  p('#562f30',head(-3,-8),head(4,-6),[sx+7,sy-5],[sx-3,sy-8]);
  face('#985140',[-5,-14],[6,-14],[8,-10],[8,-7],[9.5,-5],[8,-4],[7,-1],[4,-1],[-3,-5]);
  face('#f09c76',[8,-9],[8,-7],[10,-5],[8,-5],[7,-2],[5,-2],[7,-7]);
  const blink=ease(.0,.064,time%5.6)*ease(5.6,5.52,time%5.6);
  face('#502435',[4,-11],[7.5,-10.8],[8,-10],[5,-10]);
  l('#251829',1.2,head(5.4,-8.5),head(7.3,-8.8));
  if(blink>.28)l('#090f1b',1.55,head(6.8,-8.4),head(6.8,-8.4+1.2*blink));
  if(blink>.8)box('#ffe2a3',...head(7.25,-8.5),.94,.92);
  l('#8f403b',.9,head(6.6,-3.7),head(8,-3.4));
  face('#070a13',[-8,0],[-11,-6],[-10,-14],[-7,-17],[-2,-19],[4,-18],[8,-15],[9,-10],[6,-12],[5,-9],[3,-10],[3,-5],[5,1],[-1,-3],[-4,1]);
  face('#23253a',[-8,-14],[-4,-18],[1,-18],[5,-15],[-1,-16]);
  face('#965449',[3,-18],[6,-16],[8,-13],[5,-15]);
  face('#513040',[3,-7],[1,-9],[.4,-7],[1,-5],[3,-5]);
  l('#df8461',1.3,head(1.2,-7.5),head(2.4,-5.2));
  l('#edaf71',1.1,head(2,-4.6),head(2-.8*wind,-1.8));
  box('#ffe3a0',...head(1.4,-2),1.4,1.45);
  l('#516783',1,head(-9,-14),head(-5,-18),head(-1,-19));
  face('#191f32',[1,-16],[6,-13],[4,-8],[4,-12]);
  l('#111526',1.5,head(2,-10),head(4.3,-6),head(5+sin(5*t),-.8));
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
  for(let i=0;i<4;i++){
    const lock=[];
    for(let j=0;j<=11;j++){
      const u=j/11,k=1-Math.cos(u*PI/2);
      lock.push([neck[0]-7-u*(29+17*wind+i*2.6)+k*4*sin(7*t+i),
        neck[1]-13+3*i+u*(18-14*wind)+(2+u*4)*sin(6*t+i*2-u*5)*u-4*k*cast])
    }
    l(['#384862','#192033','#0d1424','#28344e'][i],i===0?.83:1.09,...lock)
  }
  if(hold.turn>.01){
    // Keep the skull volume as the cheek disappears behind the hair and the gaze follows the catch.
    brush.save();brush.globalAlpha=ease(.02,.53,hold.turn);
    face('#090d19',[-8,-12],[6,-14],[10,-10],[10,-5],[8,-.5],[1,0],[-5,-3]);
    face('#242c42',[8,-15],[10,-10],[9,-5],[6,-11],[2,-12]);
    brush.globalAlpha=glance;
    face('#9a5948',[-9,-12],[-5,-9],[-3,-5],[-4,-2],[-8,-1],[-10,-5],[-9,-7]);
    l('#e3a37b',1,head(-9,-10),head(-9,-7),head(-10,-5),head(-8,-4));
    l('#271e28',1.5,head(-8,-8),head(-6,-8));
    l('#dfa078',1.1,head(-3,-6),head(-2,-3));
    box('#ffe4ac',...head(-2,-2),1.65,1.65);
    brush.restore()
  }
  for(const short of [1,0]){
    const path=[];
    for(let j=0;j<=24;j++){
      const u=j/24, eddy=sin(t*9-6*u)+.42*sin(13*t-10*u+short);
      path.push([neck[0]-4-(31+25*wind-12*short)*u,
        neck[1]+3+u*(17-23*wind+8*short+4*pull-6*cast)+u*u*flutter+u*3.8*eddy+sin(6*u-6*t)*1.5]);
    }
    ribbon(path,short?'#722539':'#b33140',u=>2.8+sin(u*13-7*t));
    if(!short){
      l('#ec7056',1,...path.slice(8,21));
      for(let i=0;i<3;i++){
        const end=path.at(-1);l('#c85046',.85,[end[0],end[1]+i],[end[0]-3-i,end[1]+i-1+2*sin(11*t+i)])
      }
    }
  }
  l('#a6303b',5,[sx-6,sy-8],[sx,sy-6],[sx+7,sy-7]);l('#ef7655',1.6,[sx+8,sy-8],[sx+8,sy-6],[sx+3,sy-5]);
  // Solve the two-link elbow so the fingers can reach a cup, a match or the reel.
  let target=[sx+10+swing*14,sy+47-20*sit-Math.abs(swing)*6];
  function reach(to,w){target=target.map((v,i)=>mix(v,to[i],w))}
  reach([tip[0],tip[1]+5],tuck);reach([mouth[0]+5,mouth[1]+5+sin(age*9)*drink],drink);
  reach([sx+1,sy-18],brushHair);reach([sx-21,sy-17],toss);reach([sx+38,sy-4],pitch);
  if(doing==='stub')reach([sx+16,sy+20],pulse(0,.3,.65,.95));
  const reeling=rig.winding;
  reach([hand[0]+reeling*(6+5*cos(rig.turns)),hand[1]+4+reeling*(-3+5*sin(rig.turns))],
    rig.brace*(1-Math.max(drink,tuck,pitch,toss,brushHair)*gestureBlend));
  rig.armX=approach(rig.armX,target[0]-sx,22,dt);
  rig.armY=approach(rig.armY,target[1]-sy,22,dt);
  target=[sx+rig.armX,sy+rig.armY];
  if(hold.weight>0)reach(hold.hand,hold.weight);
  const dx=target[0]-arm[0],dy=target[1]-arm[1],dist=Math.max(.1,Math.hypot(dx,dy));
  const flex=Math.sqrt(Math.max(0,23.5**2-(dist*.5)**2));
  const sign=1-2*Math.max(ease(.31,.74,toss),ease(1,-10,dx)*hold.weight);
  const elbow=[arm[0]+dx*.5-sign*dy/dist*flex,arm[1]+dy*.5+sign*dx/dist*flex];
  const cuff=[mix(target[0],elbow[0],.22),mix(target[1],elbow[1],.22)];
  l('#ae6047',4.3,cuff,target);l('#eea873',1.7,[cuff[0]+1,cuff[1]],target);
  l('#1e2437',13,arm,elbow);l('#0d1320',11.6,arm,elbow);l('#202438',10,elbow,cuff);l('#0b101d',8.8,elbow,cuff);
  l('#3e506a',1.8,[arm[0]-5,arm[1]-1],[mix(arm[0],elbow[0],.6)-5,mix(arm[1],elbow[1],.6)]);
  l('#23334e',2,[elbow[0]-3,elbow[1]+2],[mix(elbow[0],cuff[0],.36)-3,mix(elbow[1],cuff[1],.36)+2]);
  const band=[mix(cuff[0],elbow[0],.14),mix(cuff[1],elbow[1],.14)];
  l('#37445a',9.8,band,cuff);l('#1c273d',7.6,band,cuff);
  box('#e3b070',band[0]-3,band[1]-1,1.7,1.8);
  l('#f3a872',2.6,[target[0]-1,target[1]-1],[target[0]+1.6,target[1]-.6]);
  if(doing==='V'&&age<3.07){
    brush.save();brush.globalAlpha=pulse(0,.18,2.89,3.07)*gestureBlend;brush.translate(...target);brush.rotate(drink*1.2);
    brush.drawImage(icon('V'),-9,-10,18,18);brush.restore();
  }
  if(doing==='B'&&age<.7&&gestureBlend>.4)box('#9fb0b2',...target,5,4);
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
