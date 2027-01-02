// Sound effects are recordings, mixed together in fx.mp3 by tools/build_fx.py (all CC0); until it has loaded, or if it can't, the simple ones made in code play instead. The chapters call sfx(name, strength) and mood(power, danger).
// The music is in score.js. mood() says how close the danger is; theme() picks another chapter's music.
import {makeScore} from './score.js';
let vbad=false,vb=null,vs=null,quiet=false,echo=null,drive=null,ac=null,out=null,musicG=null,filt=null,muted=false,pw=1,dangerLevel=0,playing=true,nb=null;
try{muted=localStorage.getItem('foxMute')==='1';}catch(_){}
try{quiet=localStorage.getItem('foxMusic')==='0';}catch(_){}
const MV=.85,DOC=typeof document==='undefined'?{}:document.documentElement.dataset;let score=null,moodAt=-9,themeN=null;const home=()=>/fall/.test(location.pathname)?'fall':DOC.level||1;
export function theme(n){n=n||home();if(n!==themeN){themeN=n;if(score)score.style(n);}}
export const isMuted=()=>muted,musicOff=()=>quiet;
export function setMusicOff(q){quiet=q;try{localStorage.setItem('foxMusic',q?'0':'1');}catch(_){}if(musicG)musicG.gain.cancelScheduledValues(ac.currentTime);if(musicG)musicG.gain.setTargetAtTime(q?0:MV,ac.currentTime,.15);}
export function setMuted(m){muted=m;try{localStorage.setItem('foxMute',m?'1':'0');}catch(_){}if(out)out.gain.setTargetAtTime(m?0:.8,ac.currentTime,.03);}
// Volt's lines start downloading with the page, so they are ready when PLAY is tapped
const getVoice=()=>DOC.voice==='none'?Promise.reject():fetch('./'+(document.documentElement.dataset.voice||'volt.mp3')).then(r=>r.ok?r.arrayBuffer():Promise.reject()),early=getVoice().catch(()=>null);
const getFx=()=>fetch('./fx.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()),earlyFx=getFx().catch(()=>null);let fxB=null;
// where each effect starts in fx.mp3 and how long it is (seconds); more than one = picked at random
const FXT={jump:[[0.1,0.248]],land:[[0.438,0.175]],step:[[0.702,0.159],[0.952,0.147],[1.188,0.15],[1.428,0.153],[1.671,0.164]],stomp:[[1.925,0.815],[2.83,0.758],[3.678,0.901]],throw:[[4.669,0.25]],fuse:[[5.009,0.429]],pick:[[5.528,0.475]],boom:[[6.092,2.182],[8.364,2.441]],ring:[[10.895,1.435]],radio:[[12.421,0.507]],radioOff:[[13.017,0.229]],thud:[[13.337,1.104]],creak:[[14.53,1.449]],clang:[[16.07,1.5]],hurt:[[17.66,0.314]],zap:[[18.063,0.588]],buzz:[[18.742,0.156],[18.988,0.154],[19.232,0.156]],down:[[19.477,1.311]],up:[[20.878,1.685]],deny:[[24.583,0.423]],alert:[[25.096,0.945]],talk:[[26.131,0.848],[27.068,0.874],[28.032,0.802],[28.924,0.846],[29.86,0.814]],beep:[[30.764,0.098]],shot:[[30.952,1.229]],smack:[[32.271,0.565],[32.926,0.51]],chime:[[33.526,2.0]],unlock:[[37.386,0.81]],pop:[[38.286,0.643]],alarm:[[39.019,2.6]],ko:[[41.709,1.496]],win:[[43.295,2.313]],peel:[[45.698,3.205]],ui:[[48.993,0.063]],go:[[49.146,1.455]]};
const SAME=new Set(['ring','radio','up','down','deny','chime','unlock','alarm','ko','win','ui']);let lastV={};
function clip(n,v){const L=FXT[n];let i=L.length>1?Math.random()*L.length|0:0;if(L.length>1&&i===lastV[n])i=(i+1)%L.length;lastV[n]=i;const s=ac.createBufferSource(),g=ac.createGain(),r=SAME.has(n)?1:.94+Math.random()*.12;s.buffer=fxB;s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(out);s.start(0,L[i][0],L[i][1]);
  if(n==='boom'&&!quiet){const t=ac.currentTime;musicG.gain.cancelScheduledValues(t);musicG.gain.setValueAtTime(MV*.15,t);musicG.gain.linearRampToValueAtTime(MV,t+2.4);}}
// can this page make sound before anyone taps it? (yes on most Android and desktop browsers when they just tapped the page before)
export async function canPlay(){if(muted)return true;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive&&/iP(hone|ad|od)|Version\/.*Safari/.test(navigator.userAgent))return false;playing=true;start();if(!ac)return true;ac.resume().catch(()=>{});for(let i=0;i<8&&ac.state!=='running';i++)await new Promise(r=>setTimeout(r,50));return ac.state==='running';}
function start(){ // browsers only allow sound after a tap or key
  if(ac){if(ac.state!=='running'&&playing)ac.resume().catch(()=>{});return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{ac=new A();}catch(_){return;}
  const c=ac.createDynamicsCompressor();c.connect(ac.destination);out=ac.createGain();out.gain.value=muted?0:.8;out.connect(c);
  filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=900;filt.Q.value=.4;musicG=ac.createGain();musicG.gain.value=quiet?0:MV;filt.connect(musicG);musicG.connect(out);
  const dl=ac.createDelay(1),fb=ac.createGain(),lp=ac.createBiquadFilter();dl.delayTime.value=.46;fb.gain.value=.38;lp.type='lowpass';lp.frequency.value=1500;echo=ac.createGain();echo.gain.value=.5;echo.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(musicG);
  drive=ac.createWaveShaper();{const k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*2.6);drive.curve=k;}drive.connect(out);
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  score=makeScore(ac,musicG,nb);score.style(themeN||home());
  early.then(b=>b||getVoice()).then(b=>ac.decodeAudioData(b)).then(b=>{vb=b;}).catch(()=>{vbad=true;});
  earlyBears.then(b=>b&&ac.decodeAudioData(b)).then(b=>{bb=b||null;}).catch(()=>{});
  earlyFx.then(b=>b||getFx()).then(b=>ac.decodeAudioData(b)).then(b=>{fxB=b;}).catch(()=>{});
  setInterval(tick,60);ac.resume().catch(()=>{});}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,start,{passive:true});
