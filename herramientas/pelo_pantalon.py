"""Daily 2.13 · máscaras del pelo y del pantalón del personaje (para los colores de pelo y de pantalón de Scaeli+).
Como la piel (piel_mascara.py): para cada dibujo de assets/personaje/{hoja}.png marca
  · el pelo: los puntos castaños (no piel) unidos a la parte de arriba de la cabeza; si hay barba unida a las patillas, también;
  · el pantalón: los puntos de jean (azules) de la cintura para abajo, en las prendas que llevan jean.
Escribe {hoja}_pelo.png y {hoja}_pant.png (blanco = se tiñe) y en pj.json, por hoja: «pelo» y «pant» = filas que los tienen,
«luzPelo» y «luzPant» = rango de luz (percentiles 2 y 98) para la rampa de color. La app tiñe según la luz de cada punto (js/personaje.js).
Las hojas de la edad mayor no tienen pelo para teñir (es canoso). Uso: python3 herramientas/pelo_pantalon.py
"""
import os, json, numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'personaje') + '/'
SIN_PANT = ('moderna', 'elegante', 'navidena', 'abrigo', 'peregrino', 'verano', 'scout','gaucho','monaguillo','colegio','pastor','campo','alpargatas','zuecos', 'pollera', 'vestido', 'jardinero', 'sotana', 'clergyman', 'consagrada', 'caridad', 'dominica', 'carmelita', 'guardapolvo', 'deportiva')
VELO = ('consagrada', 'caridad', 'dominica', 'carmelita')
def hsv(F):
    c = F[..., :3].astype(float) / 255; mx = c.max(-1); mn = c.min(-1); d = mx - mn + 1e-9
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-9), mx
def caja(F):
    ys, xs = np.nonzero(F[..., 3] > 0); return ys.min(), ys.max()
def pelo(F, piel, corte=.19, crecer=True):
    """la cabeza menos la cara: la cara es la piel de la cabeza con los agujeros rellenos (ojos, cejas, boca); lo que queda de la
    cabeza (sin piel) es pelo. Debajo del mentón, el pelo largo sigue por los costados: puntos castaños pegados al pelo de arriba."""
    a = F[..., 3] > 0; top, bot = caja(F); H = bot - top; y1 = int(top + H * corte)
    cab = np.zeros_like(a); cab[top:y1] = True
    car = piel & cab; lab, k = ndimage.label(car)
    if not k: return np.zeros_like(a)
    sz = ndimage.sum(car, lab, range(1, k + 1)); car = lab == (np.argmax(sz) + 1)
    car = ndimage.binary_fill_holes(ndimage.binary_closing(car, iterations=2)) | car
    ys, xs = np.nonzero(car); x0, x1 = xs.min(), xs.max()
    m = a & cab & ~car & ~piel
    m[:, :max(0, x0 - 14)] = False; m[:, x1 + 15:] = False
    h, s_, v = hsv(F)
    cast = a & ~piel & ((h < 46) & (s_ > .3) & (v < .66) & (v > .1) | (h > 255) & (h < 330) & (s_ > .12) & (v < .5)); cast[int(top + H * .58):] = False
    cast[:, :max(0, x0 - 16)] = False; cast[:, x1 + 17:] = False
    for _ in range(40 if crecer else 0):
        n = m | (ndimage.binary_dilation(m) & cast)
        if (n == m).all(): break
        m = n
    return m
