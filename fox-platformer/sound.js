// All sound is made in code (no audio files). index.html calls sfx(name) and mood(power, danger).
let ac=null,out=null,musicG=null,filt=null,muted=false,step=0,next=0,pw=1,dangerLevel=0,playing=true,nb=null;
try{muted=localStorage.getItem('foxMute')==='1';}catch(_){}
export const isMuted=()=>muted;
export function setMuted(m){muted=m;try{localStorage.setItem('foxMute',m?'1':'0');}catch(_){}if(out)out.gain.setTargetAtTime(m?0:.8,ac.currentTime,.03);}
function start(){ // browsers only allow sound after a tap or key
  if(ac){if(ac.state!=='running'&&playing)ac.resume().catch(()=>{});return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{ac=new A();}catch(_){return;}
  const c=ac.createDynamicsCompressor();c.connect(ac.destination);out=ac.createGain();out.gain.value=muted?0:.8;out.connect(c);
  filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=900;filt.Q.value=3;musicG=ac.createGain();musicG.gain.value=.32;filt.connect(musicG);musicG.connect(out);
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  next=ac.currentTime+.1;setInterval(tick,60);ac.resume().catch(()=>{});}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,start,{passive:true});
export function setPlaying(p){playing=p;if(!ac)return;if(p)ac.resume().catch(()=>{});else ac.suspend().catch(()=>{});}
export function mood(power,danger){pw=power?1:0;dangerLevel=danger;}
function tone(type,f0,f1,t,len,vol,to=out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02);}
function noise(t,len,vol,f0,f1,type='lowpass',to=out){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+len);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*.5);s.stop(t+len+.02);}
const BASS=[45,45,57,45,43,43,55,43,41,41,53,41,48,48,60,55],ARP=[69,72,76,79,76,72,67,71,74,79,74,71,65,69,72,77,72,69,72,76,79,84,79,76],hz=m=>440*Math.pow(2,(m-69)/12);
function tick(){if(!ac||ac.state!=='running')return;if(next<ac.currentTime-.3)next=ac.currentTime+.05;
  filt.frequency.setTargetAtTime(pw?850+dangerLevel*1500:260,ac.currentTime,.25);
  while(next<ac.currentTime+.2){const t=next,i=step%64,L=.145;
    if(i%2===0)tone('sawtooth',hz(BASS[(i>>2)%16]-(pw?0:12)),hz(BASS[(i>>2)%16]-(pw?0:12)),t,.2,.34,filt);
    if(pw){if(i%4===0)tone('sine',130,42,t,.16,.5,musicG);if(i%8===4)noise(t,.12,.22,4200,1200,'bandpass',musicG);if(i%2===1)noise(t,.03,.07,9000,7000,'highpass',musicG);if(step%128>=32)tone('square',hz(ARP[step%24]),hz(ARP[step%24]),t,.11,.05,filt);}
    else if(i%16===0)tone('sine',62,40,t,.5,.4,musicG);
    step++;next+=L;}}
const FX={
  jump:t=>tone('square',240,560,t,.13,.10),land:t=>noise(t,.09,.22,500,120),step:t=>noise(t,.035,.06,1400,500),
  throw:t=>noise(t,.18,.2,900,3400,'bandpass'),fuse:t=>{tone('square',880,880,t,.06,.09);tone('square',1320,1320,t+.06,.13,.09);},
  pick:t=>{tone('triangle',660,660,t,.08,.2);tone('triangle',990,990,t+.07,.16,.2);},
  boom:t=>{noise(t,.75,.9,2400,60);tone('sine',120,28,t,.55,.9);},hurt:t=>{tone('sawtooth',420,110,t,.22,.2);noise(t,.1,.2,3000,800);},
  zap:t=>{for(let i=0;i<4;i++)tone('sawtooth',1700-i*260,240,t+i*.04,.05,.10);noise(t,.18,.16,6500,2200,'highpass');},
  buzz:t=>{tone('sawtooth',118,112,t,.14,.05);noise(t,.07,.05,5200,3200,'highpass');},
  down:t=>{tone('sawtooth',330,32,t,1.1,.24);noise(t,.25,.3,3000,200);},up:t=>{tone('sawtooth',45,360,t,.7,.18);tone('square',720,720,t+.65,.1,.08);},
  door:t=>{noise(t,.8,.2,300,900);tone('square',70,95,t,.8,.10);},deny:t=>{tone('square',170,170,t,.1,.13);tone('square',120,120,t+.13,.18,.13);},
  alert:t=>{tone('square',620,620,t,.08,.14);tone('square',930,930,t+.09,.18,.14);},
  talk:t=>{for(let i=0;i<7;i++){const f=230+Math.random()*320;tone(i%3?'square':'sawtooth',f,f*(Math.random()<.3?2:.9),t+i*.075,.06,.055);}},
  ko:t=>{[784,659,523,392,262].forEach((f,i)=>tone('square',f,f*.94,t+i*.09,.1,.11));},
  win:t=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>{tone('square',f,f,t+i*.11,.18,.11);tone('triangle',f/2,f/2,t+i*.11,.2,.16);});}
};
export function sfx(n){if(!ac||muted||ac.state!=='running'||!FX[n])return;try{FX[n](ac.currentTime+.002);}catch(_){}}
