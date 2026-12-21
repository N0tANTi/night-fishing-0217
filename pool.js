'use strict';
const poolFS=`#version 300 es
precision highp float;
uniform sampler2D deck, silt, scales, actor, paper;
uniform vec4 view;
uniform vec2 viewport;
uniform vec3 note;
uniform float t;
out vec4 frag;
float n(vec2 p){return texture(paper,p/512.).r;}
float soft(vec2 p){vec2 q=fract(p);return n(floor(p)+q*q*(3.-2.*q)+.5);}
float canopy(vec2 p){
  p+=vec2(sin(t*.43+p.y*.023)*4.,cos(t*.35+p.x*.012)*2.);
  p=mat2(.87,.51,-.51,.87)*p;
  return .59*soft(p*.013)+.29*soft(p*.044)+.12*soft(p*.14);
}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/viewport.x,1.-gl_FragCoord.y/viewport.y);
  vec2 p=uv*view.zw+view.xy;
  float grain=n(floor(p*1.64)+.5)-.5;
  float tooth=soft(vec2(.37,.74)*p)+.47*soft(p*.127)-.735;
  float edge=p.y-419.+.43103448*(p.x-76.);
  float end=p.y-419.-.95238*(p.x-76.);
  float d=max(edge,end);
  vec2 k=vec2(p.x*.84-p.y*.54,p.y+p.x*.37);
  float ca=canopy(p);
  float shade=smoothstep(.40,.55,ca+(157.-p.y)*.0018);
  vec2 kick=(p-note.xy);
  kick.y*=1.7;
  float drop=max(0.,1.-dot(kick,kick)/1720.)*note.z;
  vec4 stone=texture(deck,uv-vec2(0.,drop*4.)/view.zw);
  vec3 col;
  if(d<3.&&stone.a>.99){
    col=stone.rgb;
    float leaf=smoothstep(.433,.544,ca+(157.-p.y)*.0018+.047*tooth);
    float depth=1.-smoothstep(-56.,256.,p.y);
    vec3 cool=col*vec3(.54,.70,.66)+vec3(.012,.09,.122);
    col=mix(col*vec3(1.02,1.025,1.01),cool,clamp(.66*leaf+.42*depth+.28*shade,0.,1.));
    // Sun across the worn shoulders of the keys and reflected green from below.
    vec2 du=vec2(1.25,-1.75)/view.zw;
    float bevel=clamp(stone.r-texture(deck,uv-du).r,0.,.36);
    float warm=1.-smoothstep(.0,.19,abs(ca+(157.-p.y)*.0018-.47));
    col+=vec3(.34,.31,.22)*bevel+vec3(.086,.042,.004)*warm;
    col+=vec3(.062,.072,.052)*tooth+vec3(.015,.058,.045)*smoothstep(-35.,2.,d);
    col+=vec3(.21,.16,.07)*drop;
  }else{
    vec2 q=k*vec2(.016,.067);
    vec2 wind=vec2(t*.71,t*.24);
    vec2 curl=vec2(soft(q*.44+wind*.47),soft(q*.53-14.-wind*.28))-.5;
    vec2 h=texture(paper,(q+wind+curl*.85)/512.).xy-.5;
    h+=.52*(texture(paper,(q*2.6-wind+curl*1.8)/512.).xy-.5);
    h+=.28*(texture(paper,(q*6.4+wind+curl*2.3)/512.).xy-.5);
    h+=.19*(texture(paper,(q*14.6-wind+curl*4.)/512.).xy-.5);
    vec2 offset=mat2(.91,-.37,.38,.92)*(h*vec2(3.1,4.1)+curl*5.3);
    vec2 st=uv+offset/view.zw;
    vec4 side=texture(deck,st);
    vec3 bed=texture(silt,uv+offset*1.42/view.zw).rgb;
    float gap=d+offset.y+.43*offset.x;
    float light=.8-.54*shade;
    float clear=smoothstep(54.,206.,gap+30.*curl.x);
    float drift=soft(p*.006+curl*.19+t*.094);
    float gold=clamp(clear*(light+drift*.45),0.,1.);
    bed=mix(vec3(.008,.177,.202),bed*vec3(.69,.91,.84),gold);
    float line=abs(soft(p*.051+offset*.118+wind*.35)-.54);
    bed+=vec3(.11,.15,.095)*(1.-smoothstep(.015,.11,line))*gold*gold;
    vec3 deep=vec3(.015,.151,.165)+vec3(.05,.11,.098)*drift;
    col=mix(deep,bed,.89);
    col+=vec3(.066,.145,.035)*clear;
    // Light focuses into moving filaments on submerged keys.
    float caustic=abs(soft(p*.022+curl*.68+wind*.15+offset*.052)-.53);
    col+=vec3(.18,.2,.107)*gold*gold*(1.-smoothstep(.007,.063,caustic));
    col+=vec3(.0,.056,.046)*sin(d*.023+curl.y*4.)*clear;
    col*=1.-.29*(1.-smoothstep(41.,83.,gap));
    col=mix(col,side.rgb*vec3(.82,.95,.92),side.a*.91);
    vec4 carp=texture(scales,uv+offset*.46/view.zw);
    float shadow=texture(scales,uv+(offset-vec2(6.,16.))/view.zw).a;
    float swim=smoothstep(36.,52.,gap);
    col=mix(col*(1.-.38*shadow*swim),carp.rgb*(1.05-.2*shade),carp.a*swim);
    // Perspective foreshortening of the reflected figure. Streaks break up
    // progressively farther away from each foot, leaving gaps over the koi.
    float foot=p.y-390.+.44*(p.x-310.);
    float ripple=clamp(foot/109.,0.,1.);
    vec2 mir=vec2(p.x-ripple*7.,388.-foot*1.22);
    mir+=offset*vec2(1.6,1.2)*(1.4+ripple*3.4);
    vec4 ref=texture(actor,(mir-vec2(120.,40.))/vec2(390.,380.));
    float reflectivity=ref.a*(.55+.35*h.y-.22*ripple)*smoothstep(0.,16.,foot)*(1.-smoothstep(64.,156.,foot));
    col=mix(col,ref.rgb*vec3(.82,.69,.72)+vec3(.01,.054,.036),reflectivity*(1.-carp.a*.6));
    float crest=h.x+.23*curl.y+.07*grain;
    float sky=smoothstep(.12,.63,crest)*(.3+.66*ca);
    col=mix(col,vec3(.35,.74,.96),sky*.83);
    // A path of sun flecks breaks over the reflected sky.
    float glint=exp(-pow(abs((p.x+.57*p.y-740.)/115.+curl.x*.7),2.));
    float gleam=smoothstep(.24,.62,crest+.22*tooth);
    float edgeLight=1.-smoothstep(14.,89.,abs(gap-60.));
    col+=vec3(.55,.60,.41)*gleam*(.26+.71*glint+.48*edgeLight);
    col+=vec3(.33,.37,.32)*smoothstep(.37,.49,crest+.33*grain)*glint;
    col+=vec3(.076,.094,.067)*glint*clear;
    col+=vec3(.03,.074,.08)*edgeLight*(.54+curl.y);
    col+=vec3(.33,.40,.32)*smoothstep(.48,.78,crest);
    col+=vec3(1.,.98,.81)*smoothstep(.745,.81,crest);
    col+=.53*vec3(.83,.91,.66)*(1.-smoothstep(0.,2.6,abs(d-5.+h.x*3.)));
    col+=vec3(.097,.113,.073)*sin(32.*drift+32.*curl.y+6.*h.y)*gold*.44;
    col=mix(col,stone.rgb,stone.a*(1.-smoothstep(.1,3.,d)));
  }
  col+=grain*.068;
  col*=1.-.21*dot(uv-.5,uv-.5);
  frag=vec4(col,1.);
}`;
function createPond(canvas){
  const gl=seaPipeline(canvas,poolFS);
  if(!gl)return null;
  const program=gl.getParameter(gl.CURRENT_PROGRAM);
  const field=name=>gl.getUniformLocation(program,name);
  const view=field('view'),viewport=field('viewport'),time=field('t'),note=field('note');
  for(const [unit,name] of ['deck','silt','scales','actor','paper'].entries()){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    if(unit!==4)for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.uniform1i(field(name),unit)
  }
  const noise=new Uint8Array(512*512*2),rng=prng(9403);
  for(let i=0;i<noise.length;i++)noise[i]=rng()*256;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,512,512,0,gl.RG,gl.UNSIGNED_BYTE,noise);
  function upload(unit,c){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
  }
  let school,cache='';
  return (v,t,actor)=>{
    const scale=Math.min(2.05,2112/v.w,1800/v.h);
    const w=Math.round(v.w*scale),h=Math.round(v.h*scale);
    const size=[v.x,v.y,w,h].join('/');
    if(size!==cache){
      cache=size;canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
      function layer(s){
        const g=sheet(Math.round(v.w*s),Math.round(v.h*s)).getContext('2d');
        g.scale(s,s);g.translate(-v.x,-v.y);return g
      }
      const land=layer(scale),bed=layer(scale);
      keyGarden(land,bed,v);upload(0,land.canvas);upload(1,bed.canvas);
      school=layer(1.48);
      gl.uniform4f(view,v.x,v.y,v.w,v.h);gl.uniform2f(viewport,w,h)
    }
    school.clearRect(v.x,v.y,v.w+1,v.h+1);
    drawSchool(school);
    upload(2,school.canvas);upload(3,actor);gl.uniform1f(time,t);
    const k=keyTone.key;
    gl.uniform3f(note,k?.x||0,k?.y||0,ease(.46,0,t-keyTone.at));
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
}

