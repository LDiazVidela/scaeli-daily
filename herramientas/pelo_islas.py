#!/usr/bin/env python3
"""2.50 (Lorenzo: «revisar el pelo ondas mujer con los colores»).

En algunos dibujos, un mechón de pelo que cae al costado del cuello quedó marcado como piel en {hoja}_piel.png: al elegir otro color
de pelo, ese mechón seguía castaño (y tomaba el tono de piel). Este paso solo toca las MÁSCARAS (nunca el dibujo):

  una isla de piel chica (hasta 40 puntos), debajo de las orejas (y >= 26), rodeada casi toda por pelo (80 % de su borde o más)
  no es piel: es pelo. Sale de la máscara de piel y entra en la del pelo.

Las orejas (a la altura de los ojos) y la raya del pelo quedan como piel. Correr después de pelo_completar.py y antes de pelo_verificar.py.
Uso: python3 herramientas/pelo_islas.py            (todas las hojas con máscara de pelo)
     python3 herramientas/pelo_islas.py --ver      (solo informa, no escribe)
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pelo_pantalon import cara_protegida

D = Path(__file__).resolve().parent.parent / 'assets' / 'personaje'
VER = '--ver' in sys.argv
TAM, Y_MIN, BORDE = 40, 26, 0.8
meta = json.loads((D / 'pj.json').read_text())
total = 0
for hoja, v in meta.items():
    # los niños son más bajos (las orejas quedan debajo de y=26): no se tocan
    if not isinstance(v, dict) or not v.get('pelo') or '_nino' in hoja or not (D / f'{hoja}_pelo.png').exists():
        continue
    A = np.array(Image.open(D / f'{hoja}.png').convert('RGBA'))
    PM = np.array(Image.open(D / f'{hoja}_pelo.png').convert('L')) >= 128
    SM = np.array(Image.open(D / f'{hoja}_piel.png').convert('L')) >= 128
    filas = {c['fila']: k for k, c in v['combos'].items()}
    rb = v['combos'].get('base|base'); G = A[rb['fila']*128:(rb['fila']+1)*128] if rb else None; c0 = rb.get('cara', [0, 0]) if rb else [0, 0]
    n_hoja = 0
    for f in sorted(set(v['pelo'])):
        a = A[f*128:(f+1)*128, :128]; hm = PM[f*128:(f+1)*128, :128]; sm = SM[f*128:(f+1)*128, :128]
        zona = sm.copy(); zona[60:] = False
        lab, n = nd.label(zona, structure=np.ones((3, 3)))
        for i in range(1, n + 1):
            c = lab == i
            if c.sum() > TAM or np.where(c)[0].min() < Y_MIN:
                continue
            borde = nd.binary_dilation(c, structure=np.ones((3, 3))) & ~c & (a[:, :, 3] > 0)
            if borde.sum() and (borde & hm).sum() / borde.sum() >= BORDE:
                hm[c] = True; sm[c] = False; n_hoja += int(c.sum())
                print(f'{hoja:10s} {filas.get(f, f)!s:26s} {int(c.sum()):3d} puntos de piel → pelo')
        # 2.50 (Lorenzo: «sigue imperfecto las ondas»): los pelitos sueltos de la punta de los mechones (1 a 3 puntos que no tocan
        # nada más que pelo o el vacío) quedaban fuera de la máscara y seguían castaños con cualquier color
        suelto = (a[:, :, 3] > 0) & ~hm & ~sm; suelto[60:] = False
        lab2, n2 = nd.label(suelto, structure=np.ones((3, 3)))
        cerca = nd.binary_dilation(hm, iterations=3)
        # 2.56.1: un punto de la cara (ojos, cejas, el borde del pelo igual al del Medio: cara_protegida) nunca va al pelo
        cr = v['combos'].get(filas.get(f), {}).get('cara', [0, 0])
        prot = cara_protegida(a, sm, G, (cr[0] - c0[0], cr[1] - c0[1])) if G is not None else np.zeros_like(hm)
        for i in range(1, n2 + 1):
            c = lab2 == i
            if c.sum() > 3 or not (c & cerca).any() or (c & prot).any():
                continue
            vec = nd.binary_dilation(c, structure=np.ones((3, 3))) & ~c & (a[:, :, 3] > 0)
            if vec.sum() and not (vec & ~hm).any():
                hm[c] = True; n_hoja += int(c.sum())
                print(f'{hoja:10s} {filas.get(f, f)!s:26s} {int(c.sum()):3d} pelitos sueltos → pelo')
    total += n_hoja
    if n_hoja and not VER:
        Image.fromarray(np.where(PM, 255, 0).astype('uint8')).convert('1').save(D / f'{hoja}_pelo.png')
        if (SM != (np.array(Image.open(D / f'{hoja}_piel.png').convert('L')) >= 128)).any():   # la de piel, solo si cambió
            Image.fromarray(np.where(SM, 255, 0).astype('uint8')).convert('1').save(D / f'{hoja}_piel.png')
print('total', total, '(solo informe)' if VER else '')
