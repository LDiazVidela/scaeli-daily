# 2.15 · arma un dibujo de PixelLab desde su RLE (letras = índice de la paleta, 'a' = transparente). Uso: rle.txt paleta.txt salida.png
import sys,re
from PIL import Image
L='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%*+-@^~_/.:?<>()[]{}'
pal=open(sys.argv[2]).read().split(); im=Image.new('RGBA',(128,128),(0,0,0,0))
for y,r in enumerate(open(sys.argv[1]).read().strip().split(',')):
    x=0
    for c,n in re.findall(r'([^\d,])(\d+)',r):
        k=L.index(c)
        if k: col=pal[k]; v=tuple(int(col[i:i+2],16) for i in (0,2,4))+(255,)
        for _ in range(int(n)):
            if k: im.putpixel((x,y),v)
            x+=1
im.save(sys.argv[3])
