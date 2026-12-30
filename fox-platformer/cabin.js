// The inside of Fox's work car: seats, back bench, dash, wheel, doors, roof. Origin and size are the car's own (nose along +x, floor .42, roof about 1.7, doors at z .95).
// The front seats lean back and the headrests sit well behind the head: with earmuffs on he has to be able to turn it. Test: HEADROOM.
import * as THREE from 'three';
import {rb,Set_,cyl} from './bedroom.js';
const N=Math.PI,E=N/2;let M=null;
export const HEADROOM=-.27; // the front of the headrest: nothing of his may be further back than this
function mats(){if(M)return M;
  const cloth=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b4b4b4';x.fillRect(0,0,128,128);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const v=150+((i*7+j*13)%5)*14+((i+j)%2?26:0);x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i*4,j*4,3,3);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  const m=(o,size)=>{const q=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0x0b0d14,...o});q.userData.size=size;return q;};
  return M={cloth:m({map:cloth(),roughness:.95},.12),trim:m({roughness:.62,metalness:.05}),metal:m({roughness:.3,metalness:.7}),lit:new THREE.MeshBasicMaterial({vertexColors:true})};}
export function makeCabin(root,wheelZ){const m=mats(),S=new Set_(),C=0x565b68,C2=0x3b404c,T=0x2c3039,T2=0x3d434f,PIPE=0xc8602a,at=(x,y,z,r=0)=>{S.M=new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeRotationZ(r));};
  // a front seat: cushion with raised sides, a leaning back in panels, headrest on two posts
  for(const z of[-.36,.36]){
    at(.16,.6,z,.05);S.add(m.trim,rb(.5,.14,.44,.03),T,0,-.06,0);S.add(m.cloth,rb(.54,.15,.34,.05,3,4,.012),C,0,.08,0);for(const s of[-1,1])S.add(m.cloth,rb(.52,.17,.1,.045,3),C2,-.01,.095,s*.205);S.add(m.trim,rb(.012,.012,.33,.005),PIPE,.16,.158,0);
    at(-.13,.66,z,.17);S.add(m.cloth,rb(.12,.6,.34,.05,3,4),C,-.05,.33,0);for(const s of[-1,1]){S.add(m.cloth,rb(.16,.5,.1,.045,3),C2,-.03,.29,s*.205);S.add(m.metal,cyl(.008,.008,.14,8),0xaab2c0,-.07,.67,s*.06);}for(const y of[.2,.4])S.add(m.trim,rb(.01,.01,.31,.004),0x23262e,.011,y,0);S.add(m.trim,rb(.02,.52,.4,.01),T,-.115,.31,0);S.add(m.cloth,rb(.085,.17,.25,.04,3),C2,-.07,.78,0);
    S.M=null;for(const s of[-1,1])S.add(m.metal,rb(.6,.03,.03,.008),0x6c7482,.1,.46,z+s*.15);}
  // back bench: one long cushion, two backs, three headrests
  at(-.86,.6,0,.05);S.add(m.cloth,rb(.52,.18,1.5,.06,3,4,.012),C,0,.04,0);at(-1.12,.66,0,.2);for(const[z,w]of[[-.38,.74],[.38,.74]])S.add(m.cloth,rb(.14,.56,w,.055,3,4),C,-.04,.3,z);for(const z of[-.5,0,.5])S.add(m.cloth,rb(.08,.14,.24,.04,3),C2,-.05,.66,z);S.M=null;
  // floor, load floor, the hump and the box between the seats with its lever
  S.add(m.trim,rb(2.6,.03,1.7,.01),0x1c1f26,.12,.445,0);S.add(m.trim,rb(.85,.06,1.56,.02),0x1c1f26,-1.63,.7,0);S.add(m.trim,rb(.9,.26,.17,.04,3),T,.42,.57,0);S.add(m.cloth,rb(.3,.07,.17,.03,3),C2,-.02,.8,0);S.add(m.trim,rb(.26,.32,.14,.03),T,-.02,.62,0);
  S.add(m.metal,cyl(.009,.012,.12,10),0xaab2c0,.42,.74,0,0,0,-.25);S.add(m.trim,rb(.05,.05,.05,.024,3),T2,.437,.81,0);for(const x of[.24,.32])S.add(m.trim,new THREE.TorusGeometry(.036,.007,8,20),0x15171c,x,.703,0,E);
  // dash: soft top, lower half, a shelf in the middle (his keys lie there), vents, one small screen
  S.add(m.trim,rb(.58,.16,1.7,.06,3),T2,1.1,1.1,0);S.add(m.trim,rb(.46,.3,1.62,.05,3),T,1.12,.92,0);S.add(m.trim,rb(.32,.42,.36,.04,3),T,.86,.84,0);S.add(m.trim,rb(.3,.05,.38,.02,3),T2,.8,1.165,0);S.add(m.trim,rb(.05,.18,.44,.02),T2,.88,.93,.42);
  for(const z of[-.72,-.09,.09,.72]){const x=Math.abs(z)<.2?.695:.805;S.add(m.trim,rb(.02,.07,.13,.01),0x0c0d11,x,1.06,z);for(const y of[-.02,0,.02])S.add(m.trim,rb(.012,.006,.115,.002),0x59606d,x-.01,1.06+y,z);}
  S.add(m.trim,rb(.02,.1,.22,.01),0x0a0b0e,.695,.95,0);S.add(m.lit,new THREE.PlaneGeometry(.19,.075),0x123a4a,.684,.95,0,0,-E);S.add(m.lit,new THREE.PlaneGeometry(.1,.008),0x3fb8d8,.683,.965,-.02,0,-E);S.add(m.lit,new THREE.PlaneGeometry(.06,.008),0x3fb8d8,.683,.945,-.04,0,-E);
  for(const s of[-1,1])S.add(m.trim,cyl(.02,.022,.02,14),0x848c9a,.69,.87,s*.07,0,0,E);
  // the wheel, its spokes and column, two stalks
  {const z=wheelZ;S.add(m.trim,new THREE.TorusGeometry(.17,.018,10,36),0x30343e,.70,1.13,z,0,E);S.add(m.trim,rb(.045,.09,.12,.022,3),T2,.715,1.125,z);for(const a of[0,N,-E])S.add(m.trim,rb(.016,.03,.13,.007),0x596070,.71,1.13+Math.sin(a)*.1,z+Math.cos(a)*.1,-a);S.add(m.trim,cyl(.035,.05,.22,14),T,.82,1.11,z,0,0,E);for(const s of[-1,1])S.add(m.trim,rb(.014,.014,.13,.006),T2,.765,1.15,z+s*.09,s*-.25);
    S.add(m.trim,rb(.05,.05,.3,.02),0x14161b,.86,1.2,z);S.add(m.lit,new THREE.PlaneGeometry(.2,.02),0x2f8ea8,.834,1.2,z,0,-E);}
  // doors: a panel each, armrest, pull, handle, speaker
  for(const s of[-1,1])for(const[x,w]of[[.34,1.0],[-.72,.86]]){S.add(m.trim,rb(w,.5,.05,.022,3),T,x,.77,s*.915);S.add(m.cloth,rb(w*.72,.17,.03,.014,3),C2,x-.02,.91,s*.89);S.add(m.trim,rb(w*.55,.05,.09,.022,3),T2,x-.08,.79,s*.87);S.add(m.metal,rb(.1,.022,.018,.008),0xaab2c0,x+w*.3,.93,s*.868);S.add(m.trim,new THREE.TorusGeometry(.07,.008,8,24),T2,x+w*.32,.64,s*.887);S.add(m.trim,cyl(.066,.066,.01,20),0x101217,x+w*.32,.64,s*.888,E);}
  // where the belts come out of the pillar, and the catches by the seats
  for(const s of[-1,1]){S.add(m.trim,rb(.05,.09,.03,.012),T2,-.14,1.43,s*.86);S.add(m.trim,rb(.035,.62,.012,.004),0x1b1d23,-.15,1.1,s*.885);S.add(m.trim,cyl(.008,.008,.2,8),0x15171c,.12,.76,s*.115,0,0,-.2);S.add(m.trim,rb(.045,.08,.03,.01),0x15171c,.14,.85,s*.115);S.add(m.trim,rb(.03,.008,.018,.003),0xb03028,.143,.892,s*.115);}
  // the roof lining bends with the roof; no visors: they would hang in front of his face
  {const R=[[-1.55,1.6],[-1.1,1.64],[-.7,1.69],[-.3,1.67],[.1,1.55],[.36,1.43]],g=new THREE.PlaneGeometry(1,1,20,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=-1.55+(p.getX(i)+.5)*1.91,k=Math.max(0,R.findLastIndex(r=>r[0]<=x+1e-6)),a=R[Math.min(k,4)],b=R[Math.min(k,4)+1],z=p.getY(i)*1.3;p.setXYZ(i,x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])-.06*(z/.65)**4,z);}g.computeVertexNormals();S.add(m.lit,g,0x171a23);
    S.add(m.trim,rb(.03,.07,.22,.012,3),0x14161b,.72,1.4,0);S.add(m.trim,cyl(.007,.007,.09,8),0x14161b,.745,1.44,0,0,0,-.6);}
  S.build(root);}
