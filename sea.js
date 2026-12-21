'use strict';
// Real-time adaptation of the Indigo Swash film shader. No external textures.
const shoreFS=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 view; // top-left and span in shoreline coordinates
uniform vec2 viewport;
uniform vec2 lamp;
uniform vec3 torch;
uniform float time;
uniform float storm;
uniform vec2 ember;
uniform float flare;
uniform float phase;

uniform sampler2D paper;
uniform sampler2D person;
uniform sampler2D past;
uniform vec4 mirror; // past feet, signed horizontal scale (zero for live) and strength
out vec4 color;

const float TAU = 6.28318530718;
uniform vec2 heel;
uniform float facing;
const vec3 whitewater = vec3(109,158,224);
float angle;

float sat(float v) { return clamp(v,0.,1.); }
float band(float v, float r) { return exp(-v*v/(r*r)); }
float fall(float a, float b, float v) { return 1.-smoothstep(a,b,v); }
vec4 N(vec2 p) { return texture(paper,(p+.5)/512.); }

// Crossfade two independent fields while each is being advected.
// Only the field with zero weight resets at a wrap.
vec4 flow(vec2 p, vec2 speed, float cycles) {
    float a=fract(cycles*phase);
    float b=fract(a+.5);
    return N(p-speed*(a-.5))*sin(a*3.14159265)
          +N(p+193.5-speed*(b-.5))*sin(b*3.14159265);
}

vec4 actor(vec2 d) {
    d.x*=facing;
    vec2 uv = (d+vec2(112,160))/vec2(192,168);
    if (any(lessThan(uv,vec2(0)))||any(greaterThanEqual(uv,vec2(1)))) return vec4(0);
    return texture(person,uv);
}

// Subpixel coverage keeps single-pixel hair and the fingertips legible in motion.
vec4 character(vec2 d) {
    if (abs(d.x)>108. || d.y < -158. || d.y > 7.) return vec4(0);
    vec4 sum=vec4(0.);
    for (int i=-1; i<=1; ++i) for (int j=-1; j<=1; ++j) {
        sum+=actor(d+vec2(i,j)*.5);
    }
    return vec4(sum.rgb/max(sum.a,1.),smoothstep(.5,7.5,sum.a));
}

// Two alternating rows on a gentle curve, with irregular stride and toe direction.
void tracks(inout vec3 rgb, vec2 p, float wet, vec4 stipple) {
    if (p.y<506. || p.x>385.) return;
    float i=round((394.-p.x)/25.);
    if (i<1. || i>16.) return;
    float side=mod(i,2.)-.5;
    vec4 v=N(vec2(i,75.));
    vec2 pos=vec2(394.-i*25.+side*5.+v.x*2.,
                  511.+9.3*i+8.*side+v.y*1.8+9.*sin(.37*i));
    vec2 q=p-pos;
    q.y+=q.x*(.28+.19*side+.08*v.z);
    q.x-=.28*q.y;
    q+=.74*stipple.ba;
    float toe=length((q-vec2(2.3,0.))/vec2(3.5,1.81));
    float rear=length((q+vec2(3.,.08))/vec2(2.35,1.48));
    float edge=min(toe,rear);
    float soft=fall(1.,1.45,edge);
    float strength=(.92-wet*.87)*(.81+.16*v.w)*fall(9.,30.,time);
    rgb=mix(rgb,vec3(4,9,21),sat(strength*soft*1.36));
    rgb+=vec3(41,47,59)*band(edge-1.16,.34)*step(.15,q.y)*strength;
    rgb+=vec3(186,88,69)*strength*band(q.y+.9,.7)*fall(1.,2.,abs(q.x-2.))*step(-.3,stipple.w);
}

// Projected distance along the strand and signed distance up the beach.
// The long crests approach at an angle to the swash and turn in as they shoal.
vec2 beach(vec2 p) {
    float d=(p.y-.79*p.x-144.)*.8;
    d /= 1.+.00054*clamp(p.x-400.,-640.,600.)*fall(-310.,-20.,d);
    return vec2(dot(p, vec2(.786,.618)),d);
}

