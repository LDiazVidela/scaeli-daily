# 2.14 · rearma un dibujo de PixelLab desde una captura ampliada (PNG del zoom del navegador) tomando el centro de cada bloque
# y llevándolo al color más cercano de la paleta exacta del dibujo (leída en la página). Uso: captura paleta.txt W H salida.png [fila0]
import sys
from PIL import Image
cap,palf,W,H,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
pal=[tuple(int(h[i:i+2],16) for i in (0,2,4)) for h in open(palf).read().strip().split(',')]
C=Image.open(cap).convert('RGB'); bx=C.width/W; by=C.height/H
im=Image.new('RGB',(W,H)); A='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; peor=0; idx=[]
for y in range(H):
  fila=[]
  for x in range(W):
    p=C.getpixel((int((x+.5)*bx),int((y+.5)*by)))
    d,k=min((sum((a-b)**2 for a,b in zip(p,q)),k) for k,q in enumerate(pal)); peor=max(peor,d); im.putpixel((x,y),pal[k]); fila.append(k)
  idx.append(fila)
im.save(out)
def rle(f):
  t=[A[k] if k<52 else '!'+A[k-52] for k in f]; s='';i=0
  while i<len(t):
    j=i
    while j<len(t) and t[j]==t[i]: j+=1
    s+=(str(j-i) if j-i>1 else '')+t[i]; i=j
  return s
print('peor distancia',peor)
if len(sys.argv)>6: print('fila 0 igual:',rle(idx[0])==sys.argv[6])
