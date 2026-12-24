"""Daily 2.43 · anteojos nuevos (Lorenzo: «los anteojos son muy feos»). Los de PixelLab eran gruesos y con los vidrios blancos,
que tapaban los ojos. Ahora son de marco fino (un punto), con las esquinas redondeadas, el puente y las patillas, y los vidrios
transparentes: se ven los ojos (y su color). Se dibujan alrededor de los ojos del joven y la joven (el blanco y el iris de base|base)
y reemplazan sus celdas de «anteojos» en assets/personaje/extras.png (la app los pone donde la cara está a la vista).
Uso: python3 herramientas/anteojos.py"""
import json, os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ojos import iris
from pelo_pantalon import R
MARCO = (43, 33, 30, 255); BRILLO = (122, 106, 98, 255)

def ojos_cajas(F, piel):
    from scipy import ndimage
    L = F[..., :3].astype(float) @ [.299, .587, .114]; s = F[..., :3].max(-1) - F[..., :3].min(-1)
    m = iris(F, piel); ys, xs = np.nonzero(m)
    blanco = (L > 200) & (s < 60) & (F[..., 3] > 0)
    zona = np.zeros_like(m); zona[ys.min() - 2:ys.max() + 3, xs.min() - 3:xs.max() + 4] = True
    ojo = (m | blanco) & zona; lab, n = ndimage.label(ndimage.binary_dilation(ojo, iterations=1))
    cajas = []
    for i in range(1, n + 1):
        yy, xx = np.nonzero((lab == i) & ojo)
        if len(yy): cajas.append((yy.min(), yy.max(), xx.min(), xx.max()))
    return sorted(cajas, key=lambda c: c[2])[:2]

def dibujar(cajas):
    A = np.zeros((128, 128, 4), np.uint8); y0 = min(c[0] for c in cajas) - 1; y1 = max(c[1] for c in cajas) + 1
    for (_, _, x0, x1) in cajas:
        x0 -= 1; x1 += 1
        for x in range(x0 + 1, x1): A[y0, x] = MARCO; A[y1, x] = MARCO
        for y in range(y0 + 1, y1): A[y, x0] = MARCO; A[y, x1] = MARCO
        A[y0, x0 + 1] = BRILLO
    (l, r) = cajas; xa = l[3] + 2; xb = r[2] - 2
    for x in range(xa, xb + 1): A[y0 + 1, x] = MARCO   # el puente
    A[y0 + 1, l[2] - 2] = MARCO; A[y0 + 1, r[3] + 2] = MARCO   # las patillas
    return A

if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json')); ex = pj['extras']; X0, Y0, N = ex['caja']
    E = np.array(Image.open(R + 'extras.png').convert('RGBA'))
    for sx in 'mf':
        H = np.array(Image.open(R + sx + '.png').convert('RGBA')); P = np.array(Image.open(R + sx + '_piel.png').convert('L')) > 127
        f = pj[sx]['combos']['base|base']['fila']; F = H[f * 128:f * 128 + 128]; cj = ojos_cajas(F, P[f * 128:f * 128 + 128])
        assert len(cj) == 2, (sx, cj)
        A = dibujar(cj); celda = ex[sx]['cara']['anteojos']
        C = A[Y0:Y0 + N, X0:X0 + N]; Mk = np.zeros((N, N, 4), np.uint8); Mk[..., 3] = 255
        E[celda * N:(celda + 1) * N, 0:N] = C; E[celda * N:(celda + 1) * N, N:2 * N] = Mk
        print(sx, 'ojos', cj, 'puntos', int((C[..., 3] > 0).sum()))
    Image.fromarray(E).save(R + 'extras.png')
