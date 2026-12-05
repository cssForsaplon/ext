const BG = ((() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgbCache = new Map();
  function rgb(value, fallback) {
    if (!value)
      return fallback;
    const key = String(value);
    if (rgbCache.has(key))
      return rgbCache.get(key);
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#000000';
    probe.fillStyle = key;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    const out = [
      r / 255,
      g / 255,
      b / 255
    ];
    rgbCache.set(key, out);
    return out;
  }
  function compile(gl, type, source) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      return sh;
    console.warn('[themes] shader:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  function link(gl, vs, fs, names) {
    const v = compile(gl, gl.VERTEX_SHADER, vs), f = compile(gl, gl.FRAGMENT_SHADER, fs);
    if (!v || !f)
      return null;
    const program = gl.createProgram();
    gl.attachShader(program, v);
    gl.attachShader(program, f);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      return null;
    const uniforms = {};
    if (names)
      for (const n of names)
        uniforms[n] = gl.getUniformLocation(program, n);
    else {
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info)
          uniforms[info.name.replace('[0]', '')] = gl.getUniformLocation(program, info.name);
      }
    }
    return {
      program,
      uniforms
    };
  }
  function makeCanvas(kind, background) {
    const c = document.createElement('canvas');
    c.className = 'themes-bg';
    c.dataset.kind = kind;
    c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;display:block;background:' + (background || '#000');
    return c;
  }
  function fit(canvas, scale) {
    const w = Math.max(1, Math.round(innerWidth * scale)), h = Math.max(1, Math.round(innerHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      return true;
    }
    return false;
  }
  function createWaves() {
    const canvas = makeCanvas('waves');
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power'
    });
    if (!gl)
      return null;
    const FRAG = `
precision highp float;
uniform vec2 res; uniform float t; uniform vec3 col;
uniform float amp; uniform float swell; uniform float light; uniform float speed;
const int N=20;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float persp(float i){return exp(-i*.115);}
float edgeY(float i,float x,float T){
  float f=persp(i);
  float base=1.2*(1.-f)-.18;
  float k=130./swell;                        // swell: wider waves
  float X=(x-.55)/mix(.45,1.,f);           // far ridges are squeezed horizontally
  X+=.18*sin(i*.37+T*.25)+.1*sin(x*2.1-i*.21);   // each ridge bends a bit differently
  float w=sin(X*k+i*.55+T)*.6+sin(X*k*1.9-i*.9-T*.7)*.25+sin(X*k*.5+i*.23+T*.4)*.6;
  return base+w*amp*.04*f;}
vec3 shade(float i,float x,float y,float T,vec3 ld){
  float f=persp(i);
  float e=edgeY(i,x,T);
  float s=(edgeY(i,x+.004,T)-e)/.004;      // slope of the crest
  float d=max(e-y,0.);                     // depth below the crest
  float h=amp*.07*f;                       // ridge height on screen
  float u=clamp(d/h,0.,1.);
  // fake normal: tilts back at the crest, faces the viewer lower down, plus the crest slope
  vec3 n=normalize(vec3(-s*1.5,mix(1.,-.25,u),mix(.35,1.,u)));
  float diff=max(dot(n,ld),0.);
  diff=pow(diff,1.6);
  float spec=pow(max(dot(reflect(-ld,n),vec3(0.,0.,1.)),0.),24.)*.5*(1.-u);
  vec3 albedo=col*mix(.25,1.,f);
  vec3 c=albedo*(.08+diff*1.05)+spec*mix(col,vec3(1.),.6)*f;
  // shadow from the ridge in front of this one
  if(i>.5){float e0=edgeY(i-1.,x,T);float above=y-e0;c*=1.-.55*exp(-max(above,0.)/(h*.6+.002));}
  return c;}
void main(){
  vec2 uv=gl_FragCoord.xy/res;
  float x=gl_FragCoord.x/res.y, y=gl_FragCoord.y/res.y;
  // slight diagonal, rising to the right
  float r=-.22; vec2 q=vec2(x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)+.12);
  float T=t*speed;
  float a=radians(light);
  vec3 ld=normalize(vec3(cos(a),.55,.6+.4*sin(a)));
  vec3 bg=col*.04+vec3(.012,.013,.02);
  vec3 c=bg; float px=1.5/res.y;
  for(int k=0;k<N;k++){
    float i=float(k);
    float e=edgeY(i,q.x,T);
    if(q.y<e){
      c=shade(i,q.x,q.y,T,ld);
      // antialias the crest edge against the ridge behind
      float d=e-q.y;
      if(d<px){vec3 b=k<N-1?shade(i+1.,q.x,q.y,T,ld):bg;c=mix(b,c,d/px);}
      break;}
  }
  c=mix(c,bg,smoothstep(.55,1.05,uv.y)*.85);           // fades into the dark top, like the examples
  c*=mix(.75,1.,smoothstep(1.3,.3,distance(uv,vec2(.55,.35))));
  c+=(hash(gl_FragCoord.xy+fract(t*7.))-.5)*.035;      // fine grain
  gl_FragColor=vec4(c,1.);}`;
    const prog = link(gl, 'attribute vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.,1.);}', FRAG, [
      'res',
      't',
      'col',
      'amp',
      'swell',
      'light',
      'speed'
    ]);
    if (!prog)
      return null;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      3,
      -1,
      -1,
      3
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let p = null, time = 0;
    return {
      canvas,
      set(preset) {
        p = preset;
      },
      start() {
      },
      stop() {
      },
      tick(dt) {
        time += dt;
        fit(canvas, 1);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog.program);
        const u = prog.uniforms;
        gl.uniform2f(u.res, canvas.width, canvas.height);
        gl.uniform1f(u.t, time);
        gl.uniform3fv(u.col, rgb(p.wave, [
          0.2,
          0.7,
          1
        ]));
        gl.uniform1f(u.amp, p.amplitude);
        gl.uniform1f(u.swell, p.swell);
        gl.uniform1f(u.light, p.lightAngle);
        gl.uniform1f(u.speed, p.speed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  function createFlux() {
    const MAX_COLORS = 8;
    const FLOW = {
      up: [
        0,
        1
      ],
      down: [
        0,
        -1
      ],
      left: [
        -1,
        0
      ],
      right: [
        1,
        0
      ]
    };
    const canvas = makeCanvas('flux');
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl)
      return null;
    const VERTEX = `#version 300 es
in vec2 aPosition;
void main(){gl_Position=vec4(aPosition,0.0,1.0);}`;
    const FIELD = `
float hash(vec3 p3){p3=fract(p3*0.1031);p3+=dot(p3,p3.zyx+33.33);return fract((p3.x+p3.y)*p3.z);}
float smin(float a,float b,float k){float r=exp2(-a/k)+exp2(-b/k);return -k*log2(r);}
float sinlerp(float a,float b,float w){return mix(a,b,(sin(w*3.14159265-3.14159265/2.0)+1.0)/2.0);}
float vn(vec2 p,float s,float seed){vec2 cellp=floor(p/s);vec2 relp=mod(p,s);
  float g1=hash(vec3(cellp,seed));float g2=hash(vec3(cellp.x+1.0,cellp.y,seed));
  float g3=hash(vec3(cellp.x+1.0,cellp.y+1.0,seed));float g4=hash(vec3(cellp.x,cellp.y+1.0,seed));
  float bx=sinlerp(g1,g2,relp.x/s);float tx=sinlerp(g4,g3,relp.x/s);return sinlerp(bx,tx,relp.y/s);}
float dbn(vec2 p,float s,float seed){float o=s/2.0;float n0=vn(p,s,seed);float n1=vn(p+vec2(o,o),s,seed+0.1);
  float n2=vn(p+vec2(-o,o),s,seed+0.2);float n3=vn(p+vec2(o,-o),s,seed+0.3);float n4=vn(p+vec2(-o,-o),s,seed+0.4);
  return (2.0*n0+1.5*n1+1.25*n2+1.125*n3+n4)/7.0;}`;
    const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;uniform float uTime;uniform vec2 uFlow;uniform float uSpeed;uniform float uScale;
uniform float uTurbulence;uniform float uFluidity;uniform float uRimWidth;uniform float uSharpness;uniform float uShimmer;
uniform float uGlow;uniform float uLine;uniform float uMaxHalf;uniform vec3 uColors[${ MAX_COLORS }];uniform int uColorCount;
uniform vec4 uMagnet;uniform vec4 uSwirl;uniform float uReveal;uniform vec3 uBackground;uniform float uOpacity;
out vec4 outColor;
${ FIELD }
vec3 palette(float h){float x=clamp(h,0.0,1.0)*float(uColorCount-1);int i=int(floor(x));int j=min(i+1,uColorCount-1);
  return mix(uColors[i],uColors[j],smoothstep(0.0,1.0,x-float(i)));}
void main(){
  float ref=700.0/max(uScale,0.05);
  vec2 frag=gl_FragCoord.xy;
  vec2 toMagnet=(frag-uMagnet.xy)/uResolution.y;
  float pull=uMagnet.z*exp(-dot(toMagnet,toMagnet)/(uMagnet.w*uMagnet.w));
  if(pull>0.001){float angle=pull*0.55;float c=cos(angle);float s=sin(angle);frag=uMagnet.xy+mat2(c,s,-s,c)*(frag-uMagnet.xy);}
  if(uSwirl.w>0.0){vec2 d=frag-uSwirl.xy;float reach=uSwirl.z;float angle=uSwirl.w*exp(-dot(d,d)/(reach*reach));
    float c=cos(angle);float s=sin(angle);frag=uSwirl.xy+mat2(c,s,-s,c)*d;}
  vec2 p=frag/uResolution.y*ref;
  float spd=200.0*uSpeed;float t=uTime;vec2 dir=uFlow;vec2 perp=vec2(-dir.y,dir.x);
  float distort1=vn(p+perp*(t*spd),60.0,10.0)*50.0*uTurbulence;
  float distort2=vn(p-perp*(t*spd),120.0,15.0)*100.0*uTurbulence;
  float peaks=dbn(p+distort1+dir*(t*spd*0.5),40.0,1.0);
  float peaks2=dbn(p+distort2-dir*(t*spd*0.5),40.0,0.0);
  float field=smin(peaks,peaks2,max(uFluidity,0.001));
  float slope=length(vec2(dFdx(field),dFdy(field)));
  float gap=abs(field-0.4);float pixels=gap/max(slope,1e-6);
  float halfBand=max(uRimWidth,0.001)*0.5;float across=max(gap/halfBand,pixels/uMaxHalf);
  float band=5.0*uRimWidth*(1.0-across);
  float reveal=smoothstep(0.2,0.85,pull);
  float shimmer=vn(p+dir*(t*spd*0.5),60.0,12.0)*uShimmer*(1.0-reveal*0.75);
  float lit=clamp(band-shimmer,0.0,1.0);
  float glow=pow(lit,uSharpness)*uGlow*(1.0+reveal*0.25);
  float core=uLine>0.0?smoothstep(uLine+0.75,uLine-0.75,pixels)*max(smoothstep(0.08,0.6,glow),reveal):0.0;
  float shine=clamp(glow,0.0,1.0);
  float energy=max(shine*shine,core*0.85)*uReveal;
  float h=clamp(0.5+(peaks-peaks2)*0.8,0.0,1.0);
  vec3 tint=palette(h);
  vec3 light=tint*energy*uOpacity;
  outColor=vec4(uBackground+light,1.0);
}`;
    const prog = link(gl, VERTEX, FRAGMENT);
    if (!prog)
      return null;
    const u = prog.uniforms;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      3,
      -1,
      -1,
      3
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const palette = new Float32Array(MAX_COLORS * 3);
    const pointer = {
      x: 0,
      y: 0,
      inside: false
    };
    const magnet = {
      x: 0,
      y: 0,
      active: 0
    };
    const swirl = {
      x: 0,
      y: 0,
      age: 10
    };
    let p = null, time = 0, reveal = 0;
    const SCALE = 1;
    function locate(e) {
      pointer.inside = true;
      pointer.x = e.clientX * (canvas.width / innerWidth);
      pointer.y = (innerHeight - e.clientY) * (canvas.height / innerHeight);
    }
    const onMove = e => {
      const was = pointer.inside;
      locate(e);
      if (!was && magnet.active < 0.05) {
        magnet.x = pointer.x;
        magnet.y = pointer.y;
      }
    };
    const onDown = e => {
      locate(e);
      if (!p.clickSwirl)
        return;
      if (e.target instanceof Element && e.target.closest('button,a,input,select,textarea,.fade-box'))
        return;
      swirl.x = pointer.x;
      swirl.y = pointer.y;
      swirl.age = 0;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    return {
      canvas,
      set(preset) {
        p = preset;
      },
      start() {
        addEventListener('pointermove', onMove, { passive: true });
        addEventListener('pointerdown', onDown, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
      },
      stop() {
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerdown', onDown);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        pointer.inside = false;
      },
      tick(dt) {
        time += dt;
        swirl.age += dt;
        reveal = Math.min(1, reveal + dt / 1.8);
        const engaged = p.mouseInteraction !== false && pointer.inside;
        const follow = 1 - Math.exp(-dt / 0.15);
        if (engaged) {
          magnet.x += (pointer.x - magnet.x) * follow;
          magnet.y += (pointer.y - magnet.y) * follow;
        }
        magnet.active += ((engaged ? 1 : 0) - magnet.active) * (1 - Math.exp(-dt / 0.3));
        fit(canvas, SCALE);
        const ratio = canvas.width / innerWidth;
        const colors = (p.colors && p.colors.length ? p.colors : ['#ffffff']).slice(0, MAX_COLORS);
        colors.forEach((c, i) => palette.set(rgb(c, [
          1,
          1,
          1
        ]), i * 3));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog.program);
        gl.bindVertexArray(vao);
        gl.uniform2f(u.uResolution, canvas.width, canvas.height);
        gl.uniform1f(u.uTime, time);
        const flow = FLOW[p.flowDirection] || FLOW.down;
        gl.uniform2f(u.uFlow, flow[0], flow[1]);
        gl.uniform1f(u.uSpeed, p.speed ?? 0.5);
        gl.uniform1f(u.uScale, Math.max(0.05, p.scale ?? 1.6));
        gl.uniform1f(u.uTurbulence, p.turbulence ?? 1);
        gl.uniform1f(u.uFluidity, Math.max(0.001, p.fluidity ?? 0.1));
        gl.uniform1f(u.uRimWidth, Math.max(0.001, p.rimWidth ?? 0.2));
        gl.uniform1f(u.uSharpness, Math.max(0.1, p.sharpness ?? 2.5));
        gl.uniform1f(u.uShimmer, Math.max(0, p.shimmer ?? 1.5));
        gl.uniform1f(u.uGlow, Math.max(0, p.glow ?? 2));
        gl.uniform1f(u.uLine, (p.lineWidth ?? 1) * ratio * 0.5);
        gl.uniform1f(u.uMaxHalf, 28 * ratio);
        gl.uniform3fv(u.uColors, palette);
        gl.uniform1i(u.uColorCount, colors.length);
        gl.uniform4f(u.uMagnet, magnet.x, magnet.y, magnet.active * (p.mouseStrength ?? 1), p.mouseRadius ?? 0.35);
        const age = swirl.age;
        const twist = 1.9 * Math.min(1, age / 0.23) * Math.exp(-Math.max(0, age - 0.23) * 1.1);
        gl.uniform4f(u.uSwirl, swirl.x, swirl.y, canvas.height * 0.22 * (1 + age * 0.5), age < 6 ? twist : 0);
        gl.uniform1f(u.uReveal, reveal * reveal * (3 - 2 * reveal));
        gl.uniform3fv(u.uBackground, rgb(p.backgroundColor, [
          0.0706,
          0.0588,
          0.0902
        ]));
        gl.uniform1f(u.uOpacity, p.opacity ?? 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  function createFibers() {
    const BLOOM_LEVELS = 5, INTRO_SECONDS = 2.6, CAMERA = 7.5, FOV = 0.56, RIBBON_LENGTH = 24;
    const HOVER_EFFECTS = {
      focus: 0,
      part: 1,
      none: 2
    };
    const FIBER_STYLES = {
      dots: 0,
      dashes: 0.45,
      lines: 1
    };
    const GRADIENTS = {
      depth: 0,
      along: 1,
      across: 2
    };
    const RIBBON_TINT = [
      0,
      0.75,
      0.35
    ];
    const PLACEMENTS = [
      [
        0,
        0,
        0,
        0
      ],
      [
        1.9,
        -4.6,
        -0.08,
        2.4
      ],
      [
        -1.05,
        2,
        0.12,
        4.1
      ]
    ];
    const RIBBON_GAIN = [
      1,
      0.5,
      0.55
    ];
    const DEG = Math.PI / 180;
    const FOCAL = 1 / (2 * Math.tan(FOV / 2));
    const HEADER = '#version 300 es\nprecision highp float;\n';
    const SHAPE = `
uniform float uTime;uniform float uTwist;uniform float uRoll;uniform float uWaves;uniform float uWidth;uniform float uRibbon;
uniform mat3 uOrient;uniform float uScale;uniform vec4 uPlace;uniform float uVolume;
float hash11(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 centerLocal(float s){float t=uTime;float ph=uPlace.w;float x=s*${ RIBBON_LENGTH.toFixed(1) };
  float y=uWaves*(0.52*sin(x*0.43+t*0.31+ph)+0.26*sin(x*0.79-t*0.23+1.3+ph*0.7))+uPlace.x+x*uPlace.z;
  float z=uWaves*0.65*sin(x*0.33+t*0.19+0.7+ph*1.3)+uPlace.y;return vec3(x,y,z);}
float twistAt(float s,float layer){float x=s*${ RIBBON_LENGTH.toFixed(1) };
  return uTwist*0.483*x+uRoll+uPlace.w*0.6+layer*uVolume*0.42+0.5*sin(x*0.26+uTime*0.27+uPlace.w);}
vec3 ribbonPoint(float s,float v,float n,float layer,out vec3 normal){
  vec3 c0=centerLocal(s);vec3 c1=centerLocal(s+0.004);vec3 tangent=normalize(c1-c0);vec3 up=vec3(0.0,1.0,0.0);
  vec3 n0=normalize(up-tangent*dot(up,tangent));vec3 b0=cross(tangent,n0);float th=twistAt(s,layer);
  vec3 across=cos(th)*n0+sin(th)*b0;vec3 sheet=-sin(th)*n0+cos(th)*b0;
  float halfWidth=uWidth*(0.78+0.22*cos(s*3.14159));
  vec3 local=c0+across*v*halfWidth+sheet*(n+layer*uVolume*0.16)*halfWidth;
  normal=uOrient*sheet;return uOrient*(local*uScale);}`;
    const DOT_VERTEX = `${ HEADER }${ SHAPE }
uniform mat4 uViewProj;uniform vec3 uEye;uniform vec2 uViewport;uniform float uDpr;uniform float uFibers;uniform float uDots;
uniform float uFlow;uniform float uSize;uniform float uFocus;uniform float uDof;uniform float uMaxCoc;uniform float uFocal;
uniform float uIntro;uniform vec4 uPulse;uniform vec4 uHover;uniform float uPart;uniform float uDotLength;uniform float uSparkle;
uniform float uDepthSpread;uniform float uGain;uniform float uTips;uniform float uTint;uniform float uGradient;uniform float uFold;
out vec2 vLocal;out float vRadius;out float vSegment;out vec3 vLight;out float vTint;
vec3 project(vec3 world,out float depth){vec4 clip=uViewProj*vec4(world,1.0);depth=clip.w;vec2 ndc=clip.xy/clip.w;return vec3((ndc*0.5+0.5)*uViewport,clip.w);}
vec2 part(vec2 px){if(uPart<=0.0||uHover.w<=0.0)return px;vec2 away=px-uHover.xy;float dist=length(away);float radius=uHover.z;
  float push=uPart*uHover.w*radius*0.55*exp(-dist*dist/(radius*radius));return px+away/max(dist,1e-3)*push*smoothstep(0.0,radius*0.25,dist);}
void main(){
  int perFiber=int(uDots);int fiber=gl_InstanceID/perFiber;int bead=gl_InstanceID-fiber*perFiber;float fi=float(fiber);float fk=float(bead);
  float seed=hash11(fi*1.731+uRibbon*17.0);float s=fract((fk+uFlow+seed*uDots)/uDots)-0.5;float sNext=s+1.0/uDots;
  float layer=mod(fi,3.0)-1.0;float slot=floor(fi/3.0);float perLayer=max(floor(uFibers/3.0),1.0);
  float v=((slot+0.5)/perLayer)*2.0-1.0+(hash11(fi*3.113+4.0)-0.5)*(1.6/perLayer)+layer*0.12/perLayer;
  float depthOffset=(hash11(fi*7.919+2.0)-0.5)*uDepthSpread*(0.35+6.0*s*s);
  vec3 normal;vec3 world=ribbonPoint(s,v,depthOffset,layer,normal);vec3 nextNormal;vec3 nextWorld=ribbonPoint(sNext,v,depthOffset,layer,nextNormal);
  float depth;vec3 p0=project(world,depth);float nextDepth;vec3 p1=project(nextWorld,nextDepth);
  vec2 px=part(p0.xy);vec2 pxNext=part(p1.xy);
  float baseRadius=max(0.5*uSize*uDpr*uFocal/max(depth,0.1),0.45);
  float coc=min(uDof*abs(1.0-uFocus/max(depth,0.1))*uViewport.y*0.035,uMaxCoc*uDpr);
  float radius=baseRadius+coc;float spill=max(10.0*uDpr,baseRadius);
  float energy=pow(baseRadius/min(radius,spill),1.25)*pow(min(1.0,spill/radius),2.0);
  vec3 toEye=normalize(uEye-world);float facing=abs(dot(normalize(normal),toEye));
  float focalPx=uViewport.y*${ FOCAL.toFixed(5) }/max(depth,0.1);float widthPx=2.0*uWidth*uScale*focalPx;
  float stack=(widthPx*facing+2.0*baseRadius)/(widthPx+2.0*baseRadius);
  float spacingFace=length(nextWorld-world)*focalPx;float trail=(length(p1.xy-p0.xy)+2.0*baseRadius)/(spacingFace+2.0*baseRadius);
  float crowd=sqrt(clamp(stack*trail,0.002,1.0));float fold=pow(1.0-facing,6.0)*uFold;
  float endFade=smoothstep(0.5,0.4,abs(s))*smoothstep(1.6,4.2,depth);
  float tipEnd=mix(0.6,0.06+0.26*hash11(fi*9.137+uPlace.w*3.0),uTips);float tip=exp(-pow((s-tipEnd)/0.0065,2.0))*uTips;
  endFade*=smoothstep(tipEnd+0.003,tipEnd-0.001,s);
  float appear=smoothstep(0.0,0.12,uIntro*1.3-(s+0.5)-seed*0.12);
  float twinklePhase=hash11(fi*13.7+fk*0.917+uRibbon*3.0);
  float twinkle=pow(max(sin(uTime*(1.2+2.6*twinklePhase)*3.0+twinklePhase*61.0),0.0),36.0)*uSparkle*(1.0-0.85*uDotLength);
  float pulseGap=abs(s-uPulse.x)-uPulse.y*0.42;
  float pulse=uPulse.z*exp(-pulseGap*pulseGap/0.0018)*(abs(uPulse.w-uRibbon)<0.5?1.0:0.35);
  float strength=mix(0.45,1.0,hash11(fi*5.37+1.0))*mix(1.0,0.72,abs(layer)*uVolume);
  float intensity=energy*crowd*strength*endFade*appear*0.8*uGain*(1.0+fold*7.0+twinkle*5.0+pulse*4.0+tip*7.0);
  float highlight=clamp(fold*0.55+twinkle+pulse+tip,0.0,1.0);
  vec2 segment=(pxNext-px)*uDotLength;float segmentLength=length(segment);
  intensity*=mix(1.0,(2.0*radius)/(segmentLength+2.0*radius)*1.6,uDotLength);
  vec2 axis=segmentLength>1e-3?segment/segmentLength:vec2(1.0,0.0);vec2 perp=vec2(-axis.y,axis.x);
  vec2 corner=vec2(gl_VertexID==1||gl_VertexID==3?1.0:0.0,gl_VertexID>=2?1.0:0.0);
  float along=mix(-radius,segmentLength+radius,corner.x);float across=mix(-radius,radius,corner.y);
  vec2 position=px+axis*along+perp*across;
  vLocal=vec2(along,across);vRadius=radius;vSegment=segmentLength;vLight=vec3(intensity,highlight,coc/max(radius,1e-3));
  float depthTint=clamp(uTint+smoothstep(uFocus,uFocus+5.0,depth)*0.5,0.0,1.0);
  vTint=uGradient<0.5?depthTint:uGradient<1.5?smoothstep(-0.42,0.42,s):clamp(v*0.5+0.5,0.0,1.0);
  if(intensity<0.0005)position=vec2(-1e4);
  gl_Position=vec4(position/uViewport*2.0-1.0,0.0,1.0);}`;
    const DUST_VERTEX = `${ HEADER }
uniform mat4 uViewProj;uniform vec2 uViewport;uniform float uDpr;uniform float uTime;uniform float uSize;uniform float uFocus;
uniform float uDof;uniform float uMaxCoc;uniform float uFocal;uniform float uIntro;uniform float uSparkle;uniform float uScale;
uniform float uGradient;uniform float uGain;
out vec2 vLocal;out float vRadius;out float vSegment;out vec3 vLight;out float vTint;
float hash11(float n){return fract(sin(n*91.3458)*47453.5453);}
void main(){float id=float(gl_InstanceID);
  vec3 seed=vec3(hash11(id*1.37+0.3),hash11(id*2.91+1.7),hash11(id*4.17+2.9));vec3 box=vec3(9.0,5.4,6.0);vec3 p=(seed-0.5)*box;p.z-=0.6;
  p+=0.18*vec3(sin(uTime*0.21+seed.x*40.0),sin(uTime*0.17+seed.y*40.0),sin(uTime*0.13+seed.z*40.0));p*=mix(1.0,uScale,0.5);
  vec4 clip=uViewProj*vec4(p,1.0);float depth=clip.w;vec2 px=(clip.xy/clip.w*0.5+0.5)*uViewport;
  float size=uSize*mix(0.5,1.4,hash11(id*7.7));float baseRadius=max(0.5*size*uDpr*uFocal/max(depth,0.1),0.45);
  float coc=min(uDof*abs(1.0-uFocus/max(depth,0.1))*uViewport.y*0.035,uMaxCoc*uDpr*1.6);float radius=baseRadius+coc;
  float spill=max(10.0*uDpr,baseRadius);float energy=pow(baseRadius/min(radius,spill),0.9)*pow(min(1.0,spill/radius),2.0);
  float twinkle=pow(max(sin(uTime*(0.8+1.6*seed.y)*2.0+seed.z*50.0),0.0),8.0);
  float intensity=energy*(0.35+0.65*twinkle)*mix(0.4,1.0,seed.x)*smoothstep(0.3,1.0,uIntro)*(depth>0.2?1.0:0.0);
  vec2 corner=vec2(gl_VertexID==1||gl_VertexID==3?1.0:0.0,gl_VertexID>=2?1.0:0.0)*2.0-1.0;vec2 position=px+corner*radius;
  vLocal=corner*radius;vRadius=radius;vSegment=0.0;vLight=vec3(intensity*0.8*uGain,0.3+0.6*twinkle*uSparkle,coc/max(radius,1e-3));
  vTint=uGradient<0.5?0.45+0.55*seed.y:seed.y;gl_Position=vec4(position/uViewport*2.0-1.0,0.0,1.0);}`;
    const DOT_FRAGMENT = `${ HEADER }
uniform vec3 uGlowColor;uniform vec3 uLineColor;uniform vec3 uSecondaryColor;
in vec2 vLocal;in float vRadius;in float vSegment;in vec3 vLight;in float vTint;out vec4 outColor;
void main(){float along=clamp(vLocal.x,0.0,vSegment);float d=length(vec2(vLocal.x-along,vLocal.y));float rho=d/max(vRadius,1e-3);
  if(rho>1.0)discard;float soft=clamp(2.6/max(vRadius,1e-3),0.14,1.0);float disk=1.0-smoothstep(1.0-soft,1.0,rho);
  float bokeh=disk*(0.94+0.08*smoothstep(0.55,0.95,rho));float core=exp(-rho*rho*3.2);float shape=mix(core,bokeh,smoothstep(0.25,0.7,vLight.z));
  vec3 color=mix(mix(uGlowColor,uSecondaryColor,vTint),uLineColor,vLight.y);outColor=vec4(color*shape*vLight.x,shape*vLight.x);}`;
    const FULLSCREEN = `${ HEADER }
out vec2 vUv;void main(){vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);vUv=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}`;
    const BRIGHT_FRAGMENT = `${ HEADER }
uniform sampler2D uSource;uniform vec2 uTexel;in vec2 vUv;out vec4 outColor;
vec3 pick(vec2 uv){vec3 c=texture(uSource,uv).rgb;float peak=max(max(c.r,c.g),c.b);return c*smoothstep(0.35,1.2,peak);}
void main(){vec2 o=uTexel;vec3 c=pick(vUv+vec2(-o.x,-o.y))+pick(vUv+vec2(o.x,-o.y))+pick(vUv+vec2(-o.x,o.y))+pick(vUv+vec2(o.x,o.y));outColor=vec4(c*0.25,1.0);}`;
    const DOWN_FRAGMENT = `${ HEADER }
uniform sampler2D uSource;uniform vec2 uTexel;in vec2 vUv;out vec4 outColor;
void main(){vec2 o=uTexel;vec3 c=texture(uSource,vUv).rgb*4.0;c+=texture(uSource,vUv+vec2(-o.x,-o.y)).rgb;c+=texture(uSource,vUv+vec2(o.x,-o.y)).rgb;
  c+=texture(uSource,vUv+vec2(-o.x,o.y)).rgb;c+=texture(uSource,vUv+vec2(o.x,o.y)).rgb;outColor=vec4(c/8.0,1.0);}`;
    const UP_FRAGMENT = `${ HEADER }
uniform sampler2D uSource;uniform vec2 uTexel;in vec2 vUv;out vec4 outColor;
void main(){vec2 o=uTexel;vec3 c=texture(uSource,vUv+vec2(-o.x*2.0,0.0)).rgb;c+=texture(uSource,vUv+vec2(-o.x,o.y)).rgb*2.0;
  c+=texture(uSource,vUv+vec2(0.0,o.y*2.0)).rgb;c+=texture(uSource,vUv+vec2(o.x,o.y)).rgb*2.0;c+=texture(uSource,vUv+vec2(o.x*2.0,0.0)).rgb;
  c+=texture(uSource,vUv+vec2(o.x,-o.y)).rgb*2.0;c+=texture(uSource,vUv+vec2(0.0,-o.y*2.0)).rgb;c+=texture(uSource,vUv+vec2(-o.x,-o.y)).rgb*2.0;
  outColor=vec4(c/12.0,1.0);}`;
    const COMPOSITE_FRAGMENT = `${ HEADER }
uniform sampler2D uScene;uniform sampler2D uBloom;uniform float uGlow;uniform float uBrightness;uniform float uGrain;uniform float uVignette;
uniform float uFrame;uniform vec2 uView;uniform float uDpr;uniform vec3 uBackground;in vec2 vUv;out vec4 outColor;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float smoother(float x){x=clamp(x,0.0,1.0);return x*x*x*(x*(x*6.0-15.0)+10.0);}
void main(){vec4 scene=texture(uScene,vUv);vec3 bloom=texture(uBloom,vUv).rgb;vec3 light=(scene.rgb+bloom*uGlow)*uBrightness;
  float reach=max(uVignette*0.3,1e-4);
  float mask=uVignette>0.0?smoother(vUv.x/reach)*smoother((1.0-vUv.x)/reach)*smoother(vUv.y/reach)*smoother((1.0-vUv.y)/reach):1.0;
  vec2 cell=floor(vUv*uView/max(uDpr,1.0));float grain=hash(cell+uFrame*17.31)+hash(cell*1.31+uFrame*3.7+9.1)-1.0;
  vec3 color=(1.0-exp(-light*1.25))*mask;float peak=max(color.r,max(color.g,color.b));
  color=max(color+grain*uGrain*(0.25+0.75*sqrt(peak)),0.0);
  outColor=vec4(uBackground+color,1.0);}`;
    const SHAPE_UNIFORMS = [
      'uTime',
      'uTwist',
      'uRoll',
      'uWaves',
      'uWidth',
      'uRibbon',
      'uOrient',
      'uScale',
      'uPlace',
      'uVolume'
    ];
    const DOT_UNIFORMS = [
      ...SHAPE_UNIFORMS,
      'uViewProj',
      'uEye',
      'uViewport',
      'uDpr',
      'uFibers',
      'uDots',
      'uFlow',
      'uSize',
      'uFocus',
      'uDof',
      'uMaxCoc',
      'uFocal',
      'uIntro',
      'uPulse',
      'uHover',
      'uPart',
      'uDotLength',
      'uSparkle',
      'uDepthSpread',
      'uGain',
      'uTips',
      'uTint',
      'uGradient',
      'uFold',
      'uGlowColor',
      'uLineColor',
      'uSecondaryColor'
    ];
    const DUST_UNIFORMS = [
      'uViewProj',
      'uViewport',
      'uDpr',
      'uTime',
      'uSize',
      'uFocus',
      'uDof',
      'uMaxCoc',
      'uFocal',
      'uIntro',
      'uSparkle',
      'uScale',
      'uGradient',
      'uGain',
      'uGlowColor',
      'uLineColor',
      'uSecondaryColor'
    ];
    const PASS_UNIFORMS = [
      'uSource',
      'uTexel'
    ];
    const COMPOSITE_UNIFORMS = [
      'uScene',
      'uBloom',
      'uGlow',
      'uBrightness',
      'uGrain',
      'uVignette',
      'uFrame',
      'uView',
      'uDpr',
      'uBackground'
    ];
    const frustum = (fov, aspect, near, far) => {
      const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
      return [
        f / aspect,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (far + near) * nf,
        -1,
        0,
        0,
        2 * far * near * nf,
        0
      ];
    };
    const multiply = (a, b) => {
      const out = new Array(16);
      for (let col = 0; col < 4; col++)
        for (let row = 0; row < 4; row++)
          out[col * 4 + row] = a[row] * b[col * 4] + a[4 + row] * b[col * 4 + 1] + a[8 + row] * b[col * 4 + 2] + a[12 + row] * b[col * 4 + 3];
      return out;
    };
    const orientation = (yaw, pitch, roll) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      const ry = [
          cy,
          0,
          -sy,
          0,
          1,
          0,
          sy,
          0,
          cy
        ], rx = [
          1,
          0,
          0,
          0,
          cp,
          sp,
          0,
          -sp,
          cp
        ], rz = [
          cr,
          sr,
          0,
          -sr,
          cr,
          0,
          0,
          0,
          1
        ];
      const mul = (a, b) => {
        const out = new Array(9);
        for (let col = 0; col < 3; col++)
          for (let row = 0; row < 3; row++)
            out[col * 3 + row] = a[row] * b[col * 3] + a[3 + row] * b[col * 3 + 1] + a[6 + row] * b[col * 3 + 2];
        return out;
      };
      return mul(rz, mul(rx, ry));
    };
    const applyMat3 = (m, v) => [
      m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
      m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
      m[2] * v[0] + m[5] * v[1] + m[8] * v[2]
    ];
    const canvas = makeCanvas('fibers');
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl)
      return null;
    const floatTargets = !!gl.getExtension('EXT_color_buffer_float');
    const dots = link(gl, DOT_VERTEX, DOT_FRAGMENT, DOT_UNIFORMS);
    const dust = link(gl, DUST_VERTEX, DOT_FRAGMENT, DUST_UNIFORMS);
    const bright = link(gl, FULLSCREEN, BRIGHT_FRAGMENT, PASS_UNIFORMS);
    const down = link(gl, FULLSCREEN, DOWN_FRAGMENT, PASS_UNIFORMS);
    const up = link(gl, FULLSCREEN, UP_FRAGMENT, PASS_UNIFORMS);
    const composite = link(gl, FULLSCREEN, COMPOSITE_FRAGMENT, COMPOSITE_UNIFORMS);
    if (!dots || !dust || !bright || !down || !up || !composite)
      return null;
    const format = floatTargets ? gl.RGBA16F : gl.RGBA8;
    const makeTarget = () => ({
      texture: null,
      framebuffer: gl.createFramebuffer(),
      width: 0,
      height: 0
    });
    const allocate = (target, width, height) => {
      if (target.texture && target.width === width && target.height === height)
        return;
      if (target.texture)
        gl.deleteTexture(target.texture);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      target.texture = texture;
      target.width = width;
      target.height = height;
    };
    const scene = makeTarget();
    const chain = Array.from({ length: BLOOM_LEVELS }, makeTarget);
    const vao = gl.createVertexArray();
    let p = null, s = null;
    const state = {
      time: 0,
      roll: 0,
      flow: 0,
      frame: 0,
      intro: 0,
      width: 1,
      height: 1,
      fit: 1,
      colorKey: '',
      glow: [
        0.55,
        0.36,
        0.96
      ],
      line: [
        1,
        0.85,
        0.98
      ],
      secondary: [
        0.44,
        0.29,
        0.77
      ],
      pointer: {
        x: 0,
        y: 0,
        inside: false
      },
      hover: {
        x: 0,
        y: 0,
        presence: 0,
        placed: false
      },
      look: {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0
      },
      focus: CAMERA,
      pulse: {
        s: 0,
        age: 9,
        strength: 0,
        ribbon: 0
      },
      camera: null
    };
    function settingsFrom(t) {
      return {
        glowColor: String(t.glowColor || '#8b5cf6'),
        lineColor: t.lineColor || '',
        secondaryColor: t.secondaryColor || '',
        gradient: GRADIENTS[t.gradient] ?? 0,
        speed: Math.max(0, t.speed ?? 0.5),
        scale: clamp(t.scale ?? 1, 0.3, 3),
        rotation: (t.rotation ?? 18) * DEG,
        rollSpeed: t.rollSpeed ?? 0.15,
        layers: clamp(Math.round(t.layers ?? 3), 1, 3),
        waves: Math.max(0, t.waves2 ?? 1),
        twist: Math.max(0, t.twist ?? 1.2),
        threads: clamp(Math.round(t.threads ?? 72), 6, 180),
        volume: clamp(t.volume ?? 0.7, 0, 2),
        spread: clamp(t.spread ?? 1, 0.2, 3),
        density: clamp(t.density ?? 1, 0.2, 3),
        thickness: clamp(t.thickness ?? 1, 0.2, 4),
        flow: t.flow ?? 0.4,
        dotLength: FIBER_STYLES[t.fiberStyle] ?? 0,
        tips: clamp(t.tips ?? 0, 0, 1),
        foldGlow: clamp(t.foldGlow ?? 1, 0, 3),
        perspective: clamp(t.perspective ?? 0.65, 0, 1),
        depthOfField: clamp(t.depthOfField ?? 0.85, 0, 2),
        focusDepth: clamp(t.focusDepth ?? 0, -1, 1),
        particles: clamp(t.particles ?? 0.5, 0, 2),
        sparkle: clamp(t.sparkle ?? 0.5, 0, 2),
        glow: Math.max(0, t.glow ?? 0.8),
        brightness: Math.max(0, t.brightness ?? 1),
        vignette: clamp(t.vignette ?? 0.3, 0, 1),
        grain: Math.max(0, t.grain ?? 0.06),
        mouseInteraction: t.mouseInteraction !== false,
        hover: HOVER_EFFECTS[t.hoverEffect] ?? 0,
        mouseStrength: Math.max(0, t.mouseStrength ?? 1),
        pulseOnClick: t.pulseOnClick !== false,
        background: rgb(t.backgroundColor, [
          0.03,
          0.025,
          0.045
        ])
      };
    }
    const resolveColors = () => {
      const key = `${ s.glowColor }|${ s.lineColor }|${ s.secondaryColor }`;
      if (key === state.colorKey)
        return;
      state.colorKey = key;
      state.glow = rgb(s.glowColor, [
        0.55,
        0.36,
        0.96
      ]);
      state.secondary = s.secondaryColor ? rgb(s.secondaryColor, state.glow) : state.glow.map(c => c * 0.8);
      state.line = s.lineColor ? rgb(s.lineColor, state.glow) : state.glow.map(c => c + (1 - c) * 0.72);
    };
    const centerLocal = (u, t, ribbon, waves) => {
      const place = PLACEMENTS[ribbon], ph = place[3], x = u * RIBBON_LENGTH;
      const y = waves * (0.52 * Math.sin(x * 0.43 + t * 0.31 + ph) + 0.26 * Math.sin(x * 0.79 - t * 0.23 + 1.3 + ph * 0.7)) + place[0] + x * place[2];
      const z = waves * 0.65 * Math.sin(x * 0.33 + t * 0.19 + 0.7 + ph * 1.3) + place[1];
      return [
        x,
        y,
        z
      ];
    };
    const cameraFor = () => {
      const aspect = state.width / Math.max(state.height, 1);
      const eye = [
        0,
        0,
        CAMERA
      ];
      const projection = frustum(FOV, aspect, 0.1, 60);
      const view = [
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        -eye[0],
        -eye[1],
        -eye[2],
        1
      ];
      const orient = orientation(s.perspective * 0.85 + state.look.x * 0.22, 0.12 - state.look.y * 0.14, s.rotation);
      return {
        eye,
        viewProj: multiply(projection, view),
        orient
      };
    };
    const screenOf = (camera, world) => {
      const m = camera.viewProj;
      const x = m[0] * world[0] + m[4] * world[1] + m[8] * world[2] + m[12];
      const y = m[1] * world[0] + m[5] * world[1] + m[9] * world[2] + m[13];
      const w = m[3] * world[0] + m[7] * world[1] + m[11] * world[2] + m[15];
      return {
        x: (x / w * 0.5 + 0.5) * state.width,
        y: (0.5 - y / w * 0.5) * state.height,
        depth: w
      };
    };
    const nearestOnRibbon = (px, py) => {
      const camera = state.camera;
      if (!camera)
        return null;
      let best = null;
      for (let ribbon = 0; ribbon < s.layers; ribbon++)
        for (let i = 0; i <= 96; i++) {
          const u = i / 96 - 0.5;
          const local = centerLocal(u, state.time, ribbon, s.waves).map(c => c * s.scale * state.fit);
          const screen = screenOf(camera, applyMat3(camera.orient, local));
          const gap = Math.hypot(screen.x - px, screen.y - py);
          if (!best || gap < best.gap)
            best = {
              gap,
              s: u,
              ribbon,
              depth: screen.depth
            };
        }
      return best;
    };
    const drawPass = (program, target, source, texel) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.viewport(0, 0, target.width, target.height);
      gl.useProgram(program.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      gl.uniform1i(program.uniforms.uSource, 0);
      gl.uniform2f(program.uniforms.uTexel, texel[0], texel[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const render = () => {
      resolveColors();
      const camera = cameraFor();
      state.camera = camera;
      const ratio = canvas.height / Math.max(state.height, 1);
      const intro = clamp(state.intro / INTRO_SECONDS, 0, 1);
      const introEase = 1 - (1 - intro) ** 3;
      allocate(scene, canvas.width, canvas.height);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.framebuffer);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const dotsPerFiber = Math.round(260 * s.density);
      const blurCap = 22 * clamp(Math.sqrt(56000 / (s.threads * dotsPerFiber * s.layers)), 0.45, 1);
      const area = Math.max(0.8 * s.thickness, 0.45) ** 2 / 0.64;
      const load = Math.pow(s.threads / 72 * s.density * area, -0.75);
      gl.useProgram(dots.program);
      const u = dots.uniforms;
      gl.uniform1f(u.uTime, state.time);
      gl.uniform1f(u.uTwist, s.twist);
      gl.uniform1f(u.uRoll, state.roll);
      gl.uniform1f(u.uWaves, s.waves);
      gl.uniform1f(u.uWidth, 0.62 * s.spread);
      gl.uniformMatrix3fv(u.uOrient, false, camera.orient);
      gl.uniform1f(u.uScale, s.scale * state.fit);
      gl.uniformMatrix4fv(u.uViewProj, false, camera.viewProj);
      gl.uniform3f(u.uEye, camera.eye[0], camera.eye[1], camera.eye[2]);
      gl.uniform2f(u.uViewport, canvas.width, canvas.height);
      gl.uniform1f(u.uDpr, ratio);
      gl.uniform1f(u.uFibers, s.threads);
      gl.uniform1f(u.uDots, dotsPerFiber);
      gl.uniform1f(u.uFlow, state.flow);
      gl.uniform1f(u.uSize, 1.6 * s.thickness);
      gl.uniform1f(u.uFocus, state.focus);
      gl.uniform1f(u.uDof, s.depthOfField);
      gl.uniform1f(u.uMaxCoc, blurCap);
      gl.uniform1f(u.uFocal, CAMERA);
      gl.uniform1f(u.uIntro, introEase);
      gl.uniform4f(u.uPulse, state.pulse.s, state.pulse.age, state.pulse.strength, state.pulse.ribbon);
      gl.uniform4f(u.uHover, state.hover.x * ratio, (state.height - state.hover.y) * ratio, 140 * ratio, state.hover.presence * s.mouseStrength);
      gl.uniform1f(u.uPart, s.hover === 1 ? 1 : 0);
      gl.uniform1f(u.uDotLength, s.dotLength);
      gl.uniform1f(u.uSparkle, s.sparkle);
      gl.uniform1f(u.uDepthSpread, 0.12);
      gl.uniform1f(u.uVolume, s.volume);
      gl.uniform3f(u.uGlowColor, ...state.glow);
      gl.uniform3f(u.uLineColor, ...state.line);
      gl.uniform3f(u.uSecondaryColor, ...state.secondary);
      gl.uniform1f(u.uTips, s.tips);
      gl.uniform1f(u.uGradient, s.gradient);
      gl.uniform1f(u.uFold, s.foldGlow);
      for (let ribbon = 0; ribbon < s.layers; ribbon++) {
        const place = PLACEMENTS[ribbon];
        gl.uniform1f(u.uRibbon, ribbon);
        gl.uniform4f(u.uPlace, place[0], place[1], place[2], place[3]);
        gl.uniform1f(u.uGain, RIBBON_GAIN[ribbon] * load);
        gl.uniform1f(u.uTint, RIBBON_TINT[ribbon]);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.threads * dotsPerFiber);
      }
      const dustCount = Math.round(420 * s.particles);
      if (dustCount > 0) {
        gl.useProgram(dust.program);
        const d = dust.uniforms;
        gl.uniformMatrix4fv(d.uViewProj, false, camera.viewProj);
        gl.uniform2f(d.uViewport, canvas.width, canvas.height);
        gl.uniform1f(d.uDpr, ratio);
        gl.uniform1f(d.uTime, state.time);
        gl.uniform1f(d.uSize, 2.2 * s.thickness);
        gl.uniform1f(d.uFocus, state.focus);
        gl.uniform1f(d.uDof, s.depthOfField);
        gl.uniform1f(d.uMaxCoc, 22);
        gl.uniform1f(d.uFocal, CAMERA);
        gl.uniform1f(d.uIntro, introEase);
        gl.uniform1f(d.uSparkle, s.sparkle);
        gl.uniform1f(d.uScale, s.scale * state.fit);
        gl.uniform1f(d.uGradient, s.gradient);
        gl.uniform1f(d.uGain, 1 / s.thickness);
        gl.uniform3f(d.uGlowColor, ...state.glow);
        gl.uniform3f(d.uLineColor, ...state.line);
        gl.uniform3f(d.uSecondaryColor, ...state.secondary);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dustCount);
      }
      gl.disable(gl.BLEND);
      const blooming = s.glow > 0.001;
      if (blooming) {
        chain.forEach((target, i) => allocate(target, Math.max(1, Math.round(canvas.width / 2 ** (i + 1))), Math.max(1, Math.round(canvas.height / 2 ** (i + 1)))));
        drawPass(bright, chain[0], scene, [
          0.5 / scene.width,
          0.5 / scene.height
        ]);
        for (let i = 1; i < BLOOM_LEVELS; i++)
          drawPass(down, chain[i], chain[i - 1], [
            1 / chain[i - 1].width,
            1 / chain[i - 1].height
          ]);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        for (let i = BLOOM_LEVELS - 1; i > 0; i--)
          drawPass(up, chain[i - 1], chain[i], [
            0.5 / chain[i].width,
            0.5 / chain[i].height
          ]);
        gl.disable(gl.BLEND);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(composite.program);
      const c = composite.uniforms;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scene.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, blooming ? chain[0].texture : scene.texture);
      gl.uniform1i(c.uScene, 0);
      gl.uniform1i(c.uBloom, 1);
      gl.uniform1f(c.uGlow, blooming ? s.glow : 0);
      gl.uniform1f(c.uBrightness, s.brightness);
      gl.uniform1f(c.uGrain, s.grain);
      gl.uniform1f(c.uVignette, s.vignette);
      gl.uniform1f(c.uFrame, state.frame % 977);
      gl.uniform2f(c.uView, canvas.width, canvas.height);
      gl.uniform1f(c.uDpr, ratio);
      gl.uniform3f(c.uBackground, ...s.background);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindVertexArray(null);
    };
    const onMove = e => {
      state.pointer.x = e.clientX;
      state.pointer.y = e.clientY;
      state.pointer.inside = true;
    };
    const onDown = e => {
      if (!s || !s.mouseInteraction || !s.pulseOnClick || e.button !== 0)
        return;
      if (e.target instanceof Element && e.target.closest('a,button,input,textarea,select,label,[role=button],.fade-box'))
        return;
      const near = nearestOnRibbon(e.clientX, e.clientY);
      if (near)
        state.pulse = {
          s: near.s,
          age: 0,
          strength: 1,
          ribbon: near.ribbon
        };
    };
    const onLeave = () => {
      state.pointer.inside = false;
    };
    return {
      canvas,
      set(t) {
        p = t;
        s = settingsFrom(t);
        if (!state.camera)
          state.focus = CAMERA + s.focusDepth * 3;
      },
      start() {
        addEventListener('pointermove', onMove, { passive: true });
        addEventListener('pointerdown', onDown);
        document.documentElement.addEventListener('pointerleave', onLeave);
      },
      stop() {
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerdown', onDown);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        state.pointer.inside = false;
      },
      tick(dt) {
        const ratioCap = Math.min(window.devicePixelRatio || 1, 1.25);
        const w = Math.max(1, Math.round(innerWidth * ratioCap)), h = Math.max(1, Math.round(innerHeight * ratioCap));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        state.width = innerWidth;
        state.height = innerHeight;
        state.fit = clamp(innerWidth / innerHeight / 1.5, 0.6, 1);
        state.frame += 1;
        state.time += dt * s.speed;
        state.roll += dt * s.speed * s.rollSpeed;
        state.flow += dt * s.flow * 12;
        state.intro += dt;
        state.pulse.age += dt;
        state.pulse.strength = Math.max(0, 1 - state.pulse.age / 1.8) ** 2;
        const {pointer, hover, look} = state;
        const active = s.mouseInteraction && pointer.inside;
        if (active && !hover.placed) {
          hover.x = pointer.x;
          hover.y = pointer.y;
          hover.placed = true;
        }
        hover.x += (pointer.x - hover.x) * (1 - Math.exp(-dt / 0.08));
        hover.y += (pointer.y - hover.y) * (1 - Math.exp(-dt / 0.08));
        const goal = active ? 1 : 0;
        hover.presence += (goal - hover.presence) * (1 - Math.exp(-dt / (goal > hover.presence ? 0.3 : 0.6)));
        if (!active && hover.presence < 0.001)
          hover.placed = false;
        const lookX = active ? (pointer.x / state.width - 0.5) * 0.5 : 0;
        const lookY = active ? (0.5 - pointer.y / state.height) * 0.5 : 0;
        look.vx += (30 * (lookX - look.x) - 11 * look.vx) * dt;
        look.vy += (30 * (lookY - look.y) - 11 * look.vy) * dt;
        look.x += look.vx * dt;
        look.y += look.vy * dt;
        const resting = CAMERA + s.focusDepth * 3;
        let focusGoal = resting;
        if (active && s.hover === 0) {
          const near = nearestOnRibbon(hover.x, hover.y);
          if (near)
            focusGoal = resting + (near.depth - resting) * hover.presence * Math.min(1, s.mouseStrength);
        }
        state.focus += (focusGoal - state.focus) * (1 - Math.exp(-dt / 0.35));
        render();
      }
    };
  }
  function createSnow() {
    const SPRITES = {
      square: [
        ['@'],
        [
          'oo',
          'oo'
        ],
        [
          'xox',
          'o@o',
          'xox'
        ],
        [
          'xoox',
          'o@@o',
          'o@@o',
          'xoox'
        ],
        [
          'xooox',
          'oo@oo',
          'o@@@o',
          'oo@oo',
          'xooox'
        ],
        [
          'xox',
          'o@o',
          'xox'
        ],
        [
          'xoox',
          'o@@o',
          'o@@o',
          'xoox'
        ],
        [
          'xooox',
          'oo@oo',
          'o@@@o',
          'oo@oo',
          'xooox'
        ]
      ],
      round: [
        ['@'],
        [
          '.x.',
          'x@x',
          '.x.'
        ],
        [
          '.xx.',
          'x@@x',
          'x@@x',
          '.xx.'
        ],
        [
          '.xxx.',
          'xo@ox',
          'x@@@x',
          'xo@ox',
          '.xxx.'
        ],
        [
          '..xxx..',
          '.xooox.',
          'xoo@oox',
          'xo@@@ox',
          'xoo@oox',
          '.xooox.',
          '..xxx..'
        ],
        [
          '.xx.',
          'x@@x',
          'x@@x',
          '.xx.'
        ],
        [
          '.xxx.',
          'xo@ox',
          'x@@@x',
          'xo@ox',
          '.xxx.'
        ],
        [
          '..xxx..',
          '.xooox.',
          'xoo@oox',
          'xo@@@ox',
          'xoo@oox',
          '.xooox.',
          '..xxx..'
        ]
      ],
      snowflake: [
        ['@'],
        [
          '.x.',
          'x@x',
          '.x.'
        ],
        [
          '..x..',
          'x.o.x',
          '.o@o.',
          'x.o.x',
          '..x..'
        ],
        [
          '...x...',
          '.x.o.x.',
          '..ooo..',
          'xoo@oox',
          '..ooo..',
          '.x.o.x.',
          '...x...'
        ],
        [
          '....x....',
          '.x..o..x.',
          '..o.o.o..',
          '...ooo...',
          'xooo@ooox',
          '...ooo...',
          '..o.o.o..',
          '.x..o..x.',
          '....x....'
        ],
        [
          'x...x',
          '.o.o.',
          '..@..',
          '.o.o.',
          'x...x'
        ],
        [
          'x..x..x',
          '.o.o.o.',
          '..ooo..',
          'xoo@oox',
          '..ooo..',
          '.o.o.o.',
          'x..x..x'
        ],
        [
          'x...x...x',
          '.o..o..o.',
          '..o.o.o..',
          '...ooo...',
          'xooo@ooox',
          '...ooo...',
          '..o.o.o..',
          '.o..o..o.',
          'x...x...x'
        ]
      ]
    };
    const VARIANTS = [
      'square',
      'round',
      'snowflake'
    ];
    const CELL = 9, LEVELS = 5, SLOTS = 8, MAX_FLAKES = 4000;
    const LEVEL_WEIGHTS = [
        0.46,
        0.27,
        0.15,
        0.08,
        0.04
      ], LEVEL_FALL = [
        16,
        24,
        34,
        48,
        66
      ], LEVEL_LIGHT = [
        0.42,
        0.58,
        0.76,
        0.92,
        1
      ];
    const QUAD = `#version 300 es
in vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.0,1.0);}`;
    const FLAKE_VERTEX = `#version 300 es
