"""Convierte las bajadas de Gemini (Descargas/scaeli_<sx>_<prenda>_<peinado>.png) a 128x128 y arma una hoja de control:
fuente PixelLab | lo de ahora en la app | Gemini."""
import sys,json,glob,os,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image
from gemini_a_px import a_px
R='assets/personaje/'; pj=json.load(open(R+'pj.json'))
SAL='herramientas/gemini_peinados/'
def hair_pal(sx,pe):
    H=np.array(Image.open(R+sx+'.png').convert('RGBA')); M=np.array(Image.open(R+sx+'_pelo.png').convert('L'))
    g=pj[sx]['combos']['base|'+pe]['fila']; row=H[g*128:g*128+128]; return row[(M[g*128:g*128+128]>=128)&(row[...,3]>0)][:,:3]
def uno(f):
    n=os.path.basename(f)[len('scaeli_'):-4]; sx,rest=n.split('_',1); pe=rest.rsplit('_',1)[1]; pr=rest.rsplit('_',1)[0]
    src=Image.open('/home/claude/gem_src/%s_%s.png'%(sx,pr)).resize((128,128),0).convert('RGBA'); a=np.array(src); a[(a[...,0]==255)&(a[...,1]==0)&(a[...,2]==255)]=0; src=Image.fromarray(a)
    out=a_px(f,src,hair_pal(sx,pe)); out.save(SAL+'%s_%s_%s.png'%(sx,pr,pe)); return sx,pr.replace('_',':'),pe,src,out
if __name__=='__main__':
    fs=sorted(sys.argv[1:]); H={}
    tiles=[]
    for f in fs:
        sx,pr,pe,src,out=uno(f)
        if sx not in H: H[sx]=Image.open(R+sx+'.png').convert('RGBA')
        k=pr+'|'+pe; g=pj[sx]['combos'][k]['fila'] if k in pj[sx]['combos'] else None
        now=H[sx].crop((0,g*128,128,g*128+128)) if g is not None else Image.new('RGBA',(128,128))
        tiles.append((src,now,out))
    W=Image.new('RGBA',(len(tiles)*3*64+len(tiles)*8,72),(30,30,38,255))
    for i,(a,b,c) in enumerate(tiles):
        for j,im in enumerate((a,b,c)): W.alpha_composite(im.crop((32,0,96,64)),(i*(3*64+8)+j*64,4))
    W.resize((W.width*3,W.height*3),0).save('/tmp/rd/gemver.png')
