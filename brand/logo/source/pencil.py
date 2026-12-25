from media import *
def go(cv,c,w,p,c1,c2,seed,passes=3,j=5):
  for n in range(passes):
    r=np.random.default_rng(seed*10+n);s=np.linspace(0,1,9);o=np.c_[np.interp(np.linspace(0,1,len(c)),s,r.normal(0,j,9)),np.interp(np.linspace(0,1,len(c)),s,r.normal(0,j,9))]
    a=track(c+G(o,(60,0)),lambda t,q:w*wob(seed+n,60,.14)(q)*taper(t,.03,.05,.4),lambda t,q:p*wob(seed+n+3,90,.12)(q)*taper(t,.03,.08,.45),(.10,4,60),seed+n,.5)
    cv=paint(cv,np.clip((a-PAPER*.8)*3+.05,0,.93)*(a>.04),c1,c2,np.clip(.25+.25*noise(4,seed+n),0,1),'n')
  return cv
cv=new()
for i,(an,L,w,c1,c2) in enumerate(PET):
  P=pshape(an,L,w);m,k=fill(P,an,i+20,.05,4.2,240);al=np.clip((m*(.60+.24*k)-PAPER*.72)*3+.12,0,.92)*(m>.1)
  cv=paint(cv,al,c1,c2,np.clip(.3+.3*k,0,1),'m')
  o=np.c_[np.interp(np.linspace(0,1,1500),np.linspace(0,1,120),P[:,0]),np.interp(np.linspace(0,1,1500),np.linspace(0,1,120),P[:,1])]
  cv=go(cv,o,8,.95,tuple(int(q*.78) for q in c1),c1,i+80,2,3)
for i,(k,_) in enumerate(ORDER):cv=go(cv,stroke_pts(k),16,1.06,V,V2,i+1,4,6.5)
cv=go(cv,dotpts(DOT,7),16,1,V,V2,31,3,3);cv=go(cv,dotpts(FC,6),18,1,V,V,33,3,3)
hs=np.array(S['h1']+S['h2'][1:],float);
fill=curve([(385,-160),(440,-200),(388,-110),(500,-185),(405,-70),(560,-210),(432,-45),(600,-190),(455,-15),(590,-120),(475,5),(545,-55)])
cv=go(cv,pt(fill),11,.52,RED2,(250,150,145),90,1,3)
for i,k in enumerate(['h1','h2']):cv=go(cv,stroke_pts(k),17,1.08,RED,RED2,i+41,4,6)
save(cv,'m_pencil.png')
