"""2.39 · verificación del tinte de pelo: en cada dibujo con color de pelo, ningún punto de la cara (ojos, cejas, nariz, boca:
lo que no es piel y es igual a la cara de base|base) puede estar en la máscara del pelo. Imprime cuántos hay por hoja (tiene que dar 0)
y arma /tmp/pelo_cabezas_{hoja}.png con las cabezas y la máscara en magenta para mirarlas."""
import json, sys, numpy as np, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import cara_protegida, R
pj = json.load(open(R + 'pj.json')); total = 0
for h in [k for k in pj if k != 'extras' and k != 'piezas']:
    if not pj[h].get('pelo'): continue
    H = np.array(Image.open(R + h + '.png').convert('RGBA')); M = np.array(Image.open(R + h + '_pelo.png').convert('L')) > 127
    Pi = np.array(Image.open(R + h + '_piel.png').convert('L')) > 127
    C = pj[h]['combos']; fila = {v['fila']: k for k, v in C.items()}; rb = C.get('base|base'); G = H[rb['fila']*128:(rb['fila']+1)*128]; c0 = rb.get('cara', [0, 0])
    malos = []; caps = []
    for i in pj[h]['pelo']:
        F = H[i*128:(i+1)*128]; m = M[i*128:(i+1)*128]; cr = C[fila[i]].get('cara', [0, 0])
        p = cara_protegida(F, Pi[i*128:(i+1)*128], G, (cr[0]-c0[0], cr[1]-c0[1]))
        if h == 'm_adulto': p[int(np.nonzero(F[..., 3].any(1))[0].min() + 21):] = False   # 2.43: la barba del adulto se tiñe con el pelo
        n = int((m & p).sum())
        if n: malos.append((fila[i], n))
        if len(caps) < 64:
            c = F[0:40, 34:94].copy(); c[m[0:40, 34:94]] = [255, 0, 255, 255]; caps.append(np.concatenate([F[0:40, 34:94], c], 0))
    total += sum(n for _, n in malos); print(h, 'dibujos', len(pj[h]['pelo']), 'con puntos de cara en el pelo:', malos or 0)
    W = np.concatenate([np.concatenate(caps[j:j+16], 1) for j in range(0, len(caps) - len(caps) % 16 or len(caps), 16) if len(caps[j:j+16]) == 16] or [np.concatenate(caps, 1)], 0)
    bg = np.zeros_like(W); bg[...] = [40, 40, 48, 255]; a = W[..., 3:4] / 255
    Image.fromarray((W[..., :3]*a + bg[..., :3]*(1-a)).astype(np.uint8)).resize((W.shape[1]*3, W.shape[0]*3), 0).save('/tmp/pelo_cabezas_%s.png' % h)
print('TOTAL', total); sys.exit(1 if total else 0)
