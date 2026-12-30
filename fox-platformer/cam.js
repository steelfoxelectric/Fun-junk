// What the camera does by itself, shared by every chapter. The rules, in order:
//  1. A drag always wins, and is left alone until Fox moves off.
//  2. VIEW (or Q) swings it round behind Fox.
//  3. Running sideways turns it with him, less while he is in the air or up on something, so a jump goes where it was aimed.
//  4. Running at the camera, it backs off and rises so you can see where he is going.
//  5. Standing still with nobody about, it settles behind him.
//  6. Backed into a corner by a bear, it turns to face the bear.
//  7. In a narrow lane (o.axis) it stays lined up with the lane, whichever way Fox faces: turning would only point it at a wall.
//  8. With a wall behind him it swings along the wall to where there is room (o.clear), after a moment, unless you just pressed VIEW.
//  9. Until then it climbs the wall (climb), so Fox never fills the picture, and looks ahead of him (ahead), never straight down at his head.
const diff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function makeCam(){
  let snap=false,idle=0,looked=false,back=0,arm=1,rise=0,tight=0,open=null,calm=0;
  const el=document.createElement('div');el.className='btn';el.id='bView';el.textContent='VIEW';el.setAttribute('role','button');el.setAttribute('aria-label','Look where Fox is looking');document.getElementById('bUse').after(el);
  const view=()=>{snap=true;looked=false;open=null;calm=2.5;};
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('down');view();});for(const n of['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>el.classList.remove('down'));
  addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()==='q')view();});
  // boxed in: find the nearest way to turn that has room behind it, and stay with it until it is there
  function roomy(dt,o,yaw){if(!o.clear||looked||calm>0){open=null;tight=0;return false;}
    if(open!==null){if(Math.abs(diff(yaw,open))<.06){open=null;tight=-.5;return false;}return true;}
    tight=arm<.5?tight+dt:Math.min(0,tight+dt);if(tight<.3)return false;tight=0;
    let best=null,most=o.clear(yaw)+.25;for(const k of[.45,.8,1.15,1.5,1.9,2.4])for(const s of[1,-1]){const c=o.clear(yaw+s*k);if(c>.72){open=yaw+s*k;return true;}if(c>most){most=c;best=yaw+s*k;}}
    open=best;return best!==null;}
  return {
    get back(){return back;},get arm(){return arm;},reset(){snap=looked=false;idle=back=rise=tight=calm=0;open=null;arm=1;},
    // how far away it stands: a phone on its side is short, so it comes in close
    scale(){const w=innerWidth,h=innerHeight;return(w<h?1.22:h<520?.7:.88)*(1+.2*back);},
    // o: yaw, fox, ry, inX, inY, sp (speed), run, turn, held (a drag is on or just over), lock (aiming), axis (yaw of a narrow lane, or undefined), flip (turn all the way round to it), bears [{x,z,hot}]
    steer(dt,o){const f=o.fox,moving=o.sp>1.2;let yaw=o.yaw;
      calm=Math.max(0,calm-dt);if(o.held){snap=false;looked=true;}else if(moving&&looked&&idle<=0)looked=false;
      idle=moving||!f.grounded?0:idle+dt;
      const toward=!o.held&&moving&&o.inY>.55&&Math.abs(o.inX)<.6?1:0;back+=(toward-back)*(1-Math.exp(-(toward?2.2:3)*dt));
      if(o.lock){snap=false;return yaw;}
      if(o.held)return yaw;
      if(snap){const d=diff(yaw,o.ry);yaw+=d*(1-Math.exp(-9*dt));if(Math.abs(d)<.03)snap=false;return yaw;}
      yaw-=o.inX*Math.abs(o.inX)*o.turn*(o.axis!==undefined?.12:f.grounded&&f.y<.3?1:.4)*Math.min(1,o.sp/o.run)*dt;
      if(o.axis!==undefined){if(!looked){let d=diff(yaw,o.axis);if(!o.flip&&Math.abs(d)>Math.PI/2)d=diff(yaw,o.axis+Math.PI);yaw+=d*(1-Math.exp(-2.5*dt));}return yaw;}
      let hot=null,near=false,hd=7;for(const b of o.bears){const d=Math.hypot(b.x-f.x,b.z-f.z);if(b.hot&&d<hd){hd=d;hot=b;}if(d<16)near=true;}
      if(hot&&arm<.7&&o.sp<3.5){const d=diff(yaw,Math.atan2(hot.x-f.x,hot.z-f.z)),x=Math.abs(d)-.2;if(x>0)yaw+=Math.sign(d)*x*(1-Math.exp(-3.5*dt));}
      else if(roomy(dt,o,yaw))yaw+=diff(yaw,open)*(1-Math.exp(-(moving?1.8:2.8)*dt));
      else if(!near&&!looked&&idle>.7&&(!o.clear||arm>.95||o.clear(o.ry)>.5))yaw+=diff(yaw,o.ry)*(1-Math.exp(-1.8*Math.min(1,idle-.7)*dt));
      return yaw;},
    // how far in front of him to look: h, how high the camera is above that point; d, how far behind him it is
    ahead:(h,d)=>Math.max(0,h/2.5-d),
    // p: where the wall stopped it, t: how much of its distance it got (0 to 1), D: that distance
    climb(dt,clip,p,t,D){arm=t;const h=D*.6*clamp((1-t)*1.5-.03,0,1);up.y=Math.max(h,.01);const room=h*clamp(clip(p,up)-.04,0,1);rise=dt?Math.min(rise+(room-rise)*(1-Math.exp(-7*dt)),room+.05):room;return rise;}
  };}
const up={x:0,y:0,z:0};
