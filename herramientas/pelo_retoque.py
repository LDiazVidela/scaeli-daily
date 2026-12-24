"""Daily 2.43 · retoque de la máscara del pelo (Lorenzo: «en el pelo de la mujer los colores no se ponen correctamente»).
Los brillos del pelo (castaños claros) quedaban fuera de la máscara, o dentro de la de la piel: al teñir el pelo quedaban
puntitos castaños o naranjas sueltos. En cada dibujo con pelo:
  · los huecos chicos (hasta 12 puntos) rodeados de pelo, fuera de la cara, pasan a ser pelo (y dejan de ser piel);
  · en la cabeza, los puntos castaños claros pegados al pelo, fuera de la cara y de la piel, también (dos pasadas).
La cara (la piel de la cabeza con sus agujeros rellenos: ojos, cejas, boca) no se toca nunca.
Correr después de pelo_pantalon.py y pelo_corte_varon.py, antes de piezas.py. Uso: python3 herramientas/pelo_retoque.py"""
import json, numpy as np, os, sys
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import hsv, caja, R, cara_protegida

def cara(F, piel):
    a = F[..., 3] > 0; top, bot = caja(F); H = bot - top; y1 = int(top + H * .25)
    cab = np.zeros_like(a); cab[top:y1] = True; car = piel & cab; lab, k = ndimage.label(car)
    if not k: return np.zeros_like(a)
    sz = ndimage.sum(car, lab, range(1, k + 1)); car = lab == (np.argmax(sz) + 1)
    return ndimage.binary_fill_holes(ndimage.binary_closing(car, iterations=2)) | car

def retocar(F, m, piel, prot, barba=False, prot_b=None):
    a = F[..., 3] > 0; top, bot = caja(F); H = bot - top
    hull = ndimage.binary_dilation(cara(F, piel), iterations=1) | prot
    zona = np.zeros_like(a); zona[top:int(top + H * .62)] = True
    hol = ndimage.binary_fill_holes(m) & ~m & a & ~hull & zona
    lab, n = ndimage.label(hol); add = np.zeros_like(a)
    for i in range(1, n + 1):
        c = lab == i
        if c.sum() <= 12: add |= c
    cabz = np.zeros_like(a); cabz[top:int(top + H * .24)] = True
    h, s, v = hsv(F); claro = a & ~hull & cabz & (h < 50) & (s > .18) & (v < .96) & (v > .25)
    nm = m | add
    for _ in range(2): nm = nm | (ndimage.binary_dilation(nm) & claro & ~(piel & ~add))
    # el pelo largo (debajo de la cabeza): el contorno castaño oscuro de los mechones, pegado a la máscara (una pasada)
    largo = np.zeros_like(a); largo[int(top + H * .12):int(top + H * .62)] = True
    osc = a & ~hull & largo & ~piel & (((h < 46) | (h > 340)) & (s > .25) & (v <= .5))
    nm = nm | (ndimage.binary_dilation(nm & largo) & osc)
    # las orejas: los dos o tres puntos de más afuera de cada lado, pegados a la cara, a la altura de los ojos y la nariz
    cr0 = cara(F, piel); ysc = np.nonzero(cr0.any(1))[0]
    if len(ysc):
        Hc = ysc.max() - ysc.min()
        for y in range(ysc.min() + int(Hc * .45), ysc.min() + int(Hc * .82) + 1):
            xh = np.nonzero(cr0[y])[0]; xa = np.nonzero(a[y])[0]
            if not len(xh) or not len(xa): continue
            for x in list(range(xa.min(), min(xa.min() + 3, xh.min()))) + list(range(max(xa.max() - 2, xh.max() + 1), xa.max() + 1)):
                if 0 < xh.min() - x <= 3 or 0 < x - xh.max() <= 3: nm[y, x] = False
    if barba:   # 2.43: la barba del adulto va del color del pelo (antes quedaba castaña con el pelo rubio)
        cr = cara(F, piel); ys, xs = np.nonzero(cr)
        if len(ys):
            y0, y1 = ys.min() + int((ys.max() - ys.min()) * .45), ys.max() + 3; x0, x1 = xs.min() - 2, xs.max() + 3
            zb = np.zeros_like(a); zb[y0:y1, x0:x1] = True
            br = a & zb & ~piel & ~prot_b & (((h < 46) | (h > 330)) & (s > .2) & (v < .42)) & (F[..., 0] < 120)
            nm = nm | br
    return nm, piel & ~nm

if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json')); tot = 0
    for hj in [k for k in pj if k not in ('extras', 'piezas')]:
        filas = pj[hj].get('pelo')
        if not filas: continue
        Hh = np.array(Image.open(R + hj + '.png').convert('RGBA'))
        M = np.array(Image.open(R + hj + '_pelo.png').convert('L')) > 127; P = np.array(Image.open(R + hj + '_piel.png').convert('L')) > 127
        n0 = int(M.sum())
        C = pj[hj]['combos']; fila = {v['fila']: k for k, v in C.items()}; rb = C.get('base|base'); G = Hh[rb['fila']*128:(rb['fila']+1)*128]; c0 = rb.get('cara', [0, 0])
        for f in filas:
            s = slice(f * 128, f * 128 + 128); cr = C[fila[f]].get('cara', [0, 0])
            prot = cara_protegida(Hh[s], P[s], G, (cr[0]-c0[0], cr[1]-c0[1]))
            m0, p0 = M[s].copy(), P[s].copy(); M[s], P[s] = retocar(Hh[s], M[s], P[s], prot, hj == 'm_adulto', prot & ~(Hh[s][..., :3].max(-1) < 70))
            prot2 = cara_protegida(Hh[s], P[s], G, (cr[0]-c0[0], cr[1]-c0[1])) & ~m0   # lo agregado nunca puede ser cara
            if hj == 'm_adulto': prot2[int(np.nonzero(Hh[s][..., 3].any(1))[0].min() + 21):] = False   # salvo la barba
            M[s] &= ~prot2; P[s] |= prot2 & p0
        Image.fromarray(M).convert('1').save(R + hj + '_pelo.png'); Image.fromarray(P).convert('1').save(R + hj + '_piel.png')
        print(hj, 'pelo +', int(M.sum()) - n0); tot += int(M.sum()) - n0
    print('TOTAL +', tot)
