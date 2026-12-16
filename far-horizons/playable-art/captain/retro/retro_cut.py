import sys, numpy as np
from PIL import Image
SRC=sys.argv[1]; F=float(sys.argv[2]); NCOL=int(sys.argv[3]); OUT=sys.argv[4]
im=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
xs=[128,254,380,507,633]; ys=[111,222,332,442,553]; BG=np.array([25,24,32])
W=16; H=int(np.ceil(92/F))
frames=[]
for r in range(4):
  for c in range(4):
    cell=im[ys[r]+3:ys[r+1]-2, xs[c]+3:xs[c+1]-2]
    d=np.abs(cell-BG).sum(2)>40; yy,xx=np.where(d)
    cx=xs[c]+3+(xx.min()+xx.max())/2; bot=ys[r]+3+yy.max()+1
    ox=cx-W*F/2; oy=bot-H*F
    out=np.zeros((H,W,4),int)
    for j in range(H):
      for i in range(W):
        y0=int(round(oy+j*F)); x0=int(round(ox+i*F)); y1=int(round(oy+(j+1)*F)); x1=int(round(ox+(i+1)*F))
        blk=im[y0:y1,x0:x1].reshape(-1,3)
        isbg=np.abs(blk-BG).sum(1)<=30
        if isbg.mean()>=0.5: continue
        fg=blk[~isbg]; dark=fg.sum(1)<90
        if dark.mean()>=0.34: px=fg[dark][fg[dark].sum(1).argmin()]
        else:
          fg=fg[~dark] if (~dark).any() else fg
          q=fg//24; k,inv,cnt=np.unique(q,axis=0,return_inverse=True,return_counts=True); mem=fg[inv.ravel()==cnt.argmax()]; px=np.median(mem,0)
        out[j,i,:3]=px; out[j,i,3]=255
    frames.append(out)
A=np.concatenate([f.reshape(-1,4) for f in frames]); fg=A[A[:,3]>0,:3].astype(float)
# k-means palette shared by all frames
rng=np.random.default_rng(1); cent=fg[rng.choice(len(fg),NCOL,replace=False)]
for _ in range(40):
  lab=((fg[:,None]-cent[None])**2).sum(2).argmin(1)
  cent=np.array([fg[lab==k].mean(0) if (lab==k).any() else cent[k] for k in range(NCOL)])
cent=np.round(cent).astype(int)
atlas=Image.new('RGBA',(W*4,H*4))
order=[0,1,2,3]
for n,f in enumerate(frames):
  r,c=divmod(n,4); g=f.copy()
  m=g[...,3]>0; cols=g[m][:,:3]
  g[m,:3]=cent[((cols[:,None]-cent[None])**2).sum(2).argmin(1)]
  atlas.paste(Image.fromarray(g.astype('uint8'),'RGBA'),(c*W,r*H))
atlas.save(OUT); print(OUT,atlas.size,'cell',W,H,'palette',len(cent))
