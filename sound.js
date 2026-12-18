'use strict';
// Only synthesised audio. Smoothly modulated surf, short foley and a little radio.
const audio=(()=>{
  let ac,master,hiss,enabled=true,band=[],lastBeat=-1,music;
  const rnd=()=>Math.random()*2-1;
  function start(){
    if(!window.AudioContext)return;
    if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
    ac=new AudioContext(); master=ac.createGain();master.gain.value=enabled?.68:0;master.connect(ac.destination);
    music=ac.createGain(); music.connect(master);
    hiss=ac.createBuffer(2,ac.sampleRate*4,ac.sampleRate);
    for(let k=0;k<2;k++){
      const a=hiss.getChannelData(k);
      for(let n=0;n<a.length;n++)a[n]=rnd()
    }
    for(const [freq,type] of [[205,'lowpass'],[670,'bandpass'],[2900,'bandpass'],[6400,'highpass']]){
      const noise=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
      noise.buffer=hiss;noise.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=.64;
      g.gain.value=0;noise.connect(f).connect(g).connect(master);noise.start(0,Math.random()*3);band.push(g.gain)
    }
  }
  function note(freq,end,amp,len,delay=0,channel=master,wave='sine'){
    if(!ac||!enabled)return;
    const now=ac.currentTime+delay,g=ac.createGain(),o=ac.createOscillator();
    o.type=wave;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+len);
    g.gain.setValueAtTime(.00001,now);g.gain.linearRampToValueAtTime(amp,now+Math.min(.027,len*.17));
    g.gain.exponentialRampToValueAtTime(.00001,now+len);
    o.connect(g).connect(channel);o.start(now);o.stop(now+len+.01)
  }
  function shh(f1,f2,amp,len,delay=0){
    if(!ac||!enabled)return;
    const now=ac.currentTime+delay,g=ac.createGain(),f=ac.createBiquadFilter(),n=ac.createBufferSource();
    n.buffer=hiss;f.type='bandpass';f.frequency.setValueAtTime(f1,now);f.frequency.exponentialRampToValueAtTime(f2,now+len);
    g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(amp,now+len*.13);
    g.gain.exponentialRampToValueAtTime(.0001,now+len);
    n.connect(f).connect(g).connect(master);n.start(now,Math.random());n.stop(now+len+.02)
  }
  function cue(key){
    switch(key){
      case 'foot':shh(320,175,.12,.24);shh(1550,900,.033,.18,.04);break;
      case 'wade':shh(640,2100,.108,.31);note(280,155,.026,.13);break;
      case 'dash':shh(360,1540,.23,.63);note(302,507,.034,.5);break;
      case 'perfect':note(1174,1174,.08,.52);note(1760,1760,.052,.58,.09);break;
      case 'cast':shh(440,2200,.44,.63);break;
      case 'splash':shh(460,4600,.39,.63);note(365,126,.088,.16);note(550,880,.038,.11,.09);break;
      case 'bite':note(783,783,.11,.5);note(1174,1174,.13,.76,.15);shh(400,1450,.28,.5);break;
      case 'hook':shh(175,3200,.7,.65);note(360,745,.084,.18);break;
      case 'tap':note(600,870,.053,.11);break;
      case 'reel':
        for(let i=0;i<3;i++){
          shh(2300,760,.091,.048,i*.047);note(447+65*rnd(),260,.021,.048,i*.047)
        }break;
      case 'snap':note(412,67,.12,.49);shh(3300,300,.3,.22);break;
      case 'land':[587,740,880,1174].forEach((f,i)=>note(f,f,.1,1,i*.107));break;
      case 'light':shh(4200,1400,.42,.095,.53);note(2327,1415,.09,.13,.55);shh(530,280,.3,.56,.62);break;
      case 'can':note(1435,824,.1,.2,.13);shh(5200,1900,.31,.72,.16);note(410,280,.095,.12,.87);break;
      case 'basket':shh(730,183,.24,.21);note(184,121,.082,.15);note(880,880,.055,.38,.08);break;
      case 'cat':note(491,830,.05,.23,0,master,'triangle');note(825,481,.064,.44,.14,master,'triangle');break;
      case 'radio':shh(450,3500,.22,.64);lastBeat=-1;break;
      case 'puff':shh(610,1730,.065,1.25,.7);break;
      case 'fold':shh(430,201,.26,.58);note(320,245,.045,.21,.13);break;
    }
  }
  function update(){
    if(!ac||!enabled)return;
    let air=.5+.5*sin(.628*t+.48+sin(.314*t)*.47);
    const vals=[.43+.37*air,.048+.095*air,.01+.061*air*air,.002+.014*weather+.005*air];
    band.forEach((g,i)=>g.setTargetAtTime(vals[i],ac.currentTime,.15));
    music.gain.setTargetAtTime(gear.radio?1:0,ac.currentTime,.075);
    let beat=Math.floor(t/.51);
    if(gear.radio&&beat!==lastBeat){
      lastBeat=beat;
      if(gear.radio===1){
        const base=[146.83,110,130.81,98][Math.floor(beat/8)%4];
        let f=base*[1,2,3,4,4.5,3,2,1.5][beat%8];
        note(f,f,.062,2.7,0,music);note(f*2,f*2,.012,1.32,.016,music);
        if(beat%4===0)note(base/2,base/2,.099,3.7,0,music);
      }else if(gear.radio===2&&beat%4===0){
        note(660,660,.025,.49,0,music);note(880,880,.022,.47,.16,music)
      }else if(gear.radio===3){
        if(beat%4===0)note(155,146,.044,3,0,music);
        if([0,2,3,5].includes(beat%13))note(1070,1060,.033,.21,.12,music)
      }
    }
  }
  function toggle(){
    start();enabled=!enabled;
    if(master)master.gain.setTargetAtTime(enabled?.68:0,ac.currentTime,.025);
    $('speaker').setAttribute('d',enabled?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 9L22 15M16 15L22 9');
    $('sound').setAttribute('aria-pressed',String(enabled));notice(enabled?'已打开声音':'已静音',1.4)
  }
  return {cue,update,start,toggle,background:()=>{if(ac)ac.suspend().catch(()=>{})}}
})();
