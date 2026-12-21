'use strict';
const species=(summer?[
  ['杏叶金鱼',7,.15,12,24,.012,'#bb5125','#f59a23','#fff3be','一片杏叶落进池里，又摇着尾巴游走了。'],
  ['红白锦鲤',9,.44,27,44,.017,'#cf4719','#f87323','#fff7d8','像一封夏天寄来的信，带着几枚朱红的邮戳。'],
  ['昭和三色',8,.57,23,46,.015,'#2f4640','#e9582b','#faf1ce','黑、白、朱红，悄悄穿过琴音。'],
  ['黄金锦鲤',9,.18,26,48,.014,'#b27113','#f7b720','#ffed7e','一小束阳光在手心里晃。'],
  ['浅黄锦鲤',8,.59,28,63,.012,'#314f61','#7797a1','#ffd5a3','蓝灰色的网纹，一格一格像池底的键。'],
  ['白写',8,.2,22,49,.016,'#293c41','#cedacd','#fffcec','影子一动，白色的尾鳍就露了出来。'],
  ['丹顶锦鲤',10,.06,32,59,.016,'#cc441d','#ffe9d0','#fff9ee','圆圆的朱砂印，刚好和浮漂一样红。'],
  ['遗失的发条表',0,0,0,0,0,'#896440','#db9a48','#ffea95','时针刚好走到夏日午后。']
]:[
  ['银鳞沙梭',5,.12,14,26,.011,'#3e6384','#88b7c6','#deeadf','银白的鳞片沾了一点月光。'],
  ['赤鳍鲷',10,.22,17,37,.019,'#97414e','#ee7962','#ffcb97','鳍尖的红色，像海面熄灭前的晚霞。'],
  ['青花鲭',7,.65,24,44,.012,'#294459','#4099a7','#dbdfc6','蓝绿色的背纹，像一张小小的潮汐图。'],
  ['金线鲷',8,.08,19,39,.017,'#c16a40','#edab55','#fce6b1','翻过身时，侧线闪出细细的金光。'],
  ['花鲈',8,.31,32,68,.013,'#374868','#8791b3','#cbd4de','吃饵很轻，跃出水面时却溅了一身水。'],
  ['夜光鳀',5,.21,8,17,.01,'#2562a4','#45e2db','#c0ffee','掌心亮起了一道极小的潮水。'],
  ['月影鲳',12,.06,23,47,.021,'#69477c','#b392cf','#ffe1ed','传说只在凌晨两点的海面露一次脸。'],
  ['停摆的怀表',0,0,0,0,0,'#8b5635','#d09352','#ffe294','表针停在 02:17。背面刻着你的名字。']
]).map(([name,height,stripe,min,max,weight,...rest],id)=>({id,name,height,stripe,min,max,weight,cols:rest.slice(0,3),story:rest[3],relic:!height}));

const saveKey=summer?'keypond.journal.1':'indigo.0217.journal.1';
let journal={seen:{},kept:[],total:0,fed:0};
try {
  const data=JSON.parse(localStorage.getItem(saveKey));
  if(data&&data.seen&&Array.isArray(data.kept))journal=data;
}catch{}
function save(){
  $('count').textContent=journal.kept.length;
  try{localStorage.setItem(saveKey,JSON.stringify(journal))}catch{}
}

