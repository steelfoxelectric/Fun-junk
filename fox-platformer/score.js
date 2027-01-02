// The score. Played live in code, so it never loops the same way twice and costs nothing to download.
// One key all night (A minor) and one hidden tune: the lullaby, slowed down and dropped into the dark. Every chapter wears it differently.
// Nothing bright: no bells, no high notes. Bass has enough body to be heard on a phone.
// style: bpm; prog: bass roots for the parts without the tune; bass: steps [step, semitones above the root, length]; kick, snare, shake: steps; lead: who plays the tune; arp: a low pulse
const A=33,C=36,D=38,E=40,F=41,G=43;
export const STYLE={
  1:{bpm:76,swing:.12,prog:[A,A,F,E],bass:[[0,0,3],[6,7,2],[8,12,2],[11,10,2],[14,7,2]],kick:[0,10],snare:[4,12],shake:[2,6,10,14],lead:'twang',pad:.8},          // the alley: a walking bass in the rain
  2:{bpm:92,swing:.06,prog:[A,D,A,E],bass:[[0,0,1],[3,0,1],[6,12,1],[8,0,1],[11,7,1],[13,10,1]],kick:[0,7],snare:[12],shake:[0,4,8,12,14],lead:'twang',pad:.6},    // the back office: on tiptoe
  3:{bpm:70,swing:0,prog:[A,F,A,D],bass:[[0,0,6],[8,7,5]],kick:[0],snare:[],shake:[6,14],lead:'keys',pad:1.1},                                                       // the showroom: too calm
  4:{bpm:100,swing:0,prog:[A,A,D,E],bass:[[0,0,2],[4,0,1],[6,0,1],[8,0,2],[12,10,2]],kick:[0,8],snare:[12],shake:[2,6,10,14],lead:'keys',arp:1,pad:.7},              // the control room: machinery
  boss:{bpm:112,swing:0,prog:[A,A,F,E],bass:[[0,0,1],[2,0,1],[4,12,1],[6,0,1],[8,0,1],[10,0,1],[12,10,1],[14,7,1]],kick:[0,6,8,14],snare:[4,12],shake:[2,6,10,14],lead:'twang',arp:1,pad:.6,floor:.45},
  fall:{bpm:86,swing:0,prog:[F,G,A,C],bass:[[0,0,7],[8,0,3],[12,7,3]],kick:[0,10],snare:[8],shake:[4,12],lead:'keys',arp:1,pad:1.3},                                   // Volt, falling: wide open
  volt:{bpm:88,swing:.08,prog:[A,F,D,E],bass:[[0,0,1],[3,7,1],[6,0,1],[10,10,1],[14,7,1]],kick:[0,8],snare:[],shake:[4,12],lead:'twang',pad:.7},                                     // Volt at work: quiet shoes
  night:{bpm:64,swing:0,prog:[A,F,A,E],bass:[[0,0,7],[10,7,3]],kick:[],snare:[],shake:[],lead:'keys',pad:.8},                                                        // Quiet Night: a building with nobody awake in it
  drive:{bpm:78,swing:.05,prog:[A,F,D,E],bass:[[0,0,3],[6,0,2],[8,12,2],[14,10,2]],kick:[0,10],snare:[],shake:[4,12],lead:'keys',pad:1},                                  // and the road out
  5:{bpm:82,swing:.05,prog:[A,G,F,E],bass:[[0,0,4],[6,0,2],[10,7,2],[14,10,2]],kick:[0,7,10],snare:[4,12],shake:[0,2,4,6,8,10,12,14],lead:'keys',arp:1,pad:1},       // the street: neon and wet road
  6:{bpm:104,swing:0,prog:[A,C,D,F],bass:[[0,0,1],[2,0,1],[4,0,1],[6,7,1],[8,0,1],[10,0,1],[12,12,1],[14,10,1]],kick:[0,8],snare:[4,12],shake:[2,6,10,14],lead:'twang',pad:.6}}; // the truck: wheels turning
