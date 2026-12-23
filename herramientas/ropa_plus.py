"""Daily 2.13 · ropa especial de Scaeli+ (moderna y de misión), del joven.
PixelLab (Edit image, Pixen) vistió el dibujo «base|base» de él y de ella (herramientas/pixellab_ropa/{m,f}_{moderna,mision}.png).
Para cada peinado se arma el dibujo: la cabeza (hasta el cuello) sale del dibujo de ese peinado; del cuello para abajo, la ropa nueva,
y encima el pelo largo de ese peinado (máscara de pelo, pelo_pantalon.py). Solo se agregan los peinados que quedan limpios (PEINADOS).
Agrega filas al final de assets/personaje/{m,f}.png y las combinaciones «moderna|…» y «mision|…» en pj.json.
Después: python3 herramientas/piel_mascara.py && python3 herramientas/pelo_pantalon.py
"""
import os, json, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', 'assets', 'personaje') + '/'
ROPAS = ('moderna', 'elegante', 'navidena', 'abrigo', 'peregrino', 'verano', 'scout','gaucho','monaguillo','colegio','pastor','campo','alpargatas','zuecos')   # 2.34: cuatro nuevas   # 2.14: «De misión» se sacó (a Lorenzo no le gustó)
PEINADOS = {'m': ['base', 'corto', 'ondulado', 'rulos', 'lacio', 'rapado'], 'f': ['base', 'suelto', 'ondas']}   # trenza: la punta quedaba sobre el cinturón
def caja(F):
    ys = np.nonzero(F[..., 3] > 0)[0]; return ys.min(), ys.max()
if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json'))
    for sx in 'mf':
        H = np.array(Image.open(R + sx + '.png').convert('RGBA')); P = np.array(Image.open(R + sx + '_pelo.png').convert('L')) > 127
        C = pj[sx]['combos']
        viejas = [v['fila'] for k, v in C.items() if v.get('dibujo') == 'pixellab_ropa']
        if viejas: H = H[:min(viejas) * 128]; P = P[:min(viejas) * 128]   # 2.14: las filas de antes se sacan (estaban al final) y se rehacen
        for k in [k for k, v in C.items() if v.get('dibujo') == 'pixellab_ropa']: del C[k]
        filas = [H]; n = H.shape[0] // 128
        for ropa in ROPAS:
            O = np.array(Image.open(os.path.join(D, 'pixellab_ropa', f'{sx}_{ropa}.png')).convert('RGBA'))
            for pe in PEINADOS[sx]:
                if f'base|{pe}' not in C: continue
                f = C[f'base|{pe}']['fila']; F = H[f*128:(f+1)*128]; M = P[f*128:(f+1)*128]
                top, bot = caja(F); corte = int(top + (bot - top) * .205)
                out = O.copy(); out[:corte] = F[:corte]
                out[corte:][M[corte:]] = F[corte:][M[corte:]]
                filas.append(out); C[f'{ropa}|{pe}'] = {'fila': n, 'dibujo': 'pixellab_ropa'}; n += 1
        Image.fromarray(np.concatenate(filas)).save(R + sx + '.png', optimize=True)
        print(sx, 'filas', n)
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
