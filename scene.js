'use strict';
const scene=$('scene'), ctx=scene.getContext('2d');
const {box,line,poly,glow,oval}=pen(ctx);
const rings=[],particles=[],stones=[];
function resize(){
  const aspect=innerWidth/innerHeight;
  const oldWidth=v.w;
  v.h=Math.round(Math.max(734,536/aspect));v.w=Math.round(aspect*v.h);
  v.x=Math.round(heel[0]-v.w*(aspect<.86?.34:.412));v.y=Math.round(heel[1]-v.h*(aspect<.86?.55:.634));
  if(oldWidth>1 && ['cast','wait','bite','fight'].includes(fish.state)){
    const a=fish.goal;
    const newGoal=destination(fish.power);
    const dx=newGoal[0]-a[0],dy=newGoal[1]-a[1];
    fish.goal=newGoal;
    if(fish.state==='fight'){
      fish.home[0]+=dx;fish.home[1]+=dy;
    }
    fish.pos[0]+=dx;fish.pos[1]+=dy
  }
  scene.width=v.w;scene.height=v.h;
  lamp[0]=Math.max(194,v.x+35);lamp[1]=539+Math.max(0,lamp[0]-194)*.46;
  ctx.imageSmoothingEnabled=false;
}
function splash(x,y,n){
  rings.push({x,y,start:t,r:n*1.55+12});
  for(let i=0;i<n;i++){
    const a=random(0,TAU),d=random(6,43);
    particles.push({x,y,vx:cos(a)*d,vy:sin(a)*d*.6-random(19,72),start:t,life:random(.28,.62)})
  }
}
function ring(x,y,r,alpha,col='#9ed5fb'){
  if(alpha<=0)return;
  ctx.globalAlpha=clamp(alpha);
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.ellipse(x,y,r,r*.39,0,.2+i*2.09,1.86+i*2.09);
    ctx.strokeStyle=col;ctx.lineWidth=1.25;ctx.stroke()
  }
  ctx.globalAlpha=1
}
function stone(){
  let x=heel[0]+32,y=heel[1]-88+gear.seat*25;
  const count=Math.floor(random(2,6)),len=Math.min(116,(v.x+v.w-x-20)/3.25);
  for(let i=0;i<count;i++){
    let k=.73**i,dx=len*k,dy=(i===0?10:-16)*k;
    stones.push({x,y,dx,dy,h:49*k,start:t+.67+i*.44,hit:false});
    x+=dx;y+=dy
  }
}
function spray(){
  for(let i=stones.length-1;i>=0;i--){
    const b=stones[i],a=(t-b.start)/.44;
    if(a<0)continue;
    if(a>=1){splash(b.x+b.dx,b.y+b.dy,8);audio.cue('splash');stones.splice(i,1);continue}
    const x=b.x+b.dx*a,y=b.y+b.dy*a-sin(a*PI)*b.h;
    oval('#0c1931',x,y,3,2);box('#9fb8cb',x-1,y-1,3,1)
  }
  for(let i=rings.length-1;i>=0;i--){
    const r=rings[i],age=(t-r.start)/1.35;
    if(age>1){rings.splice(i,1);continue}
    ring(r.x,r.y,4+r.r*(1-(1-age)**2),.8*(1-age));
    if(age>.12)ring(r.x,r.y,r.r*(age-.11),.49*(1-age))
  }
  for(let i=particles.length-1;i>=0;i--){
    const r=particles[i],a=t-r.start;
    if(a>r.life){particles.splice(i,1);continue}
    ctx.globalAlpha=1-a/r.life;box('#ceecff',r.x+a*r.vx,r.y+a*r.vy+a*a*128,2,2);
  }
  ctx.globalAlpha=1
}
function rod(pose){
  const {hand,cast,pull}=pose,st=fish.state,life=fish.age;
  const flick=st==='cast'?sin(PI*clamp(life/.48)):0;
  let angle=-.63-.02*sin(2*t)-1.21*(st==='charge'?fish.power:cast)+.31*flick-.46*pull-.18*gear.seat;
  const compact=clamp((850-v.w)/310);
  const len=138-compact*(30+36*(1-fish.power)), bend=4+23*pull+19*flick+(st==='fight'?22*fish.tension:0);
  const point=u=>[hand[0]+cos(angle)*u*len,hand[1]+sin(angle)*u*len+u*u*bend];
  const points=Array.from({length:15},(_,i)=>point(i/14));
  const tip=fish.tip=point(1);
  line('#0a1020',3.3,point(-.15),...points.slice(0,8));
  line('#0b1020',2.1,...points.slice(6));
  line('#a6acc3',.65,...points.map(([x,y])=>[x,y-1]));
  line('#74473d',3,point(-.14),point(-.03));
  for(let i=1;i<=4;i++)line(i===4?'#f5ae78':'#e7ae72',2,point(i*.243-.018),point(i*.243));
  const reel=point(.059);
  oval('#111626',reel[0],reel[1]+4,5.8,5.4);
  oval('#b37657',reel[0]+1,reel[1]+3,3.6,3.3);
  oval('#2e3443',reel[0]+1,reel[1]+3,2,2);
  box('#eca467',hand[0]-2,hand[1]-2,4,3);
  if(gear.light){
    ctx.save();ctx.translate(...hand);ctx.rotate(aim);
    box('#293747',-1,1,14,4);box('#142031',11,0,4,6);box('#fff8c7',15,0,2,6);
    glow(17,2,11,'#ffec9db2');ctx.restore()
  }
  const charge=st==='charge';
  if(charge){
    const [x,y]=destination(fish.power);
    ring(x,y,14+2*sin(9*t),.85,'#ffcf8f');glow(x,y,16,'#ffb66569');box('#ffe3aa',x-1,y-1,3,3);
    ctx.setLineDash([2,7]);ctx.beginPath();ctx.moveTo(...hand);
    ctx.quadraticCurveTo(mix(hand[0],x,.5),Math.min(hand[1],y)-140,x,y);
    ctx.strokeStyle='#ffdeb276';ctx.lineWidth=1.35;ctx.stroke();ctx.setLineDash([]);
  }
  let rest=st==='idle'||charge;
  const pos=rest?[tip[0]-5+4*sin(t*2),tip[1]+44]:fish.pos;
  if(st==='land')return;
  ctx.beginPath();ctx.moveTo(...tip);
  ctx.quadraticCurveTo((tip[0]+pos[0])*.5-5,(tip[1]+pos[1])*.5+(rest?3:st==='fight'?9:30),...pos);
  ctx.strokeStyle=rest?'#bbc8d08a':st==='fight'&&fish.tension>.72?'#fb8466':'#c4d6debc';
  ctx.lineWidth=1.1;ctx.stroke();
  let [x,y]=pos;
  if(st==='wait'){
    const u=t%1.6/1.6;
    ring(x,y,4+20*u,.66*(1-u));ring(x,y,6,.62);
    for(let j=0;j<9;j++)box('#ffad5c88',x+sin(t*8+j*5)*2-j*.25,y+j*2,2+sin(j)*2,1)
  }
  if(st==='bite'||st==='fight'){
    const u=life%.64/.64;
    ring(x,y,7+34*u,.8*(1-u));
    if(st==='bite'){
      glow(x,y-24,28,'#ffa65466');box('#101727',x-4,y-46,8,20);box('#ffdf92',x-2,y-44,4,16);box('#ffdf92',x-2,y-23,4,5);
    }else{
      ctx.save();ctx.translate(x,y);ctx.rotate(.4*sin(21*t));ctx.globalAlpha=.67;
      ctx.drawImage(fishShadow,-21,-11,42,22);ctx.restore()
    }
    return;
  }
  if(rest)y+=7;
  glow(x,y-8,rest?9:19,rest?'#ffb45766':'#ff8c38aa');
  box('#11182a',x-1,y-15,3,18);box('#ff6845',x-2,y-12,5,6);box('#fff0ad',x-1,y-15,3,5);box('#fff5d6',x-2,y-6,5,3);
}
function smoke(pose){
  const age=t-gear.lit,live=gear.lit>=0;
  const fade=live?ease(.69,1.06,age):ease(2.1,0,t-gear.off);
  if(!fade)return;
  const [x,y]=pose.ember;
  ctx.save();ctx.globalCompositeOperation='lighter';
  glow(x,y,8+pose.glow*12,'#ff81216b');
  for(let i=0;i<72;i++){
    const a=i/72,phase=9*t-a*13;
    const X=x+5*sin(a*6+t*4)*a-52*a*a+sin(phase)*4*a;
    const Y=y-46*a+3*sin(phase*.53)*a;
    ctx.globalAlpha=.32*fade*(1-a)*(.67+.3*sin(i*6.6+t*3));
    box('#bbcbdf',X,Y,1.4+a*7,1.5+a*2);
  }
  const u=t-gear.puff-1.06;
  if(u>=0&&u<2.9){
    for(let i=0;i<35;i++){
      const a=clamp((u-i*.019)/2.16);
      if(a<=0||a>=1)continue;
      ctx.globalAlpha=.104*fade*sin(a*PI);
      oval('#98acbb',x+5+sin(a*5)*18-82*a*a+sin(i*12)*a*13,y-2-a*51+cos(i*3)*a*12,2+a*12,1+a*7)
    }
  }
  ctx.restore()
}
function camp(){
  let [x,y]=lamp;
  const compact=v.w<777;
  const cx=compact?x+8:x-53,cy=compact?y+74:y-10;
  oval('#070f2177',cx-7,cy+3,40,7);
  box('#0a1225',cx-21,cy-23,43,26);box('#273950',cx-19,cy-20,36,21);
  box('#31445f',cx-17,cy-18,30,16);box('#835546',cx+15,cy-19,6,18);
  box('#152335',cx-23,cy-27,46,9);box('#5c6872',cx-22,cy-27,44,4);box('#e7ac72',cx+14,cy-26,8,4);box('#d39c63',cx+17,cy-18,2,13);
  box('#a5a6a2',cx-7,cy-22,10,4);box('#1b3144',cx-5,cy-21,6,2);
  for(let i=0;i<6;i++)box('#212d4588',cx-12+i*4,cy-16,1,13);
  box('#d5b792',cx+18,cy-17,2,2);box('#dda375',cx-18,cy-24,28,1);
  line('#454154',1.5,[cx-18,cy-24],[cx-19,cy+1],[cx+17,cy+1]);
  ctx.drawImage(icon('R'),cx-15,cy-54,32,32);
  glow(cx+19,cy-18,43,'#ffa04731');
  if(gear.radio){glow(cx+7,cy-39,13,'#ffbf317d');box('#ffce7d',cx+6,cy-39,4,2)}
  oval('#13121c9a',x+7,y+7,18,4);
  ctx.drawImage(icon('lamp'),x-20,y-29,40,40);
  ctx.globalCompositeOperation='lighter';
  glow(x,y-8,56,'#ff651536');glow(x,y-8,20,'#ff943687');glow(x,y-8,9,'#ffe59bc4');
  ctx.globalCompositeOperation='source-over';
  const bx=x+(compact?59:41),by=y+(compact?57:19);
  oval('#141328a1',bx+4,by+2,24,5);
  ctx.drawImage(icon('basket'),bx-21,by-37,42,42);
  if(!compact){ctx.drawImage(icon('V'),cx-43,cy-17,21,21)}
  glow(bx-12,by-12,21,'#ffd17337');
  cat(x+88,y-5);
}
function cat(x,y){
  const arrive=ease(0,9,t-catArrival),feed=ease(0,.28,t-catMeal)*ease(5,3,t-catMeal);
  x-=Math.round((1-arrive)*(x-v.x+44));y+=sin(arrive*24)*6*(1-arrive);
  const walk=1-ease(.83,1,arrive),step=Math.round(2*sin(t*14)*walk);
  if(x<lamp[0]+58)y+=82*ease(1,.69,arrive);
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  oval('#0b152789',-4,0,25,5);
  const fur='#bc6843',dark='#713f39',cream='#ffd293';
  line(dark,5,[-6,-6],[-13,-4],[-23,-7],[-26+4*sin(t*3),-13+4*sin(t*2)]);
  line(fur,3,[-6,-7],[-13,-5],[-23,-8],[-26+4*sin(t*3),-14+4*sin(t*2)]);
  if(walk>.05){
    for(let j=0;j<4;j++){
      const limb=j<2?-9:5, stride=sin(15*t+j*2);
      const side=j%2?dark:fur;
      line(side,3,[limb,-9],[limb+5*stride,-1-Math.max(0,cos(15*t+j*2))*3])
    }
  }
  box(dark,-11,-10,9,10-Math.floor(walk*5));box(fur,-9,-16,14,14-Math.floor(walk*4));box(fur,1,-19,10,14);
  box(cream,6,-15,5,15-Math.floor(walk*6));box(dark,1,-12,3,12-Math.floor(walk*6));
  if(walk<.2){box(cream,-8,-2,8,2);box(cream,9,-2,4,2)}
  box('#d6874c',-8,-17,11,2);box(cream,-10,-15,1,5);
  box('#f2ad68',4,-20,3,7);box(dark,-10,-6,6,2);
  box('#924933',-9,-13,5,2);box(dark,-8,-8,5,2);
  ctx.translate(Math.round(5*feed),Math.round(13*feed+step+sin(t*3)*.5));
  box(dark,0,-26,13,10);box(fur,-1,-27,13,10);box(fur,1,-32,3,6);box(fur,9,-32,3,6);
  box(fur,2,-29,10,3);box('#eda96e',0,-28,2,6);box('#ffce8b',1,-31,1,4);
  box('#864033',5,-27,2,3);
  box(cream,10,-22,5,4);box(cream,4,-19,7,3);box('#302130',9,-24,2,2);box('#ffdc8b',10,-24);box('#291622',14,-23);
  if(t%6.8<.21)box(fur,9,-24,2,1);
  ctx.restore();
  if(feed>.1){box('#eaa174',x+18,y-2,9,2);glow(x+24,y-1,9,'#ff87495a')}
}
const fishShadow=fishArt(species[2],true);
function nature(){
  const rand=prng(2304);
  for(let i=0;i<270;i++){
    const x=v.x+v.w*rand(),y=v.y+v.h*rand();
    if(y>.79*x+330){
      let r=rand()**5*4+.65;
      oval('#0e192c99',x,y,r,r*.48);
      box(i%13===0?'#d4a58e8c':'#8492af64',x,y-1.5,r*.8,1)
    }
  }
  if(gear.light){
    for(let i=0;i<25;i++){
      const x=heel[0]+82+rand()*326+42*sin(t*.4+i),y=heel[1]-83-rand()*254+29*cos(t*.55+i);
      const da=Math.atan2(y-heel[1]+70,x-heel[0]-25)-aim;
      ctx.globalAlpha=.76*ease(.35,.1,Math.abs(da))*ease(420,290,Math.hypot(x-heel[0],y-heel[1]));
      ctx.save();ctx.translate(x,y);ctx.rotate(.25*sin(t+i));ctx.scale(cos(t*.4+i)>0?-1:1,1);
      ctx.drawImage(fishShadow,-15,-7,31,15);ctx.restore()
    }
    ctx.globalAlpha=1
  }
  // A very large, silent visitor occasionally passes beyond the float.
  const drift=(t+51)%93/16;
  if(drift<=1){
    ctx.save();ctx.translate(v.x+v.w+240-drift*(v.w+480),v.y+v.h*(.32-.22*drift));
    ctx.rotate(.21);ctx.globalAlpha=.41*sin(PI*drift);
    const edge=(u,side)=>[-187+380*u, sin(t*2.7-u*6)*u*u*34+side*(
      39*Math.sqrt(Math.max(0,sin(u*PI)))*(1.24-u)+
      27*ease(.85,1,u)+36*ease(0,1,1-Math.abs(u-.38)*10)
    )];
    const points=Array.from({length:70},(_,i)=>i/69);
    poly('#020b1a',...points.map(u=>edge(u,1)),...points.reverse().map(u=>edge(u,-1)));
    ctx.restore()
  }
  if(weather>0){
    for(let i=0;i<230;i++){
      const x=v.x+v.w*((rand()+1-t*.13%1)%1),y=v.y+v.h*((rand()+t*.97)%1);
      ctx.globalAlpha=weather*(.1+.13*rand());line('#a3c1e4',1,[x,y],[x-4,y+11]);
      const u=(t*1.6+rand())%1;
      if(i%3===0)ring(v.x+v.w*rand(),v.y+v.h*rand(),u*12,.45*(1-u)*weather)
    }
    ctx.globalAlpha=1
  }
}
function drawScene(pose){
  ctx.setTransform(1,0,0,1,-v.x,-v.y);
  ctx.clearRect(v.x,v.y,v.w,v.h);
  nature();camp();rod(pose);smoke(pose);spray()
}