in vec2 aCorner;in vec4 aFlake;uniform vec2 uGrid;uniform vec4 uSizes;uniform float uLargest;
flat out ivec2 vOrigin;flat out ivec2 vCell;flat out int vSize;flat out float vLight;
void main(){int index=int(aFlake.z+0.5);int slot=index%${ SLOTS };int variant=index/${ SLOTS };int level=slot<${ LEVELS }?slot:slot-3;
  float size=level==0?1.0:(level==1?uSizes.x:(level==2?uSizes.y:(level==3?uSizes.z:uLargest)));
  vec2 origin=floor(aFlake.xy)-floor(size*0.5);origin.y=uGrid.y-origin.y-size;vec2 corner=origin+(aCorner*0.5+0.5)*size;
  gl_Position=vec4(corner/uGrid*2.0-1.0,0.0,1.0);vOrigin=ivec2(origin);vCell=ivec2(slot*${ CELL },variant*${ CELL });vSize=int(size);vLight=aFlake.w;}`;
    const FLAKE_FRAGMENT = `#version 300 es
precision highp float;precision highp int;uniform sampler2D uAtlas;flat in ivec2 vOrigin;flat in ivec2 vCell;flat in int vSize;flat in float vLight;out vec4 outColor;
void main(){ivec2 local=ivec2(gl_FragCoord.xy)-vOrigin;if(local.x<0||local.y<0||local.x>=vSize||local.y>=vSize)discard;
  vec4 texel=texelFetch(uAtlas,vCell+local,0);if(texel.r<0.5)discard;outColor=vec4(vLight,texel.g*vLight,0.0,1.0);}`;
    const DOWN = `#version 300 es
