'use strict';
const keyTone={at:-10,key:null};
function startSummer(){
  document.body.classList.add('summer');
  document.title='空格之夏 · 键帽池塘';
  $('game').setAttribute('aria-label','空格之夏');
  $('credits').querySelector('h1').textContent='空格之夏';
  $('credits').querySelector('.stamp').textContent='S U M M E R   K E Y S';
  $('clock').textContent='14:20';$('walkHint').textContent='';
  heel.splice(0,2,264,319);aim=.83;
  creel.x=156;creel.y=307;kitten.x=103;kitten.y=274;
  gear.sit=true;rig.seat=gear.seat=1
}
function playKey(x,y){
  const key=deckKeys.findLast(k=>{
    const dx=x-k.x,dy=y-k.y;
    return Math.abs((40*dx-42*dy)/3370)<k.w*.5&&Math.abs((25*dx+58*dy)/3370)<.52
  });
  if(!key||key.label==='SPACE')return false;
  keyTone.at=t;keyTone.key=key;
  audio.cue('key'+key.note,clamp((x-320)/320,-1,1));
  return true
}
function showKeyNotes(){
  const {key,at}=keyTone;
  if(!key||t-at>1.04)return;
  const age=t-at;
  for(let i=0;i<3;i++){
    const k=age-i*.12;if(k<0)continue;
    const x=key.x+i*10+7*sin(k*5+i*2),y=key.y-10-k*41;
    ctx.globalAlpha=ease(.8,.35,k);
    oval('#fff7ab',x,y,3.6,2.7);
    line('#fff6bd',1.4,[x+3,y],[x+3,y-11],[x+7,y-9]);
  }
  ctx.globalAlpha=1
}
function rodSummer(){
  const st=fish.state,[a,b]=fish.tip,age=fish.age;
  const idle=st==='idle',rest=idle||st==='handoff';
  const calm=[413+4*sin(.94*t),471+2*sin(2.6*t)];
  const pos=fish.pos.slice();
  if(rest||st==='charge'||(st==='cast'&&age<.215)){
    const f=idle&&fish.retract;
    const returnTime=idle?f?ease(0,.75,t-f.at):ease(0,.67,age):0;
    const k=idle?1-returnTime:st==='charge'?ease(0,.36,age):st==='handoff'?ease(.82,.11,age):1;
    pos[0]=mix(calm[0],a-6,k);pos[1]=mix(calm[1],b+38,k)-sin(PI*k)*56;
    if(f){
      pos[0]=mix(f.from[0],calm[0],returnTime);
      pos[1]=mix(f.from[1],calm[1],returnTime)-sin(PI*returnTime)*58;
      if(returnTime>=1)fish.retract=null
    }
    if(st==='handoff'&&age<.55){
      const c=ease(0,.55,age);pos[0]=mix(carriedFish()[0],a,c);pos[1]=mix(carriedFish()[1],b+38,c)
    }
  }
  const [x,y]=pos;
  ctx.beginPath();ctx.moveTo(a,b);
  ctx.quadraticCurveTo((a+x)/2+2*sin(t*2.1),(b+y)/2+(st==='fight'?1:12),x,y);
  ctx.lineWidth=1.45;ctx.strokeStyle='#492c197d';ctx.stroke();
  ctx.lineWidth=.78;ctx.strokeStyle=st==='fight'&&fish.tension>.73?'#ff9d73':'#fffddaec';ctx.stroke();
  if(st==='land'){showFish(fish.catch,x,y,fishSize(fish.catch),1.32+.55*sin(age*13)*ease(.97,.38,age));return}
  if(st==='fight'){
    const pulse=(t*1.68)%1;
    ring(x,y,10+pulse*25,1-pulse,fish.warn?'#ff9c6a':'#fffddb');
    if(fish.warn||fish.tug>.3)ring(x,y,23+sin(t*8)*3,.85,'#ffdd81');
    return
  }
  if(st==='bite'){
    const u=age%.7/.7;
    ring(x,y,9+48*u,1-u,'#ffebbd');
    oval('#122e29db',x,y-33,17,17);
    ctx.beginPath();ctx.arc(x,y-33,16,-PI/2,TAU*(1-age/2.25)-PI/2);
    ctx.strokeStyle='#ffcf6c';ctx.lineWidth=2;ctx.stroke();
    line('#fffdd4',3,[x,y-42],[x,y-31]);oval('#fffdd4',x,y-25,2,2);return
  }
  if(st==='wait'||idle){
    const r=t%1.43/1.43;
    ring(x,y,5+r*19,.69*(1-r)**2,'#ffffce');ring(x,y,7,.8,'#fffcdc');
    oval('#09292382',x+2,y+4,6,2.7);
    for(let i=1;i<6;i++)box('#dd351f88',x-2+sin(i*.55+t*5)*2,y+4+i*1.3,4,1)
  }
  ctx.save();ctx.translate(x,y-.3);
  ctx.rotate(sin(t*3)*.14+(st==='wait'?fish.dip*.77:0));
  if(st==='wait')ctx.scale(1,1-fish.dip*.61);
  line('#5a3022',1.65,[0,-2],[0,-13]);box('#fffadf',-1,-13,2,3);
  oval('#642913',0,-3.2,6.5,6);oval('#e42811',0,-4.7,5.8,5.2);
  oval('#ff5630',-.8,-5.4,4.3,3.8);oval('#fffcdf',-2,-7,1.9,1.5);
  line('#ffe8b0',1.2,[-5,-1.6],[0,-.8],[5,-1.6]);ctx.restore()
}
const pondLeaves=(()=>{
  const r=prng(698),plants=[];
  for(let i=0;i<62;i++){
    const x=r()*1530-435,y=pondEdge(x)+67+r()*472;
    if(y<420&&x<530&&x>185)continue;
    if(y>460&&x<495&&x>240&&r()<.66)continue;
    plants.push([x,y,3+Math.floor(r()*7),r()*TAU])
  }
  plants.push([322,476,11,0],[375,519,6,3],[477,511,7,1],[556,581,12,4],[119,449,4,1]);
  return plants
})();
function pondLife(){
  pondLilies();
  for(const plant of pondLeaves){
    const [x,y,n,p]=plant;
    const active=['wait','bite','fight'].includes(fish.state);
    const dx=x-fish.pos[0],dy=(y-fish.pos[1])*1.5,dist=Math.hypot(dx,dy);
    const shift=active?ease(84,8,dist)*64/(dist+2):0;
    const weight=1-Math.exp(-clamp(t-(plant.at??t),0,.1)*8);
    plant.sx=mix(plant.sx||0,dx*shift,weight);plant.sy=mix(plant.sy||0,dy*shift*.66,weight);
    plant.at=t;
    if(x<v.x-30||x>v.x+v.w+30||y>v.y+v.h+30)continue;
    for(let i=0;i<n;i++){
      const a=p+i*2.35+t*.056,r=Math.sqrt(i)*5.46,w=1.62+1.87*sin(i*1.7+p)**2;
      const px=x+plant.sx+r*cos(a)+5*sin(t*.49+p),py=y+plant.sy+r*.61*sin(a)+2*sin(t*1.92+p+r*.23);
      oval('#0b4431ae',px+.4,py+.9,w+.72,w*.75+.74);oval(i%3?'#a7bf26':'#729b14',px,py,w,w*.74);
      line('#e6f143',1.1,[px-w*.53,py-.5],[px+1,py-.72]);
      if(i%3)box('#ffffd0',px-1,py-1.6,2,1.25)
    }
  }
  for(let i=0;i<144;i++){
    const x=sin(i*65.83)*724+324;
    const y=Math.max(pondEdge(x),419+(x-76)*.9524)+50+i*127.83%345;
    const flash=Math.max(0,sin(t*2.71+i*.24+sin(i*2.2)))**12;
    if(flash<.03||x<v.x||x>v.x+v.w)continue;
    const py=y+sin(i+t*3.55)*2.43;
    ctx.globalAlpha=flash*.85;
    line('#fffbe0',1.24,[x-2.6,py+1],[x+2.4,py-1]);
    if(i%3===1)line('#fffbd6',.83,[x,py-3.5],[x,py+3.5])
  }
  ctx.globalAlpha=1;
  // Small summer visitors over the keys.
  for(let i=0;i<3;i++){
    const a=t*.67+i*3.7;
    const x=197+sin(a*.72+i)*178+i*128+22*sin(a*2),y=162+111*cos(a*.62)+31*sin(2*a+i);
    const flap=Math.abs(sin(19*t+i))*.89+.13;
    for(const k of [-1,1]){
      oval('#3b54284f',x+k*4*flap+6,y+24,5*flap,2.2);
      oval(i===2?'#fff2ae':'#fffde8',x+k*4*flap,y,4.2*flap,3.21);
      oval('#ffe687',x+k*3*flap,y+2.1,2.8*flap,2.08)
    }
    line('#7e5826',.94,[x,y-2],[x,y+2])
  }
}
function drawPond(pose){
  ctx.save();ctx.scale(scene.width/v.w,scene.height/v.h);ctx.translate(-v.x,-v.y);
  ctx.clearRect(v.x,v.y,v.w,v.h);
  pondLife();showKeyNotes();drawBasket();cat();
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(pondActor,120,40,390,380);throwStone(pose);
  for(const [i,[x,y]] of pose.feet.entries()){
    const u=(t*.72+.5*i)%1;
    oval('#80caba9c',x+.4,y+1.38,6.3,1.77);
    for(let j=0;j<16;j++){
      const wave=sin(t*3+j*1.86);
      box(j%3?'#ffaa6a76':'#74fdec66',x+3*wave-3,y+2+j*1.17,4+wave,1);
    }
    line('#fffced',1.16,[x-6,y],[x-3,y+1],[x+3,y+1],[x+7,y-.56]);
    ring(x,y,6+24*u,.94*(1-u),'#fffde5');ring(x,y,7+12*u,.76*(1-u),'#edfcfa');
    if(u<.28){
      for(let k=0;k<6;k++)box('#fff9e8ac',x+cos(k*5)*u*58,y-11*sin(u/.28*PI)*sin(k)**2,1.4,1.6)
    }
  }
  if(fish.state==='charge'){
    school();
    const [x,y]=destination(fish.power);
    ring(x,y,13+2*cos(t*6),1,shoal().hit?'#ffd064':'#fff7d9');oval('#ffce50',x,y,3,2);
    for(let i=0;i<14;i++){
      const k=i/14;oval('#fffccec0',mix(fish.tip[0],x,k),mix(fish.tip[1],y,k)-62*sin(PI*k),1.6,1.6)
    }
  }
  spray();rodSummer();handoffFish();ctx.restore()
}