const fish={state:'idle',age:0,power:0,progress:0,tension:0,tip:[512,330],pos:[0,0],tug:0};
const gear={sit:false,seat:0,lit:-1,puff:-10,light:false,radio:0,down:false,hide:false};
const gesture={name:'',start:-20};
const v={x:0,y:0,w:1,h:1},lamp=[195,537];
let t=0,weather=0,aim=-.45,dialog='',noticeEnd=0;
const catArrival=3;
const random=(lo,hi)=>mix(lo,hi,Math.random());
const touch=matchMedia('(pointer: coarse)').matches;
function notice(text,duration=2.7){
  $('notice').textContent=text;$('notice').classList.add('visible');
  noticeEnd=t+duration;
}
function transition(state){
  fish.state=state;fish.age=0;
  if(state==='idle'){gear.down=false;fish.power=0}
}
function reset(reason){
  if(!['charge','idle'].includes(fish.state)){
    fish.retract={at:t,from:fish.pos.slice()};
    splash(...fish.pos,8)
  }
  transition('idle');fish.power=0;
  if(summer)fish.swimAgain=t;
  if(reason)notice(reason);
}
// A projection of the float's landing point. The minimum throw clears the lip
// of the surf even if the player has moved away from the water.
function destination(power,direction=aim){
  if(summer){
    const range=146+power*clamp(v.h*.18,111,160);
    return [Math.min(v.x+v.w-40,heel[0]+cos(direction)*range),
      Math.min(v.y+v.h*.836,heel[1]+sin(direction)*range)]
  }
  const r=clamp(v.w/1050,.58,1.22);
  const min=Math.max(196*r,ground(...heel)+108);
  const range=min+power*clamp(313*r,143,375);
  const x=Math.min(v.x+v.w-45,heel[0]+range*cos(direction));
  const y=Math.max(v.y+v.h*.176,Math.min(heel[1]-Math.max(82,-range*sin(direction)),.79*x+42));
  return [x,y];
}
function shoal(){
  const power=[.40,.62,.79][walk.zone]+.056*sin(t*.56);
  const dir=summer?.825+.087*sin(.52*t):[-.69,-.41,-.28][walk.zone]+.044*cos(t*.7);
  const center=destination(power,dir);
  const radius=clamp(v.w*.056,38,63);
  // The water marker is foreshortened. Test against that same ellipse.
  function inside(value){
    const [x,y]=destination(value);
    return Math.hypot(x-center[0],(y-center[1])/.56)<radius;
  }
  let low=1,high=0;
  if(fish.state==='charge')for(let i=0;i<=60;i++)if(inside(i/60)){
    low=Math.min(low,i/60);high=i/60
  }
  const hit=inside(fish.power);
  if(hit){low=Math.min(low,fish.power);high=Math.max(high,fish.power)}
  return {center,radius,dir,hit,low,high}
}
function press(){
  if(dialog||gear.down)return;
  gear.down=true;
  if(fish.state==='idle'){
    fish.retract=null;settle();walk.face=1;
    if(gear.close)zoom(false);
    transition('charge');fish.power=0;fish.tug=0;fish.bonus=false;fish.perfect=false;
    $('notice').classList.remove('visible');
  }else if(fish.state==='wait'){
    reset('提早了，等浮漂完全沉下去。');audio.cue('splash')
  }else if(fish.state==='bite'){
    fish.perfect=fish.age<.62;
    if(fish.perfect)audio.cue('perfect');
    transition('fight');
    Object.assign(fish,{progress:fish.perfect?.125:0,tension:fish.perfect?.14:.24,loose:0,tug:0,
      home:fish.pos.slice(),beat:0,runStart:1.45,runDuration:.88,side:Math.random()>.5?1:-1,
      velocity:0,drift:0,alarm:false,spool:0,rushes:0,warn:false,easeOff:false});
    fish.band={from:random(.32,.54),half:random(.112,.136),end:0};
    tensionBand();
    splash(...fish.pos,21);audio.cue('hook');
  }
}
function release(){
  gear.down=false;
  if(fish.state==='charge'){
    fish.windup=rig.charge;fish.bonus=shoal().hit;
    transition('cast');
    fish.from=fish.tip.slice();fish.goal=destination(fish.power);
    fish.pos=fish.tip.slice();fish.dist=Math.hypot(fish.goal[0]-heel[0],fish.goal[1]-heel[1])/18;
    audio.cue('cast')
  }
}
function pickCatch(){
  // Each stretch has a different pool. Long casts and feeding schools add chances
  // for the rarer catches without locking the rest of the coast out.
  if(summer)walk.zone=fish.power<.34?0:fish.power>.73?2:1;
  const deep=fish.power>.63;
  const options=[[0,0,2,3,3,4,1,7],[0,0,1,1,2,2,3,4],[5,5,2,3,4,6,1,0]][walk.zone];
  options.push(...(deep?[4,4,5,6,7]:[0,1,3]));
  if(fish.bonus)options.push(...[[3,4,7],[2,4,5],[5,6,6]][walk.zone]);
  const id=journal.total===0?1:options[Math.floor(Math.random()*options.length)];
  const f=species[id],cm=+random(f.min+(f.max-f.min)*(fish.bonus?.28:0),f.max).toFixed(1);
  return {id,cm,grams:Math.max(1,Math.round(cm**3*f.weight*random(.9,1.1))),site:walk.zone}
}
// Drift between random targets without ever entering the red part of the reel.
function tensionBand(){
  const b=fish.band,a=fish.age;
  if(a>=b.end){
    b.from=b.to??b.from;
    b.to=b.from>.435?random(.306,.397):random(.477,.565);
    b.start=a;b.end=a+random(1.6,2.65);
  }
  const center=mix(b.from,b.to,ease(b.start,b.end,a));
  b.low=center-b.half;b.high=center+b.half;
  fish.inZone=fish.tension>=b.low&&fish.tension<=b.high;
  fish.boost=gear.down&&fish.inZone;
}
function updateFight(dt){
  const a=fish.age,f=species[fish.catch.id],distance=fish.dist;
  const force=clamp(.16+fish.catch.cm/102+([2,5].includes(f.id)?.2:0));
  const burst=fish.runDuration;
  const since=a-fish.runStart;
  fish.warn=!f.relic&&since>-.56&&since<0;
  if(fish.warn&&!fish.alarm){
    fish.alarm=true;ringCue(...fish.pos);audio.cue('dash')
  }
  // A lateral run builds tension even if the angler stops winding.
  fish.tug=f.relic?0:ease(-.1,.2,since)*ease(burst,burst*.55,since);
  if(since>burst+.1){
    fish.runStart=a+random(1.04,1.87)+(1-force)*.35;
    fish.runDuration=random(.62,1.08)+force*.18;
    fish.side=-fish.side;fish.rushes++;fish.alarm=false
  }
  const tug=fish.tug;
  const strain=gear.down?.19+force*.09+tug*(.49+.20*force):-.58+tug*.50;
  fish.tension=clamp(fish.tension+strain*dt);
  tensionBand();
  if(fish.tension>=.73||tug>.45)fish.easeOff=true;
  else if((fish.tension<.55||fish.inZone)&&tug<.24)fish.easeOff=false;
  fish.loose=fish.tension<.04&&!gear.down?fish.loose+dt:0;
  const winding=(gear.down?(fish.boost?1.5:1)*(.25-.056*force)*(1-.86*tug):-.009-.063*tug);
  fish.progress=clamp(fish.progress+winding*dt);
  const u=fish.progress;
  const desired=fish.side*(tug*(48+34*force)+12*sin(a*4.3));
  fish.velocity+=((desired-fish.drift)*29-8.3*fish.velocity)*dt;
  fish.drift+=fish.velocity*dt;
  const drift=fish.drift*(1-u)*clamp(distance/18,.5,1);
  const endX=heel[0]+57,endY=summer?heel[1]+99:Math.min(heel[1]-20,.79*endX+76);
  const x=mix(fish.home[0],endX,u)+drift*.56;
  const y=mix(fish.home[1],endY,u)+drift*.77+sin(8*a)*3;
  const target=[clamp(x,heel[0]+23,v.x+v.w-34),Math.max(y,v.y+76)];
  if(summer){
    target[0]=clamp(mix(fish.home[0],endX,u)+drift*.89,v.x+30,v.x+v.w-38);
    target[1]=clamp(mix(fish.home[1],endY,u)-drift*.35+sin(8*a)*3,pondEdge(target[0])+63,v.y+v.h*.87)
  }
  fish.pos=fish.pos.map((p,i)=>approach(p,target[i],14,dt));
  if(a>fish.beat){
    fish.beat=a+random(.15,.32)-tug*.08;
    splash(...fish.pos,tug>.27?9:2);
  }
  if(gear.down&&a>fish.spool){fish.spool=a+(fish.boost?.105:.155)+.05*tug;audio.cue('reel')}
  if(fish.tension>=1||fish.loose>3.8){
    audio.cue('snap');reset(fish.tension>=1?'断线了。鱼冲刺时先松手。':'鱼线太松，脱钩了。')
  }else if(u>=1){
    if(summer)fish.swimAgain=t+.63;
    gear.down=false;fish.home=fish.pos.slice();transition('land');splash(...fish.pos,25);audio.cue('land')
  }
}
function ringCue(x,y){
  rings.push({x,y,start:t,r:46});
}
function fishing(dt){
  fish.age+=dt;
  const a=fish.age;
  if(fish.state==='charge'){
    const steer=Number(keys.has('ArrowDown')||keys.has('S'))-Number(keys.has('ArrowUp')||keys.has('W'));
    if(summer)aim=clamp(aim+dt*(steer+Number(keys.has('A')||keys.has('ArrowLeft'))-Number(keys.has('D')||keys.has('ArrowRight'))),.18,1.82);
    else aim=clamp(aim+steer*dt*.83,-1.14,-.16);
    fish.power=a<1.32?ease(0,1.32,a):.55+.45*cos((a-1.32)*2.34);
  }else if(fish.state==='cast'){
    const u=clamp((a-.215)/(.49+fish.power*.265));
    if(u===0)fish.from=[fish.tip[0]-5,fish.tip[1]+38];
    const [x,y]=fish.from;
    const flight=1-(1-u)**1.22;
    fish.pos=[mix(x,fish.goal[0],flight),mix(y,fish.goal[1],u)-u*(1-u)*(290+180*fish.power)];
    if(u>=1){
      splash(...fish.pos,17);audio.cue('splash');transition('wait');
      fish.wait=fish.bonus?random(2.7,3.85):random(4.1,6.85);
      fish.nibble=0;fish.dip=0;fish.catch=pickCatch();
      if(fish.bonus)audio.cue('perfect')
    }
  }else if(fish.state==='wait'){
    const before=fish.wait-a;
    const pulse=1.69-before;
    if(pulse>0&&!fish.nibble){
      fish.nibble=a;ringCue(...fish.pos);audio.cue('tap')
    }
    fish.dip=0;
    if(pulse>0){
      fish.dip=(.46+.19*sin(pulse*4))*Math.max(0,sin(pulse*9.3))*ease(1.56,1.38,pulse);
    }
    fish.pos=[fish.goal[0]+sin(t*1.14)*5+fish.dip*6,fish.goal[1]+sin(t*3)*2+fish.dip*6];
    if(before<=0){
      transition('bite');splash(...fish.pos,14);audio.cue('bite')
    }
  }else if(fish.state==='bite'){
    fish.pos[0]+=dt*9;fish.pos[1]+=dt*3;
    if(a>2.25)reset('鱼饵被叼走了。下次看到浮漂下沉就提竿。')
  }else if(fish.state==='fight')updateFight(dt);
  else if(fish.state==='land'){
    const u=clamp(a/.98),[x,y]=carriedFish();
    fish.pos=[mix(fish.home[0],x,ease(0,1,u))+28*sin(PI*u),mix(fish.home[1],y,u)-84*sin(PI*u)];
    if(a>1.13)showCatch(fish.catch)
  }
}
