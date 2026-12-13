# Découpe des planches d'Asher : fenêtres de cellules, suppression des cadres, filtre de composantes.
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
SRC='../art/asher/planches/'  # planches d'origine d'Asher

def load(f): return np.asarray(Image.open(SRC+f).convert('RGBA')).astype(np.int16)

def line_bands(a):
    rgb=a[...,:3]; al=a[...,3]
    g=(al>200)&(np.ptp(rgb,axis=-1)<14)&(rgb.max(-1)<200)&(rgb.max(-1)>60)
    cols=np.where(g.sum(0)>300)[0]; rows=np.where(g.sum(1)>300)[0]
    return g, cols, rows

def groups(idx):
    out=[];
    for i in idx:
        if out and i-out[-1][1]<=3: out[-1][1]=i
        else: out.append([i,i])
    return out

def clean(a):
    """Efface les traits de cadre : chaque bande est réinterpolée entre ses voisins
    (l'épée qui passe devant reste continue, le halo aussi)."""
    a=a.astype(np.float32); g,_,_=line_bands(a.astype(np.int16)); H,W=g.shape
    for half in ((0,H//2),(H//2,H)):
        y0,y1=half; cnt=g[y0:y1].sum(0)
        for c0,c1 in groups(np.where(cnt>150)[0]):
            l,r=max(0,c0-3),min(W-1,c1+3)
            L=a[y0:y1,l].copy(); R=a[y0:y1,r].copy()
            for x in range(l+1,r):
                t=(x-l)/(r-l); a[y0:y1,x]=L*(1-t)+R*t
        cnt=g[:,:].sum(1)
    for x0,x1 in ((0,W//2),(W//2,W)):
        cnt=g[:,x0:x1].sum(1)
        for r0,r1 in groups(np.where(cnt>150)[0]):
            t_,b_=max(0,r0-3),min(H-1,r1+3)
            T=a[t_,x0:x1].copy(); B=a[b_,x0:x1].copy()
            for y in range(t_+1,b_):
                t=(y-t_)/(b_-t_); a[y,x0:x1]=T*(1-t)+B*t
    return np.round(a).astype(np.int16)

def figure(a, x0,y0,x1,y1, own=None):
    """Silhouette d'une case. own=(xa,xb) : colonnes (absolues) qui appartiennent à cette case ;
    une pièce dont le centre tombe hors de cette bande appartient à la case voisine
    (fenêtre élargie pour ne pas couper une épée ou un halo qui déborde)."""
    c=a[y0:y1,x0:x1].copy()
    al=c[...,3]; solid=al>40
    lab,n=ndi.label(solid, structure=np.ones((3,3)))
    if n==0: return None
    sizes=ndi.sum(solid,lab,range(1,n+1))
    if own:
        cx=np.array(ndi.center_of_mass(solid,lab,range(1,n+1)))[:,1]+x0
        mine=(cx>=own[0])&(cx<=own[1]); sizes=np.where(mine,sizes,0)
    else: mine=np.ones(n,bool)
    big=int(np.argmax(sizes))+1
    ys,xs=np.where(lab==big); bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max()
    keep=lab==big
    rgb=c[...,:3]
    for i in range(1,n+1):
        if i==big or not mine[i-1]: continue
        if sizes[i-1]>0.04*sizes[big-1]: keep|=lab==i; continue   # grosse pièce détachée de la case (épée au sol)
        yy,xx=np.where(lab==i)
        if xx.min()<bx0-50 or xx.max()>bx1+50 or yy.min()<by0-50 or yy.max()>by1+50: continue
        px=rgb[yy,xx]; sat=(px.max(-1)-px.min(-1)).mean()
        if sat>60: keep|=lab==i   # braises rouges, pas les gris des cadres
    # garde aussi le halo semi-transparent proche de la figure
    near=ndi.binary_dilation(keep, iterations=14)
    lowlab,_=ndi.label(al>0, structure=np.ones((3,3)))
    ok=np.isin(lowlab, np.unique(lowlab[keep]))
    c[~(ok&near),3]=0
    return c

if __name__=='__main__':
    a=clean(load(sys.argv[1]))
    Image.fromarray(a.astype(np.uint8)).save(sys.argv[2])