def cara_protegida(F, piel, G, d=(0, 0)):
    """2.39 (Lorenzo: «cuando cambio el color de pelo, un píxel del ojo izquierdo también cambia… que ningún píxel de ojos, cejas
    o cara cambie»): la máscara del pelo, al crecer por los puntos castaños, se metía en las cejas y el contorno de los ojos.
    Se protege la cara: dentro del ancho de la cara (la piel de la cabeza, con unas filas de margen arriba y abajo), los puntos
    que no son piel y son iguales al dibujo de referencia del mismo personaje (base|base, corrido lo que se corre la cara) son
    ojos, cejas, nariz o boca. Un flequillo no es igual a la referencia: ese sí se tiñe."""
    a = F[..., 3] > 0; top, bot = caja(F); H = bot - top; y1 = int(top + H * .25)
    cab = np.zeros_like(a); cab[top:y1] = True
    car = piel & cab; lab, k = ndimage.label(car)
    prot = np.zeros_like(a)
    if not k: return prot
    sz = ndimage.sum(car, lab, range(1, k + 1)); car = lab == (np.argmax(sz) + 1)
    car = ndimage.binary_fill_holes(ndimage.binary_closing(car, iterations=2)) | car
    ys = np.nonzero(car.any(1))[0]; c0, c1 = ys.min(), ys.max()
    dx, dy = d; Gs = np.zeros_like(G)
    sy0, sy1 = max(0, dy), min(128, 128 + dy); sx0, sx1 = max(0, dx), min(128, 128 + dx)
    Gs[sy0:sy1, sx0:sx1] = G[sy0 - dy:sy1 - dy, sx0 - dx:sx1 - dx]
    igual = (np.abs(F[..., :3].astype(int) - Gs[..., :3].astype(int)).sum(-1) <= 18) & (Gs[..., 3] > 0)
    for y in range(max(0, c0 - 3), min(128, c1 + 2)):
        filas = [r for r in range(y - 4, y + 5) if c0 <= r <= c1 and car[r].any()]
        if not filas: continue
        x0 = min(np.nonzero(car[r])[0].min() for r in filas); x1 = max(np.nonzero(car[r])[0].max() for r in filas)
        prot[y, x0:x1 + 1] = (a & ~piel & igual)[y, x0:x1 + 1]
    # solo lo que está dentro de la cara o pegado a sus huecos (ojos, cejas, boca): el pelo de la frente del mismo dibujo se tiñe
    hueco = car & ~piel
    return prot & (ndimage.binary_dilation(hueco, iterations=2) | car)
def pant(F, desde=None):
    a = F[..., 3] > 0; h, s, v = hsv(F); top, bot = caja(F); H = bot - top
    azul = a & (h > 190) & (h < 285) & (s > .12) & (v < .8)
    azul[:desde if desde is not None else int(top + H * .46)] = False; azul[int(bot - H * .055):] = False
    lab, k = ndimage.label(azul, structure=np.ones((3, 3)))
    if not k: return azul
    sz = ndimage.sum(azul, lab, range(1, k + 1)); m = np.isin(lab, [j + 1 for j, z in enumerate(sz) if z >= 30])
    # las costuras y sombras oscuras del jean dentro del pantalón
    osc = a & ((v < .35) & ((h > 190) & (h < 260) | (s < .25)) | (v < .55) & (h > 190) & (h < 285)); osc[:desde if desde is not None else int(top + H * .46)] = False; osc[int(bot - H * .075):] = False
    for _ in range(6): m = m | (ndimage.binary_dilation(m) & osc)
    # los claros del jean gastado que quedan adentro del pantalón
    claro = a & (h > 180) & (h < 262) & (s > .06); claro[:desde if desde is not None else int(top + H * .46)] = False
    for _ in range(3): m = m | (ndimage.binary_dilation(m) & claro & ~azul & (v >= .8))
    return m
