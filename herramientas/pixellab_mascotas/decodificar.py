# Rearma un PNG desde el texto de PixelLab (paleta + filas comprimidas). Uso: python3 decodificar.py perro1.txt perro.png
import sys,re
from PIL import Image
A='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-/:;<=>?@^_~(){}[]|'
def dec(txt,out,esc=8):
    L=txt.strip('\n').split('\n'); w=int(L[0].split()[0][1:]); h=int(L[0].split()[1][1:])
    pal=[tuple(int(c[i:i+2],16) for i in (0,2,4)) for c in L[1].split()[1:]]
    im=Image.new('RGBA',(w,h),(0,0,0,0)); rows=L[2:]
    assert len(rows)==h,(len(rows),h)
    for y,r in enumerate(rows):
        x=0
        for ch,n in re.findall(r'([^0-9])(\d*)',r):
            n=int(n) if n else 1
            for _ in range(n):
                if ch!='.': im.putpixel((x,y),pal[A.index(ch)]+(255,))
                x+=1
        assert x==w,(y,x)
    im.save(out); 
    big=Image.new('RGBA',(w*esc,h*esc),(40,40,48,255)); big.alpha_composite(im.resize((w*esc,h*esc),Image.NEAREST)); big.save(out.replace('.png','_x.png'))
if __name__=='__main__': dec(open(sys.argv[1]).read(),sys.argv[2])