// a scene with its own sounds: the music steps back
let hk=1;export function hush(on,k=.4){hk=on?k:1;if(musicG&&!quiet){musicG.gain.cancelScheduledValues(ac.currentTime);musicG.gain.setTargetAtTime(MV*hk,ac.currentTime,on?.3:1);}}
export function setPlaying(p){playing=p;if(!ac)return;if(p)ac.resume().catch(()=>{});else ac.suspend().catch(()=>{});}
export function mood(power,danger){pw=power?1:0;dangerLevel=danger;if(ac)moodAt=ac.currentTime;}
function tone(type,f0,f1,t,len,vol,to=out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02);}
// like noise, but it swells in over `up` seconds instead of starting with a click
function air_(t,up,len,vol,f0,f1){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type='lowpass';b.Q.value=1.1;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+up+len);g.gain.setValueAtTime(vol*.06,t);g.gain.exponentialRampToValueAtTime(vol,t+up);g.gain.exponentialRampToValueAtTime(.0008,t+up+len);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+up+len+.03);}
// Every sliding door (the owner's pick, Jan 2: futuristic and powerful, never harsh): a breath of air, a motor that runs up and settles, a deep lock. Only for doors with a motor: a hinged one or a drawer is 'cardoor' or 'settle'
function slide(t,v){const path=(...n)=>n.reduce((a,c)=>(a.connect(c),c)),f2=(type,f,q)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;},puff=(t,k,a,b,len)=>{const s=ac.createBufferSource(),g=ac.createGain(),h=f2('bandpass',a,.8);s.buffer=nb;s.loop=true;h.frequency.setValueAtTime(a,t);h.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(k*v,t+.05);g.gain.exponentialRampToValueAtTime(.0005,t+len);path(s,h,f2('lowpass',1500,.7),g,out);s.start(t);s.stop(t+len+.05);};
  puff(t,.9,900,420,.3);const m=t+.04,l=f2('lowpass',260,1.2),f=l.frequency,g=ac.createGain(),p=g.gain;f.setValueAtTime(260,m);f.linearRampToValueAtTime(900,m+.36);f.linearRampToValueAtTime(300,m+.72);p.setValueAtTime(.0001,m);p.linearRampToValueAtTime(.17*v,m+.09);p.setValueAtTime(.17*v,m+.5);p.exponentialRampToValueAtTime(.0005,m+.72);path(l,g,out);
  for(const[d,w]of[[1,'sawtooth'],[1.008,'sawtooth'],[2.003,'triangle']]){const o=ac.createOscillator(),q=o.frequency;o.type=w;q.setValueAtTime(62*d,m);q.exponentialRampToValueAtTime(118*d,m+.4);q.exponentialRampToValueAtTime(97*d,m+.72);o.connect(l);o.start(m);o.stop(m+.77);}
  const e=t+.71;for(const[a,b,len,k]of[[120,46,.42,.5],[240,110,.16,.25]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(a,e);o.frequency.exponentialRampToValueAtTime(b,e+len);q.gain.setValueAtTime(.0001,e);q.gain.linearRampToValueAtTime(k*v,e+.008);q.gain.exponentialRampToValueAtTime(.0005,e+len);path(o,q,out);o.start(e);o.stop(e+len+.05);}puff(e,.25,700,260,.16);}