float runup(vec2 uv, vec2 p) {
    float s=uv.x-625.;
    float k=2.*angle+.0028*s-.85+.22*sin(angle);
    float edge=17.+48.*sin(k)+12.*cos(angle-1.4)
        +13.*sin(.010*s-2.*angle+.85)+9.*sin(.019*s+angle+2.2)
        +13.*sin(s*.006-1.);
    edge+=30.*band(s-4.,212.)+14.*band(s+70.,112.)*sin(2.*angle-1.)
           -36.*smoothstep(181.,520.,abs(s));
    vec2 r=vec2(uv.x,uv.y)*vec2(1.,.78);
    vec2 drift=vec2(cos(2.*angle),sin(2.*angle));
    edge+=8.*N(r/85.+.9*drift).z+3.6*N(r/36.+drift).y
           +2.1*N(r/14.+1.2*drift).z+1.6*N(r/6.+drift*1.5).x
           +1.05*N(r/2.9+drift*2.1).w;
    vec2 ankle=(p-heel)*vec2(.78,1.15);
    edge+=band(length(ankle),17.)*(4.*sin(6.*angle)+3.);
    return edge-uv.y;
}

// A moving wave has a dark face, a rolled lip, scattered spray and an aerated wake.
void breaker(inout vec3 rgb, vec2 uv, float index, vec4 grain, vec4 water) {
    float line=176.*(index+4.*phase);
    if (abs(uv.y-line)>190.) return;
    float id=mod(index,4.);
    vec2 r=vec2(uv.x+157.*id,uv.y-line);
    vec2 w0=vec2(cos(angle),sin(angle));
    vec4 broad=N(r/vec2(156.,210.)+w0*.61);
    float bow=22.*broad.y+15.*sin(r.x*.011+3.*id-angle)
             +10.*sin(.005*r.x+2.*angle)+9.*(mod(id,2.)-.5);
    float strength=sat(.70+.44*broad.z+.25*cos(2.*angle+r.x*.013));
    vec2 c=vec2(r.x,r.y-bow);
    vec4 pieces=N(c/vec2(49,73)+w0*1.34);
    c.y-=6.*pieces.w+3.8*N(c/23.+w0*2.2).x;
    float fine=1.95*N(c/10.+w0*3.).x+1.44*N(c/4.2+3.8*w0).y+.8*grain.g;
    float d=c.y+fine;
    float alive=fall(-10.,64.,line+bow);
    float shallow=fall(54.,280.,-uv.y);
    float swell=.28+.72*strength;
    float radius=max(2.,4.2+swell*3.6+pieces.g*1.4);
    float light=band(d-6.,radius);
    float dark=band(d-11.,10.+9.*strength);
    float wash=band(d-11.,26.);
    float spray=band(d-3.,7.+8.*strength)*sat(.32+pieces.b*.27+strength*.4);
    float foam=sat(.36+.20*pieces.g+.32*water.g+.22*grain.r);
    float ridge=(.7*band(d,1.6)+.45*light)*foam*swell;
    float spatter=smoothstep(1.28,1.96,grain.b+.42*water.r+.49*pieces.y);
    float glitter=smoothstep(1.66,2.6,grain.a+.6*water.g+.22*pieces.z);
    float face=band(d+14.,21.)*(.29+.21*water.r+.13*foam);
    rgb-=vec3(8,12,19)*(dark*(.52+.42*swell)+(1.32+.7*shallow)*band(d-3.5,3.))*alive;
    rgb+=alive*vec3(35,59,97)*(ridge+.28*light*swell+wash*(.095+.11*water.r)*swell+face*.52*swell);
    // Small travelling ridges between the large breakers.
    float second=d-75.-7.*pieces.b-14.*broad.r;
    float trail=band(second,6.)*(.57+.21*water.g+.31*pieces.x)+.17*band(second+9.,16.);
    rgb+=alive*vec3(15,27,47)*(trail-.73*band(second-7.,6.))*(.59+.31*broad.x);
    rgb+=vec3(88,139,204)*(spray*(spatter+.84*glitter)+glitter*.15*wash)*alive;
    rgb+=vec3(48,86,138)*alive*band(d-1.,2.)*smoothstep(.57,1.,foam)*strength;
}

