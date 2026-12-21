'use strict';
const $=id=>document.getElementById(id);
const PI=Math.PI, TAU=PI*2, sin=Math.sin,cos=Math.cos;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,x){let v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
function prng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function sheet(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pen(c){
  const box=(ink,x,y,w=1,h=1)=>{c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const path=pts=>{c.beginPath();for(const p of pts)c.lineTo(...p)};
  const poly=(ink,...pts)=>{path(pts);c.fillStyle=ink;c.fill()};
  const line=(ink,w,...pts)=>{path(pts);c.lineWidth=w;c.strokeStyle=ink;c.stroke()};
  const oval=(ink,x,y,w,h)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=ink;c.fill()};
  const glow=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
  return {box,line,poly,oval,glow};
}
// Small, hand-pixelled objects shared between the shore and the shortcuts.
const icons={};
function icon(type){
  if(icons[type])return icons[type];
  const art=sheet(24),ctx=art.getContext('2d'),{box:b}=pen(ctx);
  const k='#111a2d',m='#70849e',n='#405477',w='#ecf3ed',s='#b3cbdb',y='#ffce79',o='#db7846',r='#c84e45',d='#78433a',u='#56c2c9';
  const px=(x1,y1,x2,y2,col,width=1,height=1)=>{
    const cnt=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
    for(let i=0;i<=cnt;i++) b(col,mix(x1,x2,i/cnt),mix(y1,y2,i/cnt),width,height);
  };
  const star=(x,z,col)=>{b(col,x-1,z,3);b(col,x,z-1,1,3)};
  if(type==='Z'){
    for(let i=0;i<64;i++){const a=i*TAU/64; b(s,Math.round(9+cos(a)*6),Math.round(9+sin(a)*6),2,2)}
    px(15,15,20,20,y,3,3);b(w,6,9,8,2);b(w,9,6,2,8)
  }
  if(summer&&(type==='moon'||type==='introMoon')){
    for(let i=0;i<8;i++)b(y,Math.round(11+cos(i*.7854)*9),Math.round(11+sin(i*.7854)*9),2,2);
    for(let i=0;i<24;i++)for(let j=0;j<24;j++)if(Math.hypot(i-11.5,j-11.5)<6.1)b(i+j>24?y:'#fff7bb',i,j)
  }else if(type==='moon'||type==='introMoon'){
    for(let j=0;j<24;j++)for(let i=0;i<24;i++){
      let a=Math.hypot(i-10,j-12),h=Math.hypot(i-14,j-8);
      if(a<8.8&&h>7.8)b(a>8.2?o:h<8.6?y:'#ffe3a0',i,j);
    }
    star(14,4,y);star(20,9,w);b(w,16,12);b('#ffcb77',3,3);b('#e6eeff',22,4)
  }
  if(type==='basket'){
    px(5,11,8,4,d,2);px(15,4,18,11,d,2);b(y,8,4,8);b(k,3,10,18,10);b(k,5,18,14,3);
    for(let j=10;j<20;j++)for(let i=j<18?4:6;i<(j<18?20:18);i++)
      b([d,'#a65939','#ce8048','#e9ac65'][(i+2*j)%4],i,j);
    b('#6a3931',4,12,16,2);b('#e0a05c',2,9,20,3);b(y,4,9,14);
    b(k,10,11,4,5);b(y,11,12,2,3);b(d,7,5,1,4);b(o,16,5,1,4)
  }
  if(type==='C'){
    px(3,17,19,12,k,2,5);px(3,18,19,13,s,2,3);px(3,18,18,13,w,2,2);
    px(3,18,8,16,o,2,3);px(3,18,8,16,y,2);b(r,19,13,2,3);b('#ffdd7e',20,13,1,2);
    px(19,11,17,9,m);px(17,8,20,5,s);px(20,4,18,2,m);b(n,18,1);
    b(m,15,7,1,2);b(n,16,5,1,2)
  }
  if(type==='V'){
    b(k,5,5,14,15);b(k,6,2,12,20);b(s,7,3,10,2);b(w,8,3,6);b(n,12,4,3);
    b('#9b233c',6,6,12,13);b('#ed403f',7,5,9,14);b('#ff8860',7,6,2,12);
    b('#ffd38b',7,6,1,4);b(m,7,19,10,2);b(w,7,19,6);
    b(y,11,6,3,3);b('#ed403f',12,6,2,2);b(w,13,8);
    px(6,14,9,13,w,1,3);px(10,13,14,10,w,1,3);px(15,10,17,10,w,1,2);
    b(w,9,17);b(s,15,15);star(19,5,w);b(s,20,10,1,2);b(s,4,13);star(4,8,u)
  }
  if(type==='B'){
    b(n,2,18,19);b(s,4,17,15);b(m,6,19,11);b(k,5,12,13,5);b(n,5,11,12,4);b(m,7,9,10,5);
    b(s,9,8,6,3);b(s,7,10,3,2);b(w,10,8,4);
    b(u,19,15,2);b(s,20,12,1,2);b(s,3,13);b(w,5,8,1,2);
  }
  if(type==='R'){
    px(14,9,21,1,m);b(s,21,1);b(d,2,8,20,12);b(o,2,8,19,10);b(y,3,8,17);
    b('#352a33',4,10,16,7);for(let j=11;j<17;j+=2)b(m,5,j,7);
    b(y,14,11,5,2);b(r,16,11,1,2);b(w,14,14,2,2);b(s,17,14,2,2);
    b(m,4,5,1,3);b(m,12,5,1,3);b(s,4,5,9);b(k,4,20,3);b(k,17,20,3)
  }
  if(type==='F'){
    px(4,16,14,6,k,5,5);px(4,16,14,6,n,4,4);px(5,16,13,8,s,2,2);px(4,16,11,9,m,2);
    px(11,7,16,12,m,3,3);px(13,5,18,10,n,3,3);px(14,4,19,9,y,2,2);
    px(15,4,20,9,w,2,2);b(o,11,12,2,2);b(y,21,3);b(y,18,1,1,2);b(y,22,6);
  }
  if(type==='X'){
    px(5,21,17,12,s,2);px(6,12,18,21,m,2);px(6,15,6,4,m,2);px(15,14,17,4,s);
    b('#206778',5,4,13,7);b('#58a3a5',5,4,13);b('#308798',6,6,11,4);
    b('#335568',6,12,14,4);b('#55a6ad',6,12,13,2);b(y,4,4);b(y,18,4);b(y,12,16);
  }
  if(type==='H'){
    for(let i=0;i<17;i++){
      const a=Math.round(sin(i/16*PI)*6);b(s,i+3,12-a,2,2);b(s,i+3,12+a,2,2)
    }
    b(m,9,10,6,6);b(w,10,10,2,2);px(4,19,19,4,k,3,3);px(4,18,19,3,w,2,2)
  }
  if(type==='lamp'){
    b(k,7,3,10,18);b(m,8,2,8);b(m,7,3,1,3);b(m,16,3,1,3);b(k,6,6,12,2);
    b(o,8,8,8,10);b(y,9,8,6,9);b('#fff6c2',10,9,4,7);
    b(y,7,7,10);b('#ffd893',7,17,10);b(d,6,18,12,3);b(o,7,18,9);b(k,5,21,14,1);
  }
  return icons[type]=art;
}

function fishArt(f,shade=false){
  const a=sheet(60,32),c=a.getContext('2d'),{box:b}=pen(c);
  let rand=prng(f.id*91+764);
  const [shadow,mid,high]=f.cols;
  if(f.relic){
    for(let i=3;i<57;i++)for(let j=1;j<31;j++){
      let d=Math.hypot(i-29,j-17);
      if(d<13)b(d>12?shadow:d>11?high:d>10?mid:'#21344b',i,j);
    }
    b('#d6a767',27,2,5,3);b(high,29,9,1,10);b(high,27,17,9);
    for(let i=0;i<12;i++)b(mid,29+sin(i*PI/6)*9,17+cos(i*PI/6)*9);
    if(shade){c.globalCompositeOperation='source-in';b('#071021',0,0,60,32)}
    return a
  }
  const H=f.height;
  for(let i=3;i<57;i++){
    const u=(i-3)/41,h=H*Math.pow(Math.max(0,sin(PI*u**.79)),.63)+1,cy=15+u*u*2;
    for(let j=1;j<31;j++){
      const y=j-cy,z=y/h;
      let col;
      if(i>39&&Math.abs(y)<(i-39)*.64+1&&i<50+Math.abs(y)*.75)col=(i+j)%4?mid:shadow;
      if(i>13&&i<34&&y<0&&y>-h-(i<20?i-13:6-(i-20)*.4))col=i%3?shadow:mid;
      if(i>18&&i<27&&y>0&&y<h+(i-18)*.55)col=mid;
      if(i<=44&&Math.abs(z)<1){
        col=z<-.58?shadow:z>.42?high:mid;
        if(i>15&&z<.32&&z>-.44&&rand()<.21)col=high;
        if(i>16&&z<.14&&sin(i*.95+y*.3)>1-f.stripe)col=shadow;
        if(z>.63&&z<.84&&i<28)col='#fce9c0';
        if(i===14+Math.round(z*z*-2)&&z<.55)col=shadow;
        if(i<8&&j===16)col=shadow;
      }
      if(summer&&col&&f.id===1&&i<45&&((i-21)**2+(j-21)**2<56||(i-28)**2+(j-9)**2<34||i>35))col=high;
      if(col)b(col,i,j)
    }
  }
  b(high,8,12,4,4);b('#0d1526',8,12,3,3);b('#fff',8,12);
  for(let i=0;i<8;i++)b(shadow,16+i,16+Math.floor(i/2),1,4-Math.floor(i/2));
  if(shade){c.globalCompositeOperation='source-in';b('#071021',0,0,60,32)}
  return a
}
