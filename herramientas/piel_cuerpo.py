"""Daily 2.56.1 · la máscara de piel (Lorenzo, 31/12: «el de piel oscura se ve mal… piel oscura, pelo rubio, se ve muy mal» y después
«todas las pieles están raras»).

Por qué: la máscara de piel (piel_mascara.py) se arma con la paleta de PixelLab, y en las prendas que se hicieron después con «Edit image»
(verano, zuecos, scout, campo, peregrino, moderna…) los colores no coinciden: el pantalón beige o el abrigo camel quedaban en la máscara y
los brazos, las manos, el cuello y las piernas no. Con cualquier tono que no fuera el Medio, la ropa se teñía de piel y la piel quedaba
naranja. Además, en la cara, las líneas de la piel (el pliegue del ojo, la sombra de la nariz, el mentón, la mandíbula) quedaban afuera.
Qué hace (no se dibuja nada: solo cambia qué puntos se tiñen):
  1. en cada dibujo de todas las hojas (todas las edades), del mentón para abajo (en el niño, más abajo: NINO):
     - los colores de la ropa son los del centro del torso (filas 46 a 70, siempre tapado), salvo los que son piel (los de la piel del
       Medio o de su cara, o casi iguales y con el tinte de la piel: un escote). Esos colores salen de la máscara y nunca se suman;
     - saca de la máscara lo que no es piel: ni color de piel, ni parecido a la piel de su cara, ni sombra de piel (cálida y oscura);
     - suma los brazos, las manos, el cuello y las piernas que se ven: puntos de color de piel, parecidos a la piel de su cara, que no
       sean pelo ni ropa, y en los pies solo los colores claros de la piel que ya está arriba (no el cuero de las sandalias ni los zapatos);
     - en la cara, saca lo que no es piel (los anteojos, el pelo gris, el cuello de la camisa);
  2. en todos los dibujos, las líneas de la piel (rasgos()).
Uso: python3 herramientas/piel_cuerpo.py   (reescribe {hoja}_piel.png y {hoja}_pelo.png) y después python3 herramientas/pelo_islas.py
"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import cara_protegida

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'personaje') + '/'
Y_CUELLO, Y_PIES = 30, 110      # del mentón para abajo (la cara llega hasta la fila 28)
K3 = np.ones((3, 3), bool)


def lum(T):
    c = T[..., :3].astype(float); return .299 * c[..., 0] + .587 * c[..., 1] + .114 * c[..., 2]


def color_piel(T):
    c = T[..., :3].astype(float); r, g, b = c[..., 0], c[..., 1], c[..., 2]; r1 = np.maximum(r, 1)
    return (T[..., 3] > 0) & (r >= 100) & (g / r1 >= .40) & (g / r1 <= .70) & (b / r1 >= .28) & (b / r1 <= .50)


def sombra_piel(T):
    c = T[..., :3].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return (T[..., 3] > 0) & (r >= 50) & (r > g) & (g >= b - 5) & (r - b > 15) & (g <= r * .62)


def calida(T):
    c = T[..., :3].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return (T[..., 3] > 0) & (r > g) & (g >= b - 12) & (r - b >= 15) & (lum(T) >= 38)


def blanco_ojo(T):
    c = T[..., :3].astype(int)
    return (T[..., 3] > 0) & (lum(T) >= 185) & (c.max(-1) - c.min(-1) <= 45)


def de_color(T, cols):
    m = np.zeros(T.shape[:2], bool)
    for c in cols: m |= (T[..., 0] == c[0]) & (T[..., 1] == c[1]) & (T[..., 2] == c[2])
    return m


def colores(T, m):
    return {tuple(int(x) for x in c) for c in T[m][:, :3]}


def matiz(T):
    """el tinte de la piel según su luz: la piel oscura (la sombra) es más roja; la clara, más amarilla. El camel, el caqui, la
    túnica del pastor o la capa del peregrino tienen, para su luz, mucho más verde que la piel."""
    c = T[..., :3].astype(float); r, g = c[..., 0], c[..., 1]
    Lz = lum(T)   # (la piel muy clara de la abuela, con poca sombra, es más amarilla: desde la luz 160 el tope sube más rápido)
    return (T[..., 3] > 0) & (r > g) & (g / np.maximum(r, 1) <= .55 + np.maximum(0, Lz - 80) * .00125 + np.maximum(0, Lz - 160) * .0015)


# dónde está cada parte del cuerpo: los grandes (joven, joven adulto, adulto, mayor) y los chicos (niño)
GRANDE = dict(cara=12, cuello=Y_CUELLO, ax=22, c0=46, c1=70, ancho=8, ropa=36, pies=Y_PIES)
NINO = dict(cara=40, cuello=56, ax=50, c0=66, c1=80, ancho=6, ropa=62, pies=119)


def arreglar(T, S, L, ref, G=GRANDE):
    """T dibujo (128×128 RGBA), S máscara de piel (bool), L máscara de pelo (bool), ref colores de la piel del Medio de la hoja,
    G las filas de las partes del cuerpo → máscara nueva y (sumados, sacados)"""
    yc, yp = G['cuello'], G['pies']
    debajo = np.zeros((128, 128), bool); debajo[yc:] = True
    ok = (color_piel(T) | sombra_piel(T)) & matiz(T)   # (en las filas de la cara también puede estar el cuello del abrigo)
    pal = np.array(sorted({tuple(int(x) for x in T[y, x, :3]) for y in range(G['cara'], yc) for x in range(40, 88) if S[y, x] and not L[y, x] and ok[y, x]}), float)
    if len(pal) < 4:
        # la máscara no tiene la cara (la remera rayada del niño, que se rehízo entera): la paleta es la piel del Medio y se arma
        # también la cara
        if not ref: return S, 0, 0
        pal = np.array(sorted(ref), float); debajo[G['cara'] - 6:] = True
    d = np.sqrt(((T[..., :3].astype(float)[..., None, :] - pal[None, None, :, :]) ** 2).sum(-1)).min(-1)
    mt = matiz(T); pc, sp, parecida = color_piel(T) & mt, sombra_piel(T) & mt, d <= 40
    ax = int(np.where(S[G['ax']])[0].mean()) if S[G['ax']].any() else 64
    # la ropa: los colores del centro del torso (más arriba puede estar el escote), salvo los de la piel
    centro = np.zeros((128, 128), bool); centro[G['c0']:G['c1'], ax - G['ancho']:ax + G['ancho'] + 1] = True
    piel_ref = ref | {tuple(int(x) for x in c) for c in pal}
    pr = np.array(sorted(piel_ref), float)
    def es_piel(c):
        if c in piel_ref: return True
        t = np.array([[[c[0], c[1], c[2], 255]]], np.uint8)
        if not (color_piel(t) & matiz(t))[0, 0] or lum(t)[0, 0] < 110: return False
        return np.sqrt(((pr - np.array(c, float)) ** 2).sum(-1)).min() <= 24
    tela = de_color(T, {c for c in colores(T, centro & (T[..., 3] > 0)) if not es_piel(c)})
    # ropa de color piel que quedó en la máscara: si la máscara tapa buena parte del centro del torso, esos colores son de la ropa
    centro2 = np.zeros((128, 128), bool); centro2[G['c0'] - 2:G['c1'], ax - G['ancho']:ax + G['ancho'] + 1] = True; ropa_piel = np.zeros((128, 128), bool)
    if (S & centro2).sum() > .3 * centro2.sum(): ropa_piel = de_color(T, colores(T, S & centro2))
    ropa = tela | ropa_piel; ropa[:G['ropa']] = False
    sumar = pc & parecida & ~L & ~S & ~ropa & debajo; sumar[yp:] = False
    # los pies (sandalias): solo los colores claros exactos de la piel que ya está en la máscara (no el cuero ni los zapatos)
    arriba = (S | sumar) & ~ropa & (pc | sp); arriba[yp:] = False
    pies = de_color(T, {c for c in colores(T, arriba) if .299 * c[0] + .587 * c[1] + .114 * c[2] >= 100})
    pies &= pc & ~L & ~ropa; pies[:yp] = False
    sacar = (S & debajo & ~(pc | sp)) | (S & ropa)
    # en la cara, lo que no es piel (los anteojos, el pelo gris, el cuello de la camisa) tampoco se tiñe
    cara = np.zeros((128, 128), bool); cara[:yc] = True
    sacar |= S & cara & ~(mt & (color_piel(T) | sombra_piel(T) | calida(T))) & (lum(T) >= 60)
    N = (S | sumar | pies) & ~sacar
    # la sombra de la ropa (el abrigo camel, la capa) puede tener el tinte de la sombra de la piel: del cuello para abajo, un punto que
    # no es de un color de la piel del Medio o de su cara tiene que estar cerca (3 puntos) de piel con luz
    luz_piel = pc & (lum(T) >= 125) & (d <= 40)
    lejos_luz = ndimage.distance_transform_cdt(~luz_piel, metric='chessboard') > 3 if luz_piel.any() else np.ones_like(N)
    N &= ~(debajo & lejos_luz & ~de_color(T, piel_ref))
    # cada parte de piel del cuerpo (las manos, los brazos, el cuello, las piernas) tiene algo de luz; las manchas sueltas solo de
    # sombra son de la ropa (la capa, la túnica)
    zona = N.copy(); zona[:yc - 4] = False
    lab, k = ndimage.label(zona, K3)
    if k:
        luz = ndimage.sum(pc & (lum(T) >= 120), lab, range(1, k + 1))
        for i in np.where(luz < 2)[0]: N[(lab == i + 1) & debajo] = False
    return N, int((N & ~S).sum()), int((S & ~N).sum())


def rasgos(T, S, PL, PA, y0, y1, yp=Y_PIES):
    """Las líneas de la piel que la máscara dejaba afuera (el pliegue del ojo, la sombra de la nariz, la línea del mentón y de la
    mandíbula, el contorno de los brazos y de las manos) quedaban del naranja del dibujo con cualquier tono. Se suman a la piel los puntos
    cálidos, no muy oscuros, pegados a la piel, que no son pelo ni pantalón, ni tocan el blanco del ojo (el iris), ni están metidos en el
    pelo, y cuyo color no aparece lejos de la piel (si aparece, es de la ropa o del pelo). Las cejas y el contorno casi negro no se tocan.
    Además, la oreja que quedó en la máscara del pelo (un punto claro del color exacto de la piel de la cara, pegado a la piel) vuelve a
    la piel. y0..y1: las filas de la cara."""
    a = T[..., 3] > 0; N = S.copy(); NL = PL.copy(); n = 0
    zona = np.zeros_like(S); zona[y0:y1] = True
    cara = colores(T, S & zona & ~PL)
    oreja = NL & color_piel(T) & (lum(T) >= 120) & ndimage.binary_dilation(S, K3) & zona
    for y, x in zip(*np.where(oreja)):
        if tuple(int(v) for v in T[y, x, :3]) in cara: NL[y, x] = False; N[y, x] = True; n += 1
    # los ojos: el iris (marrón, cálido) es lo que queda entre dos blancos del ojo en la misma fila; sus colores, alrededor de cada
    # ojo (una fila y una columna más), tampoco se tiñen. El pliegue de arriba del ojo es de otro color y sí se tiñe
    cal, wh = calida(T), blanco_ojo(T) & zona
    izq, der = np.zeros_like(wh), np.zeros_like(wh)
    for j in (1, 2, 3): izq[:, j:] |= wh[:, :-j]; der[:, :-j] |= wh[:, j:]
    entre = izq & der & ~wh; iris = de_color(T, colores(T, entre & a)); caja = np.zeros_like(S)
    lab, k = ndimage.label(ndimage.binary_dilation(wh, np.ones((1, 3), bool)), K3)
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (lab[sl] == i + 1).sum() <= 16: caja[max(0, sl[0].start - 1):sl[0].stop + 1, max(0, sl[1].start - 1):sl[1].stop + 1] = True
    ojo = entre | (caja & iris)
    lejos = a & ~ndimage.binary_dilation(S, K3, iterations=2)
    for _ in range(2):
        c = cal & ~N & ~NL & ~PA & ndimage.binary_dilation(N, K3) & ~ojo
        c &= ndimage.convolve(NL.astype(int), K3.astype(int), mode='constant') <= 3
        c[yp:] = False
        luz = N & color_piel(T) & matiz(T) & (lum(T) >= 125)
        if luz.any():
            cerca = ndimage.distance_transform_cdt(~luz, metric='chessboard') <= 3; cerca[:y1] = True; c &= cerca
        for col in colores(T, c):
            igual = de_color(T, [col])
            if (igual & lejos).sum() > 2: c &= ~igual
        if not c.any(): break
        N |= c; n += int(c.sum())
    # la oreja (2.56.1, Lorenzo: «fijate el morocho rubio»): entre la oreja y la cara hay una línea rojiza (el pliegue de la oreja) que
    # quedó en la máscara del pelo; con pelo rubio se ponía amarilla y con piel oscura se veían las orejas amarillas. A la altura de los
    # ojos, lo que está entre la oreja (un pedacito de piel de hasta 3 puntos, afuera) y la cara, si no es casi negro, es piel
    ey = np.where(wh.any(1))[0]
    if len(ey):
        for y in range(max(0, ey.min() - 3), min(128, ey.max() + 5)):
            xs = np.where(N[y])[0]
            if len(xs) < 2: continue
            tramos = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
            if len(tramos) < 2: continue
            for t, sig in ((tramos[0], tramos[1]), (tramos[-1], tramos[-2])):   # la oreja: el primer y el último pedacito de la fila
                if len(t) > 3: continue
                hueco = range(t[-1] + 1, sig[0]) if t[-1] < sig[0] else range(sig[-1] + 1, t[0])
                if len(hueco) > 4: continue
                for x in hueco:
                    if NL[y, x] and cal[y, x]: NL[y, x] = False; N[y, x] = True; n += 1
    return N, NL, n


def mascara(h, n, forma):
    p = R + h + '_' + n + '.png'
    return np.array(Image.open(p).convert('L')) > 127 if os.path.exists(p) else np.zeros(forma, bool)


def guardar(M, h, n):
    Image.fromarray((M * 255).astype(np.uint8), 'L').convert('1').save(R + h + '_' + n + '.png', optimize=True)


def main():
    pj = json.load(open(R + 'pj.json'))
    for h, meta in pj.items():
        if not isinstance(meta, dict) or not meta.get('combos') or not os.path.exists(R + h + '_piel.png'): continue
        H = np.array(Image.open(R + h + '.png').convert('RGBA'))
        P, PL, PA = mascara(h, 'piel', H.shape[:2]), mascara(h, 'pelo', H.shape[:2]), mascara(h, 'pant', H.shape[:2])
        hay_pelo = os.path.exists(R + h + '_pelo.png')
        C = meta['combos']; tot = [0, 0, 0, 0]
        if 'base|base' in C:
            G = NINO if 'nino' in h else GRANDE
            rb = C['base|base']['fila']; sb = slice(rb * 128, rb * 128 + 128); zb = np.zeros((128, 128), bool); zb[G['cara'] - 2:G['pies']] = True
            ref = colores(H[sb], P[sb] & ~PL[sb] & zb & (color_piel(H[sb]) | sombra_piel(H[sb])) & matiz(H[sb]))
            for k, v in sorted(C.items()):
                f = v['fila']; s = slice(f * 128, f * 128 + 128)
                if P[s][G['cara']:G['cuello'], 40:88].sum() < 60 and k != 'base|base':
                    # la máscara de este dibujo no tiene la cara (la remera rayada del niño): donde el dibujo es igual al del Medio,
                    # la misma piel que el Medio
                    igual = (H[s] == H[sb]).all(-1) & (H[s][..., 3] > 0); P[s] = (P[s] & ~igual) | (P[sb] & igual)
                N, a, b = arreglar(H[s], P[s], PL[s], ref, G); P[s] = N
                if a or b: tot[0] += 1; tot[1] += a; tot[2] += b
        for k, v in sorted(C.items()):
            f = v['fila']; s = slice(f * 128, f * 128 + 128)
            ys = np.where(P[s].any(1))[0]
            if not len(ys): continue
            G = NINO if 'nino' in h else GRANDE; y0 = max(0, ys.min() - 2); y1 = G['cuello']
            N, NL, n = rasgos(H[s], P[s], PL[s], PA[s], y0, y1, G['pies']); P[s] = N; PL[s] = NL; tot[3] += n
        if h == 'm':
            # el Corto, el Ondulado, el Rulos y el Lacio llevan el cuerpo del Medio (cuello_varon2.py): del cuello para abajo, la misma
            # máscara que el Medio donde el dibujo es igual (el pelo de cada peinado no se toca)
            for k, v in C.items():
                pr, pe = k.split('|')
                if pe not in ('corto', 'ondulado', 'rulos', 'lacio') or pr + '|base' not in C: continue
                fb, ft = C[pr + '|base']['fila'], v['fila']; B, T = H[fb * 128:fb * 128 + 128], H[ft * 128:ft * 128 + 128]
                igual = (B == T).all(-1) & ~PL[ft * 128:ft * 128 + 128]; igual[:Y_CUELLO - 5] = False   # (desde la fila 25: la mandíbula y el mentón)
                Pt = P[ft * 128:ft * 128 + 128]; Pt[igual] = P[fb * 128:fb * 128 + 128][igual]
        if hay_pelo:
            # como en pelo_pantalon.py: con la piel nueva, ningún punto de la cara (ojos, cejas, boca) queda en la máscara del pelo
            kb = 'base|base' if 'base|base' in C else sorted(C)[0]; rb = C[kb]; G = H[rb['fila'] * 128:rb['fila'] * 128 + 128]; c0 = rb.get('cara', [0, 0])
            for k, v in C.items():
                f = v['fila']; s = slice(f * 128, f * 128 + 128); cr = v.get('cara', [0, 0])
                PL[s] &= ~cara_protegida(H[s], P[s], G, (cr[0] - c0[0], cr[1] - c0[1]))
            guardar(PL, h, 'pelo')
        guardar(P, h, 'piel')
        print(h, 'cuerpo: dibujos cambiados', tot[0], '· sumados', tot[1], '· sacados', tot[2], '· líneas de la piel', tot[3])


if __name__ == '__main__':
    main()
