'use strict';
// One score and one set of instruments for real time and for the offline film mix.
// Times passed to the engine are in audio seconds, independent of the display rate.
function createSoundstage(ac){
  const sr=ac.sampleRate, rand=prng(2170921);
  const hz=n=>440*2**((n-69)/12);
  function gain(target,value=1){
    const g=ac.createGain();g.gain.value=value;g.connect(target);return g
  }
  const master=gain(ac.destination,.9);
  const limiter=ac.createDynamicsCompressor();
  limiter.threshold.value=-11;limiter.knee.value=8;limiter.ratio.value=5;
  limiter.attack.value=.005;limiter.release.value=.33;limiter.connect(master);
  const buses={music:gain(limiter),sea:gain(limiter),effects:gain(limiter)};
  const room=ac.createConvolver(),impulse=ac.createBuffer(2,Math.floor(sr*3.65),sr);
  for(let c=0;c<2;c++){
    const a=impulse.getChannelData(c);
    let z=0;
    for(let i=0;i<a.length;i++){
      const u=i/sr;
      z=z*.72+rand()-.5;
      a[i]=z*Math.min(1,Math.max(0,(u-.022)*44))*Math.exp(-u*1.92)
    }
  }
  room.buffer=impulse;room.connect(buses.music);
  const music=gain(buses.music,.95),fx=buses.effects,sea=buses.sea;
  music.connect(gain(room,.44));
  const radio=gain(music,0),score=gain(music,0);
  const noise=ac.createBuffer(2,sr*13,sr);
  for(let c=0;c<2;c++){
    const samples=noise.getChannelData(c);
    for(let i=0;i<samples.length;i++)samples[i]=rand()*2-1
  }
  function spatial(dest,pan){
    if(!pan)return dest;
    const stereo=ac.createStereoPanner();stereo.pan.value=clamp(pan,-1,1);stereo.connect(dest);return stereo
  }
  function contour(to,at,level,rise,hold,decay,pan){
    const g=gain(spatial(to,pan),0),p=g.gain;
    p.setValueAtTime(0,at);
    p.linearRampToValueAtTime(level,at+rise);
    p.setValueAtTime(level,at+rise+hold);
    p.exponentialRampToValueAtTime(.00001,at+rise+hold+decay);
    return g
  }
  function tone(at,h,end,amp,dur,where=fx,pan=0,wave='sine',attack=.009,hold=0){
    const o=ac.createOscillator();o.type=wave;
    o.frequency.setValueAtTime(h,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);
    o.connect(contour(where,at,amp,attack,hold,dur-attack-hold,pan));
    o.start(at);o.stop(at+dur+.02)
  }
  function air(at,from,to,amp,dur,pan=0,q=.85,attack=.1){
    const n=ac.createBufferSource(),filter=ac.createBiquadFilter();
    n.buffer=noise;filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(from,at);
    filter.frequency.exponentialRampToValueAtTime(to,at+dur);
    n.connect(filter).connect(contour(fx,at,amp,attack*dur,0,dur*(1-attack),pan));
    n.start(at,rand()*9);n.stop(at+dur+.02)
  }
  // Detuned strings. Each partial rings out at its own rate, with a short felt attack.
  const samples=new Map();
  function keySample(midi){
    if(samples.has(midi))return samples.get(midi);
    const a=ac.createBuffer(1,Math.round(sr*(midi<54?6.4:4.8)),sr),data=a.getChannelData(0);
    const h=hz(midi);
    for(const [i,weight] of [.77,.34,.16,.068,.036,.028,.018,.006].entries()){
      const k=i+1;
      for(const offset of [0,.0016]){
        const rate=h*k*(1+.000059*k*k+offset)*TAU/sr;
        const fade=Math.exp(-(.82+h*.00077+.41*i)/sr);
        const a1=2*Math.cos(rate)*fade,a2=fade*fade;
        let x=Math.sin(rate)*weight*(offset?.37:.63),y=0;
        for(let j=0;j<data.length;j++){
          data[j]+=x;
          const next=a1*x-a2*y;y=x;x=next
        }
      }
    }
    let prev=0;
    for(let i=0;i<data.length;i++){
      const s=i/sr;
      if(s<.08){
        prev=.86*prev+.14*(rand()-.5);
        data[i]+=prev*.18*Math.exp(-72*s)
      }
      data[i]*=Math.min(1,(data.length-i)/1300,1-Math.exp(-480*s))
    }
    samples.set(midi,a);return a
  }
  function key(at,midi,level,to=score,pan=(midi-60)/66){
    const base=clamp(Math.round(midi/8)*8,40,80);
    const n=ac.createBufferSource();n.buffer=keySample(base);
    n.playbackRate.value=2**((midi-base)/12);
    n.connect(gain(spatial(to,pan),level));n.start(at)
  }
  // Original 16-bar nocturne in D. Leave space after each answering phrase.
  // Bass, voicing, then pairs of eighth-note offset and melody pitch.
  const bars=[
    [38,[54,57,64],[0,69,3,76,5,74]],
    [37,[52,57,61],[1,73,4,69]],
    [35,[50,54,61],[0,66,2,69,5,73,6.5,74]],
    [31,[47,54,59],[0,71,4,69]],
    [30,[50,57,62],[0,66,3,64,5,62]],
    [28,[47,54,62],[0,64,2,66,3.5,69,6,71]],
    [31,[50,54,59],[1,74,3,73,4.5,69]],
    [33,[52,57,62],[0,64,5,61,7,64]],
    [35,[50,57,61],[0,66,3,69,5,76,7,74]],
    [31,[50,54,59],[0,71,3,69,6,66]],
    [33,[52,57,61],[0,64,2,69,4,73,6,71]],
    [38,[54,57,64],[0,74,4,69]],
    [40,[55,59,62],[0,67,3,71,5,74]],
    [30,[50,57,62],[1,69,3,66,5,64]],
    [31,[50,54,59],[0,62,3,66,5,69]],
    [33,[50,52,57],[0,64,6,61]]
  ];
  function bar(at,number){
    const [root,chord,notes]=bars[number%bars.length];
    const second=Math.floor(number/16)%2;
    key(at,root,.096);
    key(at+.46,chord[0],.068);key(at+.838,chord[1],.056);
    key(at+1.246,chord[2],.042);
    if(number%4!==3)key(at+2.39,root+12,.051);
    for(let i=0;i<notes.length;i+=2){
      const n=notes[i+1],when=at+.4*notes[i]+.021*rand();
      key(when,n,i===0?.168:.129+.026*rand());
      if((second||number%4===0)&&i===0)key(when+.608,n+12,.026,score,-.44);
    }
    // A slow stereo bed of bowed tones under the keys.
    for(const [i,n] of chord.entries()){
      const f=hz(n);
      for(const side of [-1,1]){
        const detune=1+side*.0024;
        tone(at+i*.048,f*detune,f/detune,.0108,6.3,score,side*.58,'sine',1.36,1.13)
      }
    }
  }
  // Different bands occupy different parts of the beach. Avoid a synchronized noise loop.
  const surf=[[163,.69,-.12],[475,.77,.32],[1490,.81,-.29],[4210,.55,.44],[6650,.79,-.08]].map(([h,q,p],i)=>{
    const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),bus=gain(spatial(sea,p),0);
    n.loop=true;n.buffer=noise;n.playbackRate.value=.82+i*.057;
    filter.type=i===0?'lowpass':'bandpass';filter.frequency.value=h;filter.Q.value=q;
    n.connect(filter).connect(bus);n.start(0,rand()*9);return bus.gain
  });
  // A lighter counter-melody for the summer variation.
  let nextBird=2.2;
  function pondBar(at,i){
    const bass=[43,38,40,36,43,38,36,38][i%8];
    const notes=[[71,74,76,81],[69,66,64,62],[67,71,74,79],[76,74,67,64],
      [67,71,74,76],[78,81,76,74],[72,76,79,83],[81,78,74,69]][i%8];
    key(at,bass,.093);key(at+.385,bass+7,.049);key(at+1.59,bass+12,.038);
    for(const [j,time] of [0,.82,1.19,1.97].entries()){
      key(at+time,notes[j],j===0?.14:.106);
      if(j===3)key(at+2.39,notes[j]-12,.048)
    }
  }
  let nextBar=-1,barNo=0,lastMix=-1,station=-1,nextRadio=0,beat=0;
  function update(now,state){
    if(nextBar<0)nextBar=now+.27;
    if(nextBar<now-.3)nextBar=now+.02;
    if(nextBar<now+.28){(summer?pondBar:bar)(Math.max(now,nextBar),barNo++);nextBar+=3.2}
    if(summer&&now>nextBird){
      nextBird=now+4+rand()*5;const pan=.78-rand()*1.56;
      for(let i=0;i<4;i++){
        const f=1820+i*144+rand()*128;
        tone(now+i*.153,f,f*1.26,.009,.126,sea,pan,'sine',.033,.09);
        tone(now+i*.153+.071,f*1.27,f*1.05,.006,.094,sea,pan,'sine',.015,.075)
      }
    }
    if(now-lastMix<.066&&station===state.radio)return;
    lastMix=now;
    const a=state.time*TAU/20,swell=.5+.5*sin(2*a-.19+.22*sin(a));
    const wash=.5+.5*sin(2*a-.84+.35*sin(a));
    const wave=.58+.42*cos(5*a+.69*sin(7*a));
    const wet=.82+.23*state.wet;
    const levels=summer?[.073+.027*swell,.03+.024*wash,.016+.008*wave,.006,.002]:[.21+.26*swell,.047+.096*wash,.009+.047*wash*wave,.003+.01*wash*wash,.0019+.019*state.weather];
    surf.forEach((g,i)=>g.setTargetAtTime(levels[i]*wet,now,.17));
    if(station!==state.radio){
      station=state.radio;nextRadio=now+.16;beat=0;
      score.gain.setTargetAtTime(station?.12:1,now,.44);
      radio.gain.setTargetAtTime(station?1:0,now,.15)
    }
    music.gain.setTargetAtTime(state.focus?.54:.95,now,state.focus?.14:.68);
    if(station&&now>=nextRadio-.1){
      const at=Math.max(now,nextRadio);
      if(station===1){
        const root=[38,35,31,33][Math.floor(beat/8)%4];
        key(at,root+[12,19,26,31,36,31,26,19][beat%8],.115,radio);
        if(beat%8===0)key(at,root,.112,radio)
      }else if(station===2&&beat%12===0){
        tone(at,659,659,.042,.75,radio,-.29);tone(at+.21,880,880,.025,.82,radio,-.29)
      }else if(station===3){
        if(beat%5===0)tone(at,155,146,.04,4.1,radio,-.3,'sine',.58);
        if([0,2,3,5].includes(beat%13))tone(at,1044,1040,.022,.31,radio,-.36,'sine',.026,.083)
      }
      nextRadio=at+.414;beat++;
    }
  }
  function cue(at,name,pan=0){
    if(summer&&/^key\d+$/.test(name)){key(at,+name.slice(3),.24,fx,pan*.7);return}
    const breeze=(from,to,level,len,delay=0,q=.85,rise=.1)=>air(at+delay,from,to,level,len,pan,q,rise);
    const ping=(h,end,level,len,delay=0,rise=.008,wave='sine')=>tone(at+delay,h,end,level,len,fx,pan,wave,rise);
    function drops(count,scale=1,delay=0){
      for(let i=0;i<count;i++){
        const freq=240+rand()**2*1300;
        tone(at+delay+rand()*.31,freq*.78,freq*1.69,.042*scale*(.55+rand()),.057+rand()*.112,fx,pan+rand()*.25-.12,'sine',.003)
      }
    }
    function bell(midi,level,delay){
      const freq=hz(midi);
      ping(freq,freq*.999,level,1.75,delay,.006);
      ping(freq*2.012,freq*2.01,level*.24,.66,delay+.002);
      ping(freq*3.13,freq*3.13,level*.075,.26,delay,.002);
    }
    switch(name){
      case 'foot':breeze(240,96,.21,.26);breeze(2150,640,.074,.28,.033);break;
      case 'wade':breeze(445,1900,.173,.34);ping(215,103,.054,.15);drops(4,.37);break;
      case 'dash':breeze(320,1450,.22,.68);ping(215,333,.041,.69,0,.15,'triangle');drops(6,.4);break;
      case 'perfect':bell(81,.053,.01);bell(88,.037,.13);break;
      case 'cast':breeze(180,3600,.34,.63,0,.83,.31);breeze(1170,410,.15,.74,.18,2);break;
      case 'splash':breeze(470,2730,.42,.54);breeze(2100,650,.13,.69,.077);ping(211,89,.13,.23);drops(15,.92);break;
      case 'bite':bell(79,.105,0);bell(86,.112,.16);breeze(650,2240,.22,.38);drops(8,.66);break;
      case 'hook':breeze(240,3140,.36,.56);ping(244,580,.065,.28);drops(9,.65);break;
      case 'tap':ping(410,1180,.068,.17);drops(3,.39);break;
      case 'reel':
        for(let i=0;i<3;i++){
          const d=i*(fish.boost?.031:.043);
          breeze(3370,930,.107,.042,d,.94,.04);ping(476+rand()*157,210,.032,.044,d,.002,'triangle')
        }
        breeze(520,1180,.046,.145,0,1.57);break;
      case 'snap':ping(451,54,.14,.5);breeze(3610,440,.29,.2);break;
      case 'land':[69,73,76,81].forEach((n,i)=>bell(n,.071,.118*i));drops(12,.87);break;
      case 'light':
        breeze(4700,1200,.28,.08,.49);ping(1980,1620,.07,.11,.51,.003);
        breeze(6480,3250,.16,.23,.54);breeze(510,173,.29,.68,.59);
        for(let i=0;i<7;i++)breeze(3510,2050,.072,.047,.58+rand()*.36);
        breeze(980,2100,.044,.94,.9,1,.32);breeze(960,310,.114,1.72,1.82,.81,.24);break;
      case 'switch':
        ping(937,530,.072,.064,0,.001,'triangle');breeze(5400,1200,.17,.059);
        ping(543,201,.095,.088,.047,.002);breeze(2100,650,.11,.051,.047);break;
      case 'can':
        // Tab, seal, pressure release, then a scattering of tiny bubbles.
        breeze(3700,1720,.146,.062,0,1.64,.038);
        ping(2650,2150,.042,.122,0,.002,'triangle');
        ping(1760,1480,.047,.23,.031,.002);
        ping(535,167,.14,.102,.04,.003,'triangle');breeze(4620,1650,.26,.134,.036,.73,.025);
        breeze(6800,2950,.16,1.04,.06,.83,.07);
        for(let i=0;i<22;i++){
          const k=rand(),f=900+rand()*2120;
          ping(f,f*1.45,.016*(1-k*.72),.036,.085+.54*k,.002)
        }
        break;
      case 'sip':
        ping(245,123,.081,.18,.015,.036);ping(355,544,.038,.124,.074,.022);
        breeze(800,410,.086,.245,0,1.13,.24);break;
      case 'sigh':breeze(1150,390,.073,.79,0,1.38,.24);break;
      case 'lob':breeze(850,3200,.12,.57);ping(518,1320,.038,.82,0,.056);breeze(2460,380,.072,.68,.45);break;
      case 'throw':breeze(320,1530,.14,.44);break;
      case 'basket':
        breeze(1230,172,.31,.28);ping(190,92,.235,.31);ping(326,165,.085,.135,.056);
        for(const d of [.017,.098,.163]){
          breeze(3200,890,.126,.094,d,1.1,.03);ping(612,411,.043,.06,d,.002,'triangle')
        }
        bell(78,.042,.18);break;
      case 'cat':
        for(let i=1;i<7;i++){
          const level=[.081,.033,.019,.009,.005,.002][i-1];
          const g=contour(fx,at,level,.118,.162,.55,pan),o=ac.createOscillator();
          o.frequency.setValueAtTime(326*i,at);
          for(const [u,h] of [[.071,409],[.123,568],[.205,633],[.24,619],[.31,573],[.52,374],[.8,310]])
            o.frequency.exponentialRampToValueAtTime(h*i,at+u);
          o.connect(g);o.start(at);o.stop(at+.84)
        }
        breeze(2270,720,.057,.63,0,1.6,.32);break;
      case 'radio':breeze(432,3520,.21,.6);breeze(6200,470,.093,.32,.17);break;
      case 'puff':breeze(820,2070,.063,.88,0,1,.32);breeze(1030,390,.113,1.68,1,.92,.2);break;
      case 'fold':breeze(456,182,.24,.48);ping(321,240,.049,.19,.13);break;
      case 'echo':ping(586,581,.023,3.65,0,1.4);ping(883,882,.018,3.38,.51,1.06);break;
    }
  }
  function mix(now,levels,on){
    master.gain.setTargetAtTime(on?.9:0,now,.025);
    for(const name of Object.keys(buses))buses[name].gain.setTargetAtTime(levels[name],now,.037)
  }
  return {cue,update,mix}
}

