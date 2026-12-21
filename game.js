'use strict';
const tools=summer?{B:'打水漂',Z:'近景',H:'隐藏'}:{C:'抽烟',V:'冰可乐',B:'打水漂',R:'电台',F:'手电',X:'坐下',H:'隐藏'};
// A separate entry point for recording the same game without the smoking action.
if(new URLSearchParams(location.search).get('mode')==='cola')delete tools.C;
let pointer=null,cDown=-1,keys=new Set(),prev=0,frame=0;
gear.off=-10;
function perform(name){gesture.name=name;gesture.start=t}
function zoom(on){
  gear.close=on;
  if(summer){
    $('water').style.transformOrigin=(((v.w<=600?272:180)-v.x)/v.w*100)+'% '+((361-v.y)/v.h*100)+'%';
    $('water').classList.toggle('zoom',on);
    $('keyZ').setAttribute('aria-pressed',String(on));return
  }
  $('water').style.transformOrigin=((heel[0]-v.x)/v.w*100)+'% '+((heel[1]-64-v.y)/v.h*100)+'%';
  $('water').classList.toggle('zoom',on)
}
function hide(){
  gear.hide=!gear.hide;$('hud').hidden=gear.hide;$('restore').hidden=!gear.hide
}
function stub(){
  gear.off=t;gear.lit=-1;perform('stub');audio.cue('fold');notice('烟头收进了随身烟盒。',1.7);buttons()
}
function buttons(){
  const on={X:gear.sit,C:gear.lit>=0,R:gear.radio,F:gear.light};
  for(const key of Object.keys(tools)){
    const b=$('key'+key);b.classList.toggle('on',!!on[key]);b.setAttribute('aria-pressed',String(!!on[key]))
  }
  if(summer){$('keyZ').setAttribute('aria-pressed',String(!!gear.close));return}
  $('keyX').querySelector('em').textContent=gear.sit?'站起':'坐下';
  $('keyX').setAttribute('aria-label',gear.sit?'站起 X':'坐下 X')
}
function action(key){
  if(!tools[key]||dialog||fish.state==='handoff')return;
  audio.start();
  if(['C','V','B','X'].includes(key)&&['charge','cast','fight','land'].includes(fish.state))return;
  if(key==='H')return hide();
  if(key==='Z'){if(fish.state==='idle')zoom(!gear.close);return}
  if(key==='C'){
    if(gear.lit<0){
      gear.lit=t;gear.puff=t+.83;perform('C');audio.cue('light');
      notice('再按一次吸一口，长按熄灭',2.8)
    }else{gear.puff=t;audio.cue('puff')}
  }
  if(key==='V'){
    if(gesture.name==='V'&&!gesture.interrupted&&t-gesture.start<cola.end)return;
    perform('V');gesture.cue=0;gesture.interrupted=false
  }
  if(key==='B'&&stones.length===0){perform('B');settle();walk.rest=1;gesture.stone=true}
  if(key==='X'){gear.sit=!gear.sit;audio.cue('fold')}
  if(key==='F'){gear.light=!gear.light;audio.cue('switch');if(gear.light)notice('灯光会照出水下的鱼。',2)}
  if(key==='R'){
    gear.radio=(gear.radio+1)%4;audio.cue('radio');
    $('radioInfo').textContent=['','♫　FM 87.6　深夜钢琴','◌　FM 93.1　海岸气象','· · — ·　AM 217　无名信号'][gear.radio];
    if(gear.radio===2)notice(weather>.1?'海岸气象台　雨带经过，注意风浪。':'海岸气象台　东北风，浪高半米。',4);
    if(gear.radio===3){
      notice('……你也睡不着吗？',3.3);
      if(!echoes.active)echoes.next=Math.min(echoes.next,t+random(4,8))
    }
    if(!gear.radio)notice('关掉了收音机。',1.3)
  }
  buttons()
}
function beginC(){if(cDown<0)cDown=t}
function endC(){if(cDown>=0)action('C');cDown=-1}
function panelToggle(name){
  if(dialog){closeDialog();return}
  if(['land','handoff'].includes(fish.state))return;
  if(fish.state==='charge')reset();
  settle();keys.clear();cDown=-1;
  if(name==='help')help();else openBag()
}
function bind(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
  for(const [key,text] of Object.entries(tools)){
    const b=document.createElement('button');b.className='item';b.id='key'+key;
    b.append(icon(key));b.insertAdjacentHTML('beforeend','<kbd>'+key+'</kbd><em>'+text+'</em>');
    b.setAttribute('aria-label',text+' '+key);
    if(key==='C')b.setAttribute('aria-description','点烟或吸一口，长按熄灭');
    $('tools').append(b);
    if(key==='C'){
      b.onpointerdown=e=>{if(e.button===0){b.setPointerCapture(e.pointerId);audio.start();beginC()}};
      b.onpointerup=e=>{if(e.button===0)endC()};b.onpointercancel=()=>cDown=-1;
      b.onclick=e=>{if(e.detail===0)action('C')}
    }else b.onclick=()=>action(key);
  }
  $('restore').onclick=hide;
  $('sound').onclick=audio.toggle;
  // Browsers allow sound only after the first player input.
  document.addEventListener('pointerdown',audio.start,{once:true});
  $('bag').onclick=()=>panelToggle('bag');
  $('help').onclick=()=>panelToggle('help');
  $('fullscreen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{notice('请用浏览器的全屏功能。')}
  };
  $('modal').onclick=e=>{if(e.target===$('modal')&&dialog!=='catch')closeDialog()};
  const water=$('water');
  function world(e){
    const rect=water.getBoundingClientRect();
    let x=(e.clientX-rect.left)/rect.width*v.w+v.x-heel[0],y=(e.clientY-rect.top)/rect.height*v.h+v.y-heel[1];
    return [x+heel[0],y+heel[1]]
  }
  function point(e){
    const p=world(e),x=p[0]-heel[0],y=p[1]-heel[1];
    if(summer){
      if(y>35||x>50)aim=clamp(Math.atan2(y,x),.18,1.82)
      return
    }
    if(x>36||y<-65)aim=clamp(Math.atan2(y,Math.max(12,x)),-1.14,-.16)
  }
  water.onpointermove=point;
  water.onwheel=e=>{
    e.preventDefault();
    if(fish.state==='idle')zoom(e.deltaY<0)
  };
  water.onpointerdown=e=>{
    if(e.button!==0||pointer!==null||dialog)return;
    e.preventDefault();audio.start();
    const p=world(e);
    if(summer&&['idle','wait'].includes(fish.state)&&playKey(...p))return;
    if(!summer&&fish.state==='idle'&&ground(...p)>74&&shoreline(...p)<-5){goTo(...p);return}
    water.setPointerCapture(e.pointerId);pointer=e.pointerId;
    point(e);press()
  };
  water.onpointerup=e=>{if(e.pointerId===pointer){pointer=null;release()}};
  water.onpointercancel=()=>{pointer=null;if(fish.state==='charge')reset();gear.down=false};
  water.oncontextmenu=e=>{
    e.preventDefault();
    if(fish.state==='idle'){if(!summer)goTo(...world(e))}
    else if(!['land','handoff'].includes(fish.state))reset('收起了鱼线。')
  };
  const stick=$('stick');
  function steer(e){
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const m=Math.max(27,Math.hypot(x,y));
    walk.stick={id:e.pointerId,x:x/m,y:y/m};
    stick.firstChild.style.transform='translate('+x/m*25+'px,'+y/m*25+'px)'
  }
  stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);steer(e)};
  stick.onpointermove=e=>{if(walk.stick?.id===e.pointerId)steer(e)};
  stick.onlostpointercapture=()=>{walk.stick=null;stick.firstChild.style.transform=''};
  $('cancel').onclick=()=>{if(['wait','bite','fight','charge','cast'].includes(fish.state))reset('收起了鱼线。')};
  document.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.code.replace(/^Key/,'');
    if(['Tab','Space','Escape','Slash'].includes(key)||key.startsWith('Arrow')||tools[key])e.preventDefault();
    if(e.repeat||keys.has(key))return;
    keys.add(key);audio.start();
    if(dialog){
      if(['Escape','Tab'].includes(key))closeDialog();
      else if(dialog==='catch'&&['Enter','Space'].includes(key)){e.preventDefault();choose('keep')}
      return
    }
    if(key==='Escape'){
      walk.target=null;
      if(gear.hide)hide();else if(gear.close)zoom(false);else if(!['idle','land','handoff'].includes(fish.state))reset('收起了鱼线。')
    }else if(key==='Tab')panelToggle('bag');
    else if(key==='Slash')panelToggle('help');
    else if(key==='Z'&&fish.state==='idle')zoom(!gear.close);
    else if(key==='M')audio.toggle();
    else if(key==='Space')press();
    else if(key==='C'&&tools.C)beginC();
    else if(tools[key])action(key)
  };
  document.onkeyup=e=>{
    keys.delete(e.code.replace(/^Key/,''));
    if(e.code==='Space')release();
    if(e.code==='KeyC')endC()
  };
  window.onblur=()=>{keys.clear();settle();pointer=null;cDown=-1;gear.down=false;if(fish.state==='charge')reset()};
  document.onvisibilitychange=()=>{
    prev=0;
    if(document.hidden)audio.background();else if(t>0)audio.start()
  };
  window.onresize=()=>{
    resize();if(gear.close)zoom(true);
    if(dialog){
      paintGame(0)
    }
  }
}
function step(dt){
  t+=dt;
  if(cDown>=0&&t-cDown>.63&&gear.lit>=0){stub();cDown=-1}
  if(gear.lit>=0){
    if(t-gear.lit>46)stub();
    else if(t-gear.puff>7.6)gear.puff=t;
  }
  if(!summer)move(dt);
  const cycle=t%118;
  weather=ease(55,62,cycle)*ease(89,78,cycle);
  fishing(dt);stepCola();updateDelivery(dt);poseStep(dt);
  if(!summer)updateEcho();
  if(t>noticeEnd)$('notice').classList.remove('visible');
  const minutes=(summer?860:137)+Math.floor(t/18);
  const timestamp=String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  if($('clock').dataset.time!==timestamp){
    $('clock').dataset.time=timestamp;$('clock').textContent=timestamp
  }
}
let drawWater,drawCursor;
function paintGame(dt){
  if(summer){
    const pose=summerAngler();
    drawWater(v,t,pondActor);drawPond(pose);return
  }
  const pose=figure(t,dt);
  throwStone(pose);
  drawWater(v,t,sprite,pose);drawScene(pose)
}
function throwStone(pose){
  if(gesture.name==='B'&&gesture.stone&&t-gesture.start>=.73){
    gesture.stone=false;stone(pose.free)
  }
}
function tick(ms){
  if(!prev)prev=ms;
  const dt=clamp((ms-prev)/1000,0,.1);
  prev=ms;
  if(!dialog&&!document.hidden){
    let left=dt;
    while(left>0){
      const h=Math.min(left,1/90);step(h);left-=h;
      if(dialog)break;
    }
    opening();hint();
    paintGame(dt);
    frame++
  }
  if(!document.hidden){audio.update();drawCursor(ms)}
  requestAnimationFrame(tick)
}
try{
  if(summer)startSummer();
  const surface=summer?createPond:createSea;
  drawWater=surface($('sea'));
  if(!drawWater)throw new Error('WebGL 2 is unavailable');
  resize();bind();drawCursor=bindCatCursor();buttons();save();hint();
  opening();
  $('sea').addEventListener('webglcontextlost',e=>{e.preventDefault();$('failure').hidden=false});
  $('sea').addEventListener('webglcontextrestored',()=>{drawWater=surface($('sea'));$('failure').hidden=!!drawWater});
  requestAnimationFrame(tick)
}catch(err){$('failure').hidden=false;console.error(err)}