function noise(t,len,vol,f0,f1,type='lowpass',to=out){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+len);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*.5);s.stop(t+len+.02);}
// air rushing past, for a long fall (fall.js). k: 0 none, 1 full speed. It stops by itself if the game stops asking
let wnd=null;
export function wind(k){if(!ac||!wnd&&!k)return;if(!wnd){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type='lowpass';b.Q.value=.3;g.gain.value=0;s.connect(b);b.connect(g);g.connect(out);s.start();wnd={b,g};}
  const t=ac.currentTime;wnd.b.frequency.setTargetAtTime(180+520*k,t,.25);wnd.g.gain.cancelScheduledValues(t);wnd.g.gain.setTargetAtTime(.2*k,t,.2);wnd.g.gain.setTargetAtTime(0,t+.5,.2);}
// a car going by at speed k (0 to 1), with the motor on or off: tires on a wet road and a low motor. Ask every frame; it stops by itself
let crr=null;
export function car(k,motor=1){if(!ac)return;if(!crr){const mk=(src,type,f,q)=>{const b=ac.createBiquadFilter(),g=ac.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;src.connect(b);b.connect(g);g.connect(out);return{b,g};},ns=()=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;s.start(0,Math.random()*.5);return s;},os=(type,f)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.start();return o;};
    const o1=os('sawtooth',62),o2=os('triangle',93);crr={hiss:mk(ns(),'bandpass',1100,.5),road:mk(ns(),'lowpass',260,.4),m1:mk(o1,'lowpass',260,.5),m2:mk(o2,'lowpass',420,.4),o1,o2};}
  const t=ac.currentTime,set=(g,v)=>{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.09);g.gain.setTargetAtTime(0,t+.25,.12);};set(crr.hiss.g,.075*k*k);set(crr.road.g,.34*k);set(crr.m1.g,motor*(.05+.05*k));set(crr.m2.g,motor*(.05+.07*k));
  crr.hiss.b.frequency.setTargetAtTime(700+700*k,t,.1);crr.o1.frequency.setTargetAtTime(50+46*k,t,.12);crr.o2.frequency.setTargetAtTime(76+68*k,t,.12);}
