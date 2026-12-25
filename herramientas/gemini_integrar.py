"""2.46 · los peinados hechos por Gemini (herramientas/gemini_peinados/bajadas/scaeli_<sx>_<prenda>_<peinado>.png) entran en las hojas
assets/personaje/{m,f}.png en lugar de los armados por código (cabeza cambiada). Cada uno se pasa a 128x128 con gemini_a_px.py
(cara y ropa exactas de PixelLab donde Gemini no cambió nada). Las prendas con colores (remera, buzo, camisa, pollera) se hicieron en blanco:
los demás colores salen pasando los colores de la ropa de «<prenda>:blanco|base» a «<prenda>:<color>|base» (mismo dibujo, otro color),
solo en los puntos que siguen siendo los de la fuente. Después: piel_mascara.py → pelo_pantalon.py → pelo_corte_varon.py → pelo_verificar.py."""
import os,sys,json,glob,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from gemini_a_px import a_px
from gemini_a_px2 import a_px2
D=os.path.dirname(os.path.abspath(__file__)); R=D+'/../assets/personaje/'; G=D+'/gemini_peinados/'
pj=json.load(open(R+'pj.json'))
def fila(H,g): return H[g*128:g*128+128]
def mover(a,dy,dx,fondo=0):   # corre la imagen dy,dx píxeles (lo que entra queda vacío o del fondo)
    r=np.zeros_like(a); r[...]=fondo; h,w=a.shape[:2]
    r[max(dy,0):h+min(dy,0),max(dx,0):w+min(dx,0)]=a[max(-dy,0):h+min(-dy,0),max(-dx,0):w+min(-dx,0)]; return r
def corr(a,b):   # cuánto está corrida la cara de a respecto de la de b
    sc=[((a[19+dy:27+dy,58+dx:69+dx]==b[19:27,58:69]).all(-1).mean(),dy,dx) for dy in range(-3,4) for dx in range(-3,4)]
    m=max(sc); z=[c for c in sc if c[1]==0 and c[2]==0][0]
    return (m[1],m[2]) if m[0]>0.6 and m[0]>z[0]+0.1 else (0,0)
corridas=[]
hojas={}; PIEL={sx:np.array(Image.open(R+sx+'_piel.png').convert('L')) for sx in ('m','f')}
import re
archivos={}
for f in sorted(glob.glob(G+'bajadas/scaeli_*.png'))+sorted(glob.glob(G+'bajadas/vA_*.png'))+sorted(glob.glob(G+'bajadas/vR_*.png')):   # las vA (método A) reemplazan a las primeras; las vR (repetidas) a las vA
    archivos[re.sub(r'^(scaeli|vA|vR)_','',os.path.basename(f))]=f
