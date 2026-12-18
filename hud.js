'use strict';
function label(id,value){
  if($(id).textContent!==value)$(id).textContent=value
}
function hint(){
  const st=fish.state,age=fish.age;
  let msg='',alert=false;
  const active=st==='charge'||st==='fight',fight=st==='fight';
  const focus=active||st==='bite'||st==='land'||st==='cast';
  if($('hud').dataset.mode!==st){
    $('hud').dataset.mode=st;
    $('hud').classList.toggle('focus',focus);
    $('gauge').hidden=!active;
    $('cancel').hidden=!['wait','bite','fight'].includes(st);
    $('walkHint').hidden=st!=='idle';
    $('inputIcon').hidden=!['idle','bite','fight'].includes(st);
    $('tools').inert=focus
  }
  label('site',sites[walk.zone]);
  label('tide',cos(.2*PI*t+.0028*(.786*heel[0]+.618*heel[1]-625)-.85)>0?'涨潮':'退潮');
  if(st==='idle')msg=touch?'按住海面抛竿':'按住蓄力，松开抛竿';
  if(st==='cast')msg=fish.bonus?'正中鱼群':'';
  if(st==='wait')msg=fish.nibble?'轻轻试饵，再等等…':fish.bonus&&age<1.6?'正中鱼群，鱼正在靠近':'留意浮漂';
  if(st==='bite'){msg=touch?'点一下提竿！':'按下提竿！';alert=true}
  if(st==='land')msg='上岸了！';
  if(active){
    const value=fight?fish.tension:fish.power;
    const meter=$('gauge');
    meter.style.setProperty('--value',(value*100).toFixed(2)+'%');
    if(fight){
      alert=fish.easeOff;
      const d=fish.dist*(1-fish.progress);
      label('meterName','鱼线张力');
      label('meterValue','距岸 '+d.toFixed(1)+' m');
      meter.style.setProperty('--progress',fish.progress*100+'%');
      if(fish.loose>.8)msg='线松了，快收线';
      else if(alert)msg=gear.down?'松手放线！':'让它游一会儿';
      else if(fish.warn)msg='要冲了，准备松手';
      else if(age<.67&&fish.perfect)msg='漂亮的提竿！';
      else msg=gear.down?'稳住，继续收线':'按住收线';
    }else{
      const spot=shoal();
      const dist=Math.hypot(...destination(value).map((x,i)=>x-heel[i]))/18;
      meter.style.setProperty('--sweet',spot.low*100+'%');
      meter.style.setProperty('--span',Math.max(0,(spot.high-spot.low)*100)+'%');
      meter.classList.toggle('precise',spot.hit);
      label('meterName',spot.hit?'瞄准鱼群':'抛竿距离');
      label('meterValue',dist.toFixed(1)+' m');
      msg=spot.hit?'现在松手！':spot.high<spot.low?(aim<spot.dir?'往右瞄准鱼群':'往上瞄准鱼群'):'对准水花，松开抛竿'
    }
    meter.classList.toggle('danger',alert)
  }
  label('instruction',msg);
  $('hint').classList.toggle('alert',alert);
  $('play').classList.toggle('quiet',st==='idle'&&(walk.pace>.15||t>11&&age>6));
}
function details(item){
  return species[item.id].relic?'02:17 AM':item.cm.toFixed(1)+' cm　'+(item.grams>=1000?(item.grams/1000).toFixed(2)+' kg':item.grams+' g')
}
function modal(kind,html){
  gear.down=false;dialog=kind;
  $('modal').dataset.kind=kind;
  $('panel').setAttribute('aria-label',({bag:'鱼篓',help:'夜钓手记',catch:'钓获'})[kind]);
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
  if(what==='free'){sendFish(item,false);notice('它摆了摆尾巴，游回了海里。')}
  if(what==='feed'){sendFish(item,true);journal.fed++;notice('小猫收下了你的礼物。')}
  save();
  dialog='';closeDialog()
}
const bar=title=>'<div class="panelbar"><h2>'+title+'</h2><button data-close aria-label="关闭">×</button></div>';
function showCatch(item){
  const f=species[item.id],fresh=!journal.seen[f.id];
  const record=!fresh&&!f.relic&&item.cm>journal.seen[f.id];
  journal.total++;journal.seen[f.id]=Math.max(journal.seen[f.id]||0,item.cm||1);save();
  const award=fresh?'首次发现':record?'新的体长纪录':fish.perfect?'精准提竿':'新收获';
  const place=sites[item.site]||sites[walk.zone];
  modal('catch',`
    <div class="catch">
      <div class="badge">${award}</div>
      <div id="portrait"></div>
      <h3>${f.name}</h3>
      <div class="measure"><span>${place}</span><strong>${details(item)}</strong></div>
      <p>${f.story}</p>
    </div>
    <div class="actions">
      <button class="primary" data-do="keep">${f.relic?'收藏':'放入鱼篓'}</button>
      ${f.relic?'':'<button data-do="free">放生</button><button data-do="feed">喂猫</button>'}
    </div>`);
  paintCatch(f);
}
function paintCatch(f){
  const art=sheet(224,81),g=art.getContext('2d'),{box,glow}=pen(g);
  const rand=prng(87+f.id);
  glow(112,41,81,f.cols[1]+'55');
  for(let j=0;j<94;j++){
    const x=rand()*224,y=rand()*70;
    box(j%4===0?'#ffda919e':'#8ddbf285',x,y);
    if(j%17===0){
      box('#ffe2ac99',x-2,y,5,1);box('#ffe2ac96',x,y-2,1,5)
    }
  }
  for(let j=0;j<52;j++)box(j%2?'#87e3f140':'#a8d9ef54',rand()*127+42,67+rand()*13,1+rand()*14,1);
  const sprite=fishArt(f);
  $('portrait').append(art,sprite)
}
function openBag(){
  const found=Object.keys(journal.seen).length;
  modal('bag',bar('今夜的鱼篓')+`
    <div class="totals">篓中 ${journal.kept.length} 件 <i></i> 累计钓获 ${journal.total} 次 <i></i> 喂猫 ${journal.fed} 次</div>
    <div id="kept"></div>
    <div class="atlas-title">海岸图鉴 <b>${found} / ${species.length}</b></div>
    <div id="atlas"></div><div id="entry"></div>`);
  if(!journal.kept.length){
    const empty=icon('basket').cloneNode();
    empty.getContext('2d').drawImage(icon('basket'),0,0);
    $('kept').innerHTML='<p class="empty">鱼篓是空的，去海边抛一竿吧。</p>';
    $('kept').firstChild.prepend(empty)
  }
  for(let i=journal.kept.length-1;i>=0;i--){
    const it=journal.kept[i],f=species[it.id];
    const el=document.createElement('div');
    el.className='slot';
    el.append(fishArt(f));
    const detail=document.createElement('div'),small=document.createElement('small');
    detail.textContent=f.name;
    small.textContent=[sites[it.site],details(it)].filter(Boolean).join(' · ');
    detail.append(small);el.append(detail);
    if(!f.relic){
      for(const [what,name] of [['free','放生'],['feed','喂猫']]){
        const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(what+':'+i);el.append(b)
      }
    }
    $('kept').append(el)
  }
  function inspect(f){
    const seen=journal.seen[f.id];
    [...$('atlas').children].forEach((el,n)=>el.setAttribute('aria-pressed',String(f.id===n)));
    const hint=['在灯下浅滩近投','在灯下浅滩等一等','月牙礁的鱼群附近','往月牙礁的浅水抛竿','远投，留心它的冲刺','去蓝泪湾找发光的水纹','在蓝泪湾远投','试试月牙礁的深水'][f.id];
    const caption=seen?(f.relic?'02:17 AM':'最长 '+seen+' cm'):'线索';
    $('entry').innerHTML='<small>'+caption+'</small><span>'+(seen?f.story:hint)+'</span>'
  }
  for(const f of species){
    const b=document.createElement('button'),seen=journal.seen[f.id];
    b.append(fishArt(f,!seen),seen?f.name:'未发现');
    b.onclick=()=>inspect(f);$('atlas').append(b)
  }
  inspect(species.find(f=>!journal.seen[f.id])||species[0])
}
function help(){
  modal('help',bar('夜钓手记')+`
    <section class="notes">
      <h3>01　沿岸散步</h3>
      <p>用 WASD、方向键或左下摇杆走动，也能点沙滩。往左是月牙礁，往右是蓝泪湾。坐着时移动会自动起身。</p>
      <h3>02　找鱼群</h3>
      <p>对着海面按住左键或空格，用指针或上下键调整方向。落点进入鱼群、圆圈变金时松开，鱼会更快咬钩。触屏按住水面操作。</p>
      <h3>03　看浮漂</h3>
      <p>浮漂小幅晃动是试探。完全下沉后立刻按下提竿，时机好能抢先收回一段线。</p>
      <h3>04　遛鱼</h3>
      <p>按住收线。看到冲刺水纹或张力变红就松手，等鱼减速再收。别让鱼线绷断，也别松太久。收竿后可以继续走动。</p>
    </section>
    <div class="shortcuts"><span>C　点烟、吸一口，长按熄灭</span><span>R　切换电台</span><span>Z / 滚轮　切换近景</span><span>Tab　鱼篓</span><span>H　隐藏界面　 M　声音</span><span>Esc　返回</span></div>
    <div class="actions"><button data-do="close" class="primary">回到海边</button></div>`)
}
