from media import *
def go(cv,c,lo,hi,c1,c2,seed,dry=.55):
  d=np.gradient(c,axis=0);down=G(np.clip(d[:,1]/(np.hypot(*d.T)+1e-9),-1,1),25);f=np.linspace(0,1,len(c))
  a=track(c,lambda t,q:(lo+(hi-lo)*np.clip(np.interp(t,f,down)*.75+.35,0,1))*wob(seed,260,.05)(q)*taper(t,.03,.07,.35),lambda t,q:1.12-dry*np.clip((t-.45)/.55,0,1)**1.3-.12*(np.interp(t,f,down)<-.2),(.24,20,520),seed,.10,None,.03,.8,30)
  al=np.clip((a-.30-PAPER*.30)*4,0,1)
  return paint(cv,al,c1,c2,np.clip(.2+.28*noise(26,seed+9)+.1*noise(3,seed+8),0,1))
cv=new()
for i,(an,L,w,c1,c2) in enumerate(PET):
  m,k=fill(pshape(an,L,w),an,i+20,.05,12,700);far=np.hypot(*(np.mgrid[:H,:W][::-1]-pt(np.array([FC],float))[0][:,None,None]))/(L*SC)
  al=np.clip((m*(1.12+.13*k-.38*far**3)-.3-PAPER*.28)*4,0,1)*.94
  cv=paint(cv,al,c1,c2,np.clip(.3+.3*noise(20,i+5)+.15*k,0,1),'m')
for i,(k,_) in enumerate(ORDER):cv=go(cv,stroke_pts(k),14,54,V,V2,i+1,.62 if k=='a2' else .15)
cv=dotfill(cv,DOT,18,V,V2,31,.09,0.15);cv=dotfill(cv,FC,14,V,V,33,.07,0.075)
cv=go(cv,stroke_pts('h1'),18,56,RED,RED2,41,.1);cv=go(cv,stroke_pts('h2')[::-1],18,56,RED,RED2,42,.1)
save(cv,'m_brush.png')
