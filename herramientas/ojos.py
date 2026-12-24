"""Daily 2.43 · color de ojos (Lorenzo: «que no se le cambie el ojo de color… no tenemos opción de ojos de distinto color, estaría
bueno agregarlo, más con las chicas»). Marca el iris de cada dibujo con cara: en la cara (la piel de la cabeza con sus agujeros
rellenos), en la franja de los ojos (las filas del blanco de los ojos, una más arriba y una más abajo), los puntos que no son piel,
ni blancos, ni casi negros (el contorno y las pestañas). Escribe {hoja}_ojos.png (blanco = iris) y en pj.json, por hoja, «ojos»
(las filas que lo tienen) y «luzOjos» (rango de luz). La app los tiñe como el pelo (js/personaje.js, RAMPAS_OJOS).
Uso: python3 herramientas/ojos.py [--ver]"""
import json, sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import hsv, caja, R
from pelo_retoque import cara

def iris(F, piel):
    a = F[..., 3] > 0; hull = cara(F, piel)
    if not hull.any(): return np.zeros_like(a)
    h, s, v = hsv(F); L = F[..., :3].astype(float) @ [.299, .587, .114]
    blanco = hull & a & (L > 200) & (s < .2)
    if blanco.sum() < 2:   # caras chicas (los niños): el blanco del ojo queda en el borde de la cara
        hull = ndimage.binary_dilation(hull, iterations=2) & a; blanco = hull & a & (L > 200) & (s < .2)
    ys, xs = np.nonzero(blanco)
    if len(ys) < 2: return np.zeros_like(a)
    ym = int(np.median(ys[ys <= ys.min() + 3])); ok = np.abs(ys - ym) <= 2; ys, xs = ys[ok], xs[ok]   # los dos ojos (no los dientes)
    blanco = np.zeros_like(a); blanco[ys, xs] = True
    y0, y1 = ys.min() - 1, ys.max() + 1; x0, x1 = xs.min() - 2, xs.max() + 2
    band = np.zeros_like(a); band[y0:y1 + 1, x0:x1 + 1] = True
    m = band & hull & a & ~piel & (L > 38) & ~blanco & ~((L > 185) & (s < .25))
    # solo lo que está pegado al blanco del ojo (el iris toca el blanco)
    lab, n = ndimage.label(m | blanco); keep = np.zeros_like(a)
    for i in range(1, n + 1):
        c = lab == i
        if (c & blanco).any() and (c & m).sum() <= 8: keep |= c & m   # el marco de los anteojos no
    keep &= ndimage.binary_dilation(blanco, structure=np.ones((3, 3)), iterations=2)
    return keep

if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json')); ver = '--ver' in sys.argv; caps = []
    for hj in [k for k in pj if k not in ('extras', 'piezas')]:
        H = np.array(Image.open(R + hj + '.png').convert('RGBA')); P = np.array(Image.open(R + hj + '_piel.png').convert('L')) > 127
        M = np.zeros(H.shape[:2], bool); filas = []
        C = pj[hj]['combos']; rb = C['base|base']; fb = rb['fila']; Gb = H[fb * 128:fb * 128 + 128]; mb = iris(Gb, P[fb * 128:fb * 128 + 128]); c0 = rb.get('cara', [0, 0])
        for k, v in C.items():
            f = v['fila']; s = slice(f * 128, f * 128 + 128); m = iris(H[s], P[s])
            if not m.any() and mb.any():   # si no se encontró, el de base|base corrido, donde el dibujo es igual
                dx, dy = v.get('cara', [0, 0])[0] - c0[0], v.get('cara', [0, 0])[1] - c0[1]; m2 = np.roll(np.roll(mb, dy, 0), dx, 1)
                G2 = np.roll(np.roll(Gb, dy, 0), dx, 1); igual = (np.abs(H[s][..., :3].astype(int) - G2[..., :3].astype(int)).sum(-1) <= 18)
                m = m2 & igual
            if m.any(): M[s] = m; filas.append(f)
            if ver and k.startswith('base|'):
                a = H[s][6:36, 40:88].copy(); b = a.copy(); b[m[6:36, 40:88]] = [0, 255, 0, 255]; caps.append(np.concatenate([a, b], 0))
        if hj.endswith('mayor'): M[:] = False; filas = []   # los mayores (anteojos, canas): sin color de ojos
        c = H[..., :3][M].astype(float); L = c @ [.299, .587, .114] if len(c) else np.array([0, 1])
        pj[hj]['ojos'] = sorted(filas); pj[hj]['luzOjos'] = [round(float(np.percentile(L, 2)), 1), round(float(np.percentile(L, 98)), 1)]
        Image.fromarray(M).convert('1').save(R + hj + '_ojos.png')
        print(hj, 'filas con ojos', len(filas), 'de', len(pj[hj]['combos']), 'puntos por fila', round(M.sum() / max(1, len(filas)), 1))
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if ver and caps:
        W = np.concatenate([np.concatenate(caps[i:i + 10], 1) for i in range(0, len(caps) - len(caps) % 10, 10)] or [np.concatenate(caps, 1)], 0)
        bg = np.full(W.shape, [60, 60, 70, 255]); al = W[..., 3:4] / 255
        Image.fromarray((W[..., :3] * al + bg[..., :3] * (1 - al)).astype(np.uint8)).resize((W.shape[1] * 4, W.shape[0] * 4), 0).save('/tmp/rd/ojos.png')
