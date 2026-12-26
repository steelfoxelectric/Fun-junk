# Makes the repeating surfaces for the alley: brick, cobbles, planks, concrete. Each is a colour picture and a bump (normal) picture, all generated here, nothing copied.
# Run: python tools/build_textures.py assets/tex   (needs numpy, pillow)
import sys,numpy as np
from PIL import Image
OUT=sys.argv[1];R=np.random.default_rng(5)
def noise(n,f,ay=1): # smooth noise that repeats at the edges. ay stretches it
    fy=max(1,int(f*ay));g=R.random((fy,f));y,x=np.mgrid[0:n,0:n]/n;y=y*fy;x=x*f;i,j=y.astype(int),x.astype(int);v,u=y-i,x-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    a=lambda q,w:g[q%fy,w%f];return (a(i,j)*(1-u)+a(i,j+1)*u)*(1-v)+(a(i+1,j)*(1-u)+a(i+1,j+1)*u)*v
def fbm(n,f,o=5,ay=1):
    r=0;k=1;t=0
    for q in range(o):r=r+noise(n,min(n,f*2**q),ay)*k;t+=k;k*=.55
    return r/t
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def save(name,C,H,k,q=82):
    n=len(H);dx=(np.roll(H,-1,1)-np.roll(H,1,1))*k;dy=(np.roll(H,-1,0)-np.roll(H,1,0))*k;N=np.stack([-dx,dy,np.ones_like(H)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    Image.fromarray((C.clip(0,1)*255).astype('u1')).save(f'{OUT}/{name}.jpg',quality=q);Image.fromarray(((N*.5+.5)*255).astype('u1')).save(f'{OUT}/{name}_n.jpg',quality=q-10,subsampling=0)
rgb=lambda *c:np.array(c)/255.
def blocks(n,cols,rows,gap,jit,round_): # running-bond blocks: how far inside its block each dot is, and a number per block
    wx,wy=(noise(n,24)-.5)*jit,(noise(n,24)-.5)*jit;y,x=np.mgrid[0:n,0:n]/n;y=(y+wy/n)%1*rows;r=y.astype(int)%rows;x=((x+wx/n)%1*cols+(r%2)*.5)%cols;c=x.astype(int)
    w,h=n/cols,n/rows;id_=r*cols+c;sh=R.random((rows*cols,3));fx,fy=x%1,y%1;dx=np.minimum(fx,1-fx)*w-gap*(.7+.6*sh[id_,0]);dy=np.minimum(fy,1-fy)*h-gap*(.7+.6*sh[id_,1])
    q=np.maximum(round_-dx,0);p=np.maximum(round_-dy,0);d=round_-np.hypot(q,p);return d,id_,fx,fy
def brick():
    n=1024;d,i,fx,fy=blocks(n,14,38,1.6,5,4);t=R.random((14*38,3));body=sm(-.5,2.5,d);f=fbm(n,8);g=fbm(n,64,3);chip=sm(.60,.68,fbm(n,40,3)+.10*(1-sm(0,6,d)));a=t[i,0]
    C=rgb(126,62,44)*(1-a[...,None])+rgb(84,42,36)*a[...,None];burnt=(t[i,1]>.86)[...,None];C=C*(1-burnt)+rgb(52,38,40)*burnt;pale=(t[i,1]<.07)[...,None];C=C*(1-pale)+rgb(150,104,78)*pale
    C=C*(.62+.75*g)[...,None];C=C*(1-.35*chip[...,None])+rgb(150,84,58)*.35*chip[...,None];M=rgb(92,86,80)*(.55+.7*g)[...,None];C=M*(1-body[...,None])+C*body[...,None]
    soot=sm(.45,.75,f)*.5;streak=sm(.55,.8,fbm(n,48,3,.06))*.45;C=C*(1-soot*.8)[...,None]*(1-streak)[...,None];salt=sm(.66,.8,fbm(n,10))*.25;C=C*(1-salt[...,None])+rgb(150,146,140)*salt[...,None]
    save('brick',C*1.12,body*(1-.45*chip)*1.+g*.35+t[i,2]*body*.25,3.2)
def cobble():
    n=1024;d,i,fx,fy=blocks(n,16,24,3,16,11);t=R.random((16*24,3));body=sm(-1,9,d);g=fbm(n,48,4);a=t[i,0][...,None]
    C=rgb(74,76,84)*(1-a)+rgb(112,110,112)*a;C=C*(.55+.85*g)[...,None];w=(t[i,1]>.88)[...,None];C=C*(1-w)+C*w*rgb(255,215,190)*.95;dirt=rgb(34,33,36)*(.5+g)[...,None];C=dirt*(1-body[...,None])+C*body[...,None];C*=(.75+.5*fbm(n,5))[...,None]
    dome=body*(1-.25*((fx-.5)**2+(fy-.5)**2)*2);save('cobble',C,dome*2.2+g*.45*body+t[i,2]*.5*body,2.2)
def plank():
    n=512;k=5;y,x=np.mgrid[0:n,0:n]/n;c=(x*k).astype(int);f=x*k%1;t=R.random((k,4));e=np.minimum(f,1-f)*n/k;body=sm(1,4,e)
    gr=np.zeros((n,n));base=fbm(n,60,4,.07);warp=fbm(n,6,3,.5)
    for q in range(k):gr+=(c==q)*np.roll(base,int(t[q,2]*n),0)
    ring=.5+.5*np.sin((gr*9+warp*5)*6.28);C=(rgb(128,92,58)*(1-t[c,0])[...,None]+rgb(98,74,54)*t[c,0][...,None])*(.55+.6*gr+.12*ring)[...,None]
    grey=sm(.45,.7,fbm(n,7))*.5;C=C*(1-grey[...,None])+rgb(104,100,94)*(.55+.6*gr)[...,None]*grey[...,None]
    for q in range(k):
        for yy in(.06,.94):r=np.hypot((x-(q+.5)/k)*n,(y-yy)*n);h=1-sm(3,4.5,r);C=C*(1-h[...,None])+rgb(46,40,38)*h[...,None];s=(1-sm(0,9,abs((x-(q+.5)/k)*n)))*np.clip(1-((y-yy)%1)*6,0,1)*.4;C*=(1-s)[...,None]
    C*=(.12+.88*body)[...,None];save('plank',C,body*2+gr*1.1+ring*.12,2.6)
def concrete():
    n=512;f=fbm(n,6);g=fbm(n,90,3);p=sm(.80,.84,fbm(n,50,2));st=sm(.52,.8,fbm(n,40,3,.05));cr=sm(.012,.0,abs(fbm(n,5,5)-.5))*sm(.5,.6,fbm(n,4))
    C=rgb(122,122,120)*(.62+.42*f+.28*g)[...,None];C=C*(1-.4*st)[...,None]*(1-.55*p)[...,None]*(1-.7*cr)[...,None];mo=sm(.6,.8,fbm(n,9))[...,None]*.25;C=C*(1-mo)+rgb(70,84,62)*mo
    save('concrete',C,g*.7-p*.8-cr*.9,2.)
for f in(brick,cobble,plank,concrete):f()
