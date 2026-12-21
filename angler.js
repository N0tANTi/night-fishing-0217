'use strict';
// Small painted shapes. Local transforms let each joint carry its own highlights.
function pondPaint(g){
  function fill(path,c,rim,w=.82){
    const p=new Path2D(path);g.fillStyle=c;g.fill(p);
    if(rim){g.lineWidth=w;g.strokeStyle=rim;g.stroke(p)}
  }
  function stroke(path,c,w=1){
    g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(path))
  }
  function silk(x,y,a,b,...colors){
    const grad=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad
  }
  return {fill,stroke,silk,...pen(g)}
}
// Keep the complete arc of the rod inside this layer. It also provides the
// moving silhouette which the pond refracts just below the waterline.
const pondActor=summer?sheet(936,912):null;
function summerAngler(){
  const [x,y]=heel,hold=handling(),g=pondActor.getContext('2d');
  g.setTransform(2.4,0,0,2.4,-120*2.4,-40*2.4);
  g.clearRect(120,40,390,380);
  const {fill,stroke,silk,box,line,oval,glow,poly}=pondPaint(g);
  const breath=sin(t*2.48),tug=rig.pull,cast=rig.cast,back=rig.charge,rise=rig.lift;
  const wind=sin(t*2.17)*1.63+sin(t*4.21)*.63+cast*3;
  const lean=breath*.85-7*back-6*tug+10*cast-4*rise+hold.lean;
  const bob=.85*breath-2*tug+2*cast-3*rise;
  const stoneAge=gesture.name==='B'?t-gesture.start:3;
  const windUp=ease(0,.46,stoneAge)*ease(.74,.49,stoneAge);
  const throwOut=ease(.47,.72,stoneAge)*ease(1.32,.8,stoneAge);
  const ink='#141c2d',dark='#101727',light='#fff9d7',skin='#faaf78',rim='#6e3e3a';
  g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
  // Project the seated silhouette along the empty face of the space bar.
  g.save();g.rotate(-.36);
  oval('#63432833',-19,-9,52,10);oval('#4022204f',-9,-6,34,9);
  oval('#3622247b',-6,-4,25,6);g.restore();

  // Draw the calves from the knee down in a bone-local frame. The instep
  // points down, the toes brush the water, and the ankle counter-rotates.
  const feet=[];
  for(let i=1;i>=0;i--){
    const phase=2.04*t+i*2.67;
    const knee=i?[32,-10]:[22,-4];
    const swing=sin(phase)*(i?5:6.2)+cast*8-tug*4;
    const dx=(i?28:17)+swing,dy=(i?59:65)-.36*swing+1.1*cos(phase);
    const len=Math.hypot(dx,dy);
    const angle=Math.atan2(-dx,dy);
    g.save();g.translate(...knee);g.rotate(angle);g.scale(1,len/66);
    const skinTone=i?silk(-6,0,6,0,'#753f39','#b66043','#ec9460','#ffe6a2'):
      silk(-6,0,6,0,'#9c4b3e','#de7552','#ffb97c','#ffdf9b');
    fill('M-6 -4 Q1 -12 6 -3 C8 2 6 4 6 8 Q5 15 5 26 L2 56 L2.6 66 L-2.5 66 Q-1 57 -4 43 C-7 29 -8 22 -6 14Z',skinTone,rim,.88);
    fill('M-6 -3 L6 -3 L6 7 L1 12 L-2 17 L-6 21Z',i?'#3c213891':'#7e273845');
    stroke('M4 11 L4 27 L1.6 50 M1 57 L1.3 62','#fff2bc',1.22);
    stroke('M-6 19 Q-7 30 -4 38 L-2 51','#9a443a',.89);
    g.translate(0,65);g.rotate(-.06-i*.077+.1*sin(phase+.56));
    const toe=g.getTransform().transformPoint({x:6,y:11});
    fill('M-2.6 -3 Q-2.4 0 -3.2 2 Q-4 5 -.6 6 L1.6 8 Q4 13 7 13 L10 12.5 Q12 11 10 10 L7 9 Q3 5 2.4 -3',skinTone);
    stroke('M-2.6 -3 Q-2 0 -3 2 Q-4 5 -.6 6 L2 8 Q5 15 10 12 M10.6 10.6 Q4 8 2 -2',rim,.84);
    stroke('M1 -2 Q2 6 8 10 L10 10.4 M8 11 L8.7 11.6',light,.94);
    if(!i){
      stroke('M-2.5 -6 L-.1 -4.7 L2.5 -5.4','#af4635',1.4);
      oval('#ffda60',-2,-4.8,1.24,1.24);box(light,-2.5,-5.5)
    }
    g.restore();
    feet.push([120+toe.x/2.4,40+toe.y/2.4])
  }

  // Continuous bending rod. Both supporting palm and reel crank are derived
  // from the same shaft, including the wind-up and the follow through.
  const pivot=[24+lean*.78+6*back-3*tug+cast*8,-17+bob-11*back-10*tug-11*rise];
  const theta=-.716+.02*breath-.94*back+.45*cast-.26*tug-.42*rise;
  const bend=.9+.93*tug+1.05*cast+.47*rise-.73*back+sin(t*7)*.027;
  const pole=[pivot];
  for(let i=0;i<24;i++){
    const a=theta+bend*((i+.5)/24)**1.47;
    pole.push([pole[i][0]+cos(a)*7.92,pole[i][1]+sin(a)*7.92])
  }
  const far=pole[4],reel=[pivot[0]-7*sin(theta),pivot[1]+7*cos(theta)];
  const crank=[reel[0]+6*cos(rig.turns),reel[1]+4.8*sin(rig.turns)];
  const near=[mix(pivot[0]-3*cos(theta),crank[0],rig.winding),mix(pivot[1]-3*sin(theta),crank[1],rig.winding)];
  near[0]=mix(near[0],-28,windUp)+throwOut*24;
  near[1]=mix(near[1],-54,windUp)-throwOut*37;
  if(hold.weight){
    near[0]=mix(near[0],hold.hand[0],hold.weight);
    near[1]=mix(near[1],hold.hand[1],hold.weight)
  }
  const linen=silk(-18,-47,14,-39,'#e7cb9f','#fff6d3','#fcffef','#fddca9');
  // Draped skirt. Deep folds fan out from the waist and cross both knees.
  g.save();g.transform(1,0,wind*.025,1,0,0);
  fill('M-18 -30 Q-26 -24 -30 -14 L-38 -6 L-32 -5 Q-34 2 -21 4 L-16 13 L-10 14 L-8 19 L-3 18 L3 24 L10 22 L14 24 Q21 23 23 18 L26 9 L32 5 L32 2 L41 -4 L38 -11 Q35 -18 14 -22 L4 -29Z',silk(-21,-19,14,21,'#29344d','#142034','#233957','#101829'),ink,1.2);
  fill('M-20 -26 Q-25 -14 -34 -8 L-29 -9 L-31 -4 L-17 -4 L-23 -10 Q-15 -3 -9 -4 Q-20 -15 -16 -21 L-6 -15 L-10 -25Z','#39506a');
  fill('M-12 -23 Q4 -13 22 -16 L14 -20 L33 -14 L38 -9 L33 -10 L29 -5 L22 -4 L13 1 L18 -6 L-3 -10 L13 -10 L0 -13Z','#405673');
  fill('M-7 -21 Q11 -17 22 -18 L29 -15 L18 -16 L12 -15 L3 -16Z M-15 -15 Q-1 -5 11 -6 L19 -7 Q10 3 -5 -5 L4 -4Z','#61748a');
  fill('M-26 -3 L-14 0 L-4 15 L-9 12 L-12 12Z M-6 1 L2 4 L9 19 L4 18Z M20 2 L15 17 L21 10 L20 19 L16 21 L12 19 L14 10Z','#344764');
  stroke('M-34 -7 L-27 -13 L-22 -23 M18 -20 L30 -17 L35 -14 M-19 -17 Q-17 -10 -10 -8 M-1 1 L7 4 L11 11 M28 -7 L19 -1','#728092',1.15);
  stroke('M-21 0 L-15 11 L-9 12 L-7 16 L-3 15 L4 21 L10 19 L15 21 L20 19 Q21 7 30 4 L30 1 L39 -5','#b38952',1.06);
  stroke('M8 20 L11 19 L15 21 M25 7 L30 4 L30 1 L37 -4','#ffde8b',.8);
  g.restore();

  function arm(a,b,front){
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy));
    const depth=Math.min(20,Math.sqrt(Math.max(16,27*27-d*d/4)));
    // Fold the elbow below the shoulder, even when the hand crosses the body.
    const elbow=[a[0]+dx*.5-dy/d*depth,a[1]+dy*.5+Math.abs(dx/d)*depth];
    if(front){
      const fold=ease(16,-13,dx);
      elbow[0]=mix(elbow[0],a[0]-7,fold);elbow[1]=mix(elbow[1],a[1]+20,fold)
    }
    const at=(p,q,l)=>{
      g.save();g.translate(...p);g.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));
      g.scale(Math.hypot(p[0]-q[0],p[1]-q[1])/l,1)
    };
    at(elbow,b,26);
    fill('M-2 -4 C6 -6 16 -2 24 -2.6 L27 -2 L26 2.6 C19 2 9 5 -1 4 Q-6 2 -2 -4',silk(0,-4,0,4,front?'#ffdc9c':'#ffc183',skin,front?'#c66247':'#9c4a3b'),rim);
    stroke('M3 -3 L9 -3 L19 -1.6 M20 -1.7 L23 -2',light,1.12);
    if(front)stroke('M19 -2 L19.5 2.7','#633636',1.45);
    g.restore();
    at(a,elbow,27);
    fill('M-6 0 Q-7 -8 2 -8 L10 -7 L13 -8 L17 -5 L22 -6 L27 -4 L27 6 L22 6 L20 8 L13 7 L10 9 L4 8 Q-6 7 -6 0',silk(0,-8,1,8,light,front?'#fff2cd':'#e6cdad','#a09386'),'#594139',.89);
    fill('M0 6 L9 4 L5 2 L15 3 L12 1 L17 -2 L15 3 L18 6 L11 5 L8 7Z','#bab2a2');
    stroke('M-4 -2 Q-1 -8 5 -6 L9 -5 M10 -4 L13 -6 L16 -4','#fffde9',1.83);
    fill('M19 -6 L23 -6 L24 0 L23 6 L19 7 L20 2Z','#f9eac3','#93775c',.9);
    stroke('M21 -5 L21 -1','#fffde8',1.74);
    g.restore()
  }
  arm([10+lean,-56+bob],far,false);

  g.save();g.transform(1,0,-lean/55,1-bob/55,0,0);
  fill('M-8 -75 L-10 -61 L-17 -56 L-4 -46 L9 -48 L5 -69Z',skin,rim);
  fill('M-7 -61 L-4 -67 L6 -65 L6 -59 L2 -55Z','#aa4c3e');
  fill('M-16 -58 L-6 -61 L9 -58 L17 -50 L21 -43 L20 -38 L13 -32 L13 -25 Q-4 -23 -20 -29 L-18 -33 L-21 -38 L-19 -46Z',linen,'#593932',1.08);
  fill('M-14 -52 L4 -48 L9 -42 L6 -47 L13 -46 L10 -55 L18 -47 L17 -51 L3 -60 L-10 -59Z M-17 -41 L1 -39 L-4 -36 L14 -38 L9 -34 L13 -32 L3 -33 L8 -28 L-18 -29Z','#c8b594');
  stroke('M11 -55 L16 -42 L14 -33 M1 -38 L-5 -39','#916d56',.76);
  stroke('M10 -53 L12 -48 M16 -46 L18 -42 M6 -31 L9 -30','#fffef0',1.8);
  fill('M-20 -32 Q-4 -27 12 -30 L13 -25 Q-5 -21 -21 -27Z','#582f25',ink);
  stroke('M-18 -31 L-4 -28 L11 -29 M-8 -25 L8 -25','#ce8245',.87);
  fill('M5 -29 L10 -30 L10 -25 L6 -25Z','#713f27','#ffcf76',1.24);
  // Small saddlebag sits behind the near elbow.
  fill('M-25 -29 L-13 -27 L-15 -14 L-29 -18Z','#744132','#301e25',1.27);
  fill('M-25 -29 L-13 -27 L-15 -21 L-28 -23Z','#aa5731','#432129');
  stroke('M-25 -28 L-14 -26 M-28 -20 L-27 -17 L-24 -16','#ffbb62');
  oval('#faca68',-21,-23,1.5,1.5);
  // Layer ribbons along a travelling wave. Every strand is rooted at the
  // nape, with a different drift rate for the fringe and trailing ends.
  function strand(root,span,width,drop,phase,amp,colors){
    const top=[],bottom=[],accent=[];
    for(let i=0;i<=26;i++){
      const u=i/26;
      const flutter=sin(3.4*t+phase-8*u)+.42*sin(5.4*t+phase-13*u);
      const xx=root[0]-span*u+wind*1.7*u;
      const yy=root[1]+drop*u+amp*flutter*u+wind*u*1.25+4*sin(u*4.6);
      const w=width*(1-u**2.76)*(.74+.22*sin(u*7+phase));
      top.push([xx,yy-w]);bottom.unshift([xx,yy+w]);accent.push([xx,yy-w*.44])
    }
    poly(colors[0],...top,...bottom);
    line(colors[1],1.01,...top.slice(2,22));
    line(colors[2],width*.28,...accent.slice(3,14));
    line(colors[1],.7,...accent.slice(18,25))
  }
  strand([-7,-71],67,14,21,.3,3.8,[ink,'#b67b52','#494656']);
  strand([-8,-66],63,13,27,1.2,5,[dark,'#35465a','#223047']);
  strand([-9,-70],73,8,21,.12,4.3,['#1b2439','#534759','#394761']);
  strand([-9,-74],81,4.4,17,.84,5.4,['#29283a','#926548','#495066']);
  for(let j=0;j<6;j++)strand([-9,-71+j],59+3*j,1.1,10+j*6,j*.92,4.8,[ink,ink,'#554043']);
  strand([-9,-56],78,5.2,22,1.4,5,['#9e2430','#df3c28','#d02c20']);
  strand([-10,-57],92,6,10,.2,4.7,['#de2920','#ff983e','#ff5924']);
  strand([-11,-57],82,2.3,10,.2,4.7,['#ff4924','#ffc053','#ff7835']);

  // Three-quarter profile: a warm reflected jaw, one eye facing the float,
  // loose temple locks and a brass earring which follows the head tilt.
  g.save();g.translate(1.7,-72);g.rotate(.08-.18*tug+.13*cast+hold.look*.014+.034*breath);
  fill('M-17 1 L-16 -11 Q-11 -22 2 -19 Q14 -19 15 -8 L15 -5 L13 6 L4 8 L-6 18 L-19 17Z',dark,ink);
  fill('M-6 -11 Q5 -18 13 -9 L13.4 -3.4 L15.9 .5 L14.1 1.7 L13.8 4.6 L12 7.6 Q11.6 10 9 10 L3.6 8.9 L-3 5 L-7 0Z',
    silk(0,-8,7,9,'#c26b4f','#ffac76','#ffcd92','#ffe2a5'),'#51302e',.8);
  fill('M-4 -6 L6 -12 L13 -9 L13 -5 L10 -6 L7 -3 L4 -5 L2 3 L-4 7Z','#ce6f4a');
  fill('M-1 4 L5 7 L10 9 L8 10 L2 9 L-3 6Z','#e98461');
  stroke('M13 -6 L13 -3 L15.7 .3 L14 .8 M12 7 L11 8.7 L9 9.4','#fff4be',1.03);
  stroke('M7 -4.4 L9 -5.2 L11.8 -4.9','#642e2c',.87);
  const blink=ease(.12,.024,Math.min(Math.abs((t+.8)%4.84-1),Math.abs((t+.8)%9.68-1.36)));
  g.save();g.translate(10,-.27);g.scale(1,1-blink*.96);
  fill('M-2 -1 Q0 -2 2 -1 L1 1 L-1 1Z','#fffce9');
  oval(ink,.65,-.28,1.25,1.82);oval('#925027',.69,.58,.74,.51);
  oval('#fffddd',1,-1,.44,.46);g.restore();
  stroke('M7 -2 L8 -1 L10 -1.7 L12 -1.4',dark,1.13);
  stroke('M6 2 L8 2.6 M8 1.9 L9 2.5 M12 4 L13.5 4.1','#ca5944',.8);
  stroke('M11 4.1 L13.6 4.3','#873a34',.67);
  fill('M-21 15 Q-21 3 -18 -9 C-15 -22 3 -25 11 -17 Q16 -13 15 -8 L10 -10 L14 -5 Q7 -6 5 -11 Q6 -5 3 -2 L3 7 L1 4 L-3 12 L-9 14 L-7 10 L-16 15Z',
    silk(-18,-16,0,5,'#503e42','#293049','#151d30','#1d1927'),ink,.92);
  fill('M-18 -4 L-16 -12 L-10 -18 L-2 -20 L4 -20 L9 -17 L0 -18 L-5 -16 L-4 -14 L-12 -9 L-11 -12Z','#505366');
  fill('M-13 -12 L-6 -18 L2 -19 L-6 -16 L-6 -14Z M-10 -6 L-4 -12 L-6 -6 L-13 1Z M3 -16 Q10 -16 13 -10 L9 -12 L8 -11Z','#354059');
  stroke('M-19 -6 L-16 -13 L-10 -18 L-3 -20 L3 -20 L9 -17 M11 -16 L14 -12','#faaf5f',1.28);
  stroke('M-17 -10 Q-10 -21 1 -18 M-3 -17 L-8 -14 M6 -17 L10 -13','#cf9c61',.86);
  stroke('M-16 -13 Q-12 -23 0 -21 Q6 -21 7 -26 M2 -21 Q13 -20 16 -13 M6 -14 Q11 -6 17 -7','#39303a',.8);
  stroke('M-1 1 Q3 10 -4 14 M3 -8 Q7 -4 4 5 Q4 9 6 11',ink,1.26);
  fill('M0 1 Q-5 -5 -5 1 Q-5 5 -1 5Z',skin,rim);
  stroke('M-4 1 Q-3 0 -2 3','#a34b38');
  oval('#fff8bf',-2,5,1.15,1.25);
  line('#ffc756',.76,[-2,5],[-3+wind*.38,10]);oval('#ffdc6e',-3+wind*.38,10,1.24,1.62);
  // A red cord, a tiny white wildflower and its bent leaf.
  stroke('M-19 1 L-7 -7 M-17 2 L-9 -4','#e44321',1.54);
  stroke('M-17 0 L-9 -5','#ffb735',.94);
  for(let i=0;i<5;i++)oval(light,-14+2.18*cos(i*1.257),-3+2.24*sin(i*1.257),1.52,1.64);
  oval('#f39d15',-14,-3,1.56,1.56);
  g.restore();
  fill('M-15 -62 Q-6 -60 5 -61 L10 -60 L11 -54 L15 -50 L11 -49 L-2 -51 L-15 -54 L-18 -59Z',
    silk(-4,-62,-3,-49,'#ff7531','#dc2c1b','#8b1f29'),'#651626',1.03);
  stroke('M-14 -61 Q-1 -58 8 -60 M-9 -56 L6 -55 L9 -57','#ff9c42',1.22);
  stroke('M-7 -53 L8 -52 L11 -54','#f3361c',2);
  g.restore();
  arm([-12+lean,-52+bob],near,true);

  const butt=[pivot[0]-cos(theta)*24,pivot[1]-sin(theta)*24];
  line('#351f1c',5.4,butt,pivot,far);
  line('#844420',3.95,butt,pivot,far);
  line('#e5a359',1.42,[butt[0],butt[1]-1],[pivot[0],pivot[1]-1],far);
  for(let i=0;i<24;i++){
    const a=pole[i],b=pole[i+1],w=3.92-i*.12;
    line('#202432',w,a,b);
    line('#9b8370',w*.49,[a[0],a[1]-.39],[b[0],b[1]-.39]);
    line('#fff3bb',w*.21,[a[0],a[1]-.76],[b[0],b[1]-.76]);
    if(i%4===3){
      oval('#482a25',...b,w*.71,w*.75);
      oval('#f1ac50',b[0],b[1]-.24,w*.41,w*.57);
      box('#fffecd',b[0],b[1]-.68*w,1.2,1.2)
    }
  }
  for(let i=0;i<10;i++){
    const u=i*2.53;
    line(i%8?'#351f1d':'#ffbe66',i%8?.84:1.9,
      [butt[0]+cos(theta)*u+sin(theta)*2,butt[1]+sin(theta)*u-cos(theta)*2],
      [butt[0]+cos(theta)*u-sin(theta)*2,butt[1]+sin(theta)*u+cos(theta)*2])
  }
  line(ink,3.2,pivot,reel);
  for(const [i,c] of [ink,'#d78b3c','#ffcf70','#744026',ink,'#d39244'].entries())oval(c,...reel,7-i*1.13,6.6-i*1.09);
  line('#fbcc7d',1.65,reel,crank);oval('#562b24',...crank,2.25,2.11);
  box(light,crank[0],crank[1]-2,1.66,1.44);
  function palm(point,front){
    g.save();g.translate(...point);g.rotate(front?theta*.48:theta);
    const reach=front?Math.max(ease(.7,.8,stoneAge)*ease(1.27,.92,stoneAge),
      delivery?ease(.55,.64,t-delivery.toss)*ease(.91,.69,t-delivery.toss):0):0;
    if(reach>0){
      g.save();g.scale(delivery?.dir<0?-1:1,1);
      for(let i=0;i<4;i++){
        const points=[[2,i-2],[2+reach*(7-i*.65),(i-2)*(1+reach*.88)]];
        line(rim,2.17,...points);line(skin,1.28,...points)
      }
      g.restore()
    }
    fill('M-5 1 L-4 -3 L-2 -4 L1 -4.4 L4 -3 L5 -2 L4 1 L2.8 3 L.5 4 L-4 3Z',
      silk(0,-4,0,5,'#ffe0a4',skin,'#b05035'),rim,.91);
    stroke('M-4 -2 L-1 -3.5 L3 -3 M-3 1 L-1 0 L2 -1',light,1.06);
    stroke('M4 0 L2 0 M3.5 1.4 L1.5 1 M2 2.6 L.5 2','#b35c41',.82);
    if(front)stroke('M-4 1 Q-2 -1 1 -2','#fca667',1.5);
    g.restore()
  }
  palm(far,false);palm(near,true);
  if(stoneAge<.73)oval('#657878',...near,4,3);
  glow(-12,-87,31,'#ffcf7124');
  g.restore();
  fish.tip=[x+pole[24][0],y+pole[24][1]];
  return {feet,free:[x+near[0],y+near[1]]}
}
