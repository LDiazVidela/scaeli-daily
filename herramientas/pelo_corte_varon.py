# 2.14 · en las máscaras de pelo del varón (m, m_adulto) se borra todo lo que está debajo de la línea de la oreja (y >= 25 del cuadro):
# ahí la máscara de 2.13 tomaba la boca, la sombra del cuello y el cuello de la camisa oscura, y con pelo rubio parecía una barba amarilla.
# El pelo de varón más largo (lacio) llega hasta y = 24. Correr después de herramientas/pelo_pantalon.py.
from PIL import Image
for h in ['m','m_jadulto','m_adulto']:
    p='assets/personaje/%s_pelo.png'%h; M=Image.open(p); W,H=M.size; px=M.load(); n=0
    for r in range(H//128):
        for y in range(25,128):
            for x in range(W):
                v=px[x,r*128+y]
                if (v[0] if isinstance(v,tuple) else v)>=128:
                    px[x,r*128+y]=(0,)*len(v) if isinstance(v,tuple) else 0; n+=1
    M.save(p); print(h,'puntos borrados',n)
