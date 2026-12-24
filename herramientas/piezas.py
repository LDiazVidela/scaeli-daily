"""Daily 2.39 · ROPA POR SEPARADO (Lorenzo: «que el usuario elija por separado arriba, pantalón y calzado, cada uno con sus colores,
y que cualquier combinación se vea bien: sin huecos, sin superposiciones raras, con los brazos siempre visibles»).
No se dibuja nada por código: cada conjunto de PixelLab de la hoja (assets/personaje/{m,f}.png, el dibujo «prenda|base») se corta
en tres capas, con las mismas medidas en todos porque todos tienen la misma pose:
  · ARRIBA: del cuello (corte) a la cintura de esa prenda (h, con el cinturón) + los brazos y las manos hasta abajo (todo lo que
    está fuera del torso y las piernas, fila por fila). Los abrigos largos (LARGOS) llegan hasta su ruedo.
  · ABAJO: de la cintura del pantalón o la pollera (w) hasta donde empieza el calzado (zt), sin los brazos. Para que no queden
    huecos con otra prenda de arriba más corta o con un calzado más bajo, se alarga repitiendo su primera y su última fila
    (solo donde no hay nada); la prenda de arriba y el calzado se dibujan encima.
  · CALZADO: de zt para abajo (con las medias y el tobillo, si se ven).
La app arma el personaje: abajo → calzado → arriba (los brazos quedan siempre encima) → la cabeza del peinado y el pelo largo
(js/personaje.js). Escribe assets/personaje/piezas_{m,f}.png (una pieza por fila de 128), piezas_{m,f}_m.png (rojo = piel,
verde = lo que se tiñe con el color elegido) y en pj.json «piezas». Correr después de ropa_plus.py y piel_mascara.py.
"""
import os, json, numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'personaje') + '/'
COL = ['gris', 'blanco', 'negro', 'azul', 'bordo']
# prenda: (h = última fila de la prenda de arriba, con el cinturón; w = primera fila del pantalón; zt = primera fila del calzado)
# medidas tomadas en el centro del dibujo (herramientas/piezas.py, 23/12/2026)
MED = {'m': {'base': (68, 69, 116), 'remera': (70, 71, 113), 'buzo': (72, 73, 112), 'camisa': (68, 69, 116), 'deportiva': (69, 70, 105),
             'moderna': (71, 72, 116), 'elegante': (77, 78, 116), 'verano': (68, 69, 116), 'scout': (72, 73, 110), 'gaucho': (69, 70, 107),
             'colegio': (70, 71, 116), 'campo': (67, 68, 119), 'alpargatas': (68, 69, 118), 'zuecos': (71, 72, 114), 'abrigo': (103, None, 116)},
       'f': {'base': (61, 62, 116), 'remera': (61, 62, 116), 'buzo': (73, 74, 116), 'pollera': (58, 59, 119), 'deportiva': (62, 63, 109),
             'moderna': (61, 62, 116), 'scout': (66, 67, 110), 'gaucho': (58, 59, 114), 'colegio': (67, 68, 100), 'campo': (62, 63, 120),
             'alpargatas': (60, 61, 118), 'zuecos': (66, 67, 112), 'abrigo': (102, None, 116)}}
LARGOS = ('abrigo',)
ARRIBA = {'m': ['base', 'remera', 'buzo', 'camisa', 'deportiva', 'moderna', 'elegante', 'verano', 'scout', 'gaucho', 'colegio', 'campo', 'alpargatas', 'zuecos', 'abrigo'],
          'f': ['base', 'remera', 'buzo', 'deportiva', 'moderna', 'scout', 'gaucho', 'colegio', 'campo', 'alpargatas', 'zuecos', 'abrigo']}
ABAJO = {'m': ['base', 'deportiva', 'moderna', 'elegante', 'verano', 'scout', 'gaucho', 'colegio', 'campo', 'alpargatas', 'zuecos'],
         'f': ['base', 'pollera', 'deportiva', 'moderna', 'scout', 'gaucho', 'colegio', 'campo', 'alpargatas', 'zuecos']}
CALZADO = {'m': ['base', 'remera', 'deportiva', 'moderna', 'elegante', 'scout', 'gaucho', 'campo', 'alpargatas', 'zuecos'],
           'f': ['base', 'deportiva', 'moderna', 'scout', 'gaucho', 'colegio', 'campo', 'alpargatas', 'zuecos']}
