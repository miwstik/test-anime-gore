import numpy as np, json
from PIL import Image
from cut import load, clean, figure
REPO='../assets/'  # lancer depuis tools/
FH=250  # hauteur stockée de la silhouette en marche (px)
# Planches d'origine (art/asher/planches/). Toutes au même format :
# 4 cases côte à côte, Asher dessiné à la même échelle d'une planche à l'autre.
SRC_IDLE='idle_corrige.webp'                # repos : S, E, O, N (cotte de mailles ajoutée par mail.py)
SRC_WALK={d:f'walk_{d}.webp' for d in 'sewn'}  # marche, 4 images par direction
SRC_ATTACK='attack_e.webp'                   # attaque, profil droit (combat)
SRC_ULT='ult_e.webp'                      # ultime, profil droit (combat)
SRC_HURT='hurt_e.webp'                    # dégâts reçus, profil droit (combat)
SRC_KO='ko_e.webp'                        # K.O., profil droit (combat)

def cells(f):
    P=400; a=np.pad(clean(load(f)),((0,0),(P,P),(0,0))); out=[]  # marge : aucune fenêtre rognée (alignement conservé)
    for x0 in (48,536,1032,1528):
        x0+=P; out.append(figure(a,x0-320,560,x0+423+320,1435,own=(x0-33,x0+423+33)))
    return out

def height(c):
    ys=np.where((c[...,3]>128).any(1))[0]; return ys.max()-ys.min()+1

idle=cells(SRC_IDLE)
sheets={'idle':{'s':[idle[0]],'e':[idle[1]],'w':[idle[2]],'n':[idle[3]]},
        'walk':{d:cells(f) for d,f in SRC_WALK.items()},
        'attack':{'e':cells(SRC_ATTACK)},
        'ult':{'e':cells(SRC_ULT)},
        'hurt':{'e':cells(SRC_HURT)},
        'ko':{'e':cells(SRC_KO)}}
# une seule échelle pour toutes les planches (calée sur la marche) : les tailles relatives
# dessinées dans les planches sont conservées
K=FH/np.median([height(c) for d in sheets['walk'].values() for c in d])
anims={}
for kind,dirs in sheets.items():
    allf=[c for d in dirs.values() for c in d]; k=K; print(kind,'scale',k,[height(c) for c in allf])
    for d,frames in dirs.items():
        sm=[]
        for c in frames:
            im=Image.fromarray(c.astype(np.uint8),'RGBA').convert('RGBa')
            im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).convert('RGBA')
            sm.append(np.asarray(im))
        # boîte commune (alignement de la planche conservé)
        H=max(s.shape[0] for s in sm); W=max(s.shape[1] for s in sm)
        al=np.zeros((H,W),bool)
        for s in sm: al[:s.shape[0],:s.shape[1]]|=s[...,3]>20
        ys,xs=np.where(al); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        crops=[s[y0:y1,x0:x1] if s.shape[0]>=y1 and s.shape[1]>=x1 else np.pad(s,((0,max(0,y1-s.shape[0])),(0,max(0,x1-s.shape[1])),(0,0)))[y0:y1,x0:x1] for s in sm]
        # ancre : bas des pieds, centre des pieds (médiane)
        feet=[];bots=[]
        for c in crops:
            m=c[...,3]>128; ys2=np.where(m.any(1))[0]; b=ys2.max(); bots.append(b)
            band=m[max(0,b-int(FH*0.05)):b+1]; xs2=np.where(band.any(0))[0]; feet.append((xs2.min()+xs2.max())/2)
        anims[f'asher_{kind}_{d}']={'crops':crops,'ax':int(round(np.median(feet))),'ay':int(max(bots))+1}
