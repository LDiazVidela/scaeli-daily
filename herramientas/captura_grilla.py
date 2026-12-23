"""2.34 · rearma dibujos de PixelLab desde una captura del navegador (PNG, sin pérdida) de una grilla dibujada sobre magenta.
Uso: captura_grilla.py captura.png W H cols nombres(coma) carpeta [--fondo]
Toma el centro de cada bloque; el magenta puro pasa a transparente (salvo con --fondo, para fondos opacos)."""
import sys, os, numpy as np
from PIL import Image
cap,W,H,cols,noms,dest=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(','),sys.argv[6]
opaco='--fondo' in sys.argv
C=np.array(Image.open(cap).convert('RGB')); rows=(len(noms)+cols-1)//cols
s=C.shape[1]/(W*cols)
for j,n in enumerate(noms):
    if not n: continue
    ox=(j%cols)*W; oy=(j//cols)*H
    xs=((ox+np.arange(W)+.5)*s).astype(int); ys=((oy+np.arange(H)+.5)*s).astype(int)
    P=C[ys][:,xs]
    a=np.full((H,W),255,np.uint8)
    if not opaco: a[(P[...,0]>245)&(P[...,1]<12)&(P[...,2]>245)]=0
    Image.fromarray(np.dstack([P,a])).save(os.path.join(dest,n+'.png'))
    print(n, len(np.unique(P.reshape(-1,3),axis=0)),'colores')