for nb,f in sorted(archivos.items()):
    n=nb[:-4]; sx,rest=n.split('_',1); pr,pe=rest.rsplit('_',1); pr=pr.replace('_',':')
    if sx not in hojas:
        hojas[sx]=np.array(Image.open(R+sx+'.png').convert('RGBA')); hojas[sx+'0']=hojas[sx].copy(); M=np.array(Image.open(R+sx+'_pelo.png').convert('L'))
        hojas[sx+'M']=M
    H=hojas[sx]; C=pj[sx]['combos']
    src=fila(hojas[sx+'0'],C[pr+'|base']['fila'])
    hb=fila(hojas[sx+'0'],C['base|'+pe]['fila']); hm=fila(hojas[sx+'M'],C['base|'+pe]['fila'])>=128
    if os.path.basename(f)[:3] in ('vA_','vR_'):
        # la cabeza del peinado se alinea al cuello de la skin (algunas filas tienen la cara corrida 1 o 2 píxeles)
        d=corr(src,hb)
        if d!=(0,0):
            hb=mover(hb,*d); hm=mover(hm,*d)
            g=np.array(Image.open(f).convert('RGB')); S=g.shape[0]//128; g2=np.zeros_like(g); g2[...]=(255,0,255)
            g2[...]=mover(g,d[0]*S,d[1]*S,(255,0,255)); f2='/tmp/_gem_mov.png'; Image.fromarray(g2).save(f2)
        else: f2=f
        out=np.array(a_px2(f2,hb,src)); corridas.append((sx,pr,pe,d))
        # mechones propios de la skin (pelo de su dibujo, p. ej. sobre la mandíbula en «rapado»): va lo que tiene ahí el dibujo del
        # peinado, solo si ahí es piel o fondo (Lorenzo, 25/12: mancha oscura en la cara del varón con rapado)
        spelo=fila(hojas[sx+'M'],C[pr+'|base']['fila'])>=128
        rpiel=mover(fila(PIEL[sx],C['base|'+pe]['fila'])>=128,*d) if d!=(0,0) else fila(PIEL[sx],C['base|'+pe]['fila'])>=128
        yy=np.arange(128)[:,None]
        mech=(out==src).all(-1)&spelo&(src[...,3]>0)&~hm&(rpiel|(hb[...,3]==0))&(yy<60)
        out[mech]=hb[mech]
    else:
        pv=fila(hojas[sx+'M'],C[pr+'|base']['fila'])>=128
        out=np.array(a_px(f,Image.fromarray(src),hb[hm&(hb[...,3]>0)][:,:3],pelo_viejo=pv))
    Image.fromarray(out).save(G+'%s_%s_%s.png'%(sx,pr.replace(':','_'),pe))
    # la cara (ojos, nariz, boca) es siempre la de PixelLab: la misma en todos los dibujos (t34)
    y0,y1=(19,28) if sx=='m' else (19,27)
    # la cara (ojos, nariz, boca) tiene que ser la canónica (la del deportivo, t34): se prueba copiarla de la skin y del peinado
    dep=fila(hojas[sx+'0'],C['deportiva|base']['fila']); ty0=19 if sx=='m' else 17; D=dep[ty0:ty0+8,58:69]
    def nota(o): return max((o[ty0+dy:ty0+dy+8,58+dx:69+dx]==D).all(-1).mean() for dy in range(-4,5) for dx in range(-4,5))
    mejor=None
    for cf,hs in ((src,fila(hojas[sx+'M'],C[pr+'|base']['fila'])>=128),(hb,hm)):
        o=out.copy()
        for y in range(y0,y1):
            for x in range(58,70):
                if cf[y,x,3] and not hs[y,x]: o[y,x]=cf[y,x]
        n=nota(o)
        if mejor is None or n>mejor[0]: mejor=(n,o)
    out=mejor[1]
    igual=(out==src).all(-1)
    destinos=[pr]
    if pr.endswith(':blanco'):
        t=pr.split(':')[0]; destinos=sorted({k.split('|')[0] for k in C if k.split('|')[0].startswith(t+':')})
    out0,src0,hb0,hm0,igual0=out,src,hb,hm,igual
    for d in destinos:
        k=d+'|'+pe
        if k not in C: continue
        out,src,hb,hm,igual=out0,src0,hb0,hm0,igual0
        res=out.copy(); kd=pr+'|base'
        if d!=pr:
            # los colores de PixelLab son dibujos propios (no un recoloreo del blanco): se parte del dibujo de ese color
            # tal cual y solo se le pone la cabeza nueva (filas de la cabeza) y el pelo nuevo que cae sobre el cuerpo
            from collections import Counter,defaultdict
            kd=d+'|base' if d+'|base' in C else sorted(k2 for k2 in C if k2.startswith(d+'|'))[0]   # el dibujo de ese color (si no hay «base», cualquiera de sus filas)
            dst=fila(hojas[sx+'0'],C[kd]['fila']); dpelo=fila(hojas[sx+'M'],C[kd]['fila'])>=128
            d2=corr(dst,src)
            if d2!=(0,0): out=mover(out0,*d2); src=mover(src0,*d2); hb=mover(hb0,*d2); hm=mover(hm0,*d2); igual=(out==src).all(-1)
            else: out,src,hb,hm,igual=out0,src0,hb0,hm0,igual0
            vot=defaultdict(Counter); op=(src[...,3]>0)&(dst[...,3]>0)
            for y,x in zip(*np.nonzero(op)): vot[tuple(src[y,x])][tuple(dst[y,x])]+=1
            pielS=fila(PIEL[sx],C[pr+'|base']['fila'])>=128
            noropa={tuple(c) for c in src[(pielS|(np.arange(128)[:,None]<30))&(src[...,3]>0)]}|{tuple(c) for c in hb[hm&(hb[...,3]>0)]}
            palN={tuple(c) for c in hb[hm&(hb[...,3]>0)]}
            enpal=lambda A,pal:np.array([[tuple(A[y,x]) in pal for x in range(128)] for y in range(128)])
            pnuevo=(out[...,3]>0)&(((out==hb).all(-1)&(hm|enpal(out,palN)))|(~igual&enpal(out,palN)))   # pelo del peinado nuevo
            # pelo propio del dibujo de color (la colita y su contorno): la máscara, crecida unos píxeles por colores de ese pelo
            palV={tuple(c) for c in dst[dpelo&(dst[...,3]>0)]}; cand=enpal(dst,palV)&(dst[...,3]>0); cand[50:]=False
            pviejo=dpelo&(dst[...,3]>0)
            for _ in range(3):
                g=pviejo.copy(); g[1:]|=pviejo[:-1]; g[:-1]|=pviejo[1:]; g[:,1:]|=pviejo[:,:-1]; g[:,:-1]|=pviejo[:,1:]
                pviejo|=g&cand
            res=dst.copy(); cab=np.zeros((128,128),bool); cab[:30]=True
            fb=np.zeros((128,128),bool); fb[y0-4:y1-1,56:70]=True   # la franja de la cara: siempre la de la cabeza nueva
            m1=cab&(~igual|pviejo|fb); res[m1]=out[m1]            # cabeza nueva (lo que no cambió queda del dibujo de color: cuello y escote)
            spelo=fila(hojas[sx+'M'],C[pr+'|base']['fila'])>=128
            pielpelo={tuple(c) for c in src[pielS&(src[...,3]>0)]}|palN
            fuera=cab&igual&(src[...,3]==0)&(dst[...,3]>0); res[fuera]=0   # sobrantes del dibujo de color alrededor de la cabeza
            for y,x in zip(*np.nonzero(m1&(out[...,3]>0))):   # en la cabeza, un color de la ropa blanca pasa al color del dibujo
                c=tuple(out[y,x])
                if fb[y,x] or c in pielpelo or pnuevo[y,x]: continue
                if c not in vot:   # un color que no está en la ropa blanca de origen: si hay dibujo de color ahí, ese
                    if dst[y,x,3]>0 and not pviejo[y,x] and y>=24: res[y,x]=dst[y,x]
                    continue
                res[y,x]=dst[y,x] if dst[y,x,3]>0 and not pviejo[y,x] else vot[c].most_common(1)[0][0]
            res[~cab&pnuevo]=out[~cab&pnuevo]         # pelo nuevo sobre hombros y espalda
            for y,x in zip(*np.nonzero(~cab&pviejo&~pnuevo)):   # pelo viejo del dibujo de color que el peinado nuevo no tiene
                c=tuple(out[y,x])
                if out[y,x,3]==0: res[y,x]=0
                elif c in noropa: res[y,x]=out[y,x]
                elif c in vot: res[y,x]=vot[c].most_common(1)[0][0]
                else: res[y,x]=out[y,x]
        if d!=pr:   # repaso final: ningún color de la ropa blanca puede quedar en el dibujo de color (cuello y capucha)
            permit={tuple(c) for c in dst[dst[...,3]>0]}|palN|{tuple(c) for c in src0[pielS&(src0[...,3]>0)]}|{tuple(c) for c in out0[fb&(out0[...,3]>0)] if tuple(c) not in vot}
            for y in range(14,44):
                for x in range(30,98):
                    c=tuple(res[y,x])
                    if res[y,x,3] and c not in permit and dst[y,x,3]: res[y,x]=dst[y,x]
        g=C[k]['fila']; H[g*128:g*128+128]=res; print('ok',sx,k)
        if 'cara' in C[kd]: C[k]['cara']=C[kd]['cara']   # la cara quedó donde la tiene el dibujo del cuerpo
        else: C[k].pop('cara',None)
for sx in ('m','f'):
    if sx in hojas: Image.fromarray(hojas[sx]).save(R+sx+'.png')
json.dump(pj,open(R+'pj.json','w'),ensure_ascii=False,separators=(',',':'))
print('corridas',[c for c in corridas if c[3]!=(0,0)])