precision highp float;uniform sampler2D uSource;uniform vec2 uTexel;uniform vec2 uTarget;out vec4 outColor;
void main(){vec2 uv=gl_FragCoord.xy/uTarget;vec4 sum=texture(uSource,uv)*4.0;sum+=texture(uSource,uv-uTexel);sum+=texture(uSource,uv+uTexel);
  sum+=texture(uSource,uv+vec2(uTexel.x,-uTexel.y));sum+=texture(uSource,uv-vec2(uTexel.x,-uTexel.y));outColor=sum/8.0;}`;
    const UP = `#version 300 es
precision highp float;uniform sampler2D uSource;uniform sampler2D uBase;uniform vec2 uTexel;uniform vec2 uTarget;out vec4 outColor;
void main(){vec2 uv=gl_FragCoord.xy/uTarget;vec2 h=uTexel*0.5;vec4 sum=texture(uSource,uv+vec2(-h.x*2.0,0.0));sum+=texture(uSource,uv+vec2(h.x*2.0,0.0));
  sum+=texture(uSource,uv+vec2(0.0,-h.y*2.0));sum+=texture(uSource,uv+vec2(0.0,h.y*2.0));sum+=texture(uSource,uv+vec2(-h.x,h.y))*2.0;
  sum+=texture(uSource,uv+h)*2.0;sum+=texture(uSource,uv+vec2(h.x,-h.y))*2.0;sum+=texture(uSource,uv-h)*2.0;outColor=(sum/12.0+texture(uBase,uv))*0.5;}`;
    const COMPOSITE = `#version 300 es
