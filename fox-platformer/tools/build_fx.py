# Mixes the game's sound effects from CC0 recordings into ../fx.mp3 and prints the table for sound.js.
# Run: python build_fx.py <folder with the unpacked npm packages @fastmotion/sfx and game-sound-effects>   (needs numpy and ffmpeg)
import sys,subprocess,json,numpy as np
R=44100;D=sys.argv[1];rng=np.random.default_rng(5)
F=json.load(open(D+'/_fastmotion_sfx/package/sounds.json'));F={x['id']:D+'/_fastmotion_sfx/package/'+x['file'] for x in(F['sounds'] if 'sounds' in F else F)}
G=D+'/game-sound-effects/package/public/sounds/';K=G+'impact-sounds/';S=G+'sci-fi-sounds/';A=G+'opengameart/';P=G+'rpg-audio/'
def load(n,rate=1,lo=0,hi=0,a=0,d=0):
    f=F.get(n) or n+'.mp3';af=[f'asetrate={int(R*rate)}','aresample=44100']+([f'highpass=f={lo}'] if lo else [])+([f'lowpass=f={hi}'] if hi else [])
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','44100','-af',','.join(['aresample=44100']+af),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').copy()
    n0=np.argmax(abs(x)>abs(x).max()*.02);x=x[max(0,n0-60) if not a else int(a*R):]
    if d:x=x[:int(d*R)].copy();k=min(len(x),int(min(.25,d*.5)*R));x[-k:]*=np.linspace(1,0,k)**1.5
    return x/abs(x).max()
def room(x,wet,t=.5,hi=.35): # a hard-walled alley
    n=int(t*3*R);h=rng.normal(0,1,n)*np.exp(-np.arange(n)/R*6.9/(t*2));h=np.convolve(h,np.ones(12)/12,'same');h[:int(.012*R)]=0
    m=1<<int(np.ceil(np.log2(len(x)+n)));y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:len(x)+n];y/=max(1e-9,abs(y).max());y[:len(x)]+=0;o=y*wet*abs(x).max();o[:len(x)]+=x;return o
def mix(layers,peak,wet=0,t=.4,cap=0,drive=0):
    o=np.zeros(int(5*R))
    for L in layers:
        x,g,at=(L+(0,))[:3];i=int(at*R);o[i:i+len(x)]+=x[:len(o)-i]*g
    e=np.where(abs(o)>1e-4)[0][-1]+1;o=o[:e]
    if drive:o=np.tanh(o/abs(o).max()*drive)
    if wet:o=room(o,wet,t)
    env=np.maximum.accumulate(abs(o)[::-1])[::-1];o=o[:np.where(env>abs(o).max()*.006)[0][-1]+1]
    if cap and len(o)>cap*R:o=o[:int(cap*R)];k=int(.35*cap*R);o[-k:]*=np.linspace(1,0,k)**1.5
    k=min(len(o),220);o[-k:]*=np.linspace(1,0,k);return o/abs(o).max()*peak
def peel(): # tires spinning on a wet street, then biting: rough stick-slip tones kept low so they don't whine, hiss, and the engine under it
    r=np.random.default_rng(11);n=int(3.1*R);t=np.arange(n)/R;w=lambda c,k:np.interp(t,np.linspace(0,3.1,k),r.normal(0,c,k))
    def band(x,a,b):F=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/R);F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4);return np.fft.irfft(F,n)
    y=np.zeros(n)
    for f0,g in((505,1),(548,.8),(655,.5)):
        f=f0*(1+w(.035,26))*np.interp(t,[0,.25,1.3,2,3.1],[.8,1,1.04,1.12,.92]);x=2*((np.cumsum(f)/R)%1)-1;y+=g*x*(1+.6*np.sin(2*np.pi*np.cumsum(31+w(6,20))/R))
    y=band(np.tanh(y*.8),330,1500)*np.clip(.75+w(.3,30),.1,1.2);h=band(r.normal(0,1,n),500,2600);e=np.interp(t,[0,.12,1.5,2.1,3.1],[0,1,1,.6,0])
    q=np.interp(t,[0,.3,1,1.5,3.1],[48,95,118,88,150]);c=np.cumsum(q)/R;m=band(np.tanh(3*np.sin(2*np.pi*c)+1.5*np.sin(np.pi*c)+r.normal(0,.3,n)),40,420)
    o=(y/abs(y).max()*.55+h/abs(h).max()*.4)*e+m/abs(m).max()*.75*np.interp(t,[0,.1,1.8,3.1],[0,1,.8,0]);return o/abs(o).max()
