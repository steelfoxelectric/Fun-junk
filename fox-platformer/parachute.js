// The parachute pack: bag() is the pack itself, as it sits on the shelf (front toward +z). wear() is the same pack on her chest, with straps that lie on her jacket.
import * as THREE from 'three';
import {Kit,METAL,DARK} from './props.js';
const soft=(w,h,d,r,b)=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:5});g.translate(0,0,-(d-b*2)/2);
  // ExtrudeGeometry has flat corners: round the shading by the shape itself
  const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i));const ex=Math.max(0,Math.abs(v.x)-(w/2-b-r*.6)),ey=Math.max(0,Math.abs(v.y)-(h/2-b-r*.6)),ez=Math.max(0,Math.abs(v.z)-(d/2-b));v.set(Math.sign(v.x)*ex,Math.sign(v.y)*ey,Math.sign(v.z)*ez*1.4);if(v.lengthSq()>1e-9){v.normalize();n.setXYZ(i,v.x,v.y,v.z);}}return g;};
export const BAG=[.26,.3,.13];
export function bag(parent,faceT){const k=new Kit(),[w,h,d]=BAG,f=d/2,web=0x12161e,buckle=0xaab4c0;
  k.add(DARK,soft(w,h,d,.035,.022),0x235a98);
  k.add(DARK,soft(w*.8,h*.4,.035,.02,.012),0x1c4a80,0,-h*.24,f+.008);k.box(DARK,w*.7,.006,.004,0x0e2a4c,0,-h*.095,f+.026); // the pocket and its zip
  k.add(DARK,soft(w*.9,h*.3,.02,.025,.009),0x2a66aa,0,h*.31,f+.004); // the flap
  for(const m of[-1,1]){k.box(DARK,.022,h*.42,.006,web,m*w*.27,h*.1,f+.016);k.add(METAL,soft(.036,.026,.012,.005,.004),buckle,m*w*.27,h*.1,f+.021);}
  k.add(DARK,soft(.07,.022,.02,.008,.006),0xc8362a,w*.3,h*.47,f*.55); // the handle you pull
  const g=new THREE.Group();k.build(g);parent.add(g);
  if(faceT){const q=new THREE.Mesh(new THREE.PlaneGeometry(.075,.075),new THREE.MeshStandardMaterial({map:faceT,transparent:true,roughness:.9,color:0xb8c4d4}));q.position.set(0,h*.31,f+.0155);g.add(q);}return g;}
