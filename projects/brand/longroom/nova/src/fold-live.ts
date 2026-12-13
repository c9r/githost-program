// Folded paper, lit. A sheet is pleated along the level lines of a field:
// mountain, valley, mountain. Its height is a triangle wave of the field, so
// every crease is sharp, and the light is computed from the facet's slope.
// Runs in the browser; no imports.

export interface Fold {
  kind: number; // 0 parallel bending pleats, 1 concentric squares (hypar), 2 fan, 3 rings around points
  pitch: number; // px between creases
  amp: number; // pleat height relative to pitch
  light: [number, number, number]; // direction
  paper: string; shadow: string; tint?: string;
  params?: number[]; // kind-specific
  pts?: [number, number, number][]; // for kind 3: x,y,weight
  live?: boolean; speed?: number; grain?: number;
}

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform vec2 res; uniform int kind; uniform float pitch, amp, time, grain; uniform vec3 L, paper, shadowC, tint;
uniform float P[8]; uniform vec3 pts[8]; uniform int nPts;
out vec4 col;
float field(vec2 q){
  if(kind==0){ // parallel pleats bending: y + A sin(x/len + phase)
    return q.y + P[0]*sin(q.x/P[1] + P[2] + time*.3) + P[3]*sin(q.x/P[4] + time*.17);
  } else if(kind==1){ // concentric squares, slightly rotated
    vec2 c = q - res*.5*vec2(P[0],P[1]);
    float a = P[2]; c = mat2(cos(a),-sin(a),sin(a),cos(a))*c;
    return max(abs(c.x), abs(c.y)*P[3]);
  } else if(kind==2){ // fan: angle around a point, bent
    vec2 c = q - res*vec2(P[0],P[1]);
    return (atan(c.y, c.x) + P[2]*length(c)/res.y)*P[3];
  } else {
    float s = 0.;
    for(int i=0;i<8;i++){ if(i>=nPts) break; s += pts[i].z*log(length(q-pts[i].xy)+1.); }
    return s*P[0];
  }
}
float h(vec2 q){ float f = field(q)/pitch; return abs(fract(f)-.5)*2.*amp*pitch; }
vec3 shade(vec2 q){
  float e = .5;
  vec2 g = vec2(h(q+vec2(e,0))-h(q-vec2(e,0)), h(q+vec2(0,e))-h(q-vec2(0,e)))/(2.*e);
  vec3 n = normalize(vec3(-g, 1.));
  vec3 l = normalize(L);
  float d = max(dot(n,l), 0.);
  float base = dot(vec3(0,0,1), l);
  float x = d/base; // 1 = flat paper
  vec3 c = mix(shadowC, paper, clamp(x*.78, 0., 1.));
  c += vec3(1.)*pow(max(x-1.,0.), 1.4)*.18;
  c = mix(c, c*tint, .5*(1.-clamp(x,0.,1.)));
  // paper tooth
  float r = fract(sin(dot(floor(q*1.3), vec2(12.9898,78.233)))*43758.5453);
  c *= 1. + (r-.5)*grain;
  return c;
}
void main(){
  vec2 fc = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y); vec3 acc = vec3(0.);
  for(int a=0;a<2;a++) for(int b=0;b<2;b++) acc += shade(fc + (vec2(a,b)-.5)*.5);
  col = vec4(acc/4., 1.);
}`;

function rgb(c: string): [number, number, number] { const v = parseInt(c.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }

export function fold(cv: HTMLCanvasElement, o: Fold) {
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })!;
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U('res'), cv.width, cv.height);
  const dpr = cv.width / cv.getBoundingClientRect().width;
  gl.uniform1i(U('kind'), o.kind); gl.uniform1f(U('pitch'), o.pitch * dpr); gl.uniform1f(U('amp'), o.amp);
  gl.uniform3f(U('L'), ...o.light); gl.uniform3f(U('paper'), ...rgb(o.paper)); gl.uniform3f(U('shadowC'), ...rgb(o.shadow));
  gl.uniform3f(U('tint'), ...rgb(o.tint ?? '#ffffff')); gl.uniform1f(U('grain'), o.grain ?? .03);
  const P = new Float32Array(8); (o.params ?? []).forEach((v, i) => P[i] = v); gl.uniform1fv(U('P'), P);
  const pts = new Float32Array(24); (o.pts ?? []).forEach((v, i) => pts.set([v[0] * dpr, v[1] * dpr, v[2]], i * 3));
  gl.uniform3fv(U('pts'), pts); gl.uniform1i(U('nPts'), (o.pts ?? []).length);
  const draw = (t: number) => { gl.uniform1f(U('time'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  if (!o.live) { draw(0); return; }
  const t0 = performance.now();
  const frame = () => { draw((performance.now() - t0) / 1000 * (o.speed ?? 1)); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
