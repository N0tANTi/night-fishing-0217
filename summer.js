'use strict';
// Seated rig. Coordinates share the keyboard's 640-unit square with the fish and line.
const keyTone={at:-10,key:null};
function summerAngler(){
  const [x,y]=heel,hold=handling(),g=ctx;
  const wind=sin(t*2.34)*1.5+sin(t*4.6)*.66;
  const breath=sin(t*2.6);
  const tug=rig.pull,cast=rig.cast,back=rig.charge,rise=rig.lift;
  const lean=breath*.82-7*back-6*tug+10*cast-5*rise+hold.lean;
  const bob=.93*breath-2*tug+2*cast-3*rise;
  const stoneAge=gesture.name==='B'?t-gesture.start:3;
  const windUp=ease(0,.46,stoneAge)*ease(.74,.49,stoneAge);
  const throwOut=ease(.47,.72,stoneAge)*ease(1.32,.8,stoneAge);
  const blend=hold.weight;
  g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
  const skin='#ed9465',blush='#d57952',sun='#ffce93',ink='#5f3926',fold='#c6c8aa',white='#fff9dc';
  function shape(d,c,s=ink,w=1.1){
    const p=new Path2D(d);g.fillStyle=c;g.fill(p);
    if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
  }
  function stroke(d,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
  function limb(a,b,thick,to){
    const k=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    g.save();g.translate(...a);g.rotate(k);
    shape('M0 '+(-thick)+' Q'+len*.54+' '+(-thick*.95)+' '+len+' '+(-to)+' L'+len+' '+to+' Q'+len*.4+' '+(thick+1)+' 0 '+thick+'a'+thick+' '+thick+' 0 0 1 0 '+-2*thick,skin,ink,1);
    line(sun,1.65,[0,-thick*.61],[len*.38,-thick*.65],[len,-to*.64]);
    line('#bd6547',1,[0,thick*.66],[len*.6,to*.89],[len,to*.62]);g.restore()
  }
  oval('#484a2894',-4,-1,36,10);
  const feet=[];
  for(let i=1;i>=0;i--){
    const footX=(i?59:39)+(i?4:6)*sin(t*2.23+i*2.8)+cast*7-tug*3;
    const footY=(i?53:66)+4*cos(t*2.23+i*2.8)-6*cast;
    const knee=i?[33,-9]:[25,-3];
    const foot=[footX,footY];
    feet.push([x+footX+4,y+footY+5]);
    limb(knee,foot,6.3,2.9);
    g.save();g.translate(...foot);g.rotate(.19*sin(t*2.23+i*2.8)-i*.21);
    shape('M-3 -3 Q-4 1 -2 4 L5 12 Q12 14 10 10 L3 -2 L2 -4',skin,ink,.86);
    line(sun,1.7,[1,-2],[5,6],[9,10]);line(blush,1.2,[-2,0],[1,5],[6,10]);g.restore();
    if(i)line('#88412f65',4,knee,foot)
  }
  // The elbow follows two links, keeping the palm on the moving cane.
  const pivot=[25+lean*.86-11*back-4*tug+cast*8,-12+bob-18*back-11*tug-11*rise];
  const theta=-.746+.021*breath-1.22*back+.43*cast-.28*tug-.42*rise;
  const bend=.94+.86*tug+1.02*cast+.4*rise-.83*back+sin(t*7)*.035;
  const pole=[pivot];
  for(let i=0;i<24;i++){
    const a=theta+bend*((i+.5)/24)**1.47;
    pole.push([pole[i][0]+cos(a)*7.92,pole[i][1]+sin(a)*7.92])
  }
  const far=pole[5],near=pivot.slice();
  near[0]=mix(near[0],-34,windUp);near[1]=mix(near[1],-35,windUp);
  near[0]+=throwOut*28;near[1]-=throwOut*27;
  if(blend){near[0]=mix(near[0],hold.hand[0],blend);near[1]=mix(near[1],hold.hand[1],blend)}
  function arm(a,b,front){
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.max(1,Math.hypot(dx,dy));
    const reach=front?27:29,depth=Math.min(17,Math.sqrt(Math.max(25,reach*reach-l*l/4)));
    const elbow=[a[0]+dx*.51-dy/l*depth,a[1]+dy*.51+dx/l*depth];
    limb(a,elbow,4.6,3.54);limb(elbow,b,3.62,2.65);
    oval(skin,...elbow,3.5,3.5)
  }
  arm([11+lean,-55+bob],far,false);
  // Breezy cotton skirt, layered hems, linen folds, and a small belt.
  g.save();g.translate(0,wind*.33);
  shape('M-20 -32 C-25 -17 -41 -11 -34 -2 Q-29 4 -20 6 L-12 19 Q-11 25 -6 23 L5 22 Q13 26 18 20 Q20 15 19 10 Q24 3 29 1 Q32 -6 38 -7 L34 -14 Q24 -23 4 -27 Z',white,'#6e6544',1.42);
  shape('M-19 -30 Q-32 -14 -28 -4 Q-25 1 -11 0 L-2 3 Q-11 5 -18 4 Q-17 10 -12 15 L-4 21 Q-8 23 -12 20 L-20 6 Q-45 3 -31 -16Z',fold,null);
  shape('M-13 -22 Q4 -16 18 -16 Q4 -10 -8 -12 Q5 -6 16 -5 Q-2 -2 -17 -13 Q-13 -6 1 -3 Q-25 -5 -13 -22', '#d9d6b5',null);
  shape('M-5 2 Q13 1 24 -9 L13 5 Q9 12 9 18 L5 8 Q3 16 7 20 Q-1 17 -3 9 L-10 7', '#e1dfbf',null);
  stroke('M-28 -14 Q-31 3 -9 2 M-16 9 Q-4 23 4 20 M12 22 Q16 11 13 9 Q24 -2 28 -2','#b49862',.82);
  stroke('M-25 -10 Q-23 -4 -13 -4 M-15 -16 Q1 -10 5 -11 M-11 6 Q-3 7 0 10 M4 -8 Q12 -5 20 -11','#fffef3',2.2);
  g.restore();
  g.save();g.transform(1,0,-lean/52,1-bob/52,0,0);
  shape('M-6 -75 L-10 -61 L-16 -58 L-17 -37 L4 -36 L16 -55 L6 -60 L7 -72Z',skin);
  shape('M-17 -57 Q-11 -63 -8 -59 Q-6 -47 4 -46 L11 -59 L14 -57 Q12 -51 19 -42 Q18 -33 9 -29 L12 -23 Q-5 -18 -20 -27 Q-16 -39 -17 -57Z',white,'#6d6444');
  shape('M-17 -54 L-8 -46 Q-4 -35 9 -35 L4 -32 L9 -29 L-17 -26Z',fold,null);
  stroke('M-8 -59 Q-4 -48 4 -46 L10 -58 M-18 -33 L-6 -29 L9 -28','#c3b580',1.1);
  stroke('M-19 -28 Q-9 -23 9 -26','#688980',3.6);
  g.save();g.translate(2,-66);g.rotate(-.25*tug+.1*cast+hold.look*.016+.037*breath);
  const hair='#443124',dark='#322b20';
  shape('M-16 -8 Q-10 -23 6 -15 Q16 -10 13 -4 L15 0 L12 2 Q12 9 6 10 L-8 6 L-18 10Z',skin);
  shape('M-8 -4 L12 -4 L14 0 L10 2 L-7 3', '#b96943',null);
  line('#42271b',1.6,[9,-1],[11,-1]);line('#ab5336',.8,[10,5],[12,5]);
  shape('M-14 -16 L4 -17 Q10 -7 5 0 Q2 -8 2 -3 Q1 7 -3 11 Q-3 6 -5 5 L-13 14 L-19 11Z',hair,dark);
  for(let i=0;i<6;i++){
    const px=-13-i*.77+wind*i*.41,py=10+i*4.4;
    oval(dark,px,py,4.7-i*.31,4.5);
    oval('#754226',px+1.1,py-.67,2.62-i*.22,2.5);
    line('#a56a38',.73,[px+1,py-2],[px+2,py])
  }
  line('#c73e1a',3.1,[-19+wind*2,32],[-14+wind*2,33]);
  stroke('M4 -5 Q9 6 4 15 Q14 16 10 23',hair,2);
  // Straw brim, coiled weave and a tied tomato-red ribbon.
  g.rotate(-.126+.023*wind);
  shape('M-35 -10 Q-32 -15 -18 -17 L14 -18 Q27 -17 35 -11 Q39 -5 14 -4 Q-2 -2 -27 -5 Q-37 -7 -35 -10', '#efb962',ink);
  for(let i=0;i<5;i++)stroke('M-32 '+(-10+i*.6)+' Q-1 '+(-4+i*.9)+' 33 '+(-11+i*.8),i%2?'#b06c31':'#ffd986',.72);
  shape('M-17 -12 Q-15 -26 -12 -27 Q-4 -30 9 -27 Q13 -26 16 -12 Q1 -6 -17 -12','#efb460',ink);
  for(let i=0;i<8;i++)stroke('M-13 '+(-26+i*1.6)+' q11 4 25 0',i%2?'#ffe39d':'#d59045',.66);
  stroke('M-11 -26 Q-2 -28 8 -25 M-32 -11 L-22 -14','#fff5c8',1.5);
  shape('M-16 -16 Q-1 -12 15 -17 L16 -12 Q-2 -6 -17 -12Z','#ac4124','#873f22',.7);
  line('#ffe77b',1,[-14,-12],[-1,-10],[12,-12]);
  shape('M-15 -13 Q-24 0 '+(-35+wind)+' 1 L-32 4 Q-23 5 -14 -9 L-24 4 L-19 3 L-13 -12Z','#c84a2a','#782c21',.7);
  for(let i=0;i<6;i++)oval(white,-14+3*cos(i*1.05),-14+2.6*sin(i*1.05),1.7,1.6);
  oval('#ffc338',-14,-14,2,2);g.restore();g.restore();
  arm([-11+lean,-52+bob],near,true);
  // Bamboo blank. Keep fixed distances between knots as it bends.
  const butt=[pivot[0]-cos(theta)*28,pivot[1]-sin(theta)*28];
  line('#533619',5.3,butt,pivot,far);line('#f4d28a',3.2,butt,pivot,far);
  for(let i=0;i<24;i++){
    const a=pole[i],b=pole[i+1],w=4.24-i*.122;
    line('#4b3819',w,a,b);line('#ffda82',w*.52,[a[0],a[1]-.5],[b[0],b[1]-.5]);
    if(i%4===3)oval('#594720',...b,w*.65,w*.59)
  }
  for(const [px,py] of [far,near]){
    oval(ink,px,py,5,4.1);oval(skin,px+.16,py-.3,4.5,3.4);
    for(let i=-1;i<2;i++)line(sun,1,[px+i*2-1,py-2],[px+i*2+1,py]);
  }
  if(stoneAge<.73)oval('#768982',...near,4,3);
  g.restore();
  fish.tip=[x+pole[24][0],y+pole[24][1]];
  return {feet,free:[x+near[0],y+near[1]]}
}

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
function drawPond(){
  ctx.save();ctx.scale(scene.width/v.w,scene.height/v.h);ctx.translate(-v.x,-v.y);
  ctx.clearRect(v.x,v.y,v.w,v.h);
  pondLife();showKeyNotes();drawBasket();cat();
  const pose=summerAngler();throwStone(pose);
  for(const [i,[x,y]] of pose.feet.entries()){
    const u=(t*.72+.5*i)%1;
    for(let j=0;j<14;j++)box(j%3?'#feab7266':'#39584675',x+3*sin(t*4+j*1.23)-3,y+3+j*1.25,5-j*.18,1);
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