CON_COLOR = ('remera', 'buzo', 'camisa', 'pollera')
BRAZO_FIN = {'m': 85, 'f': 84}   # primera fila sin brazos (las manos terminan antes)

def corridas(fila):
    out = []; x = 0
    while x < 128:
        if fila[x]:
            s = x
            while x < 128 and fila[x]: x += 1
            out.append((s, x - 1))
        else: x += 1
    return out

MANO_Y = {'m': 77, 'f': 76}   # 2.41: donde empiezan las manos
BRAZO_Y = 91   # las manos nunca bajan de acá (en la paisana llegan a la fila 87)
def brazos(F, B, y):
    """los puntos de la fila y que son brazo o mano. Torso y piernas tienen su centro entre las columnas 50 y 76; los brazos, afuera.
    Una corrida con el centro afuera es brazo; si una corrida del centro se pasa del ancho del torso del dibujo base en esa
    fila (más 2 de margen: la pollera es un poco más ancha que el jean), lo que se pasa es la mano pegada a la ropa."""
    m = np.zeros(128, bool)
    if y >= BRAZO_Y: return m
    a = F[y, :, 3] > 0
    zb = [c for c in corridas(B[y, :, 3] > 0) if 50 <= (c[0] + c[1]) / 2 <= 76]
    zl, zr = (min(c[0] for c in zb) - 2, max(c[1] for c in zb) + 2) if zb else (47, 79)
    for s, e in corridas(a):
        c = (s + e) / 2
        if c < 50 or c > 76: m[s:e + 1] = True
        else:
            if s < zl: m[s:zl] = True
            if e > zr: m[zr + 1:e + 1] = True
    return m

def es_piel(F):
    """la máscara de piel de la hoja toma también algunas telas beige (la bombacha de campo, los chinos): en las piezas la piel
    tiene que ser además de tono piel (anaranjado y saturado)"""
    c = F[..., :3].astype(float) / 255; mx = c.max(-1); mn = c.min(-1); d = mx - mn + 1e-9
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = d / (mx + 1e-9)
    return (h < 34) & (s > .36) & (mx > .2) | (h < 34) & (s > .25) & (mx < .45)   # lo oscuro: el contorno de la piel
PALETA = {}
def piel_de(F, sx):
    """la piel de una pieza: los puntos con los colores de piel del personaje (los del dibujo base|base, cara y brazos), con
    una distancia chica. Así no se toman telas beige o marrones (la bombacha, el sobretodo) y sí los brazos de las prendas nuevas."""
    c = F[..., :3].astype(float) / 255; mx = c.max(-1); mn = c.min(-1); d = mx - mn + 1e-9
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = d / (mx + 1e-9); L = .299 * r + .587 * g + .114 * b
    return (h < 27) & (s > .36) & (s < .8) & (L > .45) & (F[..., 3] > 0)   # anaranjado, saturado (no tanto como los zuecos) y no oscuro (no el marrón del sobretodo); los chinos y la bombacha tienen otro tono
def contorno_piel(F):
    """el contorno y las sombras de la piel (anaranjados, más oscuros): no se tiñen con el color de la ropa"""
    c = F[..., :3].astype(float) / 255; mx = c.max(-1); mn = c.min(-1); d = mx - mn + 1e-9
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = d / (mx + 1e-9); return (h < 30) & (s > .3) & (s < .8)
def tono(c):
    r, g, b = [float(v) / 255 for v in c[:3]]; mx = max(r, g, b); mn = min(r, g, b); d = mx - mn + 1e-9
    h = ((g - b) / d) % 6 if mx == r else ((b - r) / d + 2 if mx == g else (r - g) / d + 4); return h * 60
def fila_de(pj, sx, k):
    C = pj[sx]['combos']; c = C.get(k + '|base') or C.get(k + ':gris|base'); return c['fila'] if c else None

EJE = {}; ZONA_COLITA = {}
from pelo_pantalon import hsv
def corte0(B):
    ys = np.nonzero(B[..., 3].any(1))[0]; return int(ys.min() + (ys.max() - ys.min()) * .205)