// Amber and coral glints group into chains along the tiny transverse ripples.
vec3 lantern(vec2 p, vec4 water, vec4 fleck, vec4 stipple, float depth) {
    vec2 q = p+vec2(3.5*water.y,1.4*water.x)+vec2(2.*sin(angle*3.),3.*cos(2.*angle));
    vec2 a=q-vec2(549.,542.);
    vec2 b=q-vec2(303.,460.);
    vec2 c=q-vec2(127.,288.);
    vec2 d=q-vec2(689.,681.);
    a.x-=a.y*.25;
    c.x+=c.y*.1;
    b.x-=b.y*.19;
    float pool=exp(-length(a/vec2(61,74)))+.83*exp(-length(b/vec2(48,68)))
             +.54*exp(-length(c/vec2(80,72)))+.68*exp(-length(d/vec2(54,84)));
    float heart=exp(-length(a/vec2(20,11)))+.29*exp(-length(b/vec2(30,13)));
    float blur=band(a.x,22.)*band(a.y,9.);
    vec2 current=p+vec2(2.*water.y,.49*water.z+-.035*(p.x-400.)+.65*sin(p.x*.06+angle*3.));
    vec4 streak=flow(current/vec2(23.,1.74),vec2(3.,5.),5.);
    float glint=.39*streak.z+.18*water.w+.16*fleck.r+.127*stipple.b;
    float slash=smoothstep(.69,1.38,streak.x+.27*water.g)*band(a.y+43.,49.)*band(a.x,58.);
    slash+=smoothstep(.63,1.44,streak.x+.22*water.a)*band(b.y,49.)*band(b.x,29.);
    float mask=smoothstep(-190.,-35.,depth)*fall(132.,201.,depth);
    float h=1.12*pool+heart*.72+.04*cos(4.*angle);
    float lines=smoothstep(1.25,1.73,h+glint)*sat(.4+pool*.9);
    float sparks=smoothstep(1.39,1.95,h+glint+.50*stipple.a);
    float power=mask*(lines*.62+sparks*.64+blur*.38+slash*.77)*sat(pool*3.);
    vec3 light=vec3(159,56,36)*min(power,1.)+vec3(34,49,41)*max(0.,power-.85);
    light+=mask*(vec3(24,4,5)*pool*pool+vec3(34,10,9)*heart);
    return light;
}

