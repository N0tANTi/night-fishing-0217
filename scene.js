'use strict';
const scene=$('scene'), ctx=scene.getContext('2d');
const {box,line,poly,glow,oval}=pen(ctx);
const rings=[],particles=[],stones=[];
function resize(){
  const aspect=innerWidth/innerHeight;
  const oldWidth=v.w;
  v.h=Math.round(Math.max(734,536/aspect));v.w=Math.round(aspect*v.h);
  locate();
  if(oldWidth>1 && ['cast','wait','bite','fight'].includes(fish.state)){
    const a=fish.goal;
    const newGoal=destination(fish.power);
    const dx=newGoal[0]-a[0],dy=newGoal[1]-a[1];
    fish.goal=newGoal;
    if(fish.state==='fight'){
      fish.home[0]+=dx;fish.home[1]+=dy;
    }
    fish.pos[0]+=dx;fish.pos[1]+=dy
  }
  scene.width=v.w;scene.height=v.h;
  lamp[0]=Math.max(194,394-v.w*(aspect<.86?.34:.412)+35);lamp[1]=539+Math.max(0,lamp[0]-194)*.46;
  ctx.imageSmoothingEnabled=false;
}
function splash(x,y,n){
  rings.push({x,y,start:t,r:n*1.55+12});
  for(let i=0;i<n;i++){
    const a=random(0,TAU),d=random(6,43);
    particles.push({x,y,vx:cos(a)*d,vy:sin(a)*d*.6-random(19,72),start:t,life:random(.28,.62)})
  }
}
function ring(x,y,r,alpha,col='#9ed5fb'){
  if(alpha<=0)return;
  ctx.globalAlpha=clamp(alpha);
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.ellipse(x,y,r,r*.39,0,.2+i*2.09,1.86+i*2.09);
    ctx.strokeStyle=col;ctx.lineWidth=1.25;ctx.stroke()
  }
  ctx.globalAlpha=1
}
function stone([x,y]){
  const count=Math.floor(random(2,6));
  const start=t,far=v.x+v.w-32;
  for(let i=0;i<count;i++){
    const k=.74**i,dx=i===0?Math.min((far-x)*.62,145+Math.max(0,ground(x,y))):Math.min(114*k,(far-x)*.57);
    const dy=i===0?Math.min(heel[1]-23,.79*(x+dx)+20)-y:-23*k;
    stones.push({x,y,dx,dy,h:i?36*k:58,start:start+i*.44});
    x+=dx;y+=dy
  }
}
const returns=[];
let dinner=null;
function sendFish(item,feed){
  const [x,y]=heel;
  const nearLamp=Math.hypot(x-lamp[0],y-lamp[1])<300;
  const dest=feed?(nearLamp?[lamp[0]+106,lamp[1]-6]:[x-98,Math.max(y+28,.79*(x-98)+256)]):
    [x+Math.min(172,v.w*.26),Math.min(y-69,.79*(x+100)+50)];
  const flight=feed?.93:.66;
  returns.push({art:caughtSprite(item,false),origin:[x+17,y-63+gear.seat*26],dest,feed,flight,start:t,landed:false});
  if(feed){
    catMeal=t+flight;catArrival=-10;
    dinner={x:dest[0]-18,y:dest[1],start:t};
  }
}
function fishReturns(){
  for(let j=returns.length-1;j>=0;j--){
    const f=returns[j],a=t-f.start,u=clamp(a/f.flight);
    const after=Math.max(0,a-f.flight);
    if(after>1.3){returns.splice(j,1);continue}
    if(u>=1&&!f.landed){
      f.landed=true;
      if(!f.feed)splash(...f.dest,20);
      audio.cue(f.feed?'cat':'splash')
    }
    const x=mix(f.origin[0],f.dest[0],u)+(f.feed?0:after*109);
    const y=mix(f.origin[1],f.dest[1],u)-sin(u*PI)*54-(f.feed?0:after*39);
    ctx.save();ctx.translate(x,y);
    ctx.rotate((f.feed?1:-1)*sin(u*TAU)*.64+after*.3);
    if(!f.feed)ctx.scale(-1,1);
    ctx.globalAlpha=1-ease(0,1.23,after);
    ctx.drawImage(f.art,-16,-9,32,16);ctx.restore()
  }
}
function spray(){
  for(let i=stones.length-1;i>=0;i--){
    const b=stones[i],a=(t-b.start)/.44;
    if(a<0)continue;
    if(a>=1){splash(b.x+b.dx,b.y+b.dy,8);audio.cue('splash');stones.splice(i,1);continue}
    const x=b.x+b.dx*a,y=b.y+b.dy*a-sin(a*PI)*b.h;
    oval('#0c1931',x,y,3,2);box('#9fb8cb',x-1,y-1,3,1)
  }
  for(let i=rings.length-1;i>=0;i--){
    const r=rings[i],age=(t-r.start)/1.35;
    if(age>1){rings.splice(i,1);continue}
    ring(r.x,r.y,4+r.r*(1-(1-age)**2),.8*(1-age));
    if(age>.12)ring(r.x,r.y,r.r*(age-.11),.49*(1-age))
  }
  for(let i=particles.length-1;i>=0;i--){
    const r=particles[i],a=t-r.start;
    if(a>r.life){particles.splice(i,1);continue}
    ctx.globalAlpha=1-a/r.life;box('#ceecff',r.x+a*r.vx,r.y+a*r.vy+a*a*128,2,2);
  }
  ctx.globalAlpha=1
}
const portraits=new Map();
function caughtSprite(c,shadow){
  const key=2*c.id+Number(shadow);
  if(!portraits.has(key))portraits.set(key,fishArt(species[c.id],shadow));
  return portraits.get(key)
}
function school(){
  const {center:[x,y],radius:r,hit}=shoal(),charging=fish.state==='charge';
  ctx.save();ctx.translate(x,y);
  const col=charging&&hit?'#ffd083':'#86e6ed';
  const visit=.5+.5*cos(2.7*t);
  glow(0,0,r*1.27,col+(charging?'35':'13'));
  for(let i=0;i<4;i++){
    const a=t*(.74+.052*i)+i*1.55;
    const xx=cos(a)*r*.63,yy=sin(a)*r*.33;
    ctx.save();ctx.translate(xx,yy);ctx.rotate(Math.atan2(-.33*cos(a),.63*sin(a))+.16*sin(9*t+i));
    ctx.globalAlpha=charging?.6:.31;
    ctx.drawImage(fishShadow,-14,-6,28,12);ctx.restore();
    let u=(t*.8+i*.46)%1;
    ring(xx,yy,u*21,(1-u)**2*(charging?.92:.59),col)
  }
  for(let j=0;j<23;j++){
    const a=j*5.8+t*.56;ctx.globalAlpha=Math.max(0,sin(t*3+j*23))*.86;
    box(col,cos(a)*r*(.28+(j%5)/7),sin(a)*r*.44,1+j%4,1.4);
  }
  ctx.globalAlpha=1;
  if(charging){
    ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.globalAlpha=.68+.24*visit;
    for(let i=0;i<4;i++){
      ctx.beginPath();ctx.ellipse(0,0,r,r*.56,0,i*PI/2+.08,i*PI/2+1.47);ctx.stroke()
    }
  }
  ctx.restore()
}
function rod(pose){
  const {hand}=pose,st=fish.state,life=fish.age;
  const compact=clamp((850-v.w)/310);
  const len=141-compact*38;
  // Integrate along the blank. Under load each piece near the tip
  // turns a little farther toward the lure without stretching the rod.
  const lineAngle=Math.atan2(fish.pos[1]-hand[1],fish.pos[0]-hand[0]);
  const aimBend=st==='fight'?clamp(lineAngle-rig.angle,-.7,1.8)*rig.pull:0;
  const curve=rig.bend/88+aimBend*.51;
  const theta=rig.angle;
  const at=u=>[hand[0]+rig.dir*cos(theta)*len*u,hand[1]+sin(theta)*len*u];
  let pt=hand;
  const pts=[pt];
  for(let i=1;i<=18;i++){
    const a=theta+curve*(i/18)**2;
    pt=[pt[0]+rig.dir*cos(a)*len/18,pt[1]+sin(a)*len/18];
    pts.push(pt)
  }
  const tip=fish.tip=pt;
  line('#090e1c',3.8,at(-.15),...pts.slice(0,8));
  line('#0b1020',2.35,...pts.slice(6,15));line('#0b1020',1.6,...pts.slice(13));
  line('#acb6cf',.67,...pts.map(([x,y])=>[x,y-1]));
  line('#71473f',3,at(-.14),at(-.03));
  for(const i of [3,8,13,18])box('#e2b584',pts[i][0]-1,pts[i][1]-1,2,2);
  const reel=at(.06);
  oval('#111626',reel[0],reel[1]+4,5.8,5.4);
  oval('#b37657',reel[0]+1,reel[1]+3,3.6,3.3);
  oval('#2e3443',reel[0]+1,reel[1]+3,2,2);
  line('#ecc589',1.35,reel,[reel[0]+5*cos(rig.turns),reel[1]+4+5*sin(rig.turns)]);
  box('#eca467',hand[0]-2,hand[1]-2,4,3);
  if(rig.lantern>.015){
    ctx.save();ctx.globalAlpha=rig.lantern;ctx.translate(...hand);ctx.rotate(pose.lightAngle);
    box('#293747',-1,1,14,4);box('#142031',11,0,4,6);box('#fff8c7',15,0,2,6);
    glow(17,2,11,'#ffec9db2');ctx.restore()
  }
  if(st==='idle'||st==='charge')school();
  if(st==='charge'){
    const [x,y]=destination(fish.power);
    const col=shoal().hit?'#ffcf8f':'#d4ecff';
    ring(x,y,12+2*sin(9*t),.88,col);glow(x,y,18,col+'77');box(col,x-1,y-1,3,3);
    for(let i=0;i<25;i++){
      const a=(i+t*6%1)/25;
      ctx.globalAlpha=.18+.57*a;
      box(col,mix(hand[0]+47,x,a),mix(hand[1]-89,y,a)-a*(1-a)*(216+132*fish.power),2,2)
    }
    ctx.globalAlpha=1
  }
  const rest=st==='idle'||st==='charge'||st==='cast'&&life<.215;
  const bob=sin(t*2.12)*.09+walk.pace*.36*sin(walk.phase-.6)-rig.charge*.41;
  let pos=rest?[tip[0]+40*sin(bob),tip[1]+40*cos(bob)]:fish.pos;
  if(st==='idle'&&fish.retract){
    const u=ease(0,.43,t-fish.retract.at);
    pos=pos.map((p,i)=>mix(fish.retract.from[i],p,u));
    pos[1]-=sin(PI*u)*58;
    if(u>=1)fish.retract=null
  }
  const slack=st==='fight'?24*(1-fish.tension):st==='cast'?8:st==='land'?3:30;
  ctx.beginPath();ctx.moveTo(...tip);
  ctx.quadraticCurveTo((tip[0]+pos[0])*.5-5,(tip[1]+pos[1])*.5+(rest?3:slack),...pos);
  ctx.strokeStyle=rest?'#bbc8d08a':st==='fight'&&fish.tension>.72?'#ff8b70':'#cddde4b8';
  ctx.lineWidth=1.08;ctx.stroke();
  let [x,y]=pos;
  if(st==='land'||st==='fight'){
    const aerial=st==='land';
    const size=clamp(29+fish.catch.cm*.51,36,64);
    const rush=fish.tug;
    if(!aerial){
      ring(x,y,8+32*(life*1.53%1),.60*(1-life*1.53%1));
      glow(x,y,26+18*rush,fish.warn?'#ffbf7055':'#8fe4fa44');
      if(fish.warn||rush>.3)ring(x,y,21+sin(t*9)*5,.84,fish.warn?'#ffc475':'#abebfb');
    }
    ctx.save();ctx.translate(x,y);
    ctx.rotate(aerial?-1.35+sin(12*t)*.35:sin(13*t)*(.13+rush*.3));
    if(!aerial&&fish.velocity>0)ctx.scale(-1,1);
    ctx.globalAlpha=aerial?1:.62;
    ctx.drawImage(caughtSprite(fish.catch,!aerial),-size/2,-size*.266,size,size*.53);
    if(!aerial){
      ctx.globalAlpha=.1+.22*rush+.5*fish.progress;
      ctx.drawImage(caughtSprite(fish.catch,false),-size/2,-size*.266,size,size*.53)
    }
    ctx.restore();return
  }
  if(st==='bite'){
    const u=life%.64/.64;
    ring(x,y,7+45*u,.9*(1-u),'#ffe2a2');
    glow(x,y-32,31,'#ff9b4955');
    ctx.beginPath();ctx.arc(x,y-32,18,-PI/2,TAU*(1-life/2.25)-PI/2);
    ctx.strokeStyle=life<.62?'#ffdb88':'#ff9c72';ctx.lineWidth=2.7;ctx.stroke();
    box('#101727',x-4,y-45,8,17);box('#fff1be',x-2,y-44,4,15);box('#fff1be',x-2,y-26,4,4);
    return
  }
  if(st==='wait'){
    const u=t%1.6/1.6;
    ring(x,y,4+21*u,.63*(1-u));ring(x,y,6,.62);
    for(let j=0;j<9;j++)box('#ffad5c88',x+sin(t*8+j*5)*2-j*.25,y+j*2,2+sin(j)*2,1);
    const follow=ease(fish.wait-2.5,fish.wait,life);
    if(follow>0){
      ctx.save();ctx.translate(x+63-54*follow,y+9*sin(t*3));ctx.rotate(.27*sin(t*8));
      ctx.globalAlpha=.48*follow;ctx.drawImage(fishShadow,-18,-9,36,18);ctx.restore()
    }
  }
  ctx.save();ctx.translate(x,y+(rest?7:0));
  ctx.rotate(rest?-bob:st==='wait'?sin(t*3)*.14+fish.dip*.56:-.76);
  if(st==='wait')ctx.scale(1,1-fish.dip*.57);
  glow(0,-8,rest?9:21,rest?'#ffb45766':'#ff8c38aa');
  box('#11182a',-1,-15,3,18);box('#ff6845',-2,-12,5,6);box('#fff0ad',-1,-15,3,5);box('#fff5d6',-2,-6,5,3);
  ctx.restore()
}
// Smoke stays in world space after the player moves away.
const wisps=[];
let lastWisp=-1;
function smoke(pose){
  const age=t-gear.lit,live=gear.lit>=0;
  const [x,y]=pose.ember;
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(live&&age>.6){
    glow(x,y,8+pose.glow*12,'#ff81216b');
    if(t-lastWisp>.02){
      lastWisp=t;
      wisps.push({x,y,t,v:random(.8,1.2),breath:false});
      const u=t-gear.puff-1.06;
      if(u>0&&u<.73)wisps.push({x:x+2,y,t,v:random(.69,1.29),breath:true,dir:walk.face})
    }
  }
  for(let i=wisps.length-1;i>=0;i--){
    const p=wisps[i],s=t-p.t,u=s/(p.breath?2.32:1.58);
    if(u>=1){wisps.splice(i,1);continue}
    const off=p.breath?p.dir*sin(u*4.7)*24*p.v:0;
    const xx=p.x+off-67*u*u+7*u*sin(8*p.t+u*3);
    const yy=p.y-52*u*p.v+3*sin(4*p.t)*u;
    ctx.globalAlpha=p.breath?.078*sin(PI*u):.24*(1-u);
    if(p.breath)oval('#b5c3cd',xx,yy,2+u*10,1+u*7);
    else box('#bdd3ed',xx,yy,1.65+u*6,1.4+u*2);
  }
  ctx.restore()
}
function camp(){
  let [x,y]=lamp;
  const compact=v.w<777;
  const cx=compact?x+8:x-53,cy=compact?y+74:y-10;
  oval('#070f2177',cx-7,cy+3,40,7);
  box('#0a1225',cx-21,cy-23,43,26);box('#273950',cx-19,cy-20,36,21);
  box('#31445f',cx-17,cy-18,30,16);box('#835546',cx+15,cy-19,6,18);
  box('#152335',cx-23,cy-27,46,9);box('#5c6872',cx-22,cy-27,44,4);box('#e7ac72',cx+14,cy-26,8,4);box('#d39c63',cx+17,cy-18,2,13);
  box('#a5a6a2',cx-7,cy-22,10,4);box('#1b3144',cx-5,cy-21,6,2);
  for(let i=0;i<6;i++)box('#212d4588',cx-12+i*4,cy-16,1,13);
  box('#d5b792',cx+18,cy-17,2,2);box('#dda375',cx-18,cy-24,28,1);
  line('#454154',1.5,[cx-18,cy-24],[cx-19,cy+1],[cx+17,cy+1]);
  ctx.drawImage(icon('R'),cx-15,cy-54,32,32);
  glow(cx+19,cy-18,43,'#ffa04731');
  if(gear.radio){glow(cx+7,cy-39,13,'#ffbf317d');box('#ffce7d',cx+6,cy-39,4,2)}
  oval('#13121c9a',x+7,y+7,18,4);
  ctx.drawImage(icon('lamp'),x-20,y-29,40,40);
  ctx.globalCompositeOperation='lighter';
  glow(x,y-8,56,'#ff651536');glow(x,y-8,20,'#ff943687');glow(x,y-8,9,'#ffe59bc4');
  ctx.globalCompositeOperation='source-over';
  const bx=x+(compact?59:41),by=y+(compact?57:19);
  oval('#141328a1',bx+4,by+2,24,5);
  ctx.drawImage(icon('basket'),bx-21,by-37,42,42);
  if(!compact){ctx.drawImage(icon('V'),cx-43,cy-17,21,21)}
  glow(bx-12,by-12,21,'#ffd17337');
  cat(x+88,y-5);
}
function cat(x,y){
  const arrive=ease(0,9,t-catArrival),feed=ease(0,.28,t-catMeal)*ease(5,3,t-catMeal);
  x-=Math.round((1-arrive)*425);y+=sin(arrive*24)*6*(1-arrive);
  const walk=1-ease(.83,1,arrive),step=Math.round(2*sin(t*14)*walk);
  if(x<lamp[0]+58)y+=82*ease(1,.69,arrive);
  if(dinner){
    const elapsed=t-dinner.start;
    const follow=ease(0,.89,elapsed)*ease(19,10,elapsed);
    if(elapsed>19)dinner=null;
    else{
      x=mix(x,dinner.x,follow);y=mix(y,dinner.y,follow)
    }
  }
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  oval('#0b152789',-4,0,25,5);
  const fur='#bc6843',dark='#713f39',cream='#ffd293';
  line(dark,5,[-6,-6],[-13,-4],[-23,-7],[-26+4*sin(t*3),-13+4*sin(t*2)]);
  line(fur,3,[-6,-7],[-13,-5],[-23,-8],[-26+4*sin(t*3),-14+4*sin(t*2)]);
  if(walk>.05){
    for(let j=0;j<4;j++){
      const limb=j<2?-9:5, stride=sin(15*t+j*2);
      const side=j%2?dark:fur;
      line(side,3,[limb,-9],[limb+5*stride,-1-Math.max(0,cos(15*t+j*2))*3])
    }
  }
  box(dark,-11,-10,9,10-Math.floor(walk*5));box(fur,-9,-16,14,14-Math.floor(walk*4));box(fur,1,-19,10,14);
  box(cream,6,-15,5,15-Math.floor(walk*6));box(dark,1,-12,3,12-Math.floor(walk*6));
  if(walk<.2){box(cream,-8,-2,8,2);box(cream,9,-2,4,2)}
  box('#d6874c',-8,-17,11,2);box(cream,-10,-15,1,5);
  box('#f2ad68',4,-20,3,7);box(dark,-10,-6,6,2);
  box('#924933',-9,-13,5,2);box(dark,-8,-8,5,2);
  ctx.translate(Math.round(5*feed),Math.round(13*feed+step+sin(t*3)*.5));
  box(dark,0,-26,13,10);box(fur,-1,-27,13,10);box(fur,1,-32,3,6);box(fur,9,-32,3,6);
  box(fur,2,-29,10,3);box('#eda96e',0,-28,2,6);box('#ffce8b',1,-31,1,4);
  box('#864033',5,-27,2,3);
  box(cream,10,-22,5,4);box(cream,4,-19,7,3);box('#302130',9,-24,2,2);box('#ffdc8b',10,-24);box('#291622',14,-23);
  if(t%6.8<.21)box(fur,9,-24,2,1);
  ctx.restore();
  if(feed>.1)glow(x+21,y-1,9,'#ff87495a')
}
const fishShadow=fishArt(species[2],true);
function nature(){
  const rand=prng(2304);
  for(let i=0;i<270;i++){
    const x=-600+2100*rand(),y=-60+1480*rand();
    if(y>.79*x+330){
      let r=rand()**5*4+.65;
      oval('#0e192c99',x,y,r,r*.48);
      box(i%13===0?'#d4a58e8c':'#8492af64',x,y-1.5,r*.8,1)
    }
  }
  if(gear.light){
    for(let i=0;i<25;i++){
      const x=heel[0]+walk.face*(82+rand()*326)+42*sin(t*.4+i),y=heel[1]-83-rand()*254+29*cos(t*.55+i);
      const da=Math.atan2(y-heel[1]+70,walk.face*(x-heel[0])-25)-rig.aim;
      ctx.globalAlpha=.76*ease(.35,.1,Math.abs(da))*ease(420,290,Math.hypot(x-heel[0],y-heel[1]));
      ctx.save();ctx.translate(x,y);ctx.rotate(.25*sin(t+i));ctx.scale(cos(t*.4+i)>0?-1:1,1);
      ctx.drawImage(fishShadow,-15,-7,31,15);ctx.restore()
    }
    ctx.globalAlpha=1
  }
  // A very large, silent visitor occasionally passes beyond the float.
  const drift=(t+51)%93/16;
  if(drift<=1){
    ctx.save();ctx.translate(v.x+v.w+240-drift*(v.w+480),v.y+v.h*(.32-.22*drift));
    ctx.rotate(.21);ctx.globalAlpha=.41*sin(PI*drift);
    const edge=(u,side)=>[-187+380*u, sin(t*2.7-u*6)*u*u*34+side*(
      39*Math.sqrt(Math.max(0,sin(u*PI)))*(1.24-u)+
      27*ease(.85,1,u)+36*ease(0,1,1-Math.abs(u-.38)*10)
    )];
    const points=Array.from({length:70},(_,i)=>i/69);
    poly('#020b1a',...points.map(u=>edge(u,1)),...points.reverse().map(u=>edge(u,-1)));
    ctx.restore()
  }
  if(weather>0){
    for(let i=0;i<230;i++){
      const x=v.x+v.w*((rand()+1-t*.13%1)%1),y=v.y+v.h*((rand()+t*.97)%1);
      ctx.globalAlpha=weather*(.1+.13*rand());line('#a3c1e4',1,[x,y],[x-4,y+11]);
      const u=(t*1.6+rand())%1;
      if(i%3===0)ring(v.x+v.w*rand(),v.y+v.h*rand(),u*12,.45*(1-u)*weather)
    }
    ctx.globalAlpha=1
  }
}
function drawScene(pose){
  ctx.setTransform(1,0,0,1,-v.x,-v.y);
  ctx.clearRect(v.x,v.y,v.w,v.h);
  landscape();nature();showTracks();camp();
  // Depth-sort foreground silhouettes against the camp without covering the feet with dry sand.
  if(heel[1]>=lamp[1]-4||dinner){
    ctx.save();ctx.globalCompositeOperation='destination-out';
    ctx.translate(...heel);ctx.scale(walk.face/(1+.37*walk.turn),1);
    ctx.drawImage(sprite,-112,-160,192,168);ctx.restore()
  }
  rod(pose);smoke(pose);fishReturns();spray()
}
