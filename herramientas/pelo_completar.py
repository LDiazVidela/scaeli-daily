"""2.46 · completa la máscara del pelo de él y de ella (Lorenzo, con pelo rubio: mechones castaños sin teñir al costado del cuello
y huecos en el pelo largo). No toca ningún dibujo: solo la máscara. En cada fila, la máscara crece (6 pasos, a los vecinos) por los
puntos que tienen un color de ese mismo pelo, que no son piel, no son la cara (cara_protegida) y cuyo color no está en la ropa del
dibujo de esa prenda. Va después de pelo_corte_varon.py y antes de pelo_verificar.py."""
import json, sys, os, numpy as np
from collections import Counter
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import cara_protegida, R
pj = json.load(open(R + 'pj.json'))
for h in ('m', 'f'):
    H = np.array(Image.open(R + h + '.png').convert('RGBA')); M = np.array(Image.open(R + h + '_pelo.png').convert('L')) > 127
    Pi = np.array(Image.open(R + h + '_piel.png').convert('L')) > 127
    C = pj[h]['combos']; fila = {v['fila']: k for k, v in C.items()}; rb = C['base|base']; G = H[rb['fila']*128:(rb['fila']+1)*128]; c0 = rb.get('cara', [0, 0])
    tot = 0
    for i in pj[h]['pelo']:
        k = fila[i]; pr = k.split('|')[0]; s = slice(i*128, (i+1)*128)
        F = H[s]; m = M[s].copy(); al = F[..., 3] > 0
        if m.sum() < 20: continue
        cr = C[k].get('cara', [0, 0]); P = cara_protegida(F, Pi[s], G, (cr[0]-c0[0], cr[1]-c0[1]))
        cnt = Counter(map(tuple, F[m & al][:, :3])); palH = {c for c, n in cnt.items() if n >= 2}
        # la ropa de esa prenda: colores del dibujo «prenda|base» fuera de su pelo y de su piel, de la mitad del cuerpo para abajo
        kb = pr + '|base' if pr + '|base' in C else k; jb = C[kb]['fila']; sb = slice(jb*128, (jb+1)*128)
        Fb = H[sb]; zona = np.zeros((128, 128), bool); zona[40:] = True
        ropa = {tuple(c) for c in Fb[zona & (Fb[..., 3] > 0) & ~M[sb] & ~Pi[sb]][:, :3]}
        palH1 = set(cnt)   # en la cabeza (arriba de y=34) alcanza con que el color esté una vez en el pelo: los mechones sueltos del borde
        # la piel de la cara (mejillas, frente baja): un punto marcado como piel con un color del pelo y que no es de la cara es pelo
        caraP = {tuple(c) for c in F[14:30, 54:74][Pi[s][14:30, 54:74] & al[14:30, 54:74]][:, :3]}
        Y = np.arange(128)[:, None]
        colp = np.array([[ (tuple(F[y, x, :3]) in (palH1 if y < 50 else palH)) and tuple(F[y, x, :3]) not in ropa for x in range(128)] for y in range(128)])
        enpiel = Pi[s] & np.array([[tuple(F[y, x, :3]) not in caraP for x in range(128)] for y in range(128)])
        cand = al & ~m & (~Pi[s] | enpiel) & ~P & colp
        cand[72:] = False
        for _ in range(6):
            g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
            nuevo = g & cand & ~m
            if not nuevo.any(): break
            m |= nuevo
        # huecos cerrados del pelo arriba de la frente (un brillo con color de piel en el dibujo): son pelo
        from scipy import ndimage
        top = np.zeros((128, 128), bool); top[:16] = True
        hueco = ndimage.binary_fill_holes(m) & ~m & top & al & ~P
        m |= hueco
        tot += int((m & ~M[s]).sum()); Pi[s] &= ~(m & ~M[s]); M[s] = m
    Image.fromarray(M).convert('1').save(R + h + '_pelo.png'); Image.fromarray(Pi).convert('1').save(R + h + '_piel.png'); print(h, 'puntos de pelo agregados a la máscara', tot)
