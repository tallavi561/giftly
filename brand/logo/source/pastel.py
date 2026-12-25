from media import *
def go(cv,c,w,p,c1,c2,seed,k=2.6,amt=.16):
  wo=wob(seed,70,.07);a=track(c,lambda t,q:w*wo(q)*taper(t,.02,.03,.7),lambda t,q:p*taper(t,.02,.06,.75)*wob(seed+5,120,.06)(q),(amt,11,150),seed,.16)
  alpha=np.clip((a-PAPER*.62)*k+.12,0,1)*(a>.05)
  mix=np.clip(.32+.3*noise(9,seed+50)+.22*noise(2,seed+51),0,1)
  return paint(cv,alpha,c1,c2,mix)
cv=new()
for i,(an,L,w,c1,c2) in enumerate(PET):
  m,k=fill(pshape(an,L,w),an,i+20,.10,9,160);al=np.clip((m*(.80+.13*k)-PAPER*.62)*2.6+.1,0,1)*(m>.08)
  cv=paint(cv,al*.95,c1,c2,np.clip(.35+.3*k+.2*noise(8,i),0,1),'m')
for i,(k,_) in enumerate(ORDER):cv=go(cv,stroke_pts(k),44,.86,V,V2,i+1)
cv=dotfill(cv,DOT,18,V,V2,31,.09,0.9);cv=dotfill(cv,FC,14,V,V,33,.07,0.45)
for i,k in enumerate(['h1','h2']):cv=go(cv,stroke_pts(k),46,.88,RED,RED2,i+41)
save(cv,'m_pastel.png')
