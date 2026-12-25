import numpy as np,sys
from scipy.ndimage import gaussian_filter as G, zoom, map_coordinates
from PIL import Image
from skel import S,curve
SC=1.25;W,H=2600,1150;OX,OY=330,680
V=(76,44,140);V2=(128,84,205);RED=(212,52,62);RED2=(240,98,92);SKY=(96,184,228);SKY2=(150,212,243);INK=(42,31,69)
rng=np.random.default_rng(7)
def noise(sig,seed,shape=(H,W)):
  a=G(np.random.default_rng(seed).standard_normal(shape),sig);a-=a.mean();return a/a.std()
PAPER=noise(1.1,1)*.55+noise(2.6,2)*.6+noise(6,3)*.25
PAPER=(np.argsort(np.argsort(PAPER.ravel()))/PAPER.size).reshape(H,W)   # uniform 0..1 tooth
def pt(c):  # units -> px, slight writing slant
  x,y=c[:,0]-c[:,1]*.10,c[:,1];return np.c_[(x+OX)*SC,(y+OY)*SC]
def track(c,width,press,brist,seed,soft=.18,nib=None,ed=.07,nm=.8,es=14):
  """deposit map of one stroke. brist=(amount, cells across, length px)"""
  r=np.random.default_rng(seed);d=np.gradient(c,axis=0);L=np.hypot(*d.T)+1e-9;n=np.c_[-d[:,1],d[:,0]]/L[:,None]
  if nib is not None:n=np.tile([np.cos(nib),np.sin(nib)],(len(c),1))*nm+n*(1-nm)
  arc=np.r_[0,np.cumsum(L)][:-1];q=np.arange(0,arc[-1],.75);c=np.c_[np.interp(q,arc,c[:,0]),np.interp(q,arc,c[:,1])];n=np.c_[np.interp(q,arc,n[:,0]),np.interp(q,arc,n[:,1])]
  t=q/arc[-1];w=width(t,q);p=press(t,q);m=max(9,int(w.max()/.7));u=np.linspace(-1,1,m)
  b=G(r.standard_normal((int(q[-1]/brist[2])+4,brist[1])),(.8,.5));b=(b-b.mean())/b.std()
  B=map_coordinates(b,np.meshgrid(q/brist[2]+1,(u+1)/2*(brist[1]-1),indexing='ij'),order=1,mode='nearest')
  edge=G(r.standard_normal((len(q),2)),(es,0));edge/=edge.std()
  uu=u[None,:]*(1+0*q[:,None]);lim=np.where(uu>0,1+edge[:,1:]*ed,1+edge[:,:1]*ed)*.93
  prof=np.clip((lim-np.abs(uu))/soft,0,1)
  D=prof*np.clip(p[:,None]+B*brist[0],0,1.3)
  X=c[:,0:1]+n[:,0:1]*uu*w[:,None]/2;Y=c[:,1:]+n[:,1:]*uu*w[:,None]/2
  out=np.zeros((H,W));xi=np.clip(X.round().astype(int),0,W-1);yi=np.clip(Y.round().astype(int),0,H-1)
  np.maximum.at(out,(yi,xi),D);return G(out,.7)
def paint(cv,a,c1,c2,mix,mode='n'):
  col=np.array(c1)[None,None]*(1-mix[...,None])+np.array(c2)[None,None]*mix[...,None]
  a=np.clip(a,0,1)[...,None]
  return cv*(1-a)+(cv*col/255 if mode=='m' else col)*a
taper=lambda t,a=.03,b=.05,m=.35:np.clip(np.minimum(m+(1-m)*t/a,m+(1-m)*(1-t)/b),0,1)
def wob(seed,s,amp):
  z=G(np.random.default_rng(seed).standard_normal(int(9000/s)*8),8);z/=z.std();return lambda q:1+amp*np.interp(q,np.arange(len(z))*s/8,z)
def petal(cx,cy,rx,ry,rot,gap,seed,j=3):
  """back-and-forth fill strokes inside a petal, tip to base"""
  r=np.random.default_rng(seed);n=max(4,int(2*ry/gap));P=[]
  for i in range(n+1):
    v=-1+2*i/n;h=np.sqrt(max(0,1-(v*.93)**2));s=1 if i%2 else -1
    P.append((s*rx*h*.95+r.normal(0,j),v*ry+r.normal(0,j*.4)))
  P=np.array(P);a=np.radians(rot);return P@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+[cx,cy]
def ring(cx,cy,rx,ry,rot,seed):
  a=np.linspace(-.3,2*np.pi+.15,16);r=np.random.default_rng(seed);k=1+r.normal(0,.02,16)
  P=np.c_[np.cos(a)*rx*k,np.sin(a)*ry*k];b=np.radians(rot);return P@np.array([[np.cos(b),np.sin(b)],[-np.sin(b),np.cos(b)]])+[cx,cy]
from PIL import ImageDraw
FC=(-122,-366);MID=(104,124,214);MID2=(140,160,234)
PET=[(-141,186,52,V2,(162,122,232)),(177,196,52,MID,MID2),(121,186,52,SKY,SKY2)]  # angle (y down), length, half width, colours
def pshape(ang,L,w):
  t=np.linspace(0,1,60);h=w*np.sin(np.pi*t**1.25)**.62*(.35+.65*np.clip(t*2.2,0,1));P=np.r_[np.c_[t*L,h],np.c_[t*L,-h][::-1]];a=np.radians(ang)
  return pt(P@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+FC)
def fill(P,ang,seed,rough=.07,across=5,along=110):
  """rough-edged petal: returns mask and directional streaks"""
  im=Image.new('L',(W,H));ImageDraw.Draw(im).polygon([tuple(q) for q in P],fill=255)
  m=np.clip((G(np.asarray(im)/255.,3.5)+noise(4,seed)*rough-.42)*6,0,1)
  a=np.radians(ang+8);y,x=np.mgrid[:H,:W];n=noise(1,seed+1,(500,500))
  k=map_coordinates(n,[(x*np.cos(a)+y*np.sin(a))/along*3%499,(-x*np.sin(a)+y*np.cos(a))/across*3%499],order=1)
  return m,k
ORDER=[('V1',0),('V2',0),('i',0),('ll',0),('a1',0),('a2',0)]
DOT=(344,-308)
def new():return np.full((H,W,3),255.)
def save(cv,n):Image.fromarray(np.clip(cv,0,255).astype('uint8')).save(n)
stroke_pts=lambda k:pt(curve(S[k]))

def dotpts(c,r=6):return pt(curve(ring(*c,r,r,0,4)))

def dotfill(cv,c,r,c1,c2,seed,rough=.05,grain=.0):
  a=np.linspace(0,2*np.pi,40);k=1+.07*np.sin(2*a+seed)+.04*np.cos(3*a);m,_=fill(pt(np.c_[np.cos(a)*r*k*1.12,np.sin(a)*r*k]+c),0,seed,rough)
  return paint(cv,np.clip(m*(1.15-grain*PAPER**3),0,1),c1,c2,np.clip(.25+.25*noise(9,seed),0,1))