if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json'))
    for sx in [k for k in pj if k != 'extras']:
        if not os.path.exists(R + sx + '.png'): continue
        Hj = np.array(Image.open(R + sx + '.png').convert('RGBA')); n = Hj.shape[0] // 128
        Pi = np.array(Image.open(R + sx + '_piel.png').convert('L')) > 127 if os.path.exists(R + sx + '_piel.png') else np.zeros(Hj.shape[:2], bool)
        MP = np.zeros(Hj.shape[:2], bool); MJ = np.zeros(Hj.shape[:2], bool); fp, fj = [], []
        prenda = {v['fila']: k.split('|')[0].split(':')[0] for k, v in pj[sx]['combos'].items()}
        # el borde de abajo de la remera o el buzo, medido en el de color gris (que no se confunde con el jean)
        desde = {}
        for k, v in pj[sx]['combos'].items():
            pr, pe = k.split('|')
            if ':' in pr and pr.endswith(':gris'):
                F = Hj[v['fila']*128:(v['fila']+1)*128]; m = pant(F)
                if m.sum() >= 150: desde[(pr.split(':')[0], pe)] = int(np.nonzero(m.any(1))[0].min())
        combo_de = {v['fila']: k for k, v in pj[sx]['combos'].items()}
        for i in range(n):
            if i not in prenda: continue
            F = Hj[i*128:(i+1)*128]
            if not sx.endswith('mayor') and prenda[i] not in VELO:
                # el pelo es el mismo en todas las prendas del mismo peinado: se calcula en «base|peinado» y en las demás
                # se toman los puntos que son iguales a ese dibujo (así la capucha del buzo no se confunde con pelo)
                pe = combo_de[i].split('|')[1]; rf = pj[sx]['combos'].get('base|' + pe)
                if rf and rf['fila'] != i:
                    G = Hj[rf['fila']*128:(rf['fila']+1)*128]
                    mr = pelo(G, Pi[rf['fila']*128:(rf['fila']+1)*128]); m = mr & (np.abs(F.astype(int) - G.astype(int)).sum(-1) <= 24)
                    if m.sum() < .9 * mr.sum(): m = pelo(F, Pi[i*128:(i+1)*128], crecer=prenda[i] != 'buzo')   # dibujo distinto: se calcula en el mismo
                else:
                    m = pelo(F, Pi[i*128:(i+1)*128])
                # 2.39: ningún punto de la cara (ojos, cejas, nariz, boca) entra en la máscara del pelo
                rb = pj[sx]['combos'].get('base|base') or pj[sx]['combos'].get(combo_de[i])
                cr = pj[sx]['combos'][combo_de[i]].get('cara', [0, 0]); c0 = rb.get('cara', [0, 0])
                G = Hj[rb['fila']*128:(rb['fila']+1)*128]
                m = m & ~cara_protegida(F, Pi[i*128:(i+1)*128], G, (cr[0] - c0[0], cr[1] - c0[1]))
                if sx.startswith('m') and prenda[i] == 'buzo': m[23:] = False   # 2.39: el borde de la capucha, a la altura de la mandíbula, no es pelo
                if m.sum() >= 40: MP[i*128:(i+1)*128] = m; fp.append(i)
            if prenda[i] not in SIN_PANT and True:
                k = combo_de[i].split('|'); t = k[0].split(':')[0]
                m = pant(F, (68 if sx == 'm' else 64) if t == 'mision' else int(caja(F)[0] + (caja(F)[1] - caja(F)[0]) * .575) if t == 'buzo' else desde.get((t, k[1])) if ':' in k[0] and not k[0].endswith(':gris') else None)
                if m.sum() >= 150: MJ[i*128:(i+1)*128] = m; fj.append(i)
        for nom, M, filas, k in (('pelo', MP, fp, 'luzPelo'), ('pant', MJ, fj, 'luzPant')):
            if filas:
                Image.fromarray((M * 255).astype(np.uint8), 'L').convert('1').save(R + sx + '_' + nom + '.png', optimize=True)
                c = Hj[..., :3][M].astype(float); L = 0.299*c[:, 0] + 0.587*c[:, 1] + 0.114*c[:, 2]
                pj[sx][k] = [round(float(np.percentile(L, 2)), 1), round(float(np.percentile(L, 98)), 1)]
            elif os.path.exists(R + sx + '_' + nom + '.png'): os.remove(R + sx + '_' + nom + '.png')
            pj[sx][nom] = filas
        print(sx, 'pelo', len(fp), 'pant', len(fj), pj[sx].get('luzPelo'), pj[sx].get('luzPant'))
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
