"""Pasa una imagen de Gemini (1024x1024, personaje de 128x128 agrandado x8 sobre magenta) a 128x128 en pixel art limpio.
Cada celda de 8x8 toma la mediana de su centro; el magenta es transparente; los colores se llevan a la paleta de la fuente
(el dibujo de PixelLab que se le dio a Gemini) más la del pelo del peinado; donde el resultado es casi igual a la fuente,
queda el punto exacto de la fuente (así la cara, la ropa y la pose son las de PixelLab)."""
import sys, numpy as np
from PIL import Image
def a_px(gem, fuente, extra_pal=None, cerca=38, lim=30, pelo_viejo=None):
    g=np.array(Image.open(gem).convert('RGB')).astype(int); S=g.shape[0]//128
    f=np.array(fuente.convert('RGBA')).astype(int)
    out=np.zeros((128,128,4),np.uint8)
    pal=[tuple(p[:3]) for p in f.reshape(-1,4) if p[3]>0]
    hp=None
    if extra_pal is not None and len(extra_pal): pal+= [tuple(p) for p in extra_pal]; hp=np.array(sorted(set(tuple(p) for p in extra_pal)),int)
    pal=np.array(sorted(set(pal)),int)
    palN=pal
    if pelo_viejo is not None and hp is not None:
        nopelo=[tuple(p[:3]) for p in f[~pelo_viejo&(f[...,3]>0)]]; palN=np.array(sorted(set(nopelo)|set(map(tuple,hp))),int)
        if hp is not None: pal=np.array(sorted(set(map(tuple,pal))-{tuple(p[:3]) for p in f[pelo_viejo&(f[...,3]>0)]}|set(map(tuple,hp))),int)
    for y in range(128):
        for x in range(128):
            c=g[y*S+1:y*S+S-1, x*S+1:x*S+S-1].reshape(-1,3); m=np.median(c,0)
            if m[0]>180 and m[1]<100 and m[2]>180:
                if f[y,x,3] and y>=lim: out[y,x]=f[y,x]   # el cuerpo no se achica: debajo de la cabeza manda la silueta de PixelLab
                continue
            if pelo_viejo is not None and pelo_viejo[y,x] and hp is not None:   # donde estaba el pelo de antes: el pelo nuevo con sus tonos (o la piel de la fuente)
                k=palN[np.argmin(((palN-m)**2).sum(1))]; out[y,x,:3]=k; out[y,x,3]=255; continue
            if f[y,x,3] and np.abs(f[y,x,:3]-m).sum()<cerca: out[y,x]=f[y,x]; continue
            if not f[y,x,3] and y>=lim and hp is not None and np.min(((hp-m)**2).sum(1))>900: continue   # fuera de la silueta solo puede crecer pelo
            if f[y,x,3] and y>=lim and (hp is None or np.min(((hp-m)**2).sum(1))>900): out[y,x]=f[y,x]; continue   # en el cuerpo solo cambia el pelo
            k=pal[np.argmin(((pal-m)**2).sum(1))]; out[y,x,:3]=k; out[y,x,3]=255
    # debajo de la cabeza solo queda lo que Gemini cambió si sigue de corrido desde el pelo de arriba (el pelo largo);
    # manchas sueltas en la ropa o el cuerpo vuelven a ser las de PixelLab
    from scipy import ndimage
    cambio=~(out==f.astype(np.uint8)).all(-1)
    lab,n=ndimage.label(cambio,structure=np.ones((3,3)))
    arriba=set(np.unique(lab[:lim][cambio[:lim]]))-{0}
    for y in range(lim,128):
        for x in range(128):
            if cambio[y,x] and lab[y,x] not in arriba: out[y,x]=f[y,x]
    return Image.fromarray(out)
if __name__=='__main__':
    a_px(sys.argv[1], Image.open(sys.argv[2])).save(sys.argv[3])