const hz=m=>440*Math.pow(2,(m-69)/12),pick=a=>a[Math.random()*a.length|0];
// The lullaby over the speakers (Chapters 3 to 5). m: 0 off, 1 playing, 2 running down. It stops by itself if the game stops asking for it (pause)
const LBV=.34; // how loud it is: measured to sit level with the background music, well under the voices. MUSIC: OFF silences it too; the screen still shows when it plays
let lbV=1,lbS=0,lbM=0,lbTill=0,lbI=0,lbNext=0;
export function lullaby(m,v=1){lbV=v;if(!m){lbM=0;lbI=0;return;}if(!ac)return;if(!lbM)lbNext=ac.currentTime+.05;lbM=m;lbTill=ac.currentTime+.4;}
const LB=[76,0,79,81,79,0, 74,0,76,72,0,0, 69,0,72,74,76,0, 71,0,67,0,0,0, 76,0,79,84,83,0, 81,0,79,76,0,0, 77,0,76,74,71,0, 72,0,0,0,0,0],LBB=[48,45,41,43,48,45,43,48];
let lbF=null; // an octave down, soft at the front and dull on top, so it can go round all night without grating
function boxNote(m,t,v){if(!lbF){lbF=ac.createBiquadFilter();lbF.type='lowpass';lbF.frequency.value=720;lbF.Q.value=.3;lbF.connect(out);lbF.connect(echo);}
  const f=hz(m>60?m-12:m);for(const[k,w,len]of[[1,1,1.9],[1.004,.55,1.7],[2,.1,.7]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*w,t+.07);g.gain.exponentialRampToValueAtTime(.0006,t+len);o.connect(g);g.connect(lbF);o.start(t);o.stop(t+len+.05);}}
const lbOn=()=>lbM&&ac.currentTime<lbTill;
// Small good news (a lock opens, the lift arrives): a few slow, low electric piano notes that fit the chord the music is on. It was a doorbell, and it grated
const CHILL=[[45,57,60,64,69,67,64],[41,57,60,64,67,69,64],[38,57,60,65,64,65,60],[40,56,59,64,62,64,59],[36,55,60,64,67,64,62],[43,55,59,62,64,62,59]],CHR=[33,41,38,40,36,43];let chF=null; // bass, three for the chord, three for the tune
function ep(m,t,len,vol){const f=hz(m);for(const[k,w,l]of[[1,1,1],[1.003,.5,.9],[2,.16,.35]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*w,t+.03);g.gain.exponentialRampToValueAtTime(.0005,t+len*l);o.connect(g);g.connect(chF);o.start(t);o.stop(t+len*l+.05);}}
function chill(t,v){v*=.7;if(!chF){chF=ac.createBiquadFilter();chF.type='lowpass';chF.frequency.value=950;chF.Q.value=.3;chF.connect(out);chF.connect(echo);}
  const c=CHILL[Math.max(0,CHR.indexOf(score.root))];ep(c[0],t,3,.17*v);c.slice(1,4).forEach((m,i)=>ep(m,t+i*.045,2.8,.085*v));c.slice(4).forEach((m,i)=>ep(m,t+[.63,1.05,1.68][i],[1.3,1.6,2.4][i],.1*v));}
function tick(){if(!ac||ac.state!=='running')return;
  if(lbOn()){if(lbNext<ac.currentTime-.3)lbNext=ac.currentTime+.05;while(lbNext<ac.currentTime+.15){const i=lbI++%LB.length;if(!quiet){if(LB[i])boxNote(LB[i],lbNext,.1*LBV*lbV);if(i%6===0)boxNote(LBB[i/6],lbNext,.07*LBV*lbV);}if(lbM===2)lbNext+=.36+Math.min(.5,(lbS+=.06));else{lbS=0;lbNext+=.36;if(lbV<.15&&lbI%LB.length===0)lbNext+=9;}}}
  const idle=ac.currentTime-moodAt>1.5; // nobody is playing: the title, or the results
  score.run(ac.currentTime,ac.currentTime+.25,{danger:idle?0:dangerLevel,power:idle||pw,under:lbOn()&&lbV>.15,calm:idle,off:quiet});}
// Ryker's drums, from the flat next door (Quiet Night). k: how loud, 0 to 1; tired: 0 awake, 1 nearly asleep (slower, softer, missing beats). Ask every frame; it stops by itself.
// It has to be heard as a drum kit on a phone, which plays nothing much under 200 Hz: so every drum has a skin (a tone that drops) and a hit (a short noise), and the wall only takes the top off
let drm=null;function kit(){const f=ac.createBiquadFilter(),low=ac.createBiquadFilter(),g=ac.createGain(),room=ac.createConvolver(),wet=ac.createGain(),n=Math.floor(ac.sampleRate*.55),ir=ac.createBuffer(1,n,ac.sampleRate),d=ir.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);
  f.type='lowpass';f.frequency.value=6500;f.Q.value=.3;low.type='peaking';low.frequency.value=190;low.gain.value=2.5;low.Q.value=.7;room.buffer=ir;wet.gain.value=.5;g.gain.value=0;f.connect(low);low.connect(g);low.connect(room);room.connect(wet);wet.connect(g);g.connect(out);return{f,g,i:0,next:ac.currentTime+.05};}