if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json')); pj['piezas'] = {}
    for sx in 'mf':
        H = np.array(Image.open(R + sx + '.png').convert('RGBA')); P = np.array(Image.open(R + sx + '_piel.png').convert('L')) > 127
        C = pj[sx]['combos']; B = H[C['base|base']['fila'] * 128:][:128]
        MP = np.array(Image.open(R + sx + '_pelo.png').convert('L')) > 127
        zc = MP[C['base|base']['fila'] * 128:][:128].copy(); zc[:corte0(B)] = False; ZONA_COLITA[sx] = ndimage.binary_dilation(zc, iterations=3)
        xs = np.nonzero(B[90, :, 3] > 0)[0]; EJE[sx] = (xs.min() + xs.max()) / 2   # eje del cuerpo (entre las piernas)
        Pb = P[C['base|base']['fila'] * 128:][:128] & es_piel(B)
        PALETA[sx] = np.unique(B[..., :3][Pb].astype(int), axis=0)
        ys = np.nonzero(B[..., 3].any(1))[0]; corte = int(ys.min() + (ys.max() - ys.min()) * .205)
        hmin = min(MED[sx][k][0] for k in ARRIBA[sx] if k not in LARGOS); zmax = max(MED[sx][k][2] for k in CALZADO[sx])
        celdas, masc, info = [], [], {'corte': corte, 'arriba': {}, 'abajo': {}, 'calzado': {}, 'largo': [k for k in LARGOS], 'luz': {}}
        def agregar(px, piel, tine, tipo, clave):
            m = np.zeros((128, 128, 3), np.uint8); m[..., 0] = piel * 255; m[..., 1] = tine * 255
            info[tipo][clave] = len(celdas); celdas.append(px); masc.append(m)
            if tine.any():
                c = px[..., :3][tine].astype(float); L = .299 * c[:, 0] + .587 * c[:, 1] + .114 * c[:, 2]
                info['luz'][tipo + '|' + clave] = [round(float(np.percentile(L, 2)), 1), round(float(np.percentile(L, 98)), 1)]
        for k in ARRIBA[sx]:
            h, w, zt = MED[sx][k]
            for col in (COL if k in CON_COLOR else [None]):
                c = C.get((k + ':' + col if col else k) + '|base')
                if not c: continue
                f = c['fila']; F = H[f * 128:(f + 1) * 128]; Pi = piel_de(F, sx) 
                sel = np.zeros((128, 128), bool); sel[corte:h + 1] = F[corte:h + 1, :, 3] > 0
                if k not in LARGOS:
                    for y in range(h + 1, BRAZO_Y): sel[y] = brazos(F, B, y)
                px = np.where(sel[..., None], F, 0).astype(np.uint8)
                if k in LARGOS:   # el sobretodo tiene un marrón parecido a la sombra de la piel: ahí la piel son solo las manos
                    manos = np.zeros_like(sel); manos[74:92, :50] = True; manos[74:92, 77:] = True; Pi = Pi & manos
                if k == 'gaucho':   # 2.41: el fleco del poncho tapaba las manos (parecían guantes oscuros): las manos son las de la remera
                    rf = C.get('remera:gris|base') or C.get('base|base'); RR = H[rf['fila'] * 128:(rf['fila'] + 1) * 128]
                    for y in range(MANO_Y[sx], BRAZO_Y):
                        m = brazos(RR, B, y) & (RR[y, :, 3] > 0); fl = brazos(F, B, y) & ~m; px[y][fl] = 0; sel[y][fl] = False; px[y][m] = RR[y][m]; sel[y] |= m   # sin el fleco que colgaba junto a la mano
                    Pi = piel_de(px, sx)
                # 2.43 (Lorenzo: «cuando le cambiás el corte de pelo, le queda como un mechón castaño atrás siempre»): la colita del
                # dibujo de origen caía sobre el hombro y quedaba en la prenda de arriba. Se saca el pelo (su máscara) y lo que tapaba
                # se completa con el otro lado de la prenda (espejo sobre el eje del cuerpo); afuera del cuerpo queda vacío.
                hp = MP[f * 128:(f + 1) * 128] & sel; hp[:corte] = False
                hh, hs, hv = hsv(px); cast = (hh < 46) & (hs > .3) & (hv < .66) & (hv > .08)   # la colita que la máscara no agarró (buzo)
                hp |= ZONA_COLITA[sx] & cast & sel & ~Pi
                if hp.any():
                    for y, x in zip(*np.nonzero(hp)):
                        xm = int(round(2 * EJE[sx] - x))
                        if 0 <= xm < 128 and sel[y, xm] and not hp[y, xm]: px[y, x] = px[y, xm]
                        else: px[y, x] = 0; sel[y, x] = False
                    Pi = Pi | piel_de(px, sx) & hp
                    lab, n = ndimage.label(sel)   # restos del contorno de la colita, sueltos fuera del cuerpo
                    if n > 1:
                        sz = ndimage.sum(sel, lab, range(1, n + 1))
                        for i, z in enumerate(sz, 1):
                            if z < 25: sel[lab == i] = False; px[lab == i] = 0
                agregar(px, sel & Pi, np.zeros_like(sel), 'arriba', k + ':' + col if col else k)
        for k in ABAJO[sx]:
            h, w, zt = MED[sx][k]; f = fila_de(pj, sx, k); F = H[f * 128:(f + 1) * 128]; Pi = piel_de(F, sx)
            sel = np.zeros((128, 128), bool); sel[w:zt] = F[w:zt, :, 3] > 0
            for y in range(w, BRAZO_Y): sel[y] &= ~brazos(F, B, y)
            px = np.where(sel[..., None], F, 0).astype(np.uint8); pi = sel & Pi
            # 2.40 (Lorenzo: «en los pantalones hay errores en píxeles, los colores no son los correctos»): en las primeras filas
            # del pantalón asoma a los costados el ruedo de la prenda de arriba de ese conjunto (la campera, la camisa scout): los
            # puntos que no tienen ningún color del pantalón (sacado de más abajo) se reemplazan por el de la fila de abajo.
            tela = sel & ~pi; ref = px[w + 10:zt][tela[w + 10:zt]][:, :3].astype(int)
            if len(ref):
                tmed = float(np.median([tono(c) for c in ref])); ref = np.unique(ref, axis=0)
                for y in range(w + 12, w - 1, -1):
                    for xx in np.nonzero(tela[y])[0]:
                        q = px[y, xx, :3].astype(int); verde = q[1] >= q[0] - 6 and q[1] > q[2] + 10 and (ref[:, 0] > ref[:, 1] + 10).mean() > .5   # el verde de la campera scout
                        # 2.40: solo lo que es de otro tono (el ruedo de otra tela); la bragueta y los pliegues son del mismo tono y quedan
                        dt = abs(tono(q) - tmed); dt = min(dt, 360 - dt)
                        otro = not (dt < 15 and q.max() - q.min() > 12)
                        if (np.abs(ref - q).sum(1).min() > 40 and otro) or verde:
                            if px[y + 1, xx, 3]: px[y, xx] = px[y + 1, xx]
                            else: px[y, xx] = 0; tela[y, xx] = False; sel[y, xx] = False   # el ruedo que sobresale del pantalón
            # y la sombra que la campera o el saco tiran sobre el pantalón (más oscura que la misma columna más abajo): con otra
            # prenda arriba quedaban manchones oscuros en la cadera. Se toma el punto de la fila de abajo (los pliegues son verticales).
            # 2.41: en las primeras filas, lo que sobresale a los costados del ancho del pantalón (puntas de la camisa) sale
            ref_row = w + 10
            xs = np.nonzero(px[ref_row, :, 3] > 0)[0]
            if len(xs):
                x0, x1 = xs.min() - 1, xs.max() + 1
                for y in range(w, w + 10):
                    fuera = np.zeros(128, bool); fuera[:x0] = True; fuera[x1 + 1:] = True
                    q = fuera & (px[y, :, 3] > 0) & ~pi[y]; px[y][q] = 0; sel[y][q] = False
            Lm = lambda q: .299 * q[..., 0].astype(float) + .587 * q[..., 1] + .114 * q[..., 2]
            for y in range(w + 8, w - 1, -1):
                abajo = px[y + 7]; ok = tela[y] & (abajo[:, 3] > 0) & (px[y + 1, :, 3] > 0) & (Lm(px[y]) < Lm(abajo) - 14)
                px[y][ok] = px[y + 1][ok]
            Lf = lambda y: (px[y, :, 3] > 0).sum() * 1000 + float(Lm(px[y][px[y, :, 3] > 0]).mean() if (px[y, :, 3] > 0).any() else 0)
            fu = max([y for y in range(w, min(w + 6, zt)) if (px[y, :, 3] > 0).sum() >= (px[w, :, 3] > 0).sum()] or [w], key=Lf)   # 2.40: se repite una fila de tela (la de la cintura tiene la sombra de la prenda de arriba)
            for y in range(w - 1, hmin, -1):        # hacia arriba, hasta la prenda de arriba más corta
                v = (px[y, :, 3] == 0) & (px[fu, :, 3] > 0); px[y][v] = px[fu][v]; pi[y][v] = pi[fu][v]; sel[y][v] = sel[fu][v]
            # 2.41: la pierna que se alarga hacia abajo se toma de una fila de pierna clara (cerca del tobillo el dibujo tenía la sombra
            # del ruedo o la media, y con otro calzado quedaba una franja oscura); esas últimas filas oscuras también se aclaran
            fd = zt - 1
            if pi[zt - 1].any():
                cand = [y for y in range(max(w, zt - 12), zt) if (px[y, :, 3] > 0).sum() >= (px[zt - 1, :, 3] > 0).sum() - 2 and pi[y].sum() >= pi[zt - 1].sum() - 2]
                if cand: fd = max(cand, key=lambda y: float(Lm(px[y][pi[y]]).mean()) if pi[y].any() else 0)
                for y in range(fd + 1, zt):
                    osc = pi[y] & pi[fd] & (Lm(px[y]) < Lm(px[fd]) - 22) | (~pi[y] & pi[fd] & (px[y, :, 3] > 0) & (Lm(px[y]) < Lm(px[fd]) - 22) & ~sel[fd].__invert__())
                    px[y][osc] = px[fd][osc]; pi[y][osc] = True
            for y in range(zt, zmax):                  # hacia abajo, hasta el calzado más bajo
                v = px[y, :, 3] == 0; px[y][v] = px[fd][v]; pi[y][v] = pi[fd][v]; sel[y][v] = sel[fd][v]
            agregar(px, pi, sel & ~pi & ~(contorno_piel(px) & ndimage.binary_dilation(pi)), 'abajo', k)
        for k in CALZADO[sx]:
            h, w, zt = MED[sx][k]; f = fila_de(pj, sx, k); F = H[f * 128:(f + 1) * 128]; Pi = piel_de(F, sx)
            sel = np.zeros((128, 128), bool); sel[zt:] = F[zt:, :, 3] > 0
            # 2.41: el ruedo del pantalón de ese conjunto (el jean doblado sobre el zapato) asomaba con una bermuda o una pollera:
            # en las primeras filas del calzado salen los puntos con los colores del pantalón de más arriba
            hem = F[zt - 8:zt][(F[zt - 8:zt, :, 3] > 0) & ~Pi[zt - 8:zt]][:, :3].astype(int)
            sel0 = sel.copy()
            if len(hem):
                hem = np.unique(hem, axis=0)
                for y in range(zt, min(zt + 6, 128)):
                    for xx in np.nonzero(sel[y] & ~Pi[y])[0]:
                        if np.abs(hem - F[y, xx, :3].astype(int)).sum(1).min() < 30: sel[y, xx] = False
                    sel[y] &= ~Pi[y]   # y el tobillo con la sombra del ruedo: se ve la pierna de la prenda de abajo
                if (sel0 & ~sel & ~Pi).sum() > .2 * (sel0 & ~Pi).sum():   # el zapato es del color del pantalón (alpargatas): no se toca
                    sel = sel0 & ~(Pi & (np.arange(128)[:, None] < zt + 6))
                print('  calzado', k, 'saca', int((sel0 & ~sel).sum()), 'de', int(sel0.sum()))
            px = np.where(sel[..., None], F, 0).astype(np.uint8)
            agregar(px, sel & Pi, sel & ~Pi & ~(contorno_piel(px) & ndimage.binary_dilation(sel & Pi)), 'calzado', k)
        Image.fromarray(np.concatenate(celdas)).save(R + 'piezas_' + sx + '.png', optimize=True)
        Image.fromarray(np.concatenate(masc)).save(R + 'piezas_' + sx + '_m.png', optimize=True)
        pj['piezas'][sx] = info
        print(sx, 'corte', corte, 'arriba', len(info['arriba']), 'abajo', len(info['abajo']), 'calzado', len(info['calzado']))
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
