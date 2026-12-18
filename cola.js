'use strict';
// All times are relative to the V press. A single clock drives the fingers, bubbles and sound.
const cola={open:.66,first:1.67,second:2.12,end:3.58};
const colaSounds=[[cola.open,'can'],[cola.first,'sip'],[cola.second,'sip'],[2.74,'sigh']];
function stepCola(){
  if(gesture.name!=='V'||gesture.interrupted||t-gesture.start>=cola.end)return;
  if(!['idle','wait'].includes(fish.state)){
    gesture.interrupted=true;gesture.stop=t;
    return
  }
  while(gesture.cue<colaSounds.length&&t-gesture.start>=colaSounds[gesture.cue][0]){
    audio.cue(colaSounds[gesture.cue++][1])
  }
}
function colaPose(age){
  if(gesture.name!=='V'||age>=cola.end)return null;
  const blend=rig.gesture*(gesture.interrupted?ease(.22,0,t-gesture.stop):1);
  const weight=blend*(1-ease(3.27,cola.end,age))*ease(0,.23,age);
  if(weight<=0)return null;
  const pulse=(a,b,c,d)=>ease(a,b,age)*ease(d,c,age);
  const gulp=at=>pulse(at-.085,at+.024,at+.051,at+.19);
  const swallow=gulp(cola.first)+gulp(cola.second);
  const open=age-cola.open;
  const pop=pulse(.6,.69,.71,.85);
  const lift=pulse(.92,1.39,2.44,2.95);
  const sip=pulse(1.36,1.72,2.18,2.56);
  const liftCan=pulse(.19,.54,2.97,3.32);
  const reach=pulse(.29,.52,2.91,3.29);
  const relax=pulse(2.43,2.86,2.96,3.36);
  const gaze=pulse(.01,.26,.73,1.32);
  const tilt=-.12+.18*liftCan+.76*lift+.87*sip+.11*swallow+.1*sip*ease(1.85,2.18,age)-.12*pop;
  return {age,open,pop,swallow,lift,sip,liftCan,reach,relax,tilt,weight,
    alpha:pulse(.17,.3,3.18,3.36)*blend,
    nod:weight*(16*gaze-8*lift-22*sip-3.7*swallow+10*relax),
    lean:weight*(3.1*gaze-2.8*sip+2.5*relax),
    shrug:weight*(2*gaze-.8*lift-1.45*sip-1.1*swallow+1.8*relax),
    eyes:weight*(pulse(1.49,1.6,2.24,2.5)+pulse(2.67,2.74,2.81,2.92))}
}
// The rim rotates about the lips during both sips. In canvas coordinates
// the bottom of a right-facing can swings anticlockwise, away from the face.
function colaGrip(c,sx,sy,mouth){
  const {lift,liftCan,reach,pop,tilt}=c;
  const x=sx-4+25*reach+2.4*pop;
  const y=sy+30-23*liftCan+2.2*pop;
  const lipX=mouth[0]+.9+cos(tilt)+9*sin(tilt);
  const lipY=mouth[1]-sin(tilt)+9*cos(tilt);
  return [mix(x,lipX,lift)+5*sin(PI*lift),mix(y,lipY,lift)]
}
function drawCola(c,grip){
  if(c.alpha<.001)return;
  const {line,poly,box,oval,glow}=pen(brush);
  const {open,tilt}=c;
  const tab=ease(-.125,.02,open)*ease(.27,.04,open);
  const hook=ease(-.26,-.11,open)*ease(.29,.08,open);
  brush.save();
  brush.globalAlpha=c.alpha;
  brush.translate(...grip);brush.rotate(-tilt);
  // Rolled aluminium seams, cool reflected sky and warm light on the lacquer.
  const body='#ed403f';
  poly('#46192a',[-5.7,-7],[-4.6,-9],[4.6,-9],[5.7,-7],[5.7,6],[4.3,8.6],[-4.3,8.6],[-5.7,6]);
  poly(body,[-5,-6],[-4.2,-8.5],[4.2,-8.5],[5,-6],[5,6],[4,7.6],[-4,7.6],[-5,6]);
  line('#a01d36',2,[3.8,-6.4],[3.8,6.1]);
  line('#ff8760',1.6,[-3.7,-6],[-3.7,5.3]);
  line('#ffd68b',1,[-3.7,-6],[-3.7,-3.2]);
  line('#77586a',2.1,[-3.7,8.2],[3.7,8.2]);
  line('#b9cfe9',1.35,[-3.8,7.9],[3.7,7.9]);
  line('#fff9ce',1,[-3.6,7.8],[-.9,7.8]);
  // A cream wave, a crescent and tiny beads of condensation.
  poly('#fff6ce',[-5,1],[-2,.6],[1,-1.7],[5,-2.6],[5,-.45],[2,.04],[-1,2.2],[-5,3.45]);
  oval('#ffdf92',.1,-4.2,1.76,1.7);oval(body,.85,-4.8,1.49,1.43);
  box('#fff5db',2,-6,1,1);box('#c2dfff',3,3,1,1);box('#fff7c7',-1,5,1,1);
  oval('#d7e9f7',0,-8.9,4.95,1.55);oval('#73889f',0,-9.25,4.05,.95);
  if(open>=0)oval('#162138',-1.3,-9.18,1.6,.82);
  const tip=[2.5-2.8*tab,-9.8-3.7*tab];
  line('#f0f9ff',1.25,[0,-9],tip);
  line('#fff7ce',.9,[-4,-8.5],[-1,-8.2]);
  // Draw the hand across the near face, with an index finger that hooks under the ring.
  line('#713c37',3.3,[-5.4,3.1],[-2,3.95],[.1,3.9]);
  line('#ea9464',1.75,[-5.1,2.9],[-2,3.8],[.4,3.8]);
  line('#d07a57',1.7,[-5,1.3],[-2,1.8],[0,1.7]);
  line('#9f4837',2.4,[-4.9,.1],[-3.7,-.75-4.3*hook],[-1.1,-1.5-6.8*hook]);
  line('#ffbe82',1.7,[-4.9,.1],[-3.7,-.75-4.3*hook],[-1.1,-1.5-6.8*hook],
    [mix(-.4,tip[0],hook),mix(-1.48,tip[1],hook)]);
  if(open>=0&&open<.67){
    if(open<.38)glow(-2,-10,10*ease(.38,0,open),'#ffe5aa60');
    // Ballistic fizz glints in the lamplight, then falls back toward the can.
    for(let i=0;i<13;i++){
      const u=(open-.011*i)/(.29+.044*(i%6));
      if(u<0||u>=1)continue;
      const x=-1.6+(10+sin(i*8.37)*(9+i%4*2.4))*u;
      const y=-10-u*(28+i%5*6)+32*u*u;
      brush.globalAlpha=c.alpha*ease(0,.08,u)*ease(1,.54,u);
      oval(i%3?'#ffedbd':'#d0f8ff',x,y,.66+i%3*.17,.91+i%2*.33)
    }
  }
  brush.restore()
}
