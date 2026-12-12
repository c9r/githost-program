export const ROLES={
 light:{ground:'#F7F3EA',raised:'#FFFFFF',sunk:'#EFE9DC',border:'#E3DDD0',ink:'#141A36',muted:'#5A6290',link:'#2C3A8F',accent:'#F7B21B',onAccent:'#141A36',
  header:'#141A36',headerInk:'#F7F3EA',headerMuted:'#A7AED6',headerLine:'#2E3770',
  agent:'#141A36',onAgent:'#F7F3EA',person:'#F7B21B',onPerson:'#141A36',
  success:'#1D6B37',onSuccess:'#FFFFFF',danger:'#B42318',onDanger:'#FFFFFF',attention:'#8C5800',attentionBg:'#FCEFD2',landed:'#141A36',onLanded:'#F7F3EA',
  addBg:'#E3F2E3',delBg:'#FBE4E1',code:'#EFE9DC'},
 dark:{ground:'#17161A',raised:'#211F24',sunk:'#121115',border:'#36333A',ink:'#F2EEE6',muted:'#ABA6B4',link:'#AFB8F0',accent:'#F7B21B',onAccent:'#141A36',
  header:'#141A36',headerInk:'#F7F3EA',headerMuted:'#A7AED6',headerLine:'#2E3770',
  agent:'#3A4482',onAgent:'#F7F3EA',person:'#F7B21B',onPerson:'#141A36',
  success:'#4CC27A',onSuccess:'#141A36',danger:'#FF8A7A',onDanger:'#141A36',attention:'#F7B21B',attentionBg:'#2C2414',landed:'#AFB8F0',onLanded:'#141A36',
  addBg:'#16301F',delBg:'#3A1A17',code:'#2A2830'}};
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
export const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05))};
export const PAIRS=[['ink','ground'],['ink','raised'],['ink','sunk'],['muted','ground'],['muted','raised'],['muted','sunk'],['link','ground'],['link','raised'],['onAccent','accent'],['headerInk','header'],['headerMuted','header'],['onAgent','agent'],['onPerson','person'],['onSuccess','success'],['onDanger','danger'],['attention','attentionBg'],['onLanded','landed'],['ink','addBg'],['ink','delBg'],['ink','code']];
