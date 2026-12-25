from media import *
def go(cv,c,w,c1,seed,al=.86,ch=True):
  a=track(c,lambda t,q:w*taper(t,.004,.02,.8)*wob(seed,300,.06)(q),lambda t,q:1-.0*t,(.10,14,420),seed,.05,nib=None,ed=.022,nm=.5,es=40)
  e=np.clip(a*3,0,1);inner=G(e,5);edge=np.clip((e-inner)*1.6,0,1)*e
  alpha=np.clip(e*(al+.07*noise(20,seed+9)*.6)+edge*.18-np.clip(PAPER-.93,0,1)*2*e,0,1)
  return paint(cv,alpha,c1,c1,e*0,'m')
cv=new()
for i,(an,L,w,c1,c2) in enumerate(PET):
  m,k=fill(pshape(an,L,w),an,i+20,.02,16,900);e=np.clip((m-G(m,5))*1.6,0,1)*m
  cv=paint(cv,m*np.clip(.86+.07*k,0,1)+e*.2,c2,c1,np.clip(.35+.3*k,0,1),'m')
for i,(k,_) in enumerate(ORDER):cv=go(cv,stroke_pts(k),33,(98,60,170),i+1)
cv=go(cv,dotpts(DOT),34,(98,60,170),31,.9,False);cv=go(cv,dotpts(FC),30,(98,60,170),33,.9,False)
h=np.r_[stroke_pts('h1'),stroke_pts('h2')];cv=go(cv,h,35,(224,66,74),41,.9)
save(cv,'m_marker.png')
