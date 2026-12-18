'use strict';
// Shared with the demonstration. The arrow tip is the center of the transparent canvas.
function catBrush(canvas){
  const g=canvas.getContext('2d'),{box:b,poly:p,line:l}=pen(g);
  return function drawCat(time,age,down){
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
}
function bindCatCursor(){
  const game=$('game'),canvas=$('catCursor'),draw=catBrush(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=false,down=false,clicked=-1;
  function hideCat(){
    if(!active)return;
    active=false;down=false;clicked=-1;
    game.classList.remove('cat-mouse')
  }
  function update(ms){
    if(!active)return;
    const now=ms/1000;
    draw(reduced.matches?1:now,reduced.matches?1:Math.max(0,now-clicked),down)
  }
  function track(e){
    if(e.pointerType!=='mouse'||e.clientX<0||e.clientX>=innerWidth||e.clientY<0||e.clientY>=innerHeight){
      hideCat();return
    }
    down=!!(e.buttons&3);
    if(e.type==='pointerdown')clicked=performance.now()/1000;
    // The pointer uses viewport coordinates even while the camera zooms or the journal is open.
    canvas.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) translate(-50%,-50%)';
    if(!active){
      active=true;update(performance.now());game.classList.add('cat-mouse')
    }
  }
  for(const type of ['pointermove','pointerdown','pointerup']){
    document.addEventListener(type,track,{capture:true,passive:true})
  }
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hideCat()},true);
  document.addEventListener('pointercancel',hideCat,true);
  document.addEventListener('visibilitychange',hideCat);
  window.addEventListener('blur',hideCat);
  return update
}
