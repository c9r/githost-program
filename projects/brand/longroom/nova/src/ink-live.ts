// Floating ink, live. Every marbling operation is an exact, invertible map of
// the plane, so a pixel can be traced back through the history to the drop it
// belongs to. The fragment shader does that trace for every pixel, every frame.
// The surface writes itself: hands keep laying down rings, and the whole
// history drifts outward. This module runs in the browser (type-stripped and
// inlined into the page) and has no imports.

export type Hand = { x: number; y: number; R: number; ink: number; start?: number; drift?: [number, number] };
export type Op = [number, number, number, number, number, number, number, number]; // type,a,b,c | d,e,color,birth
export interface Opts {
  hands: Hand[]; palette: string[]; seed: number; rounds: number; // rounds in the still
  thin?: [number, number]; ss?: number; speed?: number; live?: boolean; t?: number;
  flow?: { wave: [number, number, number, number]; tine?: [number, number, number, number, number]; swirl?: [number, number, number, number] };
  view?: [number, number, number, number]; // x,y,w,h of the surface shown
  max?: number;
}

function rnd(seed: number) {
  let h = seed >>> 0 || 1;
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
}

// The history as a list of ops, round by round. Breath is spread over the
// rounds as many small motions, so the surface flows as it grows.
export function history(o: Opts, rounds: number): Op[] {
  const r = rnd(o.seed), ops: Op[] = [];
  const [t0, t1] = o.thin ?? [.5, 1.05];
  const n = o.rounds;
  for (let k = 0; k < rounds; k++) {
    o.hands.forEach((h) => {
      const st = h.start ?? 0;
      if (k < st) return;
      const d = h.R / Math.sqrt((n - st) * (1 + ((t0 + t1) / 2) ** 2));
      const m = Math.min(k, n) - st, x = h.x + (h.drift?.[0] ?? 0) * m, y = h.y + (h.drift?.[1] ?? 0) * m;
      const j = (r() - .5) * d * .15, jj = (r() - .5) * d * .15;
      ops.push([1, x + j, y + jj, d * (t0 + r() * (t1 - t0)), 0, 0, h.ink, k]);
      ops.push([1, x, y, d, 0, 0, 0, k + .5]);
    });
    const f = o.flow;
    if (f) {
      const s = 1 / n;
      ops.push([4, f.wave[0], f.wave[1] * s, f.wave[2], f.wave[3] + k * .02, 0, 0, k + .9]);
      if (f.tine) ops.push([2, f.tine[0], f.tine[1], f.tine[2], f.tine[3] * s, f.tine[4], 0, k + .9]);
      if (f.swirl) ops.push([3, f.swirl[0], f.swirl[1], f.swirl[2] * s, f.swirl[3], 0, 0, k + .9]);
    }
  }
  return ops;
}

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D ops; uniform int n; uniform vec3 pal[8]; uniform vec4 view; uniform vec2 res;
uniform float now; uniform int ss;
out vec4 col;
vec3 trace(vec2 q){
  for(int i=n-1;i>=0;i--){
    vec4 a = texelFetch(ops, ivec2(i*2,0), 0);
    vec4 b = texelFetch(ops, ivec2(i*2+1,0), 0);
    int t = int(a.x);
    if(t==1){
      // a drop grows in over half a round as it lands
      float g = clamp((now - b.w)*2.0, 0., 1.); g = 1.-pow(1.-g,3.);
      float rr = a.w*g;
      vec2 d = q - a.yz; float l2 = dot(d,d);
      if(l2 < rr*rr) return pal[int(b.z)];
      q = a.yz + d*sqrt(1. - rr*rr/l2);
    } else if(t==2){
      float th=a.w; vec2 m=vec2(cos(th),sin(th)); vec2 nn=vec2(-m.y,m.x);
      float dist=abs(dot(q-a.yz,nn)); q -= m*(b.x*b.y/(dist+b.y));
    } else if(t==3){
      vec2 d=q-a.yz; float L=length(d); float ang=-a.w*exp(-L/b.x);
      float c=cos(ang), s=sin(ang); q = a.yz + vec2(d.x*c-d.y*s, d.x*s+d.y*c);
    } else if(t==4){
      float th=a.y; vec2 m=vec2(cos(th),sin(th)); vec2 nn=vec2(-m.y,m.x);
      float al=dot(q,m); q -= nn*(a.z*sin(6.2831853*al/a.w + b.x));
    }
  }
  return pal[0];
}
void main(){
  vec2 fc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec3 acc = vec3(0.);
  for(int i=0;i<ss;i++) for(int j=0;j<ss;j++){
    vec2 o = (vec2(i,j)+.5)/float(ss);
    vec2 q = view.xy + (fc - .5 + o)/res*view.zw;
    acc += trace(q);
  }
  col = vec4(acc/float(ss*ss),1.);
}`;

function hex(c: string) { const v = parseInt(c.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }

export function mount(cv: HTMLCanvasElement, o: Opts) {
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })!;
  gl.getExtension('EXT_color_buffer_float');
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  const pal = new Float32Array(24); o.palette.forEach((c, i) => pal.set(hex(c), i * 3));
  gl.uniform3fv(U('pal'), pal);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const max = o.max ?? 1400;
  let ops: Op[] = [];
  const upload = (now: number) => {
    let use = ops.filter(op => op[7] <= now);
    if (use.length > max) use = use.slice(use.length - max); // the oldest history has drifted far out of view
    const data = new Float32Array(use.length * 8 || 8);
    use.forEach((op, i) => data.set(op, i * 8));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, Math.max(1, use.length * 2), 1, 0, gl.RGBA, gl.FLOAT, data);
    gl.uniform1i(U('n'), use.length);
  };
  const draw = (now: number) => {
    const w = cv.width, h = cv.height;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U('res'), w, h);
    const v = o.view ?? [0, 0, w, h];
    gl.uniform4f(U('view'), v[0], v[1], v[2], v[3]);
    gl.uniform1f(U('now'), now); gl.uniform1i(U('ss'), o.ss ?? 2);
    upload(now);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const still = o.t ?? o.rounds;
  if (!o.live) { ops = history(o, Math.ceil(still) + 1); draw(still); return; }
  // Live: open on the finished still, then keep writing, one round every few seconds.
  let made = Math.ceil(still) + 1; ops = history(o, made + 400);
  const t0 = performance.now(), sp = o.speed ?? 0.25;
  const frame = () => { draw(still + (performance.now() - t0) / 1000 * sp); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
