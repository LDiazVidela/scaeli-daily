#!/usr/bin/env bash
# Batería completa de Scaeli Daily. Uso: bash pruebas/todo.sh   (desde la raíz del repo)
# Necesita node + playwright (require('playwright') con Chromium). Las capturas quedan en pruebas/salida/ (no se suben).
set -u
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"; cd "$RAIZ"
python3 -m http.server 8765 >/dev/null 2>&1 & SRV=$!; trap 'kill $SRV 2>/dev/null' EXIT; sleep 1
mkdir -p pruebas/salida/shots19; cd pruebas/salida
FALLAS=0
for t in t11 t13 t14 t15 t16 t17 t18 t19 t20 t21 t22 t23 t24 t25 t26 t27 t28 t29 t30 t31 t32 t33 t34 t35 t36 t37 t38 t39 t40 t41 t42 t43 t44 t45 t46 t47 t48 t50 t51 t52 t53 t54 t55 t56 t57 t58 t59 t60 t61 t62 t63 t64 t65 t66 t67 t69 t70 t71 t74 t75 t76 t77 t78 t79 t80 t81 t82; do
  RAW=$(node "../$t.js" 2>&1); RC=$?
  OUT=$(echo "$RAW" | grep -v "Failed to load resource\|^S[0-9]*$\|^novenas mes\|^HOY")
  echo "$OUT" | tail -3
  # una prueba está verde solo si termina bien (código 0) y no dice FALLA/PAGEERROR/Error (2.3: antes un cuelgue de playwright pasaba como verde)
  if [ $RC -ne 0 ] || echo "$OUT" | grep -qE "^(T[0-9a-z]+|SANTORAL|TODO|NOVENAS) [^O]|FALLA|PAGEERROR|Error:|TimeoutError"; then FALLAS=$((FALLAS+1)); echo "  ✗ $t (código $RC)"; fi
done
# 2.11: el servidor de avisos (avisos/worker.js), sin red
AV=$(node --experimental-sqlite "$RAIZ/avisos/prueba.mjs" 2>&1 | grep -v "ExperimentalWarning\|trace-warnings"); echo "$AV" | tail -1; echo "$AV" | grep -q "AVISOS OK" || { FALLAS=$((FALLAS+1)); echo "  ✗ avisos"; }
# 2.39: el tinte del pelo no toca ningún punto de la cara (todos los peinados, los dos sexos y todas las edades con color de pelo)
python3 "$RAIZ/herramientas/pelo_islas.py" --ver | tail -1 | grep -q "^total 0" || { FALLAS=$((FALLAS+1)); echo "  ✗ pelo_islas (hay mechones marcados como piel)"; }
PV=$(python3 "$RAIZ/herramientas/pelo_verificar.py" 2>&1); echo "$PV" | tail -1; echo "$PV" | grep -q "TOTAL 0" || { FALLAS=$((FALLAS+1)); echo "  ✗ pelo_verificar"; }
echo "— barrido estético (360/390, oscuro y claro) —"; B=$(node ../barrido.js barrido 2>&1 | tail -30); echo "$B" | tail -5; echo "$B" | grep -q "BARRIDO OK" || FALLAS=$((FALLAS+1))
echo; [ $FALLAS -eq 0 ] && echo "TODO VERDE" || echo "HAY $FALLAS PRUEBAS CON FALLAS"