def mumble(seed): # a talking toy behind a felt mouth: no words, just a polite voice
    r=np.random.default_rng(seed);n=int((.62+r.random()*.2)*R);t=np.arange(n)/R;y=np.zeros(n);k=int(r.integers(3,5));f=98*(1+.1*np.interp(t,np.linspace(0,n/R,k*2),r.normal(0,.8,k*2)))*(1.05-.12*t);p=np.cumsum(f)/R;x=2*(p%1)-1+r.normal(0,.06,n)
    syl=np.clip(np.sin(np.pi*(t/(n/R)*k)%np.pi),0,1)**.6
    for c,(a,b) in enumerate(((420,640),(900,1250),(2300,2500))):
        fc=np.interp(t,np.linspace(0,n/R,k+1),r.uniform(a,b,k+1));w=2*np.pi*fc/R;q=np.exp(-np.pi*(90+50*c)/R);y1=y2=0;o=np.empty(n);c1=2*q*np.cos(w);c2=-q*q
        for i in range(n):v=x[i]*(1-q)+c1[i]*y1+c2*y2;y2=y1;y1=v;o[i]=v
        y+=o/abs(o).max()*(1,.55,.12)[c]
    return y*syl
L=load
FX={
'jump':[lambda:mix([(L(P+'cloth1',1.5,d=.2),.8),(L('swish-soft',.8),.5)],.30)],
'land':[lambda:mix([(L(K+'footstep_concrete_000',.75),1),(L(K+'impactSoft_medium_000',.9,hi=900),.7),(L(P+'cloth2',1.3,d=.2),.3)],.42)],
'step':[lambda i=i:mix([(L(K+f'footstep_concrete_00{i}',1.05),1)],.15,.12,.15) for i in range(5)],
'stomp':[lambda i=i:mix([(L(K+f'impactSoft_heavy_00{i}',.62,hi=1400),1),(L(K+f'footstep_carpet_00{i}',.7),.5)],.55,.1,.2) for i in range(3)],
'throw':[lambda:mix([(L('whoosh-fast-medium',.85),1),(L(P+'cloth3',1.3,d=.25),.35)],.34)],
'fuse':[lambda:mix([(L('mechanical-latch-heavy',1.2),1),(L('tone-ding-mid',1.0,d=.5),.28,.05)],.36,.1,.2)],
'pick':[lambda:mix([(L(A+'reload-1',1.0),1),(L('mechanical-latch-heavy'),.6,.02)],.42,.08,.2)],
'boom':[lambda j=j:mix([(L(S+f'explosionCrunch_00{j}',.8),1),(L(S+'lowFrequency_explosion_000',.9),.9),(L('cinematic-slam-big',.9),.5),(L('impact-deep-firm',.7),.6)]+[(L(K+f'impact{m}_light_00{i}',.8+.1*i),.09,.5+.17*i) for i,m in enumerate(('Metal','Glass','Metal','Glass','Metal'))],.98,.22,.6,2.6,1.7) for j in(2,4)],
'ring':[lambda:mix([(L('phone-ring-modern',d=1.45),1)],.34)],
'radio':[lambda:mix([(L('digital-radio',a=.15,d=.5),.8),(L('click-latch-firm',.9),.7,.47)],.26)],
'radioOff':[lambda:mix([(L('click-latch-firm',.8),.8),(L('digital-static',d=.22),.45,.02)],.24)],
'thud':[lambda:mix([(L('impact-heavy-hard',.8),1),(L('impact-deep-firm',.85),.8),(L(K+'impactPlate_heavy_001',.8),.35)],.8,.2,.4,1.3)],
'creak':[lambda:mix([(L(P+'creak1',.6),1),(L(P+'creak2',.75),.7,.3)],.5,.25,.5)],
'clang':[lambda:mix([(L(K+'impactMetal_heavy_001',.85),1),(L('cinematic-metal-big',1.1),.6)],.62,.15,.5,1.5)],
'hurt':[lambda:mix([(L(K+'impactPunch_medium_000',.9),1),(L('impact-medium-firm',.8),.7),(L(P+'cloth2',1.1,d=.2),.3)],.6,.06,.2)],
'zap':[lambda:mix([(L(A+'electric-1',1,a=.4,d=.55),1),(L('digital-glitch-clear',.8),.35),(L(K+'impactPunch_medium_002',1.1),.4)],.5,.12,.3)],
'buzz':[lambda i=i:mix([(L(A+'electric-1',1.1,a=.5+i*.7,d=.16),1)],.13) for i in range(3)],
'down':[lambda:mix([(L('mechanical-switch-heavy',.8),1),(L('digital-power-down',.75),.8,.03),(L('impact-deep-soft',.8),.7,.02),(L('mechanical-switch-heavy',.7),.5,.35)],.68,.25,.6,2)],
'up':[lambda:mix([(L('mechanical-switch-heavy',.85),1),(L('digital-power-up',.85,hi=5000),.7,.05),(L('impact-deep-soft'),.4,.02)],.5,.2,.5,1.8)],
# 'door' is no longer used: the owner found it annoying (Jan 2), so sound.js makes a short soft one instead
'door':[lambda:mix([(L(S+'doorOpen_000',.7),1),(L('mechanical-slider-heavy',.6),.7),(L('impact-deep-firm',.9),.6,.85)],.6,.2,.5,1.9)],
'deny':[lambda:mix([(L('digital-denied',.8,hi=2600),1)],.26)],
'alert':[lambda:mix([(L('cinematic-drum-big',1.15,d=1),1),(L('digital-breach',.7,hi=2500,d=.3),.3),(L('mechanical-switch-heavy'),.4)],.5,.1,.3,1.1)],
'talk':[lambda i=i:mix([(mumble(20+i),1)],.2,.1,.2) for i in range(5)],
'beep':[lambda:mix([(L('digital-blip-subtle',1.25),1),(L('click-latch-firm',1.2),.3)],.14)],
'shot':[lambda:mix([(L(A+'gunshot-1',.9,d=.7),.75),(L(S+'laserLarge_002',.75,hi=5000),.42),(L('boom-hit-medium',.9),.7),(L('impact-heavy-hard'),.8),(L('mechanical-ratchet-light',.9),.16,.5)],.9,.18,.5,1.5,1.4)],
'smack':[lambda i=i:mix([(L(K+f'impactPunch_heavy_00{i}',.85),1),(L(K+f'impactSoft_heavy_00{i}',.9),.6),(L(A+'electric-1',1.2,a=1+i,d=.3),.35,.05)],.7,.1,.3) for i in range(2)],
'chime':[lambda:mix([(L('tone-ding-low',.75),1),(L('tone-ding-low',.56),.9,.3),(L('mechanical-switch-heavy',.9),.3)],.36,.35,.7,2)],
'ding':[lambda:mix([(L('props-doorbell',1.0),1),(L('shimmer-short-soft',.8),.15,.1)],.42,.2,.5,2)],
'unlock':[lambda:mix([(L('mechanical-lock-heavy',.9),1),(L(K+'impactMetal_medium_000',.8),.4,.3),(L('notification-success-soft',.9),.3,.35)],.52,.15,.3)],
'pop':[lambda:mix([(L('impact-heavy-hard',1.1),.9),(L('pop-large-bubble',.75),.7),(L('appear-poof',.9),.7,.02),(L(P+'cloth1',.8,d=.4),.6,.03)],.7,.15,.4)],
'alarm':[lambda:mix([(L('digital-breach',.72,hi=3200),1),(L('digital-breach',.72,hi=3200),.8,1.3)],.34,.4,.7,2.6)],
'ko':[lambda:mix([(L(K+'impactPunch_heavy_002',.75),1),(L('bass-sub-drop-short',.9),.8,.05),(L('notification-failure-low',.8),.35,.35)],.6,.25,.6,2)],
'win':[lambda:mix([(L('sting-bold-long',1.0),1)],.6)],
'peel':[lambda:mix([(peel(),1)],.55,.15,.5)],
'ui':[lambda:mix([(L('mechanical-switch-heavy',1.25),.8),(L('click-button-firm'),.6)],.26)],
'go':[lambda:mix([(L('mechanical-latch-heavy',.9),.8),(L('boom-hit-medium',.8),.8,.03),(L('whoosh-fast-medium',.55),.5)],.6,.2,.5,1.5)]}
out=[np.zeros(int(.1*R))];pos=.1;T={}
for k,v in FX.items():
    T[k]=[]
    for f in v:x=f();T[k].append([round(pos,3),round(len(x)/R,3)]);out+=[x,np.zeros(int(.09*R))];pos=sum(map(len,out))/R
x=np.concatenate(out);subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',sys.argv[2]],input=x.astype('<f4').tobytes(),check=True)
print('const FXT='+json.dumps(T,separators=(',',':')).replace('"','')+';')
