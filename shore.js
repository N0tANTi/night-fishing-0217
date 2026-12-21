'use strict';
// All positions are in world space. Foot contacts, fish and camp stay in place when the camera pans.
const walk={vx:0,vy:0,phase:0,pace:0,face:1,dirX:1,dirY:0,target:null,marks:[],wet:0,
  stick:null,travel:0,zone:1,rest:0,turn:0};
const rig={dir:1,seat:0,charge:0,brace:0,pull:0,cast:0,bend:0,flex:0,angle:-.62,turns:0,
  lift:0,aim:-.45,armX:12,armY:48,lantern:0,gesture:1,idle:1,winding:0};
const sites=summer?['浮萍浅滩','空格池塘','树荫深处']:['月牙礁','灯下浅滩','蓝泪湾'];
const approach=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const ground=(x,y)=>y-.79*x-144;
function shoreline(x,y){
  // Low-frequency component of the GLSL swash. Fine spray is cosmetic.
  const s=.786*x+.618*y-625,a=t*TAU/20;
  const bell=(v,r)=>Math.exp(-(v*v)/(r*r));
  return 17+48*sin(2*a+.0028*s-.85+.22*sin(a))+12*cos(a-1.4)
    +13*sin(.01*s-2*a+.85)+9*sin(.019*s+a+2.2)+13*sin(s*.006-1)
    +30*bell(s-4,212)+14*bell(s+70,112)*sin(2*a-1)-36*ease(181,520,Math.abs(s))-.8*ground(x,y)
}
function coastPoint(x,y){
  // Project motion parallel to the coast at either depth limit.
  const d=ground(x,y),dy=clamp(d,-75,226)-d;
  x=clamp(x-.79*dy/1.6241,-186,1028);
  y=clamp(y+dy/1.6241,.79*x+69,.79*x+370);
  return [x,y]
}
function locate(){
  if(summer){v.x=320-v.w/2;v.y=(640-v.h)*.42;return}
  v.x=Math.round(heel[0]-v.w*(v.w/v.h<.86?.34:.412));
  v.y=Math.round(heel[1]-v.h*(v.w/v.h<.86?.55:.634));
}
function goTo(x,y){
  if(fish.state!=='idle')return;
  walk.target=coastPoint(x,y);
}
function settle(){
  walk.target=null;walk.stick=null;walk.vx=walk.vy=0;
}
function stepAt(x,y){
  const wet=shoreline(x,y)>-4;
  if(wet){
    splash(x,y,5);audio.cue('wade')
  }else{
    walk.marks.push({x,y,angle:Math.atan2(walk.dirY,walk.dirX),a:.9});
    audio.cue('foot')
  }
}
function move(dt){
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  let x=held('D','ArrowRight')-held('A','ArrowLeft'),y=held('S','ArrowDown')-held('W','ArrowUp');
  if(walk.stick){x=walk.stick.x;y=walk.stick.y}
  if(x||y)walk.target=null;
  if(walk.target){
    x=walk.target[0]-heel[0];y=walk.target[1]-heel[1];
    const d=Math.hypot(x,y);
    if(d<3){walk.target=null;x=y=0}
    else{x/=Math.max(19,d);y/=Math.max(19,d)}
  }
  let force=Math.max(1,Math.hypot(x,y));
  if(fish.state!=='idle'){x=y=0;walk.target=null}
  if((x||y)&&gear.sit){gear.sit=false;buttons();audio.cue('fold')}
  rig.seat=clamp(rig.seat+(gear.sit?1:-1)*dt*1.58);
  gear.seat=ease(0,1,rig.seat);
  const speed=(126-walk.wet*25)*(1-ease(.06,.53,gear.seat))/force;
  walk.vx=approach(walk.vx,x*speed,x?12:20,dt);
  walk.vy=approach(walk.vy,y*speed,y?12:20,dt);
  const [nx,ny]=coastPoint(heel[0]+walk.vx*dt,heel[1]+walk.vy*dt);
  const dx=nx-heel[0],dy=ny-heel[1],dist=Math.hypot(dx,dy);
  heel[0]=nx;heel[1]=ny;
  walk.wet=ease(-8,25,shoreline(nx,ny));
  const pace=clamp(dist/dt/111);
  walk.pace=approach(walk.pace,pace,17,dt);
  walk.rest=pace>.12?0:walk.rest+dt;
  if(pace>.08){
    walk.dirX=dx/dist;walk.dirY=dy/dist
  }
  const face=fish.state!=='idle'||walk.rest>.42||gear.sit?1:
    walk.dirX<-.14?-1:walk.dirX>.14?1:walk.face;
  rig.dir+=clamp(face-rig.dir,-8.2*dt,8.2*dt);
  walk.face=rig.dir<0?-1:1;
  walk.turn=1-Math.abs(rig.dir);
  const prevStep=Math.floor(walk.phase/PI);
  walk.phase+=dist*PI/34;
  walk.travel+=dist;
  if(Math.floor(walk.phase/PI)!==prevStep){
    const side=prevStep%2?4:-4;
    stepAt(nx+walk.dirX*13-side*walk.dirY,ny+walk.dirY*9+side*walk.dirX)
  }
  for(let i=walk.marks.length-1;i>=0;i--){
    const p=walk.marks[i];p.a-=dt*(shoreline(p.x,p.y)>0?2.6:.033);
    if(p.a<=0)walk.marks.splice(i,1)
  }
  const zone=nx<141?0:nx>677?2:1;
  if(zone!==walk.zone){walk.zone=zone;notice(sites[zone],2.1)}
  // Damped tracking with room in front for the line.
  const tx=nx-v.w*(v.w/v.h<.86?.34:.412),ty=ny-v.h*(v.w/v.h<.86?.55:.634);
  v.x=approach(v.x,tx,4.2,dt);v.y=approach(v.y,ty,4.2,dt);
  if(Math.abs(v.x-tx)<.01)v.x=tx;
  if(Math.abs(v.y-ty)<.01)v.y=ty;
}
function poseStep(dt){
  const {state:st,age:a}=fish;
  const fighting=st==='fight',casting=st==='cast';
  const wind=st==='charge'?.17+fish.power*.83:casting?(fish.windup||0)*(1-ease(.02,.28,a)):0;
  const flick=casting?ease(.04,.235,a)*(1-ease(.235,.68,a)):0;
  const hook=fighting?ease(0,.13,a)*(1-ease(.15,.58,a)):0;
  const landing=st==='land'?sin(PI*clamp(a/.98)):0;
  const reel=fighting&&gear.down;
  const lift=hook*.86+landing*.85;
  const strain=fighting?.14+.72*fish.tension+.20*fish.tug:0;
  rig.aim=approach(rig.aim,aim,11,dt);
  rig.charge=approach(rig.charge,wind,20,dt);
  rig.cast=approach(rig.cast,flick,22,dt);
  rig.pull=approach(rig.pull,strain+(reel?.20:0),12,dt);
  rig.lift=approach(rig.lift,lift,22,dt);
  rig.brace=approach(rig.brace,+(fighting||casting||st==='charge'||st==='land'||gear.light),13,dt);
  rig.gesture=approach(rig.gesture,+['idle','wait'].includes(st),13,dt);
  rig.idle=approach(rig.idle,+(st==='idle'&&walk.pace<.1&&t-gesture.start>3.4),9,dt);
  rig.winding=approach(rig.winding,+reel,14,dt);
  rig.turns+=dt*(rig.winding*(12+6*(1-fish.tug)+(fish.boost?5:0))-(fighting?4*fish.tug:0));
  rig.lantern=approach(rig.lantern,+gear.light,14,dt);
  const bob=.035*sin(t*1.9)+.059*walk.pace*cos(walk.phase);
  const lean=walk.pace*.42+gear.seat*.16+.36*walk.turn;
  const angle=-.59+bob-lean-1.28*rig.charge+.54*rig.cast-.42*rig.pull-.67*rig.lift;
  rig.angle=approach(rig.angle,angle,22,dt);
  // Damped tip flex independent of rendering frequency.
  const flex=5+36*rig.pull+20*rig.lift+28*rig.cast-10*rig.charge;
  rig.flex+=((flex-rig.bend)*198-16*rig.flex)*dt;
  rig.bend+=rig.flex*dt;
}
function showTracks(){
  for(const p of walk.marks){
    ctx.save();ctx.globalAlpha=p.a;ctx.translate(p.x,p.y);ctx.rotate(p.angle);
    oval('#0b1529',-3,0,3,1.8);oval('#091427',2,0,3.6,2.1);
    box('#8993a775',-3,2,5,1);box('#be89709c',2,-2,2,1);ctx.restore()
  }
  if(walk.target){
    const [x,y]=walk.target;
    ring(x,y,10+1.5*sin(t*7),.8,'#f8d397');
    box('#ffddb0',x-1,y-1,2,2)
  }
}
