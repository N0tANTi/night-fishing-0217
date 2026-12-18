'use strict';
const species=[
  ['银鳞沙梭',5,.12,14,26,.011,'#3e6384','#88b7c6','#deeadf','银白的鳞片沾了一点月光。'],
  ['赤鳍鲷',10,.22,17,37,.019,'#97414e','#ee7962','#ffcb97','鳍尖的红色，像海面熄灭前的晚霞。'],
  ['青花鲭',7,.65,24,44,.012,'#294459','#4099a7','#dbdfc6','蓝绿色的背纹，像一张小小的潮汐图。'],
  ['金线鲷',8,.08,19,39,.017,'#c16a40','#edab55','#fce6b1','翻过身时，侧线闪出细细的金光。'],
  ['花鲈',8,.31,32,68,.013,'#374868','#8791b3','#cbd4de','吃饵很轻，跃出水面时却溅了一身水。'],
  ['夜光鳀',5,.21,8,17,.01,'#2562a4','#45e2db','#c0ffee','掌心亮起了一道极小的潮水。'],
  ['月影鲳',12,.06,23,47,.021,'#69477c','#b392cf','#ffe1ed','传说只在凌晨两点的海面露一次脸。'],
  ['停摆的怀表',0,0,0,0,0,'#8b5635','#d09352','#ffe294','表针停在 02:17。背面刻着你的名字。']
].map(([name,height,stripe,min,max,weight,...rest],id)=>({id,name,height,stripe,min,max,weight,cols:rest.slice(0,3),story:rest[3],relic:!height}));