# portrait depuis le repos de face, recadré en pleine résolution puis réduit à 128 px
src0=sheets['idle']['s'][0]; m=src0[...,3]>128; ys=np.where(m.any(1))[0]; top=ys.min(); fh=ys.max()-top
hb=m[top:top+int(fh*0.2)]; hx=np.where(hb.any(0))[0]; cx=(hx.min()+hx.max())/2
S=int(fh*0.3); px0=int(cx-S/2); py0=max(0,top-6)
por=np.zeros((S,S,4),np.uint8); sub_=src0[py0:py0+S, max(0,px0):px0+S]; por[:sub_.shape[0],:sub_.shape[1]]=sub_
por=np.asarray(Image.fromarray(por,'RGBA').convert('RGBa').resize((128,128),Image.LANCZOS).convert('RGBA'))
anims['portrait_asher']={'crops':[por],'ax':64,'ay':128}
# atlas
pad=2; maxw=1400; x=y=0; rowh=0; place=[]
for name,a in anims.items():
    fr=[]
    for c in a['crops']:
        h,w=c.shape[:2]
        if x+w>maxw: x=0; y+=rowh+pad; rowh=0
        fr.append((x,y,w,h,c)); x+=w+pad; rowh=max(rowh,h)
    place.append((name,fr))
H=y+rowh; atlas=np.zeros((H,maxw,4),np.uint8)
sprites={}
for name,fr in place:
    for (x,y,w,h,c) in fr: atlas[y:y+h,x:x+w]=c
    a=anims[name]; kind=name.split('_')[1]
    d={'img':'h0','fps':8 if kind=='walk' else 6,'ax':a['ax'],'ay':a['ay'],'frames':[[x,y,w,h] for (x,y,w,h,_) in fr]}
    if name!='portrait_asher':
        d['bodyH']=FH; d['facing']='left' if name.endswith('_w') else 'right'
    sprites[name]=d
Image.fromarray(atlas,'RGBA').save(REPO+'asher_0.webp',quality=92,method=6,alpha_quality=100)
j=json.load(open(REPO+'actors.json')); j['images']['h0']='asher_0.webp'; j['sprites'].update(sprites)
json.dump(j,open(REPO+'actors.json','w'),separators=(',',':'))
print(atlas.shape, {k:(v['ax'],v['ay'],len(v['frames'])) for k,v in sprites.items()})
bg=Image.new('RGBA',(maxw,H),(30,24,40,255)); bg.alpha_composite(Image.fromarray(atlas,'RGBA')); bg.convert('RGB').save('atlas_prev.png')

# ---- export des découpes (art/asher/decoupes/) : hd = pleine résolution, jeu = taille du jeu ----
import os, shutil
NAMES={'idle':'repos','walk':'marche','attack':'attaque','ult':'ultime','hurt':'degats','ko':'ko'}
DIRS={'s':'sud','e':'est','w':'ouest','n':'nord'}
OUT='../art/asher/decoupes/'
shutil.rmtree(OUT, ignore_errors=True)
for kind,dirs in sheets.items():
    for d,frames in dirs.items():
        al=np.zeros(frames[0].shape[:2],bool)
        for c in frames: al|=c[...,3]>8
        ys,xs=np.where(al); m=8
        y0,y1,x0,x1=max(0,ys.min()-m),ys.max()+m+1,max(0,xs.min()-m),xs.max()+m+1
        base=f'{NAMES[kind]}_{DIRS[d]}'
        for i,c in enumerate(frames):
            suf=f'_{i+1}' if len(frames)>1 else ''
            os.makedirs(OUT+'hd',exist_ok=True); os.makedirs(OUT+'jeu',exist_ok=True)
            Image.fromarray(c[y0:y1,x0:x1].astype(np.uint8),'RGBA').save(OUT+f'hd/{base}{suf}.png',optimize=True)
            Image.fromarray(anims[f'asher_{kind}_{d}']['crops'][i],'RGBA').save(OUT+f'jeu/{base}{suf}.png',optimize=True)
Image.fromarray(anims['portrait_asher']['crops'][0],'RGBA').save(OUT+'portrait.png',optimize=True)
print('export', sum(len(f) for _,_,f in os.walk(OUT)), 'images')