const DR={kick:(t,v,o)=>{tone('sine',175,46,t,.3,.95*v,o);tone('triangle',420,95,t,.075,.7*v,o);noise(t,.02,1.3*v,3400,1400,'lowpass',o);},
  snare:(t,v,o)=>{noise(t,.24,2.4*v,2400,1700,'bandpass',o);noise(t,.16,.9*v,3600,2800,'highpass',o);tone('triangle',255,170,t,.13,.6*v,o);tone('sine',390,300,t,.06,.25*v,o);},
  hat:(t,v,o,l=.05)=>{noise(t,l,.75*v,5600,5000,'highpass',o);},
  tom:(t,v,o,f)=>{tone('sine',f*1.5,f*.72,t,.34,.95*v,o);tone('triangle',f*2.6,f*1.4,t,.08,.3*v,o);noise(t,.03,1.1*v,2600,900,'lowpass',o);},
  crash:(t,v,o)=>{noise(t,1,.8*v,4600,3400,'highpass',o);noise(t,.4,.5*v,3400,2600,'bandpass',o);}};
// two bars, sixteen steps each: the beat, then the same beat into a roll down the toms
const KICK=[0,7,10,16,23],SNARE=[4,12,20],ROLL={24:['snare'],25:['snare'],26:['tom',235],27:['tom',235],28:['tom',175],29:['tom',175],30:['tom',122],31:['tom',122]};
// how hard the last drum is still shaking things, 0 to 1, or -1 with the sound off
const hits=[];export function drumHit(){if(!ac||ac.state!=='running'||!drm)return -1;const t=ac.currentTime;let v=0;while(hits.length&&hits[0][0]<t-1)hits.shift();for(const[n,k]of hits)if(n<=t)v=Math.max(v,k*Math.exp(-(t-n)*8));return v;}
// where the drummer is in his two bars, in sixteenths (0 to 32), or -1 with the sound off. Only true while he is wide awake
export function drumPos(){if(!ac||ac.state!=='running'||!drm||drm.next<ac.currentTime-.3)return -1;return((drm.i-(drm.next-ac.currentTime)/.115)%32+32)%32;}
export function drums(k,tired=0,open=false){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(!drm)drm=kit();
  drm.f.frequency.setTargetAtTime(open<0?620:open?15000:4500,t,open<0?.02:.12);drm.g.gain.cancelScheduledValues(t);drm.g.gain.setTargetAtTime(k*.62,t,.05);drm.g.gain.setTargetAtTime(0,t+.3,.12);if(drm.next<t-.3){drm.next=t+.05;drm.i=0;}
  while(drm.next<t+.12){const i=drm.i++%32,n=drm.next,o=drm.f,v=(1-tired*.55)*(.9+Math.random()*.15),miss=()=>Math.random()<tired*.5,r=ROLL[i];
    if(r){if(!miss()){hits.push([n,.8*v]);r[0]==='tom'?DR.tom(n,.8*v+.02*(i-24),o,r[1]):DR.snare(n,(i%2?.55:.75)*v,o);}}
    else{if(KICK.includes(i)&&!miss())DR.kick(n,v,o),hits.push([n,v]);if(SNARE.includes(i)&&!miss())DR.snare(n,v,o),hits.push([n,.75*v]);if(i===0&&tired<.3)DR.crash(n,v,o);else if(i%2===0&&!miss())DR.hat(n,(i%4?.6:.9)*v,o,i%16===14?.2:.05);}
    drm.next+=.115*(1+tired*1.1+(tired>.3?Math.random()*tired*.5:0));}}