// where the straps lie: points on her jacket and which way is out, measured off the model
const OVER=[.072,.115,.087,.325,.619,.715,.081,.142,.07,.298,.458,.838,.088,.164,.055,.298,.426,.854,.095,.181,.039,.334,.542,.771,.1,.195,.021,.373,.7,.609,.105,.205,-.001,.402,.829,.389,.109,.208,-.028,.429,.899,.087,.11,.203,-.056,.44,.845,-.303,.108,.187,-.082,.413,.612,-.675,.104,.164,-.101,.352,.273,-.895,.099,.139,-.111,.292,.007,-.956,.092,.113,-.115,.258,-.123,-.958,.085,.088,-.115,.252,-.192,-.949,.078,.064,-.112,.276,-.26,-.925,.071,.039,-.107,.34,-.323,-.883,.067,.017,-.1,.438,-.36,-.824,.068,-.003,-.09,.528,-.379,-.76,.078,-.018,-.077,.532,-.436,-.726,.096,-.029,-.063,.276,-.652,-.706,.117,-.037,-.047,-.33,-.878,-.347,.129,-.042,-.026,-.182,-.979,.092,.127,-.044,-.002,.757,-.615,.221,.113,-.044,.022,.934,-.293,.205,.098,-.043,.045,.933,-.196,.3,.085,-.042,.066,.874,-.155,.461,.074,-.04,.086,.773,-.135,.62],BACK=[-.079,.068,-.114,-.246,-.279,-.928,-.053,.068,-.117,-.134,-.258,-.957,-.027,.067,-.118,-.051,-.243,-.969,-.0,.067,-.119,.001,-.237,-.972,.027,.067,-.118,.052,-.24,-.969,.053,.068,-.117,.131,-.255,-.958,.079,.068,-.114,.237,-.276,-.931];
function ribbon(A,m,w,t){const n=A.length/6,P=[],I=[],p=new THREE.Vector3(),q=new THREE.Vector3(),o=new THREE.Vector3(),s=new THREE.Vector3(),at=(v,i,k)=>v.set(A[i*6+k]*m,A[i*6+k+1],A[i*6+k+2]);
  for(let i=0;i<n;i++){at(p,Math.min(n-1,i+1),0);at(q,Math.max(0,i-1),0);p.sub(q).normalize();at(o,i,3);s.crossVectors(p,o).normalize().multiplyScalar(-w/2);o.normalize();at(q,i,0);for(const[a,b]of[[-1,t],[1,t],[1,-.004],[-1,-.004]])P.push(q.x+s.x*a+o.x*b,q.y+s.y*a+o.y*b,q.z+s.z*a+o.z*b);
    if(i)for(let j=0;j<4;j++){const a=(i-1)*4+j,b=(i-1)*4+(j+1)%4,c=i*4+j,e=i*4+(j+1)%4;I.push(a,c,b,b,c,e);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const x=g.toNonIndexed();x.computeVertexNormals();return x;}
export function wear(pack,faceT){const b=bag(pack,faceT);b.position.set(0,-.005,.158);const k=new Kit(),buckle=0xaab4c0;
  for(const m of[1,-1])k.add(DARK,ribbon(OVER,m,.034,.006),0x52627c);k.add(DARK,ribbon(BACK,1,.026,.005),0x52627c);
  for(const m of[-1,1]){k.add(METAL,soft(.046,.03,.014,.006,.005),buckle,m*.088,.168,.056,-.95,0,0);for(const[y,z]of[[.112,.095],[-.04,.095]])k.box(DARK,.034,.022,.05,0x52627c,m*.078,y,z);}
  k.build(pack);pack.userData.bag=b;return b;}

/* the canopy, open. Sixteen panels that fill with air between their seams, a hole at the top, and a line from every seam down to her shoulders. tex: the page's canvas helper */
export function canopy(parent,tex,std,bearFace,word){const G=16,T=Math.PI*2,R=3.1,C=1024,t=tex(C,C,x=>{const c=C/2,px=c/R/1.02;x.fillStyle='#173f74';x.fillRect(0,0,C,C);
    for(let i=0;i<G;i++){x.beginPath();x.moveTo(c,c);x.arc(c,c,c*1.4,i*T/G,(i+1)*T/G);x.fillStyle=i%2?'#1d4f8f':'#dbe4ee';x.fill();}
    const ring=(r,w,col)=>{x.beginPath();x.arc(c,c,r*px,0,T);x.lineWidth=w;x.strokeStyle=col;x.stroke();};ring(2.86,46,'#14345f');ring(2.86,5,'#8fb4dc');
    x.beginPath();x.arc(c,c,1.72*px,0,T);x.fillStyle='#14345f';x.fill();ring(1.72,12,'#dbe4ee');ring(1.6,3,'#5f8fc4');
    // cloth: a faint weave, folds that run down from the top, and the seams
    for(let i=0;i<C;i+=8){x.fillStyle='rgba(255,255,255,.022)';x.fillRect(i,0,2,C);x.fillRect(0,i,C,2);}
    for(let i=0;i<G*7;i++){const a=i/G/7*T,k=(i%7)/7,e=Math.abs(k-.5)*2;x.strokeStyle=`rgba(4,12,30,${.05+.16*e*e})`;x.lineWidth=5+9*e;x.beginPath();x.moveTo(c+Math.cos(a)*px*(1.9+((i*37)%10)*.05),c+Math.sin(a)*px*(1.9+((i*37)%10)*.05));x.lineTo(c+Math.cos(a)*px*R,c+Math.sin(a)*px*R);x.stroke();}
    for(let i=0;i<G;i++){const a=i*T/G;for(const[w,col]of[[9,'rgba(8,18,40,.75)'],[2,'rgba(200,220,245,.55)']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(c+Math.cos(a)*px*1.75,c+Math.sin(a)*px*1.75);x.lineTo(c+Math.cos(a)*C,c+Math.sin(a)*C);x.stroke();}}
    bearFace(x,c,c-34,150,'#e9f0f8','#14345f');word(x,'SLEEP TIGHT',c,c+196,'900 52px sans-serif','#e9f0f8',330);});
  const N=10,M=12,P=[],U=[],I=[],rim=[],at=(a,k)=>{const q=.07+k*1.43,b=Math.pow(Math.abs(Math.sin(a*G/2)),.55),r=R*Math.sin(q)*(1-.05*(1-b)*k),y=2.05*Math.cos(q)-.15*(1-b)*k*k+.16*b*Math.pow(k,8);return[Math.cos(a)*r,y,Math.sin(a)*r];};
  for(let i=0;i<=G*N;i++)for(let j=0;j<=M;j++){const a=i/G/N*T,v=at(a,j/M);P.push(...v);U.push(.5+v[0]/R/2/1.02,.5-v[2]/R/2/1.02);if(i&&j){const n=i*(M+1)+j,m=n-M-1;I.push(m-1,n-1,m,m,n-1,n);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();{const n=g.attributes.normal;for(let j=0;j<=M;j++){const a=j,b=G*N*(M+1)+j;n.setXYZ(b,n.getX(a),n.getY(a),n.getZ(a));}}
  const cloth=new THREE.Mesh(g,std(0xffffff,{map:t,side:THREE.DoubleSide,roughness:.72,metalness:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16}));cloth.position.y=2.7;parent.add(cloth);
  const k=new Kit(),CY=new THREE.CylinderGeometry(1,1,1,5),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),a3=new THREE.Vector3(),line=(a,b,r,c,mat=DARK)=>{d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=d.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,a3.copy(d).normalize()));k.add(mat,CY,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,e.x,e.y,e.z,r,l,r);};
  for(const m of[-1,1])for(const f of[-1,1]){line([m*.11,-.13,f*.05],[m*.2,.42,f*.07],.016,0x52627c);k.add(METAL,soft(.05,.03,.02,.006,.005),0xaab4c0,m*.2,.42,f*.07);}
  for(let i=0;i<G;i++){const v=at(i*T/G,1);line([(v[0]<0?-1:1)*.2,.43,(v[2]<0?-1:1)*.07],[v[0],v[1]+2.7,v[2]],.0075,0xb9c8dc);}
  k.build(parent);return cloth;}