const audio=(()=>{
  let ac,engine,enabled=true;
  const levels={music:1,sea:1,effects:1},storageKey='indigo.0217.audio';
  try{
    const data=JSON.parse(localStorage.getItem(storageKey));
    for(const name of Object.keys(levels))if(Number.isFinite(data?.[name]))levels[name]=clamp(data[name])
  }catch{}
  function start(){
    if(!window.AudioContext)return;
    if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
    ac=new AudioContext();engine=createSoundstage(ac);
    engine.mix(ac.currentTime,levels,enabled);update()
  }
  function state(){
    return {time:t,wet:walk.wet,weather,radio:gear.radio,focus:['bite','fight','land'].includes(fish.state)}
  }
  function update(){if(ac)engine.update(ac.currentTime,state())}
  function cue(name,pan){
    if(!engine||!enabled)return;
    if(pan===undefined)pan=['splash','dash','tap','bite'].includes(name)?.4:name==='cat'?-.34:0;
    engine.cue(ac.currentTime,name,pan)
  }
  function toggle(){
    start();enabled=!enabled;
    if(engine)engine.mix(ac.currentTime,levels,enabled);
    $('speaker').setAttribute('d',enabled?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 9L22 15M16 15L22 9');
    $('sound').setAttribute('aria-pressed',String(enabled));notice(enabled?'已打开声音':'已静音',1.4)
  }
  function adjust(name,value){
    start();levels[name]=clamp(value);
    if(engine)engine.mix(ac.currentTime,levels,enabled);
    try{localStorage.setItem(storageKey,JSON.stringify(levels))}catch{}
  }
  return {cue,update,state,start,toggle,adjust,levels,background:()=>{if(ac)ac.suspend().catch(()=>{})}}
})();