const FX={
  jump:t=>tone('square',240,560,t,.13,.10),land:t=>noise(t,.09,.22,500,120),step:t=>noise(t,.035,.06,1400,500),
  throw:t=>noise(t,.18,.2,900,3400,'bandpass'),fuse:t=>{tone('square',880,880,t,.06,.09);tone('square',1320,1320,t+.06,.13,.09);},
  pick:t=>{tone('triangle',660,660,t,.08,.2);tone('triangle',990,990,t+.07,.16,.2);},
  boom:(t,v)=>{noise(t,.05,.9*v,9000,2500,'highpass');tone('sine',165,34,t,.5,1.1*v,drive);tone('sine',62,24,t+.03,1.3,.8*v,drive);noise(t,.55,1.0*v,3800,160,'lowpass',drive);noise(t+.05,2.4,.42*v,420,45);
    for(let i=0;i<7;i++)noise(t+.35+Math.random()*1.1,.05,.05*v,2500+Math.random()*3500,1500,'bandpass');
    if(!quiet){musicG.gain.cancelScheduledValues(t);musicG.gain.setValueAtTime(MV*.15,t);musicG.gain.linearRampToValueAtTime(MV,t+2.2);}},
  ring:t=>{for(const d of[0,.14,.28,.9,1.04,1.18])tone('sine',d%.28?1320:1100,d%.28?1320:1100,t+d,.11,.07);},
  radio:t=>{noise(t,.32,.16,2600,1500,'bandpass');tone('square',1180,1180,t+.3,.06,.05);tone('square',1570,1570,t+.38,.09,.05);},radioOff:t=>{noise(t,.14,.14,2200,1200,'bandpass');},
  horn:(t,v)=>{for(const f of[185,233])tone('sawtooth',f,f,t,.62,.09*v,drive);noise(t,.04,.12*v,500,200);},
  // the Roman candle: a low cough out of the tube, a hiss, a soft crackle. Nothing in it whistles
  // phh - ooo - mph: breath that swells in the tube, the hollow push of the ball leaving, and the air closing behind it
  candle:(t,v)=>{air_(t,.1,.14,.62*v,2000,500);tone('sine',118,44,t+.08,.62,.62*v,drive);tone('triangle',88,52,t+.085,.42,.26*v);air_(t+.075,.05,.6,.8*v,460,95);air_(t+.18,.1,.6,.13*v,1200,400);},candleFuse:(t,v)=>{noise(t,.62,.13*v,3600,2600,'bandpass');for(let i=0;i<6;i++)noise(t+.05+i*.09,.02,.09*v,2400,1500,'bandpass');},
  candleHit:(t,v)=>{tone('sine',120,50,t,.14,.4*v,drive);noise(t,.1,.3*v,1500,300);for(let i=0;i<7;i++)noise(t+.05+Math.random()*.4,.02,.13*v,1500+Math.random()*1500,900,'bandpass');},candleBurn:(t,v)=>{noise(t,.7,.45*v,240,900);noise(t+.1,2.4,.16*v,700,300);for(let i=0;i<16;i++)noise(t+.3+Math.random()*2.6,.02,.1*v,1200+Math.random()*1400,800,'bandpass');},
  // the bottle opening: a cough, a push and a long low rush. A van going by close: one breath. Boxes: cardboard, not glass
  nos:(t,v)=>{air_(t,.05,.2,.55*v,1700,420);tone('sine',92,38,t+.03,.5,.55*v,drive);air_(t+.08,.12,1.5,.42*v,640,190);},whoosh:(t,v)=>{air_(t,.13,.34,.5*v,900,260);},boxes:(t,v)=>{for(let i=0;i<5;i++){const a=t+i*.035+Math.random()*.03;tone('sine',150-i*12,60,a,.09,.26*v);noise(a,.07,.26*v,1100,260);}for(let i=0;i<4;i++)noise(t+.35+Math.random()*.5,.06,.1*v,800,240);},
  candleOut:(t,v)=>{noise(t,.9,.12*v,2400,700,'bandpass');tone('sine',95,45,t,.18,.35*v,drive);},
  thud:t=>{tone('sine',95,38,t,.25,.55,drive);noise(t,.16,.3,700,120);},
  stomp:(t,v)=>{tone('sine',88,40,t,.13,.42*v);noise(t,.05,.12*v,500,140);},
  tick:(t,v)=>{noise(t,.018,.22*v,1500,700,'bandpass');tone('sine',210,150,t,.03,.1*v);},rattle:(t,v)=>{for(const d of[0,.07,.11])noise(t+d,.035,.16*v,2100,900,'bandpass');tone('triangle',185,150,t,.09,.07*v);},
  settle:(t,v)=>{noise(t,.05,.2*v,900,300);tone('triangle',150,118,t,.1,.13*v);noise(t+.13,.035,.09*v,1000,400);},cardoor:(t,v)=>{noise(t,.03,.12*v,1400,700,'bandpass');noise(t+.05,.11,.5*v,520,90);tone('sine',118,56,t+.05,.16,.4*v);},
  creak:t=>{tone('sawtooth',210,70,t,.75,.12);tone('sawtooth',317,96,t+.08,.65,.07);noise(t,.6,.1,1800,300,'bandpass');},
  clang:t=>{[311,467,733,1130].forEach((f,i)=>tone('triangle',f,f*.985,t,.5-i*.08,.13));noise(t,.12,.4,5000,900);},
  peel:t=>{noise(t,2.6,.35,1400,500,'bandpass');tone('sawtooth',55,120,t,2.6,.2);},
  // Ryker hollers. A stand-in made of a buzz and three throat shapes, until he has been recorded
  holler:t=>{const o=ac.createOscillator(),e=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(128,t);o.frequency.linearRampToValueAtTime(196,t+.09);o.frequency.linearRampToValueAtTime(172,t+.32);o.frequency.exponentialRampToValueAtTime(104,t+.56);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(1,t+.04);e.gain.setValueAtTime(1,t+.3);e.gain.exponentialRampToValueAtTime(.001,t+.58);
    for(const[f,q,v]of[[520,5,1.1],[1050,7,.6],[2300,8,.16]]){const b=ac.createBiquadFilter(),g=ac.createGain();b.type='bandpass';b.frequency.setValueAtTime(f*.8,t);b.frequency.linearRampToValueAtTime(f*1.12,t+.16);b.Q.value=q;g.gain.value=v;o.connect(b);b.connect(g);g.connect(e);}e.connect(drive);o.start(t);o.stop(t+.62);noise(t,.3,.05,1500,700,'bandpass');},
  hurt:t=>{tone('sawtooth',420,110,t,.22,.2);noise(t,.1,.2,3000,800);},
  zap:t=>{for(let i=0;i<4;i++)tone('sawtooth',1700-i*260,240,t+i*.04,.05,.10);noise(t,.18,.16,6500,2200,'highpass');},
  steam:(t,v)=>{noise(t,1.15,.2*v,3200,1500,'bandpass');noise(t,.5,.1*v,7000,4000,'highpass');},
  buzz:t=>{tone('sawtooth',118,112,t,.14,.05);noise(t,.07,.05,5200,3200,'highpass');},
  down:t=>{tone('sawtooth',330,32,t,1.1,.24);noise(t,.25,.3,3000,200);},up:t=>{tone('sawtooth',45,360,t,.7,.18);tone('square',720,720,t+.65,.1,.08);},
  door:(t,v)=>slide(t,v),deny:t=>{tone('square',170,170,t,.1,.13);tone('square',120,120,t+.13,.18,.13);},
  alert:t=>{tone('square',620,620,t,.08,.14);tone('square',930,930,t+.09,.18,.14);},
  talk:t=>{for(let i=0;i<7;i++){const f=230+Math.random()*320;tone(i%3?'square':'sawtooth',f,f*(Math.random()<.3?2:.9),t+i*.075,.06,.055);}},
  beep:(t,v)=>tone('square',1480,1480,t,.05,.07*v),
  // the rifle: a crack, a deep thump, an electric whip and a tail that rolls round the room
  shot:t=>{noise(t,.045,.85,11000,3000,'highpass');tone('sine',190,36,t,.34,1,drive);tone('sine',74,28,t+.02,.6,.55,drive);noise(t,.22,.7,5200,260,'lowpass',drive);tone('sawtooth',2600,180,t+.01,.2,.16);noise(t+.06,.9,.2,1500,120);tone('square',1240,1240,t+.42,.03,.05);tone('square',820,820,t+.5,.04,.06);},
  smack:(t,v)=>{noise(t+.03,.09,.6*v,1800,220);tone('sine',240,62,t+.03,.16,.65*v,drive);for(let i=0;i<4;i++)tone('sawtooth',1500-i*240,260,t+.05+i*.045,.05,.08*v);tone('triangle',980,420,t+.12,.2,.2*v);},
  chime:t=>{tone('sine',392,360,t,.7,.16);tone('sine',277,240,t+.18,1,.18);tone('square',620,620,t+.05,.07,.08);},
  ding:(t,v)=>chill(t,v),
  unlock:t=>{noise(t,.05,.3,3000,900);tone('triangle',523,523,t,.1,.2);tone('triangle',784,784,t+.09,.1,.2);tone('triangle',1047,1047,t+.18,.26,.2);},
  pop:(t,v)=>{noise(t,.12,.6*v,2600,300);tone('sine',220,60,t,.24,.6*v);},
  alarm:t=>{for(let i=0;i<4;i++){tone('square',520,760,t+i*.42,.2,.12);tone('square',760,520,t+.2+i*.42,.2,.12);}},
  ko:t=>{[784,659,523,392,262].forEach((f,i)=>tone('square',f,f*.94,t+i*.09,.1,.11));},
  win:t=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>{tone('square',f,f,t+i*.11,.18,.11);tone('triangle',f/2,f/2,t+i*.11,.2,.16);});}
};
export const voiceLoading=()=>!!ac&&!vb&&!vbad&&!muted;
export function voiceStop(){if(vs){try{vs.stop();}catch(_){}vs=null;}if(musicG&&!quiet)musicG.gain.setTargetAtTime(MV*hk,ac.currentTime,.5);}
export function voice(at,len){voiceStop();if(!ac||!vb||muted||ac.state!=='running')return false;const g=ac.createGain();vs=ac.createBufferSource();vs.buffer=vb;g.gain.value=.95;vs.connect(g);g.connect(out);vs.start(0,at,len);
  // the line is over: bears back to full, and the music too unless another line follows within a second or so
  const me=vs;me.onended=()=>{if(vs!==me)return;vs=null;if(!quiet)musicG.gain.setTargetAtTime(MV*hk,ac.currentTime+1.3,.5);};
  if(!quiet){musicG.gain.cancelScheduledValues(ac.currentTime);musicG.gain.setTargetAtTime(MV*.3,ac.currentTime,.1);}return true;}
