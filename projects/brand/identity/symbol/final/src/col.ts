// color math: sRGB <-> OKLab/OKLCH, WCAG contrast
const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};const gam=c=>{c=c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;return Math.round(Math.min(1,Math.max(0,c))*255)};
export const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));export const rgb2hex=a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join('');
export const lum=h=>{const [r,g,b]=hex2rgb(h).map(lin);return .2126*r+.7152*g+.0722*b};export const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
export function oklab(h){const [r,g,b]=hex2rgb(h).map(lin);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s]}
export const oklch=h=>{const [L,a,b]=oklab(h);return [L,Math.hypot(a,b),(Math.atan2(b,a)*180/Math.PI+360)%360]};
export function fromOklch(L,C,H){const a=C*Math.cos(H*Math.PI/180),b=C*Math.sin(H*Math.PI/180);const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.2914855480*b)**3;
  const r=4.0767416621*l-3.3077115913*m+.2309699292*s,g=-1.2684380046*l+2.6097574011*m-.3413193965*s,bb=-.0041960863*l-.7034186147*m+1.7076147010*s;return rgb2hex([r,g,bb].map(gam))}
export const dE=(x,y)=>{const a=oklab(x),b=oklab(y);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
