'use strict';
// The fish, the free hand and the cat all use one clock and the same contact points.
const creel={lift:0,hit:-5},kitten={x:-145,y:609,speed:0,meal:-8};
let delivery=null;
const fishSize=item=>clamp(29+item.cm*.51,36,64);
const grip=()=>[28,-68+25*gear.seat];
const carriedFish=()=>[heel[0]+28,heel[1]-60+25*gear.seat];
const basketBase=()=>{
  const k=creel.lift;
  return [heel[0]+mix(-64,-25*rig.dir,k),heel[1]+mix(13,-33+2*sin(walk.phase*2),k)]
};
function tossPose(a,dir){
  const wind=ease(.02,.26,a),swing=ease(.25,.6,a);
  const [x,y]=grip();
  return [x-dir*8*wind+(dir<0?-68:21)*swing,
    y+9*wind-17*swing+ease(.6,.91,a)*18]
}
function handling(){
  const landing=fish.state==='land';
  if(!delivery&&!landing)return {weight:0,lean:0,turn:0,look:0};
  if(landing){
    const a=fish.age;
    return {weight:ease(.47,.94,a),hand:grip(),lean:4*sin(PI*clamp(a/1.1)),turn:0,
      look:-14*sin(PI*clamp(a/.91))+12*ease(.54,1,a)}
  }
  const {dir,toss,bag}=delivery,a=t-toss;
  const weight=ease(.97,.63,a)*(bag?ease(-.36,-.02,a):1);
  const follow=ease(.19,.6,a)*ease(1.25,.64,a);
  const turn=dir<0?ease(.14,.51,a)*ease(1.69,1.27,a):0;
  return {hand:tossPose(a,dir),weight,lean:dir*7*follow,turn,
    look:weight*12-17*follow+16*ease(.65,1.2,a)*ease(1.71,1.26,a)}
}
function sendFish(item,what,bag){
  const [x,y]=heel;
  const dir=what==='free'?1:-1;
  const toss=t+(bag?.39:0),releaseAt=toss+.6;
  const impact=releaseAt+({keep:.64,feed:.71,free:.78})[what];
  const shore=[x+Math.min(172,v.w*.26),Math.min(y-69,.79*(x+100)+50)];
  const perch=[x-127,y+17];
  delivery={item,what,bag,dir,start:t,toss,releaseAt,impact,perch,
    origin:null,shore,landed:false,catStart:[kitten.x,kitten.y]};
  if(what==='feed')kitten.meal=impact;
  if(gear.close)zoom(false);
  settle();transition('handoff')
}
function updateDelivery(dt){
  const f=delivery;
  const lift=walk.pace>.16&&fish.state==='idle'?1:0;
  creel.lift=approach(creel.lift,lift,10,dt);
  const [x,y]=heel;
  const age=t-kitten.meal;
  if(f?.what==='feed'){
    const u=ease(f.start,f.impact-.41,t);
    kitten.x=mix(f.catStart[0],f.perch[0],u);
    kitten.y=mix(f.catStart[1],f.perch[1],u);
    kitten.speed=sin(PI*u)*clamp(Math.hypot(f.catStart[0]-kitten.x,f.catStart[1]-kitten.y)/32)
  }else if(age>2.1&&t>catArrival){
    const [dx,dy]=[x-120-kitten.x,y+23-kitten.y];
    const distance=Math.hypot(dx,dy);
    // Follow at a distance, including when the camp has left the frame.
    kitten.speed=approach(kitten.speed,ease(24,100,distance),8,dt);
    const u=Math.min(1,dt*164*kitten.speed/Math.max(1,distance));
    kitten.x+=dx*u;kitten.y+=dy*u
  }
  if(!f)return;
  if(!f.origin&&t>=f.releaseAt){
    const [hx,hy]=tossPose(.6,f.dir);
    f.origin=[x+hx,y+hy+8]
  }
  const after=t-f.impact;
  if(after>=0&&!f.landed){
    f.landed=true;
    if(f.what==='keep'){
      creel.hit=t;notice('已收进鱼篓',1.6);audio.cue('basket');
      $('bag').animate([{transform:'scale(1)'},{transform:'scale(1.13)',color:'#ffcf87'},{transform:'scale(1)'}],330)
    }else if(f.what==='free'){
      splash(...f.shore,20);audio.cue('splash');notice('它摆了摆尾巴，游回了海里。')
    }else{audio.cue('cat');notice('小猫在半空中接住了鱼。')}
  }
  if(after>(f.what==='feed'?.53:.18)&&fish.state==='handoff')transition('idle');
  if(after>1.25)delivery=null
}
function drawBasket(){
  const [x,y]=basketBase(),k=creel.lift,a=t-creel.hit;
  const wobble=Math.exp(-8*a)*sin(a*32);
  const open=delivery?.what==='keep'?ease(-.63,-.22,t-delivery.impact)*ease(.37,.12,t-delivery.impact):0;
  ctx.save();
  oval('#060e2099',x,heel[1]+14,23-8*k,4-k*2);
  if(k>.03){
    ctx.globalAlpha=k;
    line('#392634',3,[x-9,y-23],[heel[0]-rig.dir*5,heel[1]-87],[x+9,y-23]);
    line('#ba7352',1,[x-8,y-23],[heel[0]-rig.dir*5,heel[1]-87],[x+9,y-23]);
    ctx.globalAlpha=1
  }
  ctx.translate(x,y);ctx.rotate(.19*wobble+.09*k*sin(walk.phase));
  ctx.scale(1+.16*wobble-.14*k,1-.2*wobble-.14*k);
  ctx.drawImage(icon('basket'),-21,-37,42,42);
  if(open>0){
    oval('#120f20',0,-21,16,5*open);
    line('#ffbf79',1.6,[-17,-21],[-11,-21+4*open],[11,-21+4*open],[17,-21])
  }
  glow(-6,-14,26,'#ffb66538');
  if(a<.53){
    for(let i=0;i<9;i++){
      ctx.globalAlpha=1-a/.53;
      const px=(i%2?1:-1)*(9+i*8*a),py=-16-(50+i*9)*a+204*a*a;
      box(i%2?'#ffe19a':'#da8053',px,py,2,3)
    }
  }
  ctx.restore()
}
function catMotion(){
  const a=t-kitten.meal;
  const jump=clamp(1-(a/.36)**2);
  const crouch=ease(-.59,-.39,a)*ease(-.25,-.38,a)+.66*ease(.25,.38,a)*ease(.58,.38,a);
  const chew=ease(.34,.73,a)*ease(2.04,1.65,a);
  const headX=5*chew+2*jump;
  const headY=chew*(12+1.8*sin(t*18))+kitten.speed*2*sin(t*16)+sin(t*3)*.54-2*jump;
  const sx=1+.18*crouch,sy=1-.28*crouch+.14*jump;
  const x=kitten.x+13*jump,y=kitten.y-62*jump;
  return {x,y,sx,sy,jump,chew,headX,headY,mouth:[x+(16+headX)*sx,y+(headY-19)*sy]}
}
function showFish(item,x,y,size,angle,flip=1){
  ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.rotate(angle);
  const art=caughtSprite(item,false);
  const h=size*32/60;
  if(species[item.id].relic)ctx.drawImage(art,-size/2,-h/2,size,h);
  else{
    // Tail flicks while the head stays at the hand or the cat's muzzle.
    ctx.translate(-size/2,-h/2);
    ctx.drawImage(art,0,0,40,32,0,0,size*2/3,h);
    ctx.translate(size*2/3,h/2);ctx.rotate(.28*sin(t*26));
    ctx.drawImage(art,39,0,21,32,-size/60,-h/2,size*.35,h)
  }
  ctx.restore()
}
function handoffFish(){
  const f=delivery;
  if(!f)return;
  const {item,dir,what,impact,toss,releaseAt,origin}=f;
  const a=t-toss,after=t-impact,u=clamp((t-releaseAt)/(impact-releaseAt));
  const [bx,by]=basketBase();
  let x,y,angle=1.32,size=fishSize(item);
  ctx.save();
  if(a<0){
    const k=ease(f.start,toss,t);
    [x,y]=carriedFish();
    x=mix(bx,x,k);y=mix(by-19,y,k)-38*sin(PI*k);size*=.6+.4*k
  }else if(t<releaseAt){
    const hand=tossPose(a,dir);
    x=heel[0]+hand[0];y=heel[1]+hand[1]+8;
    angle+=.34*sin(a*11)*sin(PI*a/.6);
  }else{
    [x,y]=origin;
    const feed=what==='feed',keep=what==='keep';
    const mouth=catMotion().mouth;
    // The cat reaches its apex at the exact contact frame, then carries the fish down.
    const aim=keep?[bx,by-13]:feed?[f.perch[0]+31,f.perch[1]-69]:f.shore;
    const arc=keep?59:feed?78:54;
    x=mix(x,aim[0],u);y=mix(y,aim[1],u)-4*arc*u*(1-u);
    const contact=ease(.87,1,u);
    if(feed){
      x=mix(x,mouth[0],contact);y=mix(y,mouth[1],contact);
      size*=1-.38*u-.62*ease(.42,.92,after);
      angle=1.32*(1-u)-TAU*ease(0,.94,u)+.15*sin(after*19)*u
    }else if(keep){
      size*=1-.42*u-.58*ease(.91,1,u);
      angle+=TAU*u;
      ctx.beginPath();ctx.rect(v.x,v.y,v.w,by-18-v.y);ctx.clip()
    }else{
      x+=Math.max(0,after)*117;y-=Math.max(0,after)*46;
      angle=1.32+1.38*u+.7*sin(PI*u)+.37*sin(after*13)*u;
      ctx.globalAlpha=1-ease(0,1.2,after)
    }
  }
  if(size>1)showFish(item,x,y,size,angle);
  ctx.restore()
}