const CHORD={[A]:[57,60,64,67],[C]:[55,60,64,67],[D]:[57,60,62,65],[E]:[55,59,62,64],[F]:[57,60,64,65],[G]:[55,59,62,65]};
// the lullaby, six notes a bar, an octave down
const TUNE=[[64,0,67,69,67,0],[62,0,64,60,0,0],[57,0,60,62,64,0],[59,0,55,0,0,0],[64,0,67,72,71,0],[69,0,67,64,0,0],[65,0,64,62,59,0],[60,0,0,0,0,0]],TPROG=[A,C,F,G,A,C,D,A],TS=[0,3,6,8,11,14];
// how the parts come and go, eight bars each: p pad, b bass, d drums, t tune, a arp
const FORM=['pb','pbda','pbdat','pbd','pa','pbdat','bd','pbda'];
export const hz=m=>440*Math.pow(2,(m-69)/12);
export function makeScore(ac,dest,nb){
  const G_=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g;},lpf=(f,q,to)=>{const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
  const cut=ac.createBiquadFilter(),top=lpf(3800,.3,cut),drums=G_(1,top),soft=lpf(900,.4,top),wet=G_(.42,top),dl=ac.createDelay(1.5),dLow=lpf(1100,.2,wet),fb=G_(.36,dl);dl.connect(dLow);dLow.connect(fb);const send=G_(1,dl);
  cut.type='highpass';cut.frequency.value=75;cut.Q.value=.4;cut.connect(dest); // what a phone can't play only muddies it
  let S=STYLE[1],step=0,next=0,heat=0,root=A,want=null;
  const env=(g,t,v,a,len)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0006,t+len);};
  const osc=(type,f,t,len,to,det=0)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(t+len+.05);return o;};
  const hiss=(t,len,v,f,type)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=.7;env(g,t,v,.004,len);s.connect(b);b.connect(g);g.connect(drums);s.start(t,Math.random()*.5);s.stop(t+len+.05);};
  const P={
    bass(m,t,len,v){const b=lpf(300,1.2,top),g=G_(0,b);b.frequency.setValueAtTime(1500+heat*600,t);b.frequency.exponentialRampToValueAtTime(380,t+Math.min(.4,len));env(g,t,v,.008,len);osc('sawtooth',hz(m),t,len,G_(.5,g));osc('triangle',hz(m),t,len,g);osc('sine',hz(m+12),t,len,G_(.6,g));},
    pad(notes,t,len,v){for(const m of notes){const g=G_(0,soft);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+len*.35);g.gain.setValueAtTime(v,t+len*.7);g.gain.linearRampToValueAtTime(.0001,t+len*1.15);for(const d of[-7,6])osc('sawtooth',hz(m),t,len*1.15,g,d);}},
    twang(m,t,v){const b=lpf(1500,.8,top),g=G_(0,b);g.connect(send);b.frequency.setValueAtTime(2600,t);b.frequency.exponentialRampToValueAtTime(650,t+.7);env(g,t,v,.006,1.3);osc('triangle',hz(m),t,1.3,g);osc('sawtooth',hz(m),t,1.3,G_(.35,g),4);},
    keys(m,t,v){const b=lpf(1500,.3,top),g=G_(0,b);g.connect(send);env(g,t,v*1.25,.02,2);osc('sine',hz(m),t,2,g);osc('sine',hz(m),t,2,G_(.5,g),5);osc('triangle',hz(m),t,2,G_(.35,g),-4);},
    arp(m,t,v){const b=lpf(1100+heat*600,1.2,top),g=G_(0,b);g.connect(send);env(g,t,v,.006,.24);osc('sawtooth',hz(m),t,.24,g);},
    kick(t,v){const g=G_(0,drums);env(g,t,v,.003,.3);const o=osc('sine',130,t,.3,g);o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);hiss(t,.03,v*.12,900,'lowpass');},
    snare(t,v){hiss(t,.16,v,1500,'bandpass');const g=G_(0,drums);env(g,t,v*.5,.003,.1);osc('triangle',185,t,.1,g);},
    shake(t,v){hiss(t,.06,v,3400,'bandpass');}};
  function play(t,i,bar,s16,o){const form=o.calm?(bar>>3)%2?'p':'pt':FORM[(bar>>3)%FORM.length],has=k=>form.includes(k)&&o.power,tune=has('t'),b8=bar%8,r=tune?TPROG[b8]:S.prog[(bar>>1)%S.prog.length],ch=CHORD[r],hot=heat>.45;root=r;
    if(i===0&&(tune||bar%2===0||o.fresh))P.pad(o.power?ch:ch.map(m=>m-12),t,s16*(tune?16:32),(o.under?.026:.034)*(S.pad||1));o.fresh=0;
    if(o.under)return; // the lullaby is on over the speakers: only the bed stays
    if(has('b')||hot)for(const[k,n,l]of S.bass)if(k===i&&!(k&&!hot&&Math.random()<.12))P.bass(r+n+(r+n<36?12:0),t,s16*l*1.1+.08,(k?.1:.125));
    if(has('d')||hot){const fill=b8===7&&i>11;if(S.kick.includes(i))P.kick(t,.19+.07*heat);if(S.snare.includes(i)||fill&&i%2)P.snare(t,fill?.07:.13);if(S.shake.includes(i)&&Math.random()<.9)P.shake(t,.05+(i%8===4?.02:0));}
    if(hot){if(i%4===2)P.kick(t,.1*heat);if(i%2===0)P.arp(r+24,t,.07*heat);}
    else if(S.arp&&has('a')){const seq=[0,2,1,3,2,1,3,1];if(i%2===0)P.arp(ch[seq[(i>>1)%8]],t,.055+(i===0?.018:0));}
    if(tune&&!hot){const k=TS.indexOf(i),m=k<0?0:TUNE[b8][k];if(m)P[S.lead](m,t+Math.random()*.012,o.calm?.1:.17);}
    else if(!hot&&o.power&&form==='pbd'&&i===10&&b8%2&&Math.random()<.6)P[S.lead](ch[Math.random()*4|0],t,.11);} // now and then an answer
  return{get root(){return root;},get bar(){return step>>4;},style(n){want=STYLE[n]||S;if(!step)S=want;},
    // schedule everything up to `till`. o: danger 0..1, power, under (the lullaby is playing), calm (title and results)
    run(now,till,o){if(next<now-.3)next=now+.06;heat+=(Math.max(o.danger,S.floor||0)-heat)*(o.danger>heat?.14:.02);soft.frequency.setTargetAtTime(o.power?1250+heat*700:420,now,.6);
      while(next<till){const i=step%16;if(i===0&&want&&want!==S){S=want;o.fresh=1;}const s16=15/S.bpm;dl.delayTime.value=Math.min(1.4,s16*3);if(!o.off)play(next+(i%2?S.swing*s16:0),i,step>>4,s16,o);step++;next+=s16;}}};
}