export function sfx(n,v=1){if(n==='crash'){sfx('thud',v);setTimeout(()=>sfx('clang',v*.55),260);return;}if(!ac||muted||ac.state!=='running'||!FX[n]&&!(fxB&&FXT[n]))return;try{if(fxB&&FXT[n])clip(n,v);else FX[n](ac.currentTime+.002,v);}catch(_){}}
// The bears' own voices (bears.mp3): where each line starts and how long it is, by the words on screen. * = Number One. A line that isn't here is mumbled
const BEAR={"You are up late.":[0.1,0.83],"Hello, little one.":[1.05,0.983],"It is past your bedtime.":[2.153,1.34],"I know you are here.":[3.613,1.04],"There you are.":[4.773,0.75],"Shhh. Go to sleep.":[5.643,1.43],"That was not nice.":[7.193,0.94],"I can not see.":[8.253,0.93],"Is anybody there?":[9.303,0.82],"Good night.":[10.243,0.594],"*I was the first.":[10.958,2.341],"*Come here.":[13.419,1.693],"*Hold still.":[15.232,1.841],"*That was a wall.":[17.193,2.233],"*That is not you.":[19.546,2.301],"*There, there.":[21.967,2.017]};
let bb=null,bs=null;const earlyBears=fetch('./bears.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
export const spoken=(t,big)=>!!BEAR[(big?'*':'')+t];
export function bark(t,big,near=1){const l=BEAR[(big?'*':'')+t];if(!l||!bb){sfx('talk');return;}if(!ac||muted||ac.state!=='running')return;if(bs)try{bs.stop();}catch(_){}
  const g=ac.createGain(),r=big?1:.96+Math.random()*.08;bs=ac.createBufferSource();bs.buffer=bb;bs.playbackRate.value=r;g.gain.value=(big?1:.85)*Math.max(.18,Math.min(1,near))*(vs?.5:1);bs.connect(g);g.connect(out);bs.start(0,l[0],l[1]);} // half as loud under a radio line