void main() {
    angle=phase*TAU;
    vec2 p=view.xy+vec2(gl_FragCoord.x,viewport.y-gl_FragCoord.y)*view.zw/viewport;
    vec2 uv=beach(p);
    vec2 feet=p-heel;
    float depth=uv.y;
    vec4 stipple=N(floor(p*.73));
    vec4 small=N(p/3.3);
    vec4 medium=N(p/14.);
    vec4 cloud=N(p/67.);
    vec4 wave=flow(uv/vec2(46.,19.),vec2(-1.,11.),3.);
    vec2 surfP=p+vec2(3.*wave.g,2.65*wave.r+1.4*medium.r+p.x*0.097);
    vec4 water=flow(surfP/vec2(18.3,2.36),vec2(-2.,14.),6.);
    vec4 fleck=flow(surfP/vec2(6.1,1.67),vec2(-4.,11.),9.);
    vec4 salt=stipple*.6+.8*flow(p/1.82,vec2(-9.,20.),9.);
    float front=runup(uv,p);
    float wet=smoothstep(-.72,.72,front);
    float sea=smoothstep(-280.,-45.,depth+cloud.z*13.+wave.y*7.+26.*sin(angle*2.-.55));
    float sand=fall(112.,157.,depth+cloud.x*7.+medium.y*3.);
    vec3 beachColor=mix(vec3(32,47,71),vec3(49,72,109),sand);
    beachColor+=vec3(7,11,17)*band(length((p-vec2(-58.,854.))*vec2(.67,1.)),242.);
    beachColor+=vec3(1.2,1.6,2.7)*(.64*medium.z+.57*small.y+.63*cloud.w);
    tracks(beachColor,p,wet,stipple);
    vec3 ocean=mix(vec3(20,25,37),vec3(45,70,109),sea);
    ocean+=vec3(2.7,4.,6.4)*(wave.x*.68+.56*wave.b+.48*cloud.x+.52*medium.z);
    float ripples=smoothstep(.50,1.58,water.b+.49*fleck.g+.19*salt.y);
    ocean+=vec3(16,28,44)*(sea*.83+.17)*(ripples*.82+.13*water.x+.13*fleck.a);
    ocean+=vec3(4,6,10)*(.32*small.g+.2*salt.r);
    for (int i=-10; i<=1; ++i) breaker(ocean,uv,float(i),salt,water);
    // A second pool of sky glow breaks up the darker stretch of wet sand.
    vec2 along=vec2(p.x-38.,p.y-.54*p.x-426.);
    beachColor+=vec3(7,12,21)*band(along.x,278.)*band(along.y,94.);
    vec3 rgb=mix(beachColor,ocean,wet);
    rgb+=lantern(p,water,fleck,stipple,depth);

    // Dark edge under a paper-thin curling rim. The last foam shreds trail it.
    float rimWidth=6.4+2.3*medium.r+2.1*wave.g+1.3*small.g;
    float rim=smoothstep(-.8,.9,front)*fall(rimWidth-2.,rimWidth+2.5,front);
    float lacy=band(front-9.,10.)*smoothstep(.45,1.86,water.b+.54*salt.g);
    rgb*=1.-.56*band(front+1.2,1.55);
    rgb=mix(rgb,whitewater,sat((rim*(.52+.10*small.b+.095*salt.r+.12*wave.y)
           +lacy*.63*wet+.095*band(front-13.,19.)*wet)));
    // Plankton appears on a moving rim in the eastern bay.
    float bio=smoothstep(634.,918.,p.x)*wet;
    rgb+=vec3(13,94,97)*bio*(.56*rim+.72*lacy+band(front-6.,19.)*smoothstep(.87,1.92,salt.b));
    rgb+=vec3(2.45,3.1,4.)*(stipple.r*.8+stipple.g*.28+small.g*.36+wet*salt.w*.54);

    // Only the reflected silhouette can lag. Foam and real footfalls stay live.
    vec2 base=mirror.z==0. ? feet : p-mirror.xy;
    if (base.y>-10. && base.y<143. && abs(base.x)<95.) {
        float h=sat(base.y/105.);
        float tremor=(.22+.68*h+.48*wet)*(1.-.59*mirror.w);
        vec4 jitter=flow(p/vec2(7.,2.),vec2(2.,18.),7.);
        vec2 d=vec2(base.x-3.*h,-base.y*1.18);
        d+=vec2(5.*water.z+3.*jitter.x+2.8*salt.a,
                15.*water.x+10.*jitter.z+6.*salt.z)*tremor;
        vec4 reflection;
        if(mirror.z==0.) reflection=actor(d);
        else {
            vec2 m=(d*vec2(mirror.z,1.)+vec2(112,160))/vec2(192,168);
            reflection=any(lessThan(m,vec2(0)))||any(greaterThanEqual(m,vec2(1))) ? vec4(0) : texture(past,m);
        }
        float tint=fall(.36,.79,abs(0.68*jitter.y+.23*salt.g)+.35*h+.24*wet);
        tint=mix(tint,.89,mirror.w*.61);
        vec3 shade=vec3(4,9,22)+mirror.w*reflection.rgb*vec3(156,116,115);
        rgb=mix(rgb,shade,reflection.a*tint*(.97-.26*wet)*fall(99.,190.,depth)*smoothstep(-2.,3.,base.y));
    }
    float reach=smoothstep(-8.,16.,front);
    vec2 rip=(feet+vec2(1.5,2.))*vec2(.76,1.84);
    float radius=length(rip)+fleck.g*2.6;
    float circle=pow(.5+.5*cos(radius*.46-15.*angle),5.);
    float pool=band(radius,21.)*reach;
    rgb+=pool*vec3(61,98,141)*(.3+.72*circle+.21*salt.g);
    rgb*=1.-.5*band(length((feet-vec2(4.,.1))*vec2(.37,2.1)),4.);
    vec2 dl=(p-lamp)*vec2(.78,1.26);
    float L=length(dl);
    float pulse=.94+.037*sin(time*9.)+.035*cos(time*15.);
    rgb+=vec3(140,56,14)*pulse*(.57*exp(-L/41.)+.13*band(L,78.))*(1.+.047*stipple.y);
    rgb+=vec3(225,107,40)*band(L,15.);
    rgb+=vec3(231,88,25)*band(dl.x+3.*water.y,11.)*band(dl.y-26.,33.)*smoothstep(.13,1.45,water.x+.33*stipple.r);
    rgb+=vec3(255,107,24)*flare*(.61*band(length(p-ember),19.)+.35*band(length(p-ember),6.));
    if(torch.z>0.){
        vec2 pt=p-torch.xy;
        float len=length(pt);
        float dir=dot(pt/max(len,.001),vec2(cos(torch.z-4.),sin(torch.z-4.)));
        float flash=smoothstep(.940,.993,dir)*fall(230.,423.,len);
        rgb+=vec3(59,78,76)*flash*(.68+.27*band(len-266.,60.)+.13*water.b);
    }
    vec4 silhouette=character(feet);
    float submerge=clamp(0.105*front,0.,8.);
    float cover=reach*smoothstep(-8.,-3.,feet.y+water.a*2.+salt.y+submerge);
    rgb=mix(rgb,silhouette.rgb*255.,silhouette.a*(1.-.75*cover));
    rgb+=vec3(129,177,232)*pool*smoothstep(.56,1.47,salt.b)*band(radius-9.,4.);
    rgb*=vec3(1.,1.,1.015)-storm*vec3(.10,.06,.03);
    color=vec4(clamp(rgb/255.,0.,1.),1.);
}`;

function seaPipeline(canvas,fragment){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  void main(){
    vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
    gl_Position=vec4(2.*p-1.,0.,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return gl
}
function createSea(canvas){
  const gl=seaPipeline(canvas,shoreFS);
  if(!gl)return null;
  const program=gl.getParameter(gl.CURRENT_PROGRAM);
  const loc={};
  for(const name of ['view','viewport','time','phase','paper','person','past','mirror','lamp','torch','ember','flare','storm','heel','facing'])
    loc[name]=gl.getUniformLocation(program,name);
  function tex(unit,filter,name){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.uniform1i(loc[name],unit);
  }
  tex(0,gl.LINEAR,'paper');
  const data=new Float32Array(512*512*4), random=prng(31193);
  for(let i=0;i<data.length; i+=2){
    const r=Math.sqrt(-2*Math.log(1-random())), a=6.283185*random();
    data[i]=r*Math.sin(a); data[i+1]=r*Math.cos(a);
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,512,512,0,gl.RGBA,gl.FLOAT,data);
  tex(2,gl.NEAREST,'past');
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,192,168,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  tex(1,gl.NEAREST,'person');
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,384,336,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  return (v,t,sprite,pose,resolution)=>{
    // Give close-ups enough pixels to resolve the face, fingers and the can's rim.
    const scale=resolution??(gear.close?clamp(1280/Math.max(v.w,v.h),.57,1.05):clamp(860/Math.max(v.w,v.h),.43,.80));
    const w=Math.round(v.w*scale),h=Math.round(v.h*scale);
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w; canvas.height=h; gl.viewport(0,0,w,h);
    }
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,sprite);
    const echo=pastPose();
    if(echo){
      gl.activeTexture(gl.TEXTURE2);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,echo.mask);
      gl.activeTexture(gl.TEXTURE1);
      gl.uniform4f(loc.mirror,echo.x,echo.y,echo.face,echo.strength)
    }else gl.uniform4f(loc.mirror,0,0,0,0);
    gl.uniform4f(loc.view,v.x,v.y,v.w,v.h);
    gl.uniform2f(loc.viewport,w,h);
    gl.uniform1f(loc.time,t);
    gl.uniform1f(loc.phase,t%20/20);
    gl.uniform1f(loc.storm,weather);
    gl.uniform2f(loc.lamp,...lamp);
    gl.uniform2f(loc.heel,...heel);
    gl.uniform1f(loc.facing,walk.face*(1+.37*walk.turn));
    gl.uniform2f(loc.ember,...pose.ember);
    gl.uniform1f(loc.flare,pose.glow);
    gl.uniform3f(loc.torch,...pose.hand,gear.light?4+pose.lightAngle:0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
