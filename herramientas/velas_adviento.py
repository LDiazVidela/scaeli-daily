# 2.14 · velas de Adviento en pixel art a partir de assets/vela.png: moradas y rosa, encendidas y apagadas
from PIL import Image
src=Image.open('assets/vela.png').convert('RGBA'); W,H=src.size
CERA=[(255,246,226),(244,230,200),(222,200,162),(186,160,120),(255,255,240)]
RAMPAS={'morada':[(178,140,222),(150,108,200),(118,78,168),(82,50,124),(196,166,234)],
        'rosa':[(252,196,222),(238,164,200),(212,128,170),(160,86,124),(255,214,232)]}
FLAMA={(255,236,140),(255,196,70),(240,124,40),(190,70,30),(255,214,110)}
def cera_top():
  for y in range(H):
    for x in range(W):
      p=src.getpixel((x,y))
      if p[3]==255 and p[:3] in CERA[:4]: return y
  return 0
T=cera_top()
for color,R in RAMPAS.items():
  for on in (1,0):
    im=Image.new('RGBA',(W,H))
    for y in range(H):
      for x in range(W):
        p=src.getpixel((x,y))
        if p[3]==0: continue
        rgb=p[:3]
        if not on:
          if p[3]<255: continue                      # el resplandor
          if y<T and (rgb in FLAMA or rgb==(255,255,240)): continue   # la llama
        if rgb in CERA and (y>=T or rgb!=(255,255,240)): rgb=R[CERA.index(rgb)]
        im.putpixel((x,y),rgb+(p[3],))
    if not on:   # el pabilo
      xs=[x for x in range(W) if src.getpixel((x,T))[3]==255]; cx=(min(xs)+max(xs))//2
      for y in (T-2,T-1): im.putpixel((cx,y),(60,40,30,255))
    im.save('assets/vela_%s%s.png'%(color,'' if on else '_off'))
print('cera desde',T)
