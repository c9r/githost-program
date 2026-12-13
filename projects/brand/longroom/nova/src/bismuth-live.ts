// Bismuth, ray-marched. A bismuth crystal grows as a hopper: its edges grow
// faster than its faces, so every face is left as a terraced hollow, rooms
// stepping down into rooms. Its colours aren't pigment. They come from a thin
// film of oxide, and the film thickens with time, so the colour of a terrace
// records how long it has been exposed. Runs in the browser; no imports.

export interface Crystal { p: [number, number, number]; s: number; rot: [number, number, number]; age: number; e?: [number, number, number]; seed?: number; }
export interface Bis {
  crystals: Crystal[]; steps?: number; // terraces per face
  cam: [number, number, number]; target?: [number, number, number]; fov?: number;
  bg: [string, string]; // top, bottom of the backdrop
  film?: [number, number]; depth?: number; metal?: number;
  floor?: boolean; live?: boolean; spin?: number;
}

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 cam, tgt; uniform float fov, steps, time, spin, depth;
uniform int nC; uniform vec4 C[8]; uniform vec4 R[8]; uniform vec4 E[8]; // xyz pos, size | euler xyz, age
uniform vec3 bgT, bgB; uniform vec2 film; uniform float metal; uniform int hasFloor;
out vec4 col;
mat3 rot(vec3 e){
  float a=e.x,b=e.y,c=e.z;
  mat3 X=mat3(1,0,0, 0,cos(a),sin(a), 0,-sin(a),cos(a));
  mat3 Y=mat3(cos(b),0,-sin(b), 0,1,0, sin(b),0,cos(b));
  mat3 Z=mat3(cos(c),sin(c),0, -sin(c),cos(c),0, 0,0,1);
  return Z*Y*X;
}
float box(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
// one face's hollow: terraces stepping down and in, a little uneven and
// wandering, as real hoppers are. Returns distance and the terrace index.
float hs(float n){ return fract(sin(n*78.233)*43758.5453); }
vec2 hollow(vec3 q, vec3 e, float seed){
  // e: half sizes along the face (x, z) and depth axis (y)
  float d=1e9, k=0.;
  float w = min(e.x,e.z)*.84/steps, h = min(e.y, min(e.x,e.z))*depth/steps;
  vec2 c = vec2(0.); float sx=e.x, sz=e.z, y0=e.y;
  for(float i=1.;i<=16.;i++){
    if(i>steps) break;
    float j = hs(seed*13.1+i);
    float wi = w*(.7+.6*j);
    sx -= wi; sz -= wi*(.85+.3*hs(seed*7.7+i));
    c += (vec2(hs(seed+i*3.1), hs(seed+i*5.3))-.5)*w*.55;
    y0 -= h*(.75+.5*hs(seed*3.3+i));
    if(sx<.02||sz<.02) break;
    float di = box(q-vec3(c.x, y0+e.y, c.y), vec3(sx, e.y, sz));
    if(di<d){ d=di; k=i; }
  }
  return vec2(d,k);
}
// crystal SDF with half extents E; .y = terrace index (0 = outer skin), .z = face id
vec3 crystal(vec3 p, vec3 E, float seed){
  float outer = box(p, E);
  vec3 a = abs(p)/E;
  vec3 q, e; float fid;
  if(a.y>=a.x && a.y>=a.z){ q = vec3(p.x, abs(p.y), p.z); e = vec3(E.x,E.y,E.z); fid = p.y>0.?0.:1.; }
  else if(a.x>=a.z){ q = vec3(p.y, abs(p.x), p.z); e = vec3(E.y,E.x,E.z); fid = p.x>0.?2.:3.; }
  else { q = vec3(p.x, abs(p.z), p.y); e = vec3(E.x,E.z,E.y); fid = p.z>0.?4.:5.; }
  vec2 hv = hollow(q, e, seed*10.+fid);
  float d = max(outer, -hv.x);
  return vec3(d, hv.x < .02*min(E.x,min(E.y,E.z)) ? hv.y : 0., fid);
}
vec4 map(vec3 p){
  vec4 best = vec4(1e9,0,0,0);
  for(int i=0;i<8;i++){
    if(i>=nC) break;
    mat3 m = rot(R[i].xyz + vec3(0., spin*time*(i==0?1.:.0), 0.));
    vec3 lp = transpose(m)*(p - C[i].xyz);
    vec3 r = crystal(lp, E[i].xyz*C[i].w, E[i].w);
    if(r.x<best.x) best = vec4(r.x, r.y + float(i)*20., r.z, R[i].w);
  }
  if(hasFloor==1){ float f = p.y + 1.0; if(f<best.x) best = vec4(f, -1., 0., 0.); }
  return best;
}
vec3 normal(vec3 p){ vec2 e=vec2(.0015,0.); return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x, map(p+e.yxy).x-map(p-e.yxy).x, map(p+e.yyx).x-map(p-e.yyx).x)); }
float hash(float n){ return fract(sin(n*91.345)*47453.1); }
// thin-film interference on metal: reflectance at three wavelengths
vec3 filmColor(float t, float cosT){
  float n = 2.4; vec3 lam = vec3(640., 545., 455.);
  vec3 ph = 12.566*n*t*sqrt(max(0.,1.-(1.-cosT*cosT)/(n*n)))/lam;
  vec3 r = .5 + .5*cos(ph + 3.14159);
  r = pow(r, vec3(1.3));
  return mix(vec3(.62,.6,.62), r, metal);
}
vec3 env(vec3 d){
  float t = d.y*.5+.5;
  vec3 c = mix(bgB, bgT, smoothstep(0.,1.,t))*.6;
  // two soft boxes and a floor bounce
  c += vec3(1.,.97,.92)*1.5*smoothstep(.75,.95, dot(d, normalize(vec3(-.5,.75,.4))));
  c += vec3(.85,.9,1.)*.7*smoothstep(.8,.97, dot(d, normalize(vec3(.8,.3,-.2))));
  c += vec3(.5)*smoothstep(-.2,-.9, d.y)*.4;
  return c;
}
float ao(vec3 p, vec3 n){ float o=0., s=1.; for(float i=1.;i<6.;i++){ float h=.035*i; o+=(h-map(p+n*h).x)*s; s*=.6; } return clamp(1.-2.2*o,0.,1.); }
float shadow(vec3 ro, vec3 rd){ float r=1., t=.03; for(int i=0;i<40;i++){ float h=map(ro+rd*t).x; r=min(r, 10.*h/t); t+=clamp(h,.02,.3); if(h<.001||t>8.) break; } return clamp(r,0.,1.); }
vec3 shade(vec2 frag){
  vec2 uv = (frag - res*.5)/res.y;
  vec3 f = normalize(tgt-cam), r = normalize(cross(vec3(0,1,0), f)), u = cross(f, r);
  vec3 rd = normalize(f*fov + uv.x*r + uv.y*u);
  float t=0.; vec4 h;
  for(int i=0;i<160;i++){ h = map(cam+rd*t); if(h.x<.0006*t || t>20.) break; t += h.x*.9; }
  vec3 bgc = mix(bgB, bgT, frag.y/res.y);
  if(t>20.) return bgc;
  vec3 p = cam+rd*t, n = normal(p);
  if(h.y < 0.){ // floor
    float sh = shadow(p+n*.01, normalize(vec3(-.4,.8,.3)));
    return bgc*(.55+.45*sh)*(.6+.4*ao(p,n));
  }
  float step = mod(h.y, 20.), cid = floor(h.y/20.);
  // oxide thickness: each terrace its own age; faces differ a little; drift across the terrace
  float th = mix(film.x, film.y, fract(h.w + step*.137 + hash(h.z+cid*7.)*.08 + .05*sin(dot(p, vec3(3.1,1.7,2.3)))));
  float cosT = abs(dot(-rd, n));
  vec3 fc = filmColor(th, cosT);
  vec3 ld = normalize(vec3(-.4,.8,.3));
  float dif = max(dot(n, ld), 0.)*shadow(p+n*.004, ld);
  vec3 refl = reflect(rd, n);
  float fres = .65 + .35*pow(1.-cosT, 3.);
  float a = ao(p, n);
  vec3 c = fc*(env(refl)*fres*1.25 + dif*.22 + .1) * (.4+.6*a);
  return c;
}
void main(){
  vec2 fc = gl_FragCoord.xy; vec3 acc=vec3(0.);
  for(int a=0;a<2;a++) for(int b=0;b<2;b++) acc += shade(fc + (vec2(a,b)-.5)*.5);
  vec3 c = acc/4.;
  c = c/(1.+c*.25); c = pow(c, vec3(1./1.1));
  col = vec4(c,1.);
}`;

function rgb(c: string): [number, number, number] { const v = parseInt(c.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }

export function bismuth(cv: HTMLCanvasElement, o: Bis) {
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })!;
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  gl.uniform2f(U('res'), cv.width, cv.height); gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform3f(U('cam'), ...o.cam); gl.uniform3f(U('tgt'), ...(o.target ?? [0, 0, 0]));
  gl.uniform1f(U('fov'), o.fov ?? 1.8); gl.uniform1f(U('steps'), o.steps ?? 7);
  gl.uniform1i(U('nC'), o.crystals.length);
  gl.uniform4fv(U('C'), new Float32Array(o.crystals.flatMap(c => [...c.p, c.s]).concat(Array(32).fill(0)).slice(0, 32)));
  gl.uniform4fv(U('R'), new Float32Array(o.crystals.flatMap(c => [...c.rot, c.age]).concat(Array(32).fill(0)).slice(0, 32)));
  gl.uniform4fv(U('E'), new Float32Array(o.crystals.flatMap((c, i) => [...(c.e ?? [1, 1, 1]), c.seed ?? i + 1]).concat(Array(32).fill(0)).slice(0, 32)));
  gl.uniform3f(U('bgT'), ...rgb(o.bg[0])); gl.uniform3f(U('bgB'), ...rgb(o.bg[1]));
  gl.uniform2f(U('film'), ...(o.film ?? [60, 260]));
  gl.uniform1i(U('hasFloor'), o.floor ? 1 : 0);
  gl.uniform1f(U("spin"), o.spin ?? 0); gl.uniform1f(U("depth"), o.depth ?? .5); gl.uniform1f(U("metal"), o.metal ?? .8);
  const draw = (t: number) => { gl.uniform1f(U('time'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  if (!o.live) { draw(0); return; }
  const t0 = performance.now();
  const frame = () => { draw((performance.now() - t0) / 1000); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
