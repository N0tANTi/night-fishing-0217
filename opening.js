'use strict';
// A single camera move over the live water. A real input always wins, including the first one.
let entering=true;
function finishOpening(){
  if(!entering)return;
  entering=false;locate();
  $('opening').hidden=true;
  $('water').style.transform='';
  $('water').style.opacity='';
  $('hud').style.opacity='';
  $('game').classList.add('ready')
}
function opening(){
  if(!entering)return;
  if(t>=5.6||matchMedia('(prefers-reduced-motion: reduce)').matches)return finishOpening();
  const drift=1-ease(-.52,5.26,t);
  locate();
  if(!summer){v.x+=drift*v.w*.42;v.y-=drift*v.h*.146}
  $('water').style.transform='scale('+(1+(summer?.32:.48)*drift)+')';
  $('water').style.opacity=ease(0,summer?.72:1.22,t);
  $('hud').style.opacity=ease(4.51,5.6,t);
  $('opening').style.setProperty('--matte',(11.7*ease(5.1,3.67,t))+'vh');
  $('opening').style.opacity=ease(5.34,4.14,t);
  $('credits').style.setProperty('--spacing',(.16+.31*ease(.47,4.4,t))+'em');
  $('credits').style.opacity=ease(.54,1.74,t)*ease(4.31,3.12,t);
  $('credits').style.filter='blur('+((1-ease(.61,1.66,t)+ease(3.48,4.26,t))*6)+'px)'
}
for(const name of ['pointerdown','keydown','wheel']){
  document.addEventListener(name,finishOpening,{capture:true,once:true})
}
