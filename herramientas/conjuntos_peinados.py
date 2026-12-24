"""Daily 2.43 · todos los peinados en los conjuntos de ella (Lorenzo: «la pastora tiene eso atrás»; «cuando le cambiás el corte de
pelo le queda como un mechón castaño atrás siempre»).
  1) La pastora tenía detrás del cuello un cuello azul que había quedado del dibujo viejo (cuando tenía cayado): se saca todo lo azulado
     que asoma arriba de la capa (que no es piel ni pelo).
  2) Los conjuntos de ella (pastora, elegante, verano, monaguilla, navideña, peregrina…) tenían solo tres peinados; al elegir carré,
     trenza o flequillo se veía la colita. Se arman los que faltan como la ropa por piezas: el conjunto sin la colita (lo que tapaba
     se completa con el otro lado, en espejo sobre el eje del cuerpo) + la cabeza del peinado (base|peinado, del cuello para arriba)
     + su pelo largo (la máscara del pelo, debajo del cuello).
Escribe assets/personaje/f.png y pj.json. Correr antes de las máscaras (piel_mascara.py → … → piezas.py).
Uso: python3 herramientas/conjuntos_peinados.py"""
import json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import R, hsv

VELO = ('consagrada', 'caridad', 'dominica', 'carmelita')
LAICAS = ('base', 'remera', 'buzo', 'pollera', 'deportiva', 'camisa')
PEINADOS = ['suelto', 'corto', 'ondas', 'trenza', 'flequillo']

def es_piel(F):
    r, g, b, a = [F[..., k].astype(int) for k in range(4)]; return (a > 0) & (r > 140) & (r > g) & (g > b) & (r - b > 60)

def hoja(pj, hj):
    C = pj[hj]['combos']
    H = np.array(Image.open(R + hj + '.png').convert('RGBA')); M = np.array(Image.open(R + hj + '_pelo.png').convert('L')) > 127
    fila = lambda k: H[C[k]['fila'] * 128:(C[k]['fila'] + 1) * 128]
    B = fila('base|base'); ys = np.nonzero(B[..., 3].any(1))[0]; corte = int(ys.min() + (ys.max() - ys.min()) * .205)
    xs = np.nonzero(B[90, :, 3] > 0)[0]; eje = (xs.min() + xs.max()) / 2
    zc = M[C['base|base']['fila'] * 128:][:128].copy(); zc[:corte] = False; zona = ndimage.binary_dilation(zc, iterations=3)
    # 1) la pastora: lo azulado arriba de la capa
    n = 0
    for k, v in C.items():
        if not k.startswith('pastor|') or hj != 'f': continue
        F = H[v['fila'] * 128:(v['fila'] + 1) * 128]; m = M[v['fila'] * 128:(v['fila'] + 1) * 128]
        cap = [y for y in range(corte, 60) if (F[y, :, 3] > 0).sum() >= 40][0]   # la primera fila ancha: la capa
        c = F[..., :3].astype(int); az = (F[..., 3] > 0) & (c[..., 2] > c[..., 0] + 6) & ~es_piel(F) & ~m
        az[:corte - 4] = False; az[cap:] = False
        lab, k2 = ndimage.label(ndimage.binary_dilation(az, iterations=1) & (F[..., 3] > 0) & ~es_piel(F) & ~m)
        sacar = np.zeros_like(az)
        for i in range(1, k2 + 1):
            if (lab == i).sum() <= 60 and ((lab == i) & az).sum() >= 3: sacar |= lab == i
        sacar[cap:] = False; F[sacar] = 0; n += int(sacar.sum())
        # los copitos del vellón que estaban sobre ese cuello quedaban sueltos: lo que no toca la capa ni la cabeza (4-vecinos), afuera
        resto = ndimage.binary_dilation(sacar, iterations=2) & (F[..., 3] > 0) & ~es_piel(F) & ~m; resto[cap:] = False
        lab, k3 = ndimage.label(F[..., 3] > 0)
        prin = lab == (np.argmax(ndimage.sum(F[..., 3] > 0, lab, range(1, k3 + 1))) + 1)
        F[resto] = 0; lab, k3 = ndimage.label(F[..., 3] > 0); sz = ndimage.sum(F[..., 3] > 0, lab, range(1, k3 + 1))
        for i, z in enumerate(sz, 1):
            if z < 25: F[lab == i] = 0
    print('pastora: puntos azules sacados', n)
    # 2) los peinados que faltan en los conjuntos
    prendas = sorted({k.split('|')[0] for k in C if k.split('|')[1] == 'base'})
    nuevas = []
    for pr in prendas:
        t = pr.split(':')[0]
        if t in VELO: continue
        Z = pj.get('piezas', {}).get(hj[0], {}).get('arriba', {})
        if (pr in Z or t in Z) and t != 'base': continue   # con ropa por piezas el peinado sale solo (la cabeza de base|peinado)
        for pe in sorted({k.split('|')[1] for k in C if k.startswith('base|')} - {'base'}):
            if pr + '|' + pe in C or 'base|' + pe not in C: continue
            F = fila(pr + '|base').copy(); fb = C[pr + '|base']['fila']; m0 = M[fb * 128:(fb + 1) * 128].copy(); m0[:corte] = False
            h, s, v = hsv(F); cast = (h < 46) & (s > .3) & (v < .66) & (v > .08)
            hp = (m0 | (zona & cast & ~es_piel(F))) & (F[..., 3] > 0); hp[:corte] = False
            for y, x in zip(*np.nonzero(hp)):
                xm = int(round(2 * eje - x))
                if 0 <= xm < 128 and F[y, xm, 3] and not hp[y, xm]: F[y, x] = F[y, xm]
                else: F[y, x] = 0
            G = fila('base|' + pe); fg = C['base|' + pe]['fila']; mg = M[fg * 128:(fg + 1) * 128]
            F[:corte] = G[:corte]
            largo = mg & (G[..., 3] > 0); largo[:corte] = False; F[largo] = G[largo]
            lab, k2 = ndimage.label(F[..., 3] > 0)   # restos sueltos
            if k2 > 1:
                sz = ndimage.sum(F[..., 3] > 0, lab, range(1, k2 + 1))
                for i, z in enumerate(sz, 1):
                    if z < 25: F[lab == i] = 0
            nuevas.append((pr + '|' + pe, F, C['base|' + pe].get('cara')))
    filas = H.shape[0] // 128
    if nuevas:
        H = np.concatenate([H] + [F for _, F, _ in nuevas], 0)
        for i, (k, _, cara) in enumerate(nuevas):
            C[k] = {'fila': filas + i, 'dibujo': 'armado_2_43'}
            if cara: C[k]['cara'] = cara
    Image.fromarray(H.astype(np.uint8)).save(R + hj + '.png')
    print(hj, 'conjuntos con peinados nuevos', len(nuevas), sorted({k.split('|')[0] for k, _, _ in nuevas}))

if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json'))
    for hj in ('f', 'm', 'f_jadulto', 'm_jadulto'): hoja(pj, hj)
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
