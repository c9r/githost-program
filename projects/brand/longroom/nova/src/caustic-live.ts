// Caustics: sunlight through moving water, gathered into bright lines on the
// floor. Each ray is refracted by the slope of the water's surface and lands
// a little off; where many land together the floor is bright. Rendered by
// splatting a grid of rays additively into a float buffer, then toning it.
// Runs in the browser; no imports.

export interface Waves { k: [number, number, number, number][]; } // kx, ky, amplitude, speed
export interface Caustic {
  waves: [number, number, number, number, number][]; // kx, ky, amplitude, omega, phase
  depth: number; // how far the light travels after refraction (px per unit slope)
  rays?: [number, number]; density?: number; // ray grid, or rays per pixel per axis
  floor: string; shade: string; light: string; // floor tone, where light is short, where it gathers
  gain?: number; disp?: number; calm?: [number, number]; t?: number; live?: boolean; speed?: number;
  mask?: 'cup' | 'none'; // the cup: light reflected inside a ring (the mark)
}

const SPLAT_VS = `#version 300 es
precision highp float;
uniform vec2 res; uniform float t, depth; uniform vec3 mask; uniform int nW; uniform vec4 W[32]; uniform float P[32];
uniform ivec2 grid;
out vec3 wgt;
void main(){
  int id = gl_VertexID;
  vec2 g = vec2(float(id % grid.x), float(id / grid.x)) + .5;
  // jitter inside the cell so the grid never shows
  float h = fract(sin(float(id)*12.9898)*43758.5453), h2 = fract(sin(float(id)*78.233)*12543.17);
  vec2 uv = (g + vec2(h,h2) - .5)/vec2(grid);
  vec2 p = uv*res*1.2 - res*.1;
  vec2 grad = vec2(0.);
  for(int i=0;i<32;i++){
    if(i>=nW) break;
    vec4 w = W[i];
    float ph = dot(w.xy, p) - w.w*t + P[i];
    grad += w.xy*w.z*cos(ph);
  }
  vec2 q = p + depth*grad;
  gl_Position = vec4(q/res*2.-1., 0., 1.);
  gl_Position.y = -gl_Position.y;
  gl_PointSize = 1.;
  wgt = mask;
}`;
const SPLAT_FS = `#version 300 es
precision highp float; in vec3 wgt; out vec4 col; void main(){ col = vec4(wgt,1.); }`;
const TONE_VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const TONE_FS = `#version 300 es
precision highp float;
uniform sampler2D acc; uniform vec2 res; uniform float mean, gain; uniform vec2 calm; uniform float disp; uniform vec3 floorC, shadeC, lightC;
out vec4 col;
void main(){
  vec2 uv = gl_FragCoord.xy/res;
  // a little blur: light on a real floor is never a hairline
  vec3 d = vec3(0.);
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) d += texture(acc, uv + vec2(i,j)/res).rgb * (i==0&&j==0?.4:.075);
  vec3 xs = d/mean; float x = dot(xs, vec3(.3,.45,.25)); // 1 = even light
  float lo = smoothstep(0., 1., x);
  // calm: quieter light toward the left, where the words are
  float g = gain*mix(calm.y, 1., smoothstep(calm.x-.25, calm.x+.15, uv.x));
  float hi = 1. - exp(-max(x-1., 0.)*g);
  lo = mix(1., lo, mix(calm.y, 1., smoothstep(calm.x-.25, calm.x+.15, uv.x)));
  vec3 c = mix(shadeC, floorC, lo);
  c = mix(c, lightC, hi);
  // dispersion: the three colours focus at slightly different depths
  c += (xs - x)*disp*hi;
  col = vec4(c, 1.);
}`;

function rgb(c: string): [number, number, number] { const v = parseInt(c.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }

export function caustic(cv: HTMLCanvasElement, o: Caustic) {
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })!;
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
  const prog = (vs: string, fs: string) => {
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
    const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? ''); return p;
  };
  const splat = prog(SPLAT_VS, SPLAT_FS), tone = prog(TONE_VS, TONE_FS);
  const w = cv.width, h = cv.height;
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const dn = o.density ?? 3; const grid = o.rays ?? [Math.round(w * 1.2 * dn), Math.round(h * 1.2 * dn)];
  const n = grid[0] * grid[1];
  const mean = n / (w * h * 1.44);
  const Us = (p: WebGLProgram, k: string) => gl.getUniformLocation(p, k);
  gl.useProgram(splat);
  gl.uniform2f(Us(splat, 'res'), w, h); gl.uniform1f(Us(splat, 'depth'), o.depth);
  gl.uniform1i(Us(splat, 'nW'), o.waves.length); gl.uniform2i(Us(splat, 'grid'), grid[0], grid[1]);
  const Wd = new Float32Array(128), Pd = new Float32Array(32);
  o.waves.forEach((v, i) => { Wd.set([v[0], v[1], v[2], v[3]], i * 4); Pd[i] = v[4]; });
  gl.uniform4fv(Us(splat, 'W'), Wd); gl.uniform1fv(Us(splat, 'P'), Pd);
  gl.useProgram(tone);
  gl.uniform2f(Us(tone, 'res'), w, h); gl.uniform1f(Us(tone, 'mean'), mean); gl.uniform1f(Us(tone, 'gain'), o.gain ?? .9);
  gl.uniform3f(Us(tone, 'floorC'), ...rgb(o.floor)); gl.uniform3f(Us(tone, 'shadeC'), ...rgb(o.shade)); gl.uniform3f(Us(tone, 'lightC'), ...rgb(o.light));
  gl.uniform1i(Us(tone, 'acc'), 0); gl.uniform2f(Us(tone, 'calm'), ...(o.calm ?? [-1, 1])); gl.uniform1f(Us(tone, 'disp'), o.disp ?? 0);
  const draw = (t: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(splat); gl.uniform1f(Us(splat, 't'), t);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const dsp = o.disp ?? 0;
    if (!dsp) { gl.uniform3f(Us(splat, 'mask'), 1, 1, 1); gl.uniform1f(Us(splat, 'depth'), o.depth); gl.drawArrays(gl.POINTS, 0, n); }
    else ([[1, 0, 0, 1 + .04], [0, 1, 0, 1], [0, 0, 1, 1 - .04]] as const).forEach(([r, g, b, k]) => {
      gl.uniform3f(Us(splat, 'mask'), r, g, b); gl.uniform1f(Us(splat, 'depth'), o.depth * k); gl.drawArrays(gl.POINTS, 0, n);
    });
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    gl.useProgram(tone); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const loc = gl.getAttribLocation(tone, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (!o.live) { draw(o.t ?? 0); return; }
  const t0 = performance.now();
  const frame = () => { draw((o.t ?? 0) + (performance.now() - t0) / 1000 * (o.speed ?? 1)); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

// A sea: many small waves from a few directions, seeded.
export function sea(seed: number, n: number, scale: number, amp: number, dir = 0, spread = 1.2): [number, number, number, number, number][] {
  let h = seed >>> 0 || 1; const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => {
    const a = dir + (r() - .5) * spread * 2, len = scale * (.45 + r() * 1.1);
    const k = 6.2831 / len;
    return [Math.cos(a) * k, Math.sin(a) * k, amp * len / 6.2831 * (.5 + r() * .7), Math.sqrt(k) * 9 * (.8 + r() * .4), r() * 6.28];
  });
}
