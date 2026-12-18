'use strict';
// Runs in a separate, disposable browser page. Use the same input handlers, art,
// simulation and sample-accurate Web Audio scheduler as the playable file.
window.director=(fps,seconds)=>{
  const w=innerWidth,h=innerHeight,px=h/900;
  const offline=new OfflineAudioContext(2,Math.round(48000*seconds),48000);
  const stage=createSoundstage(offline);
  let time=0;
  audio.start=()=>{};
  audio.cue=(key,pan)=>stage.cue(time,key,pan??(['splash','dash','tap','bite'].includes(key)?.4:key==='cat'?-.34:0));
  audio.update=()=>stage.update(time,audio.state());
  Math.random=prng(7217);
  echoes.next=15.5;echoes.pool=['angler'];
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;z-index:9;pointer-events:none';
  overlay.innerHTML='<canvas id="paw" width="160" height="160"></canvas><span id="tag"></span>';
  document.body.append(overlay);
  const paw=$('paw'),tag=$('tag'),g=paw.getContext('2d');
  paw.style.cssText='position:absolute;width:'+160*px+'px;image-rendering:pixelated';
  tag.style.cssText='position:absolute;font:'+14*px+'px "Microsoft YaHei";letter-spacing:1px;padding:4px 10px;border:1px solid #ffd49880;background:#091426db;color:#ffdfae;border-radius:3px';
  const style=document.createElement('style');
  style.textContent=`
    .item.pointed{box-shadow:inset 0 0 0 1px #ffdf9d98,inset 0 -3px 0 #be815f8a;background:#67503a99;color:#ffddab}
    .item.pointed canvas{transform:translateY(-13%) scale(.89)}
    .item.pointed em{opacity:1;inset:auto 0 2px;text-align:center}
    .item.pointed kbd{opacity:0}
    button.pointed:not(.item){filter:brightness(1.21)}
    .pointed.pressed{transform:translateY(2px)}
  `;
  document.head.append(style);
  const {box:b,poly:p,line:l}=pen(g);
  let mx=w*.72,my=h*.63,clicked=-10,down=false,caption='',until=0;
  let travel=null,hover=null;
  function target(el){
    const r=el.getBoundingClientRect();
    return [r.left+r.width*.53,r.top+r.height*.49]
  }
  function to(point,duration=.75,arc=38){
    travel={start:time,duration,x:mx,y:my,point,arc:arc*px}
  }
  function button(id,duration,arc){to(()=>target($(id)),duration,arc)}
  function worldPoint(x,y){return [(x-v.x)*w/v.w,(y-v.y)*h/v.h]}
  function pointAtSchool(){
    const [x,y]=shoal().center;
    return worldPoint(x,y)
  }
  function tap(label='',duration=.52,hold=false){
    clicked=time;caption=label;until=time+duration;down=hold
  }
  function cursor(){
    if(travel){
      const k=ease(travel.start,travel.start+travel.duration,time);
      const [x,y]=typeof travel.point==='function'?travel.point():travel.point;
      mx=mix(travel.x,x,k);my=mix(travel.y,y,k)-travel.arc*sin(PI*k);
      if(k===1)travel=null
    }
    if(hover)hover.classList.remove('pointed','pressed');
    hover=document.elementFromPoint(mx,my)?.closest('button');
    if(hover&&time>5.4){
      hover.classList.add('pointed');
      if(time-clicked<.13)hover.classList.add('pressed')
    }
    const age=time-clicked;
    paw.style.left=mx-80*px+'px';paw.style.top=my-80*px+'px';
    paw.style.opacity=ease(5.19,5.69,time)*ease(seconds-2.2,seconds-3,time);
    tag.style.opacity=ease(until,until-.14,time);
    tag.style.left=clamp(mx+43*px,0,w-130*px)+'px';
    tag.style.top=Math.min(h-41*px,my+8*px)+'px';tag.textContent=caption;
    if(!caption)tag.style.opacity=0;
    g.resetTransform();g.clearRect(0,0,160,160);g.translate(80,80);
    if(age<.56||down){
      const ring=(r,alpha,color)=>{
        g.globalAlpha=alpha;g.beginPath();g.arc(0,0,r,0,TAU);
        g.strokeStyle=color;g.lineWidth=2;g.stroke()
      };
      if(age<.56)ring(9+age*72,1-age/.56,'#ffd783');
      if(down)ring(11+sin(time*10)*1.8,.89,'#fff6d0');
      g.globalAlpha=1
    }
    // A pearl arrow with a tiny calico kitten clinging to its tail.
    const size=1.85*(1-(down?.11:.19*sin(PI*clamp(age/.23))));
    g.scale(size,size);
    const ink='#10182d',fur='#fff0d7',orange='#e68b48',cream='#ffe3a7';
    const arrow=[[0,0],[15,9],[9,10],[11,15],[7,16],[5,11],[1,15]];
    l(ink,2.4,...arrow,arrow[0]);p(down?'#ffcf77':fur,...arrow);
    g.translate(7,10+Math.round(sin(time*4)*.5));
    b(ink,0,3,17,10);b(ink,2,12,13,3);b(ink,-1,6,19,5);
    for(const x of [0,12]){
      b(ink,x,0,5,7);b(ink,x+1,-1,2,2);
      b(fur,x+1,1,3,6);b('#f89986',x+2,2,1,3)
    }
    b(ink,5,2,7,2);b(fur,1,4,15,8);b(fur,0,7,17,4);b(fur,3,3,11,11);
    b(orange,1,2,2,4);b(orange,2,4,5,2);b(orange,1,5,4,2);b(cream,3,3,3,1);
    b('#544451',12,4,4,2);b('#544451',11,5,3,2);
    for(const x of [4,11]){
      b(ink,x,8,2,down||time%3.3<.13?1:2);b('#f69683',x===4?2:13,10,2,1);
      b(ink,x-1,13,4,3);b(fur,x,13,2,2)
    }
    b('#a75549',8,10,1,1);b(ink,7,11,1,1);b(ink,9,11,1,1)
  }
  const animations=new WeakMap();
  function syncCss(){
    for(const anim of document.getAnimations()){
      if(!animations.has(anim)){anim.pause();animations.set(anim,time)}
      anim.currentTime=(time-animations.get(anim))*1000
    }
  }
  const once=new Set();
  function at(when,run){
    if(time+1e-6>=when&&!once.has(when)){once.add(when);run()}
  }
  let chosen=-1,landed=-1,fed=-1,boost=false;
  const marks={};
  function frameAt(i){
    time=i/fps;
    at(5.3,()=>button('keyC',.9,29));
    at(6.31,()=>{tap();action('C');zoom(true)});
    at(6.69,()=>to([w*.339,h*.63],.86,8));
    at(8.97,()=>button('keyF',.63,37));
    at(9.71,()=>{tap();action('F');zoom(false)});
    at(9.96,()=>to([w*.591,h*.258],.9,17));
    at(10.9,()=>to([w*.798,h*.546],1.08,54));
    if(time>9.95&&time<12.36){
      aim=clamp(Math.atan2(my/h*v.h+v.y-heel[1],mx/w*v.w+v.x-heel[0]),-1.14,-.16)
    }
    at(12.08,()=>button('keyF',.56,27));
    at(12.72,()=>{tap();action('F')});
    at(12.94,()=>to(worldPoint(602,660),.49,33));
    at(13.52,()=>{tap('右键走动',.84);goTo(602,660)});
    at(14.64,()=>to(pointAtSchool,1.23,78));
    at(16.03,()=>{aim=shoal().dir;press();tap('按住蓄力',.71,true)});
    if(fish.state==='charge'){aim=shoal().dir;[mx,my]=pointAtSchool()}
    at(16.81,()=>{release();tap('松开抛竿',.69);marks.cast=fish.bonus});
    at(17.28,()=>to([mx+57*px,my+65*px],.58,11));
    if(fish.state==='bite'&&fish.age>.36){
      press();tap('提竿',.63,true);marks.bite=time
    }else if(fish.state==='fight'){
      const b=fish.band;
      if(fish.boost)boost=true;
      if(gear.down&&(fish.tension>b.high-.01||fish.tug>.27&&fish.tension>.45)){
        release();tap('松开',.39)
      }else if(!gear.down&&fish.tension<b.low+.036&&fish.tug<.36){
        press();tap('收线',.52,true)
      }
      if(!travel){
        const [x,y]=worldPoint(...fish.pos);
        mx=mix(mx,x+67*px,.087);my=mix(my,y+43*px,.087)
      }
    }
    if(fish.state==='land')down=false;
    if(dialog==='catch'&&chosen<0){
      if(!marks.caught){
        marks.caught=time;to(()=>target(document.querySelector('[data-do=keep]')),.82,45)
      }
      if(time-marks.caught>=1.14){chosen=time;tap();choose('keep');marks.throw=time}
    }
    if(chosen>0&&fish.state==='idle'&&landed<0){
      landed=time;marks.landed=time;button('bag',.94,93)
    }
    if(landed>0){
      at(landed+1.07,()=>{tap();panelToggle('bag')});
      at(landed+1.34,()=>to(()=>target(document.querySelector('.slot button:last-child')),.76,12));
      at(landed+2.33,()=>{
        tap();choose('feed:0');fed=time;marks.feed=time;
        to([w*.58,h*.68],.49,15)
      });
    }
    if(fed>0){
      at(fed+.22,()=>zoom(true));
      at(fed+2.55,()=>button('keyH',.52,9));
      at(fed+3.16,()=>{tap();hide();$('restore').hidden=true})
    }
    window.nextTick(1000+i*1000/fps);
    syncCss();cursor();
    if(time>seconds-2){
      document.body.style.background='#03060b';
      $('game').style.opacity=ease(seconds-.08,seconds-1.91,time);
      overlay.style.opacity=$('game').style.opacity
    }
    if(i===fps*seconds-1){
      console.log('Shot times',JSON.stringify(marks));
      if(!boost||!marks.cast||journal.fed!==1||!gear.hide||!creel.hit||t-gear.lit<10)
        throw Error('Incomplete demonstration '+JSON.stringify(marks))
    }
  }
  async function soundtrack(){
    const rendered=await offline.startRendering();
    const a=rendered.getChannelData(0),b=rendered.getChannelData(1);
    const wav=new DataView(new ArrayBuffer(44+a.length*4));
    const set=(at,str)=>{for(let i=0;i<str.length;i++)wav.setUint8(at+i,str.charCodeAt(i))};
    const short=(at,n)=>wav.setInt16(at,n,true),long=(at,n)=>wav.setUint32(at,n,true);
    set(0,'RIFF');long(4,36+a.length*4);set(8,'WAVEfmt ');long(16,16);
    short(20,1);short(22,2);long(24,48000);long(28,192000);short(32,4);short(34,16);
    set(36,'data');long(40,a.length*4);
    let peak=0;
    for(let i=0;i<a.length;i++){
      peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]));
      short(44+i*4,Math.round(32767*clamp(a[i],-1,1)));
      short(46+i*4,Math.round(32767*clamp(b[i],-1,1)))
    }
    if(!(peak>.05&&peak<1))throw Error('Bad audio peak '+peak);
    console.log('Audio peak',peak);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([wav.buffer],{type:'audio/wav'}));link.download='score.wav';link.click()
  }
  function theme(){
    stage.mix(0,{music:1,sea:0,effects:0},true);
    for(let n=0;n<510;n++){
      stage.update(n/10,{time:n/10,wet:0,weather:0,radio:0,focus:false})
    }
    return soundtrack()
  }
  return {frameAt,soundtrack,theme}
}
