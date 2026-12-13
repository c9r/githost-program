// The loom: a woven cloth rendered thread by thread in a fragment shader.
// A warp thread runs the whole length; each pick (a weft thread) crosses all
// of them, going over some and under the rest. Whether warp i is on top at
// pick j is the draft: here a curved twill, ((T[i] - U[j]) mod S) < S/2,
// where T and U are smooth integer curves. Above the fell (the line being
// woven) there is only warp. Runs in the browser; no imports.

export interface Loom {
  warps: string[]; // colour per warp thread (repeats)
  wefts: string[]; // colour per pick (repeats)
  T: number[]; U: number[]; S: number; // threading and treadling curves, shafts
  pitch: number; // px per thread at the canvas' device scale
  view: [number, number]; // thread coords of the top-left pixel
  fell?: number; // pick index where weaving stops (above: bare warp); omit for whole cloth
  ground: string;
  fold?: [number, number, number]; // drape: amplitude (threads), wavelength (threads), angle
  rot?: number; // rotation of the cloth, radians
  live?: boolean; speed?: number; // picks per second, when live
  float?: number; // float ratio tweak: up if mod < S*float
}

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D warpT, weftT; uniform int nW, nP, S; uniform float pitch, fell, flo, rot;
uniform vec2 view, res; uniform vec3 ground; uniform vec3 fold;
out vec4 col;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec4 warp(int i){ return texelFetch(warpT, ivec2((i%nW+nW)%nW,0),0); }
vec4 weft(int j){ return texelFetch(weftT, ivec2((j%nP+nP)%nP,0),0); }
bool up(int i,int j){
  float t = warp(i).a*255.0, u = weft(j).a*255.0;
  float m = mod(t - u, float(S));
  return m < float(S)*flo;
}
// one thread, seen across its width n in [-1,1], along its length a
vec3 thread(vec3 c, float n, float a, float seed){
  float body = sqrt(max(0., 1. - n*n));
  float twist = .5 + .5*sin(6.2831*(a*2.2 + n*.9) + seed*6.);
  float fib = h2(vec2(floor(a*24.), floor(n*6.) + seed*91.));
  float l = .32 + .78*body;
  l *= .86 + .14*twist;
  l *= .93 + .07*fib;
  float spec = pow(body, 14.)*.22*(.6+.4*twist);
  return c*l + spec;
}
vec3 shadeAt(vec2 q){
  int i = int(floor(q.x)), j = int(floor(q.y));
  vec2 f = fract(q) - .5;
  float w = .80;
  bool woven = q.y > fell;
  vec3 wc = warp(i).rgb, fc = weft(j).rgb;
  float si = h1(float(i)), sj = h1(float(j)+.5);
  if(!woven){
    // bare warp above the fell: threads with gaps, a little looser
    float n = f.x/(w*.5);
    if(abs(n) < 1.) return thread(wc, n, q.y, si) * (.85 + .15*smoothstep(-40., 0., q.y - fell));
    return ground;
  }
  bool u = up(i,j);
  // where a thread changes sides it dips: darken toward the cell ends
  if(u){
    float n = f.x/(w*.5);
    if(abs(n) < 1.){
      float dipA = up(i,j-1) ? 0. : smoothstep(.25,.5,-f.y);
      float dipB = up(i,j+1) ? 0. : smoothstep(.25,.5, f.y);
      return thread(wc, n, q.y, si) * (1. - .55*max(dipA,dipB));
    }
    float m = f.y/(w*.5);
    if(abs(m) < 1.) return thread(fc, m, q.x, sj)*.45;
    return ground;
  } else {
    float m = f.y/(w*.5);
    if(abs(m) < 1.){
      float dipA = up(i-1,j) ? smoothstep(.25,.5,-f.x) : 0.;
      float dipB = up(i+1,j) ? smoothstep(.25,.5, f.x) : 0.;
      return thread(fc, m, q.x, sj) * (1. - .55*max(dipA,dipB));
    }
    float n = f.x/(w*.5);
    if(abs(n) < 1.) return thread(wc, n, q.y, si)*.45;
    return ground;
  }
}
void main(){
  vec2 fc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec3 acc = vec3(0.);
  for(int a=0;a<2;a++) for(int b=0;b<2;b++){
    vec2 px = fc - .5 + (vec2(a,b)+.5)/2.;
    vec2 c = px - res*.5;
    float cr = cos(rot), sr = sin(rot);
    c = vec2(c.x*cr - c.y*sr, c.x*sr + c.y*cr) + res*.5;
    vec2 q = view + c/pitch;
    float light = 1.;
    if(fold.x != 0.){
      // drape: three folds of different scale and angle; light from their slope
      float slope = 0.;
      for(int k=0;k<3;k++){
        float an = fold.z + float(k)*1.1, wl = fold.y/(1.+float(k)*.85), am = fold.x/(1.+float(k)*1.3);
        vec2 dir = vec2(cos(an), sin(an));
        float ph = 6.2831*dot(q, dir)/wl + float(k)*2.1;
        q += vec2(-dir.y, dir.x)*am*sin(ph);
        slope += am/wl*6.2831*cos(ph);
      }
      light = clamp(.95 + .9*slope, .25, 1.45);
    }
    acc += shadeAt(q)*light;
  }
  col = vec4(acc/4., 1.);
}`;

function rgb(c: string) { const v = parseInt(c.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; }

export function loom(cv: HTMLCanvasElement, o: Loom) {
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })!;
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  // colour in rgb, the draft curve value in alpha (0..255)
  const tex = (unit: number, cols: string[], curve: number[], name: string) => {
    const n = curve.length, d = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { const c = rgb(cols[i % cols.length]); d.set([c[0], c[1], c[2], ((curve[i] % o.S) + o.S) % o.S], i * 4); }
    gl.activeTexture(gl.TEXTURE0 + unit); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.uniform1i(U(name), unit);
  };
  tex(0, o.warps, o.T, 'warpT'); tex(1, o.wefts, o.U, 'weftT');
  gl.uniform1i(U('nW'), o.T.length); gl.uniform1i(U('nP'), o.U.length); gl.uniform1i(U('S'), o.S);
  gl.uniform1f(U('pitch'), o.pitch); gl.uniform1f(U('flo'), o.float ?? .5); gl.uniform1f(U('rot'), o.rot ?? 0);
  const g = rgb(o.ground); gl.uniform3f(U('ground'), g[0] / 255, g[1] / 255, g[2] / 255);
  gl.uniform3f(U('fold'), ...(o.fold ?? [0, 1, 0]) as [number, number, number]);
  gl.uniform2f(U('res'), cv.width, cv.height);
  gl.viewport(0, 0, cv.width, cv.height);
  const draw = (fell: number, vy: number) => { gl.uniform1f(U('fell'), fell); gl.uniform2f(U('view'), o.view[0], vy); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const fell = o.fell ?? -1e9;
  if (!o.live) { draw(fell, o.view[1]); return; }
  // Live: the cloth is woven pick by pick; the fell holds still and the cloth moves down past it.
  const t0 = performance.now(), sp = o.speed ?? 2;
  const frame = () => { const d = (performance.now() - t0) / 1000 * sp; draw(fell - d, o.view[1] - d); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

// Draft curves: smooth wandering integer paths (network drafting, loosely).
export function curve(n: number, seed: number, amp: number, per: number, step = 1) {
  let h = seed >>> 0 || 1; const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const a = [r() * 6.28, r() * 6.28, r() * 6.28];
  return Array.from({ length: n }, (_, i) => Math.round(i * step + amp * (Math.sin(i / per + a[0]) + .5 * Math.sin(i / (per * .43) + a[1]) + .25 * Math.sin(i / (per * 2.7) + a[2]))));
}
