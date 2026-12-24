import cv2,numpy as np
im=cv2.imread('/tmp/ic.jpg')[:, :900].astype(int); b,g,r=im[...,0],im[...,1],im[...,2]
m=((np.minimum(r,b)-g)<70).astype(np.uint8)*255; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); m=cv2.medianBlur(m,7)
N=1024; hx=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
bg=np.empty((N,N,3),np.float32); t=(yy/N)[...,None]; bg[:]=hx('#2f1840')*(1-t)+hx('#6a3766')*t
disc=lambda cx,cy,R:np.clip(R-np.hypot(xx-cx,yy-cy)+.5,0,1)[...,None]
C=(512,432,236); glow=np.exp(-((np.hypot(xx-C[0],yy-C[1])-C[2]).clip(0)/110)**1.1)[...,None]*.6; bg=bg*(1-glow*.6)+hx('#e88a5a')*glow*.6
moon=disc(*C); mc=hx('#ffe9c4')*(1-t)+hx('#f3a55c')*t; bg=bg*(1-moon)+mc*moon
s=.74; M=np.float32([[s,0,512-485*s],[0,s,190]]); w=cv2.GaussianBlur(cv2.warpAffine(m,M,(N,N),flags=cv2.INTER_AREA),(0,0),1.2).astype(np.float32)[...,None]/255
ridge=742+np.sin(xx/N*3.1+.6)*-34+np.sin(xx/70)*2.5; rd=np.clip(yy-ridge,0,1)[...,None]; q=((yy-ridge)/300).clip(0,1)[...,None]; sn=hx('#fbf4ee')*(1-q)+hx('#b9a3cf')*q
col=np.zeros((N,N,3),np.float32); col[:]=hx('#1c0d25'); a=np.maximum(w*(1-rd),rd); col=col*(1-rd)+sn*rd
full=bg*(1-a)+col*a; fg=np.concatenate([col,a*255],2)
I=lambda x:x.clip(0,255).astype(np.uint8)
cv2.imwrite('icon/bg.png',I(bg)); cv2.imwrite('icon/fg.png',I(fg)); cv2.imwrite('icon/full.png',I(full))
c=full[171:853,171:853]; k=682; y,x=np.mgrid[0:k,0:k]; ms=np.clip(k/2-np.hypot(x-k/2,y-k/2),0,1)[...,None]; cv2.imwrite('icon/round.png',I(np.concatenate([c,ms*255],2))); p=I(c*ms+255*(1-ms))
o=np.full((420,700,3),255,np.uint8); o[10:410,10:410]=cv2.resize(p,(400,400),interpolation=cv2.INTER_AREA); o[10:154,440:584]=cv2.resize(p,(144,144),interpolation=cv2.INTER_AREA); o[10:58,620:668]=cv2.resize(p,(48,48),interpolation=cv2.INTER_AREA); cv2.imwrite('/tmp/icon.png',o)