precision highp float;uniform sampler2D uSnow;uniform sampler2D uGlowMap;uniform vec2 uResolution;uniform vec2 uGrid;uniform float uPixel;
uniform vec3 uColor;uniform float uBrightness;uniform float uGlow;uniform vec3 uTop;uniform vec3 uBottom;out vec4 outColor;
void main(){vec2 uv=gl_FragCoord.xy/uResolution;ivec2 cell=ivec2(floor(gl_FragCoord.xy/uPixel));
  vec4 snow=texelFetch(uSnow,clamp(cell,ivec2(0),ivec2(uGrid)-1),0);vec2 glow=texture(uGlowMap,gl_FragCoord.xy/(uGrid*uPixel)).rg;
  float body=clamp(snow.r*uBrightness,0.0,1.0);float core=clamp(snow.g*uBrightness,0.0,1.0);float halo=clamp(glow.r*uGlow*uBrightness,0.0,1.0);
  vec3 color=uColor*(body*0.82+core*0.18)+uColor*halo*0.55;color=1.0-exp(-color*1.6);
  vec3 bg=mix(uBottom,uTop,uv.y);outColor=vec4(bg+color*(1.0-bg),1.0);}`;
    const canvas = makeCanvas('snow');
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl)
      return null;
    const programs = {
      flake: link(gl, FLAKE_VERTEX, FLAKE_FRAGMENT),
      down: link(gl, QUAD, DOWN),
      up: link(gl, QUAD, UP),
      composite: link(gl, QUAD, COMPOSITE)
    };
    if (Object.values(programs).some(x => !x))
      return null;
    gl.bindAttribLocation(programs.flake.program, 0, 'aCorner');
    gl.bindAttribLocation(programs.flake.program, 1, 'aFlake');
    gl.linkProgram(programs.flake.program);
    const fu = {};
    for (const n of [
        'uGrid',
        'uSizes',
        'uLargest',
        'uAtlas'
      ])
      fu[n] = gl.getUniformLocation(programs.flake.program, n);
    programs.flake.uniforms = fu;
    const aw = CELL * SLOTS, ah = CELL * VARIANTS.length, data = new Uint8Array(aw * ah * 4);
    VARIANTS.forEach((variant, row) => SPRITES[variant].forEach((rows, level) => rows.forEach((line, y) => {
      for (let x = 0; x < line.length; x++) {
        const mark = line[x];
        if (mark === '.')
          continue;
        const o = ((row * CELL + y) * aw + level * CELL + x) * 4;
        data[o] = 255;
        data[o + 1] = mark === '@' ? 255 : mark === 'o' ? 128 : 0;
        data[o + 3] = 255;
      }
    })));
    const atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, aw, ah, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const quadVao = gl.createVertexArray();
    gl.bindVertexArray(quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      3,
      -1,
      -1,
      3
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const instanceBuffer = gl.createBuffer();
    const flakeVao = gl.createVertexArray();
    gl.bindVertexArray(flakeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      1,
      -1,
      -1,
      1,
      1,
      1
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);
    const target = filter => {
      const t = {
        texture: gl.createTexture(),
        framebuffer: gl.createFramebuffer(),
        width: 0,
        height: 0
      };
      gl.bindTexture(gl.TEXTURE_2D, t.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const size = (t, w, h) => {
      if (t.width === w && t.height === h)
        return;
      t.width = w;
      t.height = h;
      gl.bindTexture(gl.TEXTURE_2D, t.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.texture, 0);
    };
    const snow = target(gl.NEAREST);
    const down = [
      target(gl.LINEAR),
      target(gl.LINEAR),
      target(gl.LINEAR)
    ];
    const up = [
      target(gl.LINEAR),
      target(gl.LINEAR)
    ];
    let seed = 4271 >>> 0;
    const rng = () => {
      seed = seed + 1831565813 >>> 0;
      let t = seed;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const flakes = [];
    const view = {
      width: 1,
      height: 1,
      ratio: 1,
      pixel: 1,
      gridWidth: 1,
      gridHeight: 1
    };
    const pointer = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      inside: false,
      time: 0
    };
    const state = {
      time: 0,
      intro: 0,
      push: 0
    };
    const instances = new Float32Array(MAX_FLAKES * 4);
    let s = null;
    const pickLevel = r => {
      const shift = s.flakeSize - 1;
      const weights = LEVEL_WEIGHTS.map((w, level) => w * Math.pow(2.2, shift * (level - 1.5)));
      const sum = weights.reduce((a, b) => a + b, 0);
      let total = 0;
      for (let level = 0; level < LEVELS; level++) {
        total += weights[level] / sum;
        if (r <= total)
          return level;
      }
      return LEVELS - 1;
    };
    const spawn = (f, top) => {
      f.level = pickLevel(rng());
      f.x = rng() * (view.width + 40) - 20;
      f.y = top ? -10 - rng() * 30 : rng() * view.height;
      f.vx = 0;
      f.vy = LEVEL_FALL[f.level] * s.speed;
      f.phase = rng() * Math.PI * 2;
      f.rate = 0.6 + rng() * 0.9;
      f.sparkle = rng() * 100;
      f.drift = 0.7 + rng() * 0.6;
      f.alt = rng() < 0.5;
      f.reveal = rng();
    };
    const populate = () => {
      const want = Math.round(clamp(view.width * view.height * s.density / 1100, 0, MAX_FLAKES));
      while (flakes.length < want) {
        const f = {};
        spawn(f, false);
        flakes.push(f);
      }
      if (flakes.length > want)
        flakes.length = want;
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      view.width = innerWidth;
      view.height = innerHeight;
      view.ratio = ratio;
      view.pixel = Math.max(1, Math.round(s.pixelSize * ratio)) / ratio;
      canvas.width = Math.max(1, Math.round(innerWidth * ratio));
      canvas.height = Math.max(1, Math.round(innerHeight * ratio));
      view.gridWidth = Math.max(1, Math.ceil(innerWidth / view.pixel));
      view.gridHeight = Math.max(1, Math.ceil(innerHeight / view.pixel));
    };
    const simulate = dt => {
      const windSpeed = s.wind * 46, radius = 120, margin = 24;
      const pushing = state.push > 0.001 && pointer.inside;
      const ease = 1 - Math.exp(-dt * 2.2);
      for (const f of flakes) {
        const level = f.level;
        const parallax = 1 - s.depth * (1 - (level + 1) / LEVELS) * 0.75;
        const swing = Math.sin(state.time * f.rate + f.phase) * s.sway * (6 + level * 7);
        f.vx += ((windSpeed * parallax + swing) * f.drift - f.vx) * ease;
        f.vy += (LEVEL_FALL[level] * parallax * s.speed * f.drift - f.vy) * ease;
        if (pushing) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y, d = Math.hypot(dx, dy);
          if (d < radius && d > 0.001) {
            const near = 1 - d / radius;
            const repel = near * near * near * state.push * 1500 * dt, carry = near * near * state.push * dt * 5;
            f.vx += dx / d * repel + pointer.vx * carry;
            f.vy += dy / d * repel + pointer.vy * carry;
          }
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.y > view.height + margin) {
          spawn(f, true);
          f.reveal = -1;
        }
        if (f.x < -margin)
          f.x += view.width + margin * 2;
        else if (f.x > view.width + margin)
          f.x -= view.width + margin * 2;
      }
    };
    const run = (p, t, w, h) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.framebuffer : null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(p.program);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const bindTex = (p, name, unit, tex) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(p.uniforms[name], unit);
    };
    const render = () => {
      size(snow, view.gridWidth, view.gridHeight);
      const sizes = SPRITES[VARIANTS[s.variant]].map(rows => rows.length);
      const sweep = state.intro * 1.75;
      let count = 0;
      for (const f of flakes) {
        const depthLight = 1 - s.depth * (1 - LEVEL_LIGHT[f.level]);
        const spark = Math.pow(Math.max(0, Math.sin(state.time * 0.9 + f.sparkle)), 60) * s.twinkle;
        const reveal = f.reveal < 0 || state.intro >= 1 ? 1 : clamp((sweep - f.y / view.height - f.reveal * 0.25) / 0.35, 0, 1);
        if (reveal <= 0)
          continue;
        const slot = f.level >= 2 && f.alt ? f.level + 3 : f.level;
        const o = count * 4;
        instances[o] = f.x / view.pixel;
        instances[o + 1] = f.y / view.pixel;
        instances[o + 2] = s.variant * SLOTS + slot;
        instances[o + 3] = Math.min(1, depthLight * (0.85 + spark * 0.6)) * reveal * reveal;
        count++;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, snow.framebuffer);
      gl.viewport(0, 0, snow.width, snow.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (count > 0) {
        const fp = programs.flake;
        gl.useProgram(fp.program);
        gl.uniform2f(fp.uniforms.uGrid, snow.width, snow.height);
        gl.uniform4f(fp.uniforms.uSizes, sizes[1], sizes[2], sizes[3], 0);
        gl.uniform1f(fp.uniforms.uLargest, sizes[4]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        gl.uniform1i(fp.uniforms.uAtlas, 0);
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.MAX);
        gl.bindVertexArray(flakeVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, instances.subarray(0, count * 4), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
        gl.blendEquation(gl.FUNC_ADD);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(quadVao);
      let source = snow;
      for (let i = 0; i < down.length; i++) {
        const t = down[i];
        size(t, Math.max(1, Math.ceil(source.width / 2)), Math.max(1, Math.ceil(source.height / 2)));
        gl.useProgram(programs.down.program);
        gl.uniform2f(programs.down.uniforms.uTexel, 1 / source.width, 1 / source.height);
        gl.uniform2f(programs.down.uniforms.uTarget, t.width, t.height);
        bindTex(programs.down, 'uSource', 0, source.texture);
        run(programs.down, t, t.width, t.height);
        source = t;
      }
      for (let i = up.length - 1; i >= 0; i--) {
        const from = i === up.length - 1 ? down[down.length - 1] : up[i + 1];
        const t = up[i];
        size(t, down[i].width, down[i].height);
        gl.useProgram(programs.up.program);
        gl.uniform2f(programs.up.uniforms.uTexel, 1 / from.width, 1 / from.height);
        gl.uniform2f(programs.up.uniforms.uTarget, t.width, t.height);
        bindTex(programs.up, 'uSource', 0, from.texture);
        bindTex(programs.up, 'uBase', 1, down[i].texture);
        run(programs.up, t, t.width, t.height);
      }
      const cp = programs.composite, c = cp.uniforms;
      gl.useProgram(cp.program);
      gl.uniform2f(c.uResolution, canvas.width, canvas.height);
      gl.uniform2f(c.uGrid, snow.width, snow.height);
      gl.uniform1f(c.uPixel, view.pixel * view.ratio);
      gl.uniform3fv(c.uColor, rgb(s.color, [
        1,
        1,
        1
      ]));
      gl.uniform1f(c.uBrightness, s.brightness);
      gl.uniform1f(c.uGlow, s.glow);
      gl.uniform3fv(c.uTop, s.top);
      gl.uniform3fv(c.uBottom, s.bottom);
      bindTex(cp, 'uSnow', 0, snow.texture);
      bindTex(cp, 'uGlowMap', 1, up[0].texture);
      run(cp, null, canvas.width, canvas.height);
      gl.bindVertexArray(null);
    };
    const onMove = e => {
      const now = performance.now();
      if (pointer.inside && pointer.time) {
        const el = Math.max(1, now - pointer.time) / 1000;
        pointer.vx = clamp((e.clientX - pointer.x) / el, -3000, 3000);
        pointer.vy = clamp((e.clientY - pointer.y) / el, -3000, 3000);
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.time = now;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    return {
      canvas,
      set(t) {
        const old = s;
        s = {
          color: t.snowColor || '#ffffff',
          variant: Math.max(0, VARIANTS.indexOf(t.variant || 'snowflake')),
          density: clamp(t.density ?? 0.5, 0, 1),
          speed: t.fall ?? 0.2,
          wind: clamp(t.wind ?? 0.1, -2, 2),
          sway: Math.max(0, t.sway ?? 0.5),
          flakeSize: clamp(t.flakeSize ?? 1, 0, 2),
          pixelSize: Math.round(clamp(t.pixelSize ?? 3, 1, 12)),
          depth: clamp(t.depth ?? 0.6, 0, 1),
          brightness: Math.max(0, t.brightness ?? 1),
          glow: Math.max(0, t.glow ?? 0.8),
          twinkle: clamp(t.twinkle ?? 0.35, 0, 1),
          mouseInteraction: t.mouseInteraction !== false,
          top: rgb(t.skyTop, [
            0.04,
            0.05,
            0.09
          ]),
          bottom: rgb(t.skyBottom, [
            0.01,
            0.015,
            0.03
          ])
        };
        if (!old || old.flakeSize !== s.flakeSize || old.speed !== s.speed) {
          flakes.length = 0;
          view.width = Math.max(view.width, innerWidth);
          view.height = Math.max(view.height, innerHeight);
        }
      },
      start() {
        addEventListener('pointermove', onMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
      },
      stop() {
        removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        pointer.inside = false;
      },
      tick(dt) {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        if (view.width !== innerWidth || view.height !== innerHeight || view.ratio !== ratio || view.pixel !== Math.max(1, Math.round(s.pixelSize * ratio)) / ratio)
          resize();
        state.intro = Math.min(1, state.intro + dt / 1.4);
        const goal = s.mouseInteraction && pointer.inside ? 1 : 0;
        state.push += (goal - state.push) * (1 - Math.exp(-dt * (goal ? 6 : 3)));
        pointer.vx *= Math.exp(-dt * 6);
        pointer.vy *= Math.exp(-dt * 6);
        populate();
        state.time += dt;
        simulate(dt);
        render();
      }
    };
  }
  function createShards() {
    const canvas = makeCanvas('shards', '#07050d');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx)
      return null;
    const TAU = Math.PI * 2;
    const DEPTHS = [
      2.7,
      3.9,
      5.6,
      8.1,
      11.6
    ];
    const SHARE = [
      0.26,
      0.23,
      0.2,
      0.17,
      0.14
    ];
    const GROWTH = [
      1,
      1.3,
      1.8,
      2.6,
      3.6
    ];
    const FADE = [
      1,
      0.8,
      0.55,
      0.36,
      0.24
    ];
    const BLUR = [
      0,
      0,
      1.2,
      2.6,
      4.2
    ];
    const SLOPES = [
      [
        0.2,
        -0.78
      ],
      [
        -0.72,
        0.02
      ],
      [
        0.58,
        -0.06
      ],
      [
        -0.24,
        0.62
      ],
      [
        0.8,
        0.3
      ]
    ];
    const CAMERA = 4, LEVELS = 5, COUNT = 1300, INTRO = 3.2;
    const smooth = x => {
      const t = Math.min(1, Math.max(0, x));
      return t * t * t * (t * (t * 6 - 15) + 10);
    };
    let seed = 1337;
    const rnd = () => {
      seed = seed + 1831565813 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const shards = [];
    let made = 0;
    for (let level = 0; level < LEVELS; level++) {
      const amount = level === LEVELS - 1 ? COUNT - made : Math.round(COUNT * SHARE[level]);
      made += amount;
      for (let i = 0; i < amount; i++) {
        const fam = rnd(), pts = [];
        if (fam < 0.55) {
          const sp = 0.17 + rnd() * 0.15;
          pts.push([
            1,
            (rnd() - 0.5) * 0.08
          ], [
            -0.5 - rnd() * 0.25,
            sp * (0.8 + rnd() * 0.4)
          ], [
            -0.5 - rnd() * 0.25,
            -sp * (0.8 + rnd() * 0.4)
          ]);
        } else if (fam < 0.8) {
          const sp = 0.2 + rnd() * 0.14;
          pts.push([
            1,
            0
          ], [
            (rnd() - 0.3) * 0.5,
            sp
          ], [
            -0.55 - rnd() * 0.2,
            (rnd() - 0.5) * 0.1
          ], [
            (rnd() - 0.3) * 0.5,
            -sp * (0.8 + rnd() * 0.4)
          ]);
        } else {
          const n = rnd() < 0.5 ? 4 : 5, st = 0.4 + rnd() * 0.3, turn = rnd() * TAU;
          for (let k = 0; k < n; k++) {
            const a = turn + (k + (rnd() - 0.5) * 0.6) * TAU / n;
            pts.push([
              Math.cos(a),
              Math.sin(a) * st
            ]);
          }
        }
        let mx = 0, my = 0;
        for (const p of pts) {
          mx += p[0] / pts.length;
          my += p[1] / pts.length;
        }
        const flat = rnd() * 2 - 1;
        shards.push({
          level,
          pts: pts.map(p => [
            p[0] - mx,
            p[1] - my
          ]),
          phase: (i + rnd()) / amount,
          lane: Math.sign(flat) * Math.pow(Math.abs(flat), 0.85),
          size: 0.6 + rnd() * rnd() * 1.25,
          yaw: (rnd() - 0.5) * 0.36,
          bank: (rnd() - 0.5) * 0.5,
          tint: rnd(),
          arrive: rnd(),
          flutter: rnd() * TAU,
          rate: 0.5 + rnd() * 0.5,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          flash: 0
        });
      }
    }
    const ribbon = (level, s, out) => {
      const sl = SLOPES[level];
      out[0] = -1.32 + 2.64 * s;
      out[1] = sl[0] + (sl[1] - sl[0]) * s + 0.1 * Math.sin(s * TAU * 0.7 + level * 2.3) + 0.045 * Math.sin(s * TAU * 1.9 + level);
      out[2] = DEPTHS[level] + 0.35 * Math.sin(s * Math.PI * 1.4 + level * 1.9);
      return out;
    };
    const layers = DEPTHS.map(() => document.createElement('canvas'));
    const lctx = layers.map(c => c.getContext('2d'));
    const view = {
      w: 0,
      h: 0,
      ratio: 1
    };
    const pointer = {
      x: 0,
      y: 0,
      inside: false,
      presence: 0
    };
    const rings = [];
    let s = null, time = 0, travel = 0, intro = 0, shardRgb = [
        0.54,
        0.42,
        0.74
      ], accentRgb = [
        0.66,
        0.33,
        0.97
      ], bgRgb = [
        0.03,
        0.02,
        0.05
      ];
    const css = (c, a) => 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + a.toFixed(3) + ')';
    const mix = (a, b, t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
    function resize() {
      view.ratio = Math.min(window.devicePixelRatio || 1, 2);
      view.w = innerWidth;
      view.h = innerHeight;
      canvas.width = Math.round(view.w * view.ratio);
      canvas.height = Math.round(view.h * view.ratio);
      layers.forEach((c, i) => {
        const k = i < 2 ? view.ratio : i === 2 ? 0.75 : 0.5;
        c.width = Math.max(1, Math.round(view.w * k));
        c.height = Math.max(1, Math.round(view.h * k));
        c.k = k;
      });
    }
    const pt = [
        0,
        0,
        0
      ], pa = [
        0,
        0,
        0
      ], pb = [
        0,
        0,
        0
      ], P = new Float32Array(10);
    function drawLevel(level, g, k) {
      const W = view.w, H = view.h, half = H / 2, cx = W / 2, cy = H / 2;
      const introAge = intro;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, W, H);
      g.lineJoin = 'round';
      const spacing = 0.42 * Math.pow(DEPTHS[level] / CAMERA, 0.55) * half * (CAMERA / DEPTHS[level]) * 0.9;
      const drift = time * 0.045 * s.speed * half * CAMERA / DEPTHS[level];
      const ph = [
        [
          0.37,
          0.61
        ],
        [
          0.83,
          0.12
        ],
        [
          0.21,
          0.88
        ],
        [
          0.66,
          0.44
        ],
        [
          0.05,
          0.27
        ]
      ][level];
      const mk = mix(shardRgb, accentRgb, 0.4);
      g.lineWidth = 1.2;
      for (let i = Math.floor(-drift / spacing) - 1, n = i + Math.ceil(W / spacing) + 3; i < n; i++) {
        for (let j = -1, m = Math.ceil(H / spacing) + 1; j < m; j++) {
          const hsh = Math.abs(Math.sin(i * 127.1 + j * 311.7 + level * 74.7) * 43758.5453) % 1;
          if (hsh > 0.62)
            continue;
          const x = (i + ph[0]) * spacing + drift, y = (j + ph[1]) * spacing;
          const blink = hsh < 0.035 ? 0.5 + 0.5 * Math.sin(time * (1.4 + hsh * 60) + hsh * 400) : 0;
          const reveal = smooth((introAge - level * 0.22 - 0.35 - x / W * 1.6) / 0.5);
          const a = (0.3 + blink * 0.7) * Math.max(0.45, FADE[level]) * reveal;
          if (a < 0.01)
            continue;
          const r = 2.6 * (1 + 0.4 * blink) * Math.min(1.3, Math.max(0.6, Math.sqrt(CAMERA / DEPTHS[level])));
          g.strokeStyle = css(mix(mk, [
            1,
            1,
            1
          ], 0.35), a);
          g.beginPath();
          g.moveTo(x - r, y);
          g.lineTo(x + r, y);
          g.moveTo(x, y - r);
          g.lineTo(x, y + r);
          g.stroke();
        }
      }
      const fade = FADE[level];
      for (const sh of shards) {
        if (sh.level !== level)
          continue;
        let u = (sh.phase + travel / (1 + level * 0.15)) % 1;
        const begin = level * 0.22 + Math.max(0, u - 0.1) * (INTRO - 1 - 4 * 0.22) + sh.arrive * 0.15;
        const appear = smooth((introAge - begin) / 0.9);
        if (appear <= 0.001)
          continue;
        ribbon(level, u, pt);
        ribbon(level, Math.max(0, u - 0.004), pa);
        ribbon(level, Math.min(1, u + 0.004), pb);
        const d = pt[2], persp = CAMERA / d;
        let tx = pb[0] - pa[0], ty = -(pb[1] - pa[1]);
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl;
        ty /= tl;
        const nx = -ty, ny = tx;
        const width = s.spread * (0.15 + 0.035 * DEPTHS[level]) * (0.8 + 0.3 * Math.sin(u * TAU * 1.3 + level * 0.8)) * persp * half;
        const taper = smooth(u / 0.12) * smooth((1 - u) / 0.12);
        const billow = 0.16 * Math.sin(u * TAU * 1.3 - time * 0.5 * s.speed + level * 1.1) * (0.4 + 0.6 * taper) * half * 0.6;
        let x = cx + pt[0] * cx + nx * (sh.lane * width + billow);
        let y = cy - pt[1] * half + ny * (sh.lane * width + billow);
        if (pointer.presence > 0.01) {
          const dx = x - pointer.x, dy = y - pointer.y, dist = Math.hypot(dx, dy) || 1;
          const reach = 150 * persp;
          const f = pointer.presence * s.mouseStrength * Math.exp(-(dist * dist) / (reach * reach)) * 2600 * persp;
          sh.vx += dx / dist * f * 0.016;
          sh.vy += dy / dist * f * 0.016;
        }
        for (const rg of rings) {
          const rad = Math.max(0, rg.age - level * 0.07) * Math.hypot(W, H) * 0.55;
          const dist = Math.hypot(x - rg.x, y - rg.y);
          const band = Math.exp(-((dist - rad) * (dist - rad)) / 1800) * (1 - rg.age / 2.6) * (1 - rg.age / 2.6);
          if (band > 0.02) {
            sh.flash = Math.max(sh.flash, band * 0.9);
            sh.vx += (x - rg.x) / (dist || 1) * band * 40;
            sh.vy += (y - rg.y) / (dist || 1) * band * 40;
          }
        }
        x += sh.ox;
        y += sh.oy;
        const size = 0.05 * s.shardSize * sh.size * GROWTH[level] * appear * Math.sqrt(taper) * (1 - 0.45 * sh.lane * sh.lane) * persp * half;
        if (size < 0.4 || x < -80 || x > W + 80 || y < -80 || y > H + 80)
          continue;
        const wave = 0.8 * Math.sin(s.twist * (u * TAU * 0.6 + time * 0.08 + level * 1.7)) + 0.3 * Math.sin(u * TAU * 1.6 - time * 0.55 * s.speed + level * 0.9 + sh.lane * 0.7);
        const bank = Math.tanh(wave + sh.bank + 0.06 * Math.sin(time * sh.rate + sh.flutter));
        const face = Math.cos(bank * 1.35);
        const ang = Math.atan2(ty, tx) + sh.yaw + 0.05 * Math.sin(time * sh.rate * 0.7 + sh.flutter);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const tone = mix(accentRgb, shardRgb, Math.min(1, Math.max(0, 0.5 - pt[1] * 0.45)));
        const body = mix(tone, mix(shardRgb, accentRgb, 0.5), sh.tint * 0.3);
        const fy = 0.16 + 0.84 * Math.abs(face);
        const n = sh.pts.length;
        let area = 0;
        for (let q = 0; q < n; q++) {
          const px = sh.pts[q][0] * size, py = sh.pts[q][1] * size * fy;
          P[q * 2] = x + px * ca - py * sa;
          P[q * 2 + 1] = y + px * sa + py * ca;
        }
        for (let q = 0; q < n; q++) {
          const j = (q + 1) % n;
          area += P[q * 2] * P[j * 2 + 1] - P[j * 2] * P[q * 2 + 1];
        }
        const orient = area > 0 ? 1 : -1;
        const turn = bank * 1.6 + sh.tint * 2.4;
        const lx = Math.cos(-2.2 + turn * 0.6), ly = Math.sin(-2.2 + turn * 0.6);
        const flare = Math.pow(Math.max(0, Math.sin(turn + time * 0.15)), 6) + sh.flash;
        const vis = fade * appear;
        g.beginPath();
        for (let q = 0; q < n; q++)
          q ? g.lineTo(P[q * 2], P[q * 2 + 1]) : g.moveTo(P[0], P[1]);
        g.closePath();
        g.fillStyle = css(mix(mix(body, [
          0,
          0,
          0
        ], 0.4), mix(accentRgb, [
          1,
          1,
          1
        ], 0.45), Math.min(1, flare * 0.8)), Math.min(0.9, 0.2 + flare * 0.6) * vis);
        g.fill();
        g.globalCompositeOperation = 'lighter';
        g.lineWidth = Math.max(0.55, size * 0.045);
        g.strokeStyle = css(mix(body, accentRgb, 0.6), 0.3 * vis);
        g.stroke();
        let lit = 0;
        g.beginPath();
        for (let q = 0; q < n; q++) {
          const j = (q + 1) % n;
          const ex = P[j * 2] - P[q * 2], ey = P[j * 2 + 1] - P[q * 2 + 1];
          const el = Math.hypot(ex, ey) || 1;
          const nx2 = ey / el * orient, ny2 = -ex / el * orient;
          const k = nx2 * lx + ny2 * ly;
          if (k > 0.35) {
            g.moveTo(P[q * 2], P[q * 2 + 1]);
            g.lineTo(P[j * 2], P[j * 2 + 1]);
            lit = Math.max(lit, k);
          }
        }
        if (lit > 0) {
          g.lineWidth = Math.max(0.7, size * 0.06);
          g.strokeStyle = css(mix(mix(body, accentRgb, 0.55), [
            1,
            1,
            1
          ], 0.3 + 0.35 * lit), Math.min(1, 0.25 + lit * 0.75 + flare * 0.5) * vis);
          g.stroke();
        }
        g.globalCompositeOperation = 'source-over';
      }
    }
    function render() {
      const W = view.w, H = view.h, r = view.ratio;
      ctx.setTransform(r, 0, 0, r, 0, 0);
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.65);
      bg.addColorStop(0, css(mix(bgRgb, accentRgb, 0.07), 1));
      bg.addColorStop(1, css(bgRgb, 1));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      for (let level = LEVELS - 1; level >= 0; level--) {
        const c = layers[level];
        drawLevel(level, lctx[level], c.k);
        ctx.globalCompositeOperation = 'lighter';
        if (level <= 1 && s.glow > 0) {
          ctx.filter = 'blur(' + (8 + level * 4) + 'px)';
          ctx.globalAlpha = s.glow * 0.55;
          ctx.drawImage(c, 0, 0, W, H);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = BLUR[level] ? 'blur(' + BLUR[level] + 'px)' : 'none';
        ctx.drawImage(c, 0, 0, W, H);
        ctx.filter = 'none';
      }
      const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, css(bgRgb, s.vignette * 2.2));
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    }
    const onMove = e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onDown = e => {
      if (e.button !== 0)
        return;
      if (e.target instanceof Element && e.target.closest('button,a,input,select,textarea,.fade-box,.ext-section'))
        return;
      rings.push({
        x: e.clientX,
        y: e.clientY,
        age: 0
      });
      if (rings.length > 4)
        rings.shift();
    };
    return {
      canvas,
      set(t) {
        s = {
          speed: t.speed ?? 1,
          spread: t.spread ?? 1,
          twist: t.twist ?? 1,
          shardSize: t.shardSize ?? 1,
          glow: t.glow ?? 0.35,
          vignette: t.vignette ?? 0.3,
          mouseStrength: t.mouseStrength ?? 0.6
        };
        shardRgb = rgb(t.shardColor, shardRgb);
        accentRgb = rgb(t.accentColor, accentRgb);
        bgRgb = rgb(t.backgroundColor, bgRgb);
      },
      start() {
        addEventListener('pointermove', onMove, { passive: true });
        addEventListener('pointerdown', onDown, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
      },
      stop() {
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerdown', onDown);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        pointer.inside = false;
      },
      tick(dt) {
        if (view.w !== innerWidth || view.h !== innerHeight || view.ratio !== Math.min(window.devicePixelRatio || 1, 2))
          resize();
        time += dt;
        intro += dt;
        travel += dt * 0.012 * s.speed;
        pointer.presence += ((pointer.inside ? 1 : 0) - pointer.presence) * (1 - Math.exp(-dt / 0.25));
        for (const rg of rings)
          rg.age += dt;
        while (rings.length && rings[0].age > 2.6)
          rings.shift();
        const steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
        for (const sh of shards) {
          for (let k = 0; k < steps; k++) {
            sh.vx += (-24 * sh.ox - 7.5 * sh.vx) * h;
            sh.vy += (-24 * sh.oy - 7.5 * sh.vy) * h;
            sh.ox += sh.vx * h;
            sh.oy += sh.vy * h;
          }
          sh.flash *= Math.exp(-dt / 0.45);
        }
        render();
      }
    };
  }
  const makers = {
    waves: createWaves,
    flux: createFlux,
    fibers: createFibers,
    snow: createSnow,
    shards: createShards
  };
  const made = {};
  let active = null, theme = null, raf = 0, last = 0, running = false;
  function loop(now) {
    if (!running)
      return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    try {
      active.tick(dt);
    } catch (e) {
      console.warn('[themes] background stopped:', e);
      api.stop();
      return;
    }
    raf = requestAnimationFrame(loop);
  }
  const api = {
    play(overlay, t) {
      theme = t;
      const kind = t.bg || 'waves';
      if (!(kind in made))
        made[kind] = makers[kind] ? makers[kind]() : null;
      const r = made[kind];
      if (active && active !== r)
        this.stop();
      for (const k in made)
        if (made[k] && made[k] !== r)
          made[k].canvas.style.display = 'none';
      if (!r)
        return;
      r.set(t);
      const mine = new Set(Object.values(made).filter(Boolean).map(x => x.canvas));
      for (const c of document.querySelectorAll('canvas.themes-bg'))
        if (!mine.has(c))
          c.remove();
      if (r.canvas.parentElement !== overlay)
        overlay.prepend(r.canvas);
      r.canvas.style.display = 'block';
      active = r;
      if (!running) {
        running = true;
        last = 0;
        r.start();
        raf = requestAnimationFrame(loop);
      }
    },
    stop() {
      if (running && active)
        active.stop();
      running = false;
      cancelAnimationFrame(raf);
      for (const k in made)
        if (made[k])
          made[k].canvas.style.display = 'none';
    },
    remove() {
      this.stop();
      for (const k in made)
        if (made[k])
          made[k].canvas.remove();
      active = null;
    },
    get running() {
      return running;
    }
  };
  return api;
})());