// Koi follow their heads. A wave travels down the spine and grows towards
// the tail, so the tail fin flexes even when the head is still at the bait.
function swimKoi(g,x,y,heading,len,id,phase,effort=0){
  const kinds=[
    ['#eeb747','#fff5d6','#f9ad36'],['#ea4b0a','#fff6df','#ff6914'],
    ['#284748','#e8dcb7','#be4417'],['#ff9528','#ffcf40','#ffe466'],
    ['#294663','#d4dfe0','#ce4012'],['#fbf4d3','#d5e0d6','#fff7e0'],['#d9350a','#fffdf0','#d9340b']
  ];
  const [mask,base,spot]=kinds[id%7];
  g.save();g.translate(x,y);g.scale(1,.80);g.rotate(heading);g.scale(len/120,len/120);
  const width=[1,8.1,11.8,13.7,14,13.1,11.7,9.3,7.1,5.6,4.3,2.6];
  const wave=s=>sin(phase-s*.064)*(2+s*s*(.00129+effort*.00068));
  const xy=(s,h=0)=>[-s,wave(s)+h];
  const {poly,line,oval}=pen(g);
  function shape(ink,points,border){
    const a=points.map(p=>xy(...p));poly(ink,...a);
    if(border)line(border,1.12,...a,a[0])
  }
  // Fin rays fan from a shared joint.
  for(const dir of [-1,1]){
    const flutter=dir*(sin(phase+.4)*3);
    for(const s of [27,61]){
      const k=s<50?1:.64;
      const pts=[[s,dir*7*k],[s+6,(dir*19+flutter)*k],[s+11,(dir*23+flutter)*k],[s+19,(dir*22+flutter)*k],[s+20,dir*16*k],[s+13,dir*7*k]];
      shape('#f5ead199',pts,'#fedb9a');
      for(const j of [1,2,3])line('#fffbdeaf',1,xy(s+3,dir*8*k),xy(...pts[j]))
    }
    shape(mask+'d9',[[81,dir],[100,dir*8],[117,dir*11.5],[111,dir*4],[102,0],[86,-dir]],'#ffc486b5');
    for(let j=0;j<3;j++)line('#fff0b275',1,xy(88,dir),xy(113-j*4,dir*(11-j*3)))
  }
  const sides=width.map((w,i)=>[i*8,w]);
  shape(base,[...sides,...sides.map(([s,h])=>[s,-h]).reverse()],'#71472a');
  g.save();g.clip();
  const flecks=id===6?[[13,0,9]]:[[8,2,17],[18,-5,11],[28,7,8],[41,-9,10],[49,5,6],[61,1,7],[73,-4,5],[83,2,8]];
  if(id===0||id===1||id===2||id===4||id===6){
    for(const [i,[s,h,r]] of flecks.entries()){
      const ink=i>2&&i%3?spot:mask;
      oval(ink,...xy(s,h),r*1.1,r);oval(ink,...xy(s+5,h+2),r*.86,r*.91);
      oval(ink,...xy(s+2,h-5),r*.72,r*.61)
    }
  }
  const grad=g.createLinearGradient(0,-15,0,16);
  ['#37282c88','#59220c06','#fffac516','#41140118','#2d181780'].forEach((c,i)=>grad.addColorStop(i/4,c));
  g.fillStyle=grad;g.fillRect(-98,-28,110,57);
  for(let j=0;j<9;j++)for(let i=0;i<5;i++){
    const k=j*7+17,s=k+3*(i%2),h=(i-2)*4;
    line(j%2?'#fff9e442':'#592b151e',.85,xy(s,h-2),xy(s+2,h),xy(s,h+2))
  }
  shape('#fff9dd85',[[28,-4],[44,-7],[61,-6],[68,-4],[54,0],[42,1]]);
  line('#fffdd3be',1.1,xy(20,-6),xy(29,-9),xy(41,-8));
  g.restore();
  for(const d of [-1,1]){
    const pt=xy(9,d*8.1);oval('#f5b753',...pt,2.8,2.6);oval('#372b1e',...pt,1.8,2);
    oval('#fffdda',pt[0]+.7,pt[1]-.5,.73,.73);
    line('#f6ca837a',.9,xy(2,d*4),xy(-2,d*7),xy(4,d*10));
    line('#802a1355',1,xy(18,d*10),xy(22,d*6),xy(23,d*3))
  }
  oval('#fff9b1ba',...xy(6,-2),2.7,1.35);
  g.restore()
}
function drawSchool(g){
  const hooked=['wait','bite','fight'].includes(fish.state)&&!species[fish.catch.id].relic;
  for(let i=0;i<7;i++){
    const speed=[.282,.43,.33,.21,.41,.32,.37][i],angle=t*speed+i*2.54+1.74;
    const a=i===0?208:i<3?163:84;
    const [cx,cy]=[[364,463],[531,400],[225,634],[774,331],[39,541],[356,714],[690,593]][i];
    const x=cx+a*cos(angle),y=cy-a*.34*cos(angle)+a*.385*sin(angle)+6*sin(2*angle);
    const dir=Math.atan2(a*(.34*sin(angle)+.385*cos(angle))+12*cos(angle*2),-.8*a*sin(angle));
    const lead=i===0&&hooked;
    const k=lead?(fish.state==='wait'?ease(0,fish.wait-1.14,fish.age):1):0;
    const f=fish.pos,combat=fish.state==='fight';
    const aimAt=combat?Math.atan2(-1,fish.side*.68)+sin(t*6)*.39:Math.atan2((f[1]-y)*1.25,f[0]-x);
    if(lead){
      if(fish.age<.1&&fish.state==='wait')fish.heading=dir;
      if((fish.state==='wait'&&fish.wait-fish.age>1.28)||combat){
        const previous=fish.heading??dir;
        const diff=Math.atan2(sin(aimAt-previous),cos(aimAt-previous));
        fish.heading=previous+diff*(1-Math.exp(-clamp(t-(fish.lookAt??t),0,.1)*6))
      }
      fish.lookAt=t
    }
    const target=lead?fish.heading??dir:dir;
    const turn=Math.atan2(sin(target-dir),cos(target-dir));
    const xx=mix(x,f[0],k),yy=mix(y,f[1]+1,k);
    if(xx<v.x-152||xx>v.x+v.w+152||yy>v.y+v.h+137)continue;
    let size=[123,63,85,101,86,69,66][i];
    if(lead)size=mix(size,52+fish.catch.cm*1.62,k)*(combat?1-.37*fish.progress:1);
    const surfacing=ease(0,1.5,t-(fish.swimAgain??-4));
    g.globalAlpha=i===0?surfacing:i===1?.81:.88;
    const effort=lead&&combat?1:0;
    swimKoi(g,xx,yy,dir+k*turn,size,lead?fish.catch.id:[1,0,2,3,5,1,6][i],
      t*3.95+sin(angle*2)+i+effort*fish.age*5,effort)
  }
  g.globalAlpha=1
}
