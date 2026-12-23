"""Daily 2.40 · niños nuevos y la edad «joven adulto» (Lorenzo: «yo rediseñaría al niño… el adulto es muy adulto, es como muy viejo.
Tenemos que poner joven adulto y adulto»). Todo de PixelLab (cuenta de Lorenzo, 23/12/2026); fuentes en herramientas/pixellab_edades/.
  · Niños: «Edit image · Pro» (10 generaciones) sobre el dibujo del joven achicado al 74 % (el lienzo sigue de 128), con el dibujo
    del joven como imagen de referencia del estilo: misma cara, mismo sombreado y mismos colores que el resto (los de la 2.3.1 eran de
    otro estilo, tipo anime). Su ropa con «Edit image · Pixen» (1 generación cada una) sobre ese niño; los colores de buzo, remera y
    pollera salen de teñir la gris (edades.recolor), como antes.
      nino2_m_base + nino2_m_{buzo,remera,deportiva,guardapolvo,rayada,jardinero}
      nina2_f_base + nina2_f_{buzo,remera,pollera,deportiva,guardapolvo,vestido,jardinero}
  · Joven adulto (unos 28 años): «Edit image · Pro» sobre el joven (ropa de base); PixelLab cambió solo la cabeza y se pone sobre toda
    la ropa laica, igual que adulto y mayor (edades_pixellab.armar_adultos), y la cabeza en los consagrados (consagrados_edades).
      jadulto_m_base · jadulta_f_base
No toca las hojas de adulto y mayor. Escribe assets/personaje/{m,f}_{nino,jadulto}.png y sus claves en pj.json.
Después: piel_mascara.py → pelo_pantalon.py → pelo_corte_varon.py → piezas.py (y pelo_verificar.py).
Uso: python3 herramientas/edades_2_40.py"""
import os, sys, json, numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import edades_pixellab as EP, consagrados_edades as CE, caras as C
R = EP.R; P = EP.P; u8 = lambda a: a.astype(np.uint8)
EP.NINOS = {'m': {'base|base': 'nino2_m_base', 'buzo:gris|base': 'nino2_m_buzo', 'remera:gris|base': 'nino2_m_remera', 'deportiva|base': 'nino2_m_deportiva',
                  'guardapolvo|base': 'nino2_m_guardapolvo', 'rayada|base': 'nino2_m_rayada', 'jardinero|base': 'nino2_m_jardinero'},
            'f': {'base|base': 'nina2_f_base', 'buzo:gris|base': 'nina2_f_buzo', 'remera:gris|base': 'nina2_f_remera', 'pollera:gris|base': 'nina2_f_pollera',
                  'deportiva|base': 'nina2_f_deportiva', 'guardapolvo|base': 'nina2_f_guardapolvo', 'vestido|base': 'nina2_f_vestido', 'jardinero|base': 'nina2_f_jardinero'}}
EP.CABEZAS[('m', 'jadulto')] = {'base': 'jadulto_m_base'}; EP.CABEZAS[('f', 'jadulto')] = {'base': 'jadulta_f_base'}

def consagrados(sx, cuadros):
    if sx == 'm':
        base = EP.frame('m', 'base|base'); N = EP.cuello('m'); cab = EP.img(P + 'jadulto_m_base.png')
        for p in CE.VARON: cuadros[p + '|base'] = Image.fromarray(u8(EP.poner_cabeza(cab, EP.frame('m', p + '|base'), base, N)), 'RGBA')
    else:
        B = u8(EP.frame('f', 'base|base')); y0, y1, _ = C.CFG['f']; M0 = C.mascara(B, y0, y1); D = u8(EP.img(P + 'jadulta_f_base.png'))
        for p in CE.MUJER: cuadros[p + '|base'] = Image.fromarray(CE.cara_en_velo(u8(EP.frame('f', p + '|base')), D, B, M0, y0, y1), 'RGBA')
    return cuadros

if __name__ == '__main__':
    for sx in 'mf':
        EP.guardar(sx, 'nino', EP.armar_ninos(sx))
        EP.guardar(sx, 'jadulto', consagrados(sx, EP.armar_adultos(sx, 'jadulto')))
    json.dump(EP.pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