const saveKey='indigo.0217.journal.1';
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
let catMeal=-50,catArrival=3;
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
  if(!['charge','idle'].includes(fish.state))splash(...fish.pos,8);
  transition('idle');fish.power=0;
  if(reason)notice(reason);
}
function destination(power){
  // Leave enough space around the float for its wake and the bite cue.
  const r=clamp(v.w/1050,.58,1.22), range=(254+276*power)*r;
  const h=Math.min(heel[1]-v.y-90,range*(-sin(aim)));
  return [Math.min(v.x+v.w-41,heel[0]+range*cos(aim)),heel[1]-Math.max(78,h)];
}
function press(){
  if(dialog||gear.down)return;
  gear.down=true;
  if(fish.state==='idle'){
    if(gear.close)zoom(false);
    transition('charge');fish.power=0;$('notice').classList.remove('visible');
  }else if(fish.state==='wait'){
    reset('收回了空钩。等浮漂完全沉下去再提竿。');audio.cue('splash')
  }else if(fish.state==='bite'){
    transition('fight');fish.progress=0;fish.tension=.22;fish.loose=0;fish.tug=0;
    fish.home=fish.pos.slice();fish.beat=0;
    splash(...fish.pos,21);audio.cue('hook');
  }
}
function release(){
  gear.down=false;
  if(fish.state==='charge'){
    transition('cast');
    fish.from=fish.tip.slice();fish.goal=destination(fish.power);
    audio.cue('cast')
  }
}
function pickCatch(){
  const deep=fish.power>.62;
  const near=fish.power<.32;
  const options=deep?[2,3,4,4,5,6,7,1]:near?[0,0,0,1,1,2,5,7]:[0,1,2,2,3,4,5,6];
  const id=journal.total===0?1:options[Math.floor(Math.random()*options.length)];
  const f=species[id],cm=+random(f.min,f.max).toFixed(1);
  return {id,cm,grams:Math.max(1,Math.round(cm**3*f.weight*random(.9,1.1)))};
}
function fishing(dt){
  fish.age+=dt;
  const a=fish.age;
  if(fish.state==='charge'){
    fish.power=Math.min(1,a/1.08);
  }else if(fish.state==='cast'){
    const u=clamp((a-.23)/.61);
    if(u===0)fish.from=fish.tip.slice();
    fish.pos=u===0?fish.tip.slice():[mix(fish.from[0],fish.goal[0],u),mix(fish.from[1],fish.goal[1],u)-sin(u*PI)*116];
    if(u>=1){
      splash(...fish.pos,16);audio.cue('splash');transition('wait');
      fish.wait=random(3.5,6.4);fish.nibble=0;
      fish.catch=pickCatch();
    }
  }else if(fish.state==='wait'){
    fish.pos=[fish.goal[0]+sin(t*1.2)*6,fish.goal[1]+sin(t*3)*1.6];
    if(a>fish.wait-1.45&&!fish.nibble){
      fish.nibble=a;splash(...fish.pos,4);audio.cue('tap')
    }
    if(fish.nibble)fish.pos[1]+=5* Math.max(0,sin((a-fish.nibble)*15))*ease(.85,0,a-fish.nibble);
    if(a>=fish.wait){
      transition('bite');splash(...fish.pos,16);audio.cue('bite')
    }
  }else if(fish.state==='bite'){
    fish.pos[1]+=dt*3;
    if(a>2.25)reset('鱼饵被叼走了。下次看到浮漂下沉就提竿。')
  }else if(fish.state==='fight'){
    const hard=fish.catch.id>=4;
    fish.tug=ease(.13,.75,sin(a*3.15-1.5));
    const speed=gear.down?(.227+fish.tug*(hard?.38:.28)):(-.64+fish.tug*.25);
    fish.tension=clamp(fish.tension+speed*dt);
    fish.loose=fish.tension<.04&&!gear.down?fish.loose+dt:0;
    fish.progress=clamp(fish.progress+(gear.down?(.22-fish.tug*.081)*(hard?.83:1):-.032)*dt);
    const u=fish.progress;
    fish.pos=[mix(fish.home[0],heel[0]+43,u)+sin(t*5)*(6+9*fish.tug)*(1-u),
              mix(fish.home[1],heel[1]-12,u)+cos(t*7)*4];
    if(a>fish.beat){
      fish.beat=a+random(.19,.38);splash(...fish.pos,fish.tug>.3?7:2);
      if(gear.down)audio.cue('reel');
    }
    if(fish.tension>=1||fish.loose>3.8){
      audio.cue('snap');reset(fish.tension>=1?'鱼线断了。张力变红时记得松手。':'线松得太久，鱼脱钩了。')
    }else if(u>=1){
      gear.down=false;transition('land');splash(...fish.pos,22);audio.cue('land')
    }
  }else if(fish.state==='land'&&a>.52){
    transition('idle');showCatch(fish.catch)
  }
}
function hint(){
  let text='',bar=false,value=0,red=false;
  const st=fish.state;
  const label=touch?'屏幕':'左键';
  if(st==='idle')text='按住'+label+'蓄力，松开抛竿';
  if(st==='charge'){bar=true;value=fish.power;text='松开抛竿';}
  if(st==='cast')text='抛竿中…';
  if(st==='wait')text=fish.nibble?'浮漂轻晃，先别急…':'等待浮漂沉下去';
  if(st==='bite')text=touch?'上钩了！点屏幕提竿':'上钩了！按左键提竿';
  if(st==='land')text='钓到了！';
  if(st==='fight'){
    bar=true;value=fish.tension;red=value>.72;
    text=red?'松手，降低张力！':fish.loose>1?'线太松，按住收线！':gear.down?'收线中，变红就松手':'按住收线，变红就松手';
  }
  if($('instruction').textContent!==text)$('instruction').textContent=text;
  $('hint').classList.toggle('alert',st==='bite'||red||st==='land');
  $('gauge').hidden=!bar;
  if(bar){
    const info=st==='charge'?['蓄力',Math.round(value*100)+'%']:['鱼线张力','已收线 '+Math.floor(fish.progress*100)+'%'];
    const s='<span>'+info[0]+'</span><span>'+info[1]+'</span>';
    if($('stats').innerHTML!==s)$('stats').innerHTML=s;
    $('fill').style.width=value*100+'%';
    $('fill').style.background=red?'#ff7757':st==='charge'?'#ffda8e':'#86ebd4';
    $('rail').classList.toggle('line',st==='fight')
  }
}
function details(item){
  return species[item.id].relic?'02:17 AM':item.cm.toFixed(1)+' cm　'+(item.grams>=1000?(item.grams/1000).toFixed(2)+' kg':item.grams+' g')
}
function modal(kind,html){
  gear.down=false;dialog=kind;
  $('modal').hidden=false;$('panel').innerHTML=html;$('panel').scrollTop=0;$('panel').focus();
  $('panel').querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>choose(b.dataset.do));
  if(kind!=='catch')$('panel').querySelector('[data-close]').onclick=closeDialog;
}
function closeDialog(){
  if(dialog==='catch'){choose('keep');return}
  dialog='';$('modal').hidden=true;gear.down=false;
}
function choose(action){
  if(action==='close')return closeDialog();
  const [what,num]=action.split(':');
  const item=dialog==='catch'?fish.catch:journal.kept.splice(+num,1)[0];
  if(what==='keep'){journal.kept.push(item);notice('已收进鱼篓');audio.cue('tap')}
  if(what==='free'){splash(heel[0]+85,heel[1]-52,16);notice('它摆了摆尾巴，游回了海里。');audio.cue('splash')}
  if(what==='feed'){catMeal=t;catArrival=-10;journal.fed++;notice('小猫收下了你的礼物。');audio.cue('cat')}
  save();
  dialog='';closeDialog()
}
const bar=title=>'<div class="panelbar"><h2>'+title+'</h2><button data-close aria-label="关闭">×</button></div>';
function showCatch(item){
  const f=species[item.id],fresh=!journal.seen[f.id];
  journal.total++;journal.seen[f.id]=Math.max(journal.seen[f.id]||0,item.cm||1);save();
  modal('catch','<div class="catch"><div class="badge">'+(fresh?'✦　首次发现　✦':'✦　新收获　✦')+
    '</div><div id="portrait"></div><h3>'+f.name+'</h3><strong>'+details(item)+'</strong><p>'+f.story+
    '</p></div><div class="actions"><button class="primary" data-do="keep">'+(f.relic?'收藏':'放入鱼篓')+
    '</button>'+(f.relic?'':'<button data-do="free">放生</button><button data-do="feed">喂猫</button>')+'</div>');
  $('portrait').append(fishArt(f))
}
function openBag(){
  const found=Object.keys(journal.seen).length;
  modal('bag',bar('鱼篓 · '+journal.kept.length)+'<p>累计钓获 '+journal.total+' 次　　图鉴 '+found+' / '+species.length+'　　喂猫 '+journal.fed+' 次</p>'+
    '<div id="kept"></div><p><strong>海岸图鉴</strong>　最大体长</p><div id="seen"></div>');
  if(!journal.kept.length)$('kept').innerHTML='<p>鱼篓还是空的，去岸边抛一竿吧。</p>';
  function row(container,f,label,entry,i){
    const el=document.createElement('div'),seen=journal.seen[f.id];
    el.className='slot'+(seen?'':' faint');
    el.append(fishArt(f,!seen));
    el.insertAdjacentHTML('beforeend','<div>'+(seen?f.name:'未发现')+'<small>'+label+'</small></div>');
    if(entry&&!f.relic){
      for(const [what,name] of [['free','放生'],['feed','喂猫']]){
        const b=document.createElement('button'); b.textContent=name;b.onclick=()=>choose(what+':'+i);el.append(b)
      }
    }
    $(container).append(el)
  }
  journal.kept.forEach((it,i)=>row('kept',species[it.id],details(it),true,i));
  species.forEach(f=>row('seen',f,journal.seen[f.id]?f.relic?'已发现':journal.seen[f.id]+' cm':f.id>=4?'试试远投':'试试近岸',false))
}
function help(){
  modal('help',bar('夜钓手记')+`
  <p><strong>一　抛竿</strong><br>移动指针选方向，按住左键蓄力，松开抛竿。蓄力越久，投得越远。也可以用空格键，或按住触摸屏。</p>
  <p><strong>二　看漂</strong><br>轻晃是试探。等浮漂沉入水下、出现「上钩了」再按下提竿。提前按会收回空钩。</p>
  <p><strong>三　收线</strong><br>按住收线，张力变红时松开，降下来再按住。绷太紧会断线，松太久鱼也会逃走。</p>
  <p><strong>岸边</strong>　点下方物品或按相应字母。C 点烟，再按吸一口，长按熄灭。R 切换电台。F 开灯后移动指针找鱼。X 坐下也能钓鱼。</p>
  <p>滚轮或 Z 拉近看人物　 H 隐藏界面<br>Tab 鱼篓　 M 声音　 Esc 取消或返回</p>
  <div class="actions"><button data-do="close" class="primary">回到海边</button></div>`)
}
