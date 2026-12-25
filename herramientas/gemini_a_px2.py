"""2.46 · método A: Gemini parte del dibujo del peinado (ref = «base|<peinado>») y le pone la ropa de la skin.
Cada celda de 8x8 (mediana del centro) toma el punto EXACTO del dibujo que más se le parece en ese lugar: el del peinado
o el de la skin (así el pelo, la cara y el contorno son los de la referencia y la ropa la de PixelLab); si ninguno se parece,
el color más cercano de la paleta de los dos. Magenta = transparente. Manchas sueltas debajo de la cabeza: se descartan."""
import numpy as np
from PIL import Image
def a_px2(gem, ref, skin, lim=30, cerca=60):
    g=np.array(Image.open(gem).convert('RGB')).astype(int); S=g.shape[0]//128
    R=np.array(ref).astype(int); K=np.array(skin).astype(int)
    pal=np.array(sorted({tuple(p[:3]) for p in np.concatenate([R.reshape(-1,4),K.reshape(-1,4)]) if p[3]>0}),int)
    out=np.zeros((128,128,4),np.uint8)
    for y in range(128):
        for x in range(128):
            m=np.median(g[y*S+1:y*S+S-1, x*S+1:x*S+S-1].reshape(-1,3),0)
            if m[0]>180 and m[1]<100 and m[2]>180: continue
            dr=np.abs(R[y,x,:3]-m).sum() if R[y,x,3] else 999; dk=np.abs(K[y,x,:3]-m).sum() if K[y,x,3] else 999
            if min(dr,dk)<cerca:
                if y<lim: src=R if dr<=dk+10 else K
                else: src=K if dk<=dr+10 else R
                out[y,x]=src[y,x]; continue
            # Gemini inventó algo que no está en ninguno de los dos dibujos: en la cabeza va el dibujo del peinado tal cual
            # (Lorenzo, 25/12: sombra oscura junto a la mandíbula en «rapado»); afuera de los dos dibujos, nada
            if y<lim: out[y,x]=R[y,x]; continue
            if not R[y,x,3] and not K[y,x,3]: continue
            k=pal[np.argmin(((pal-m)**2).sum(1))]; out[y,x,:3]=k; out[y,x,3]=255
    # la cara (ojos, nariz, boca): la de la referencia
    return Image.fromarray(out)
