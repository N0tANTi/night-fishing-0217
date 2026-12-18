'use strict';
// Ambient events use game time, so the journal pauses both the tide and the echoes.
const echoes={next:random(16,27),pool:[],active:null,history:[],cursor:0,last:-1};
function beginEcho(kind){
  const [x,y]=heel;
  const distance=Math.min(298,v.w*.235);
  const px=x-distance;
  const py=clamp(.79*px+119,v.y+v.h*.24,y-144);
  const length={mirror:8.4,angler:10.8,reverse:6.8,shadow:15}[kind];
  echoes.active={kind,start:t,length,x:px,y:py};
  if(kind==='angler')audio.cue('echo',-.57);
  echoes.last=-1;echoes.cursor=0;
}
function updateEcho(){
  const e=echoes.active;
  if(e){
    if(e.kind==='angler'&&Math.hypot(heel[0]-e.x,heel[1]-e.y)<193)
      e.length=Math.min(e.length,t-e.start+1.55);
    if(t-e.start>=e.length){
      echoes.active=null;
      echoes.next=t+(gear.radio===3?random(14,26):random(31,55))
    }
    return
  }
  if(t<echoes.next||!['idle','wait'].includes(fish.state)||fish.nibble&&fish.state==='wait')return;
  if(!echoes.pool.length)echoes.pool=['mirror','angler','reverse','shadow'];
  // Let the two quietest encounters happen first, while the shore is still unfamiliar.
  const options=echoes.pool.filter(kind=>kind!=='mirror'||ground(...heel)<93);
  const available=options.filter(kind=>kind==='mirror'||kind==='angler');
  const list=available.length?available:options;
  if(!list.length){echoes.pool=[];echoes.next=t+5;return}
  const kind=list[Math.floor(Math.random()*list.length)];
  echoes.pool.splice(echoes.pool.indexOf(kind),1);
  beginEcho(kind)
}
// Record only during the encounter. The small frames contain the actual
// earlier pose, not a second simulation of the player's gestures or clothes.
function pastPose(){
  const e=echoes.active;
  if(e?.kind!=='mirror')return null;
  const age=t-e.start,delay=.56*ease(.1,1.3,age)*ease(e.length,e.length-1.2,age);
  const {history,cursor}=echoes;
  if(t-echoes.last>=1/36){
    const p=history[cursor]??={mask:sheet(192,168)};
    const g=p.mask.getContext('2d');
    g.clearRect(0,0,192,168);g.drawImage(sprite,0,0,192,168);
    p.x=heel[0];p.y=heel[1];p.face=walk.face*(1+.37*walk.turn);p.time=t;
    echoes.cursor=(cursor+1)%24;echoes.last=t
  }
  if(delay<.025)return null;
  let best=null;
  for(const p of history){
    if(p.time>=e.start&&(!best||Math.abs(t-delay-p.time)<Math.abs(t-delay-best.time)))best=p
  }
  if(best)best.strength=delay/.56;
  return best
}
function distantAngler(e,a){
  const alpha=ease(0,1.7,a)*ease(e.length,e.length-1.55,a);
  const lift=ease(4.5,5.14,a)*ease(6.55,5.26,a);
  const x=e.x,y=e.y,bob=sin(t*2.1)*1.4;
  const rodTip=[64-13*lift,-53+2*bob-18*lift],end=[109,-37+3*bob];
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha=alpha*.9;
  // A dull blue rim on the oilskin, with no eyes or face in the distance.
  const coat='#091120';
  glow(1,-23,59,'#8fb7ef35');
  line('#0a1424',5,[-4,-19],[-5,-1]);line(coat,5,[4,-16],[6,-2]);
  poly(coat,[-7,-38],[3,-42],[9,-35],[7,-25],[10,-11],[-11,-10],[-8,-20]);
  line('#52688b',1,[-11,-11],[-8,-26],[-8,-35],[-4,-39]);
  oval(coat,1,-44,5.5,6.7);
  poly('#101725',[-10,-45],[-4,-51],[4,-52],[11,-46],[6,-45]);
  line('#476180',1,[-10,-45],[-4,-51],[4,-52],[10,-47]);
  line('#060d1e',4,[0,-36],[4,-24],[16,-30+lift*-3]);
  line('#26334b',1,[1,-34],[5,-26],[15,-31+lift*-3]);
  line('#090e1a',1.6,[8,-26],[39,-45-lift*9],rodTip);
  line('#b1ceee73',.88,rodTip,[82,-41-6*lift],end);
  glow(...end,9,'#a3e6d97c');box('#c1f5db',end[0],end[1]-3,1.6,4);
  for(let i=0;i<19;i++){
    ctx.globalAlpha=alpha*(.45+.24*cos(i*4+t*3));
    const w=i<4?8:17-i*.42;
    box('#060e21',-w*.5+sin(t*4+i*2)*3,2+i*1.7,w,1.3)
  }
  ctx.restore();
  ring(x,y,14+3*sin(t*2),.38*alpha);
  ring(x+end[0],y+end[1],5+15*(a%2),.42*alpha*(1-a%2/2))
}
function drawEcho(){
  const e=echoes.active;
  if(!e)return;
  const a=t-e.start;
  if(e.kind==='angler')distantAngler(e,a);
  if(e.kind==='reverse'){
    for(let i=0;i<5;i++){
      const u=clamp((a-.86*i)/2.3);
      const x=e.x+v.w*.44-i*31,y=e.y+32+i*14;
      ring(x,y,48*(1-u),.69*sin(PI*u),'#a2d5ea');
      ring(x,y,32*(1-u),.51*sin(PI*u),'#7db7db');
      if(u>.78&&u<1){
        ctx.save();ctx.globalAlpha=sin(PI*(u-.78)/.22);
        glow(x,y,12,'#9ed9e796');box('#c1ffff',x,y-2,2,2);ctx.restore()
      }
    }
  }
}
