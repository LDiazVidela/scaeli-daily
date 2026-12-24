#!/bin/bash
# 2.43 · rearma las máscaras y las piezas del personaje, en orden (desde la raíz del repo). Las hojas de edades (edades_2_40.py) van antes.
#   jadulto_peinados.py: los peinados del joven adulto (una sola vez: si ya están, no agrega nada)
#   conjuntos_peinados.py: la pastora sin el cuello azul y todos los peinados en los conjuntos (una sola vez)
set -e; cd "$(dirname "$0")/.."; P="python3 herramientas"
M() { $P/piel_mascara.py >/dev/null; $P/pelo_pantalon.py >/dev/null; $P/pelo_corte_varon.py >/dev/null; }
$P/jadulto_peinados.py; M; $P/conjuntos_peinados.py; M
$P/pelo_retoque.py | tail -1; $P/ojos.py | tail -1; $P/anteojos.py | tail -1; $P/piezas.py | tail -1; $P/pelo_verificar.py | tail -1
