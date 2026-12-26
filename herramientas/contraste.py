#!/usr/bin/env python3
"""Mide el contraste (fórmula de WCAG 2.x) de los roles de css/tokens.css en los dos modos.
Uso: python3 herramientas/contraste.py   → falla (código 1) si el texto baja de 7:1 o el resto de 4,5:1."""
import re, sys, pathlib
css = (pathlib.Path(__file__).resolve().parent.parent / "css" / "tokens.css").read_text()
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
base = dict(re.findall(r"--([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})", css))
def bloque(sel):
    m = re.search(re.escape(sel) + r"\{([^}]*)\}", css)
    return dict(re.findall(r"--([a-z-]+):var\(--([a-z0-9-]+)\)", m.group(1))) if m else {}
roles_p = {}
for m in re.finditer(r"(?m)^:root\{([^}]*)\}", css):
    roles_p.update(dict(re.findall(r"--([a-z-]+):var\(--([a-z0-9-]+)\)", m.group(1))))
roles_n = {**roles_p, **bloque(':root[data-modo="negro"]')}
def lum(h):
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def cr(a, b):
    x, y = sorted([lum(a), lum(b)], reverse=True); return (x + 0.05) / (y + 0.05)
mal = 0
for nombre, R in (("pergamino", roles_p), ("negro", roles_n)):
    col = lambda r: base[R[r]]
    print("==", nombre)
    for t, minimo in (("texto", 7), ("texto-suave", 4.5), ("oro-texto", 4.5), ("exito", 4.5), ("error", 4.5)):
        for f in ("fondo", "superficie", "superficie-alta"):
            c = cr(col(t), col(f)); ok = c >= minimo; mal += not ok
            print(f"  {t:12} sobre {f:16} {c:5.1f} : 1  {'ok' if ok else 'BAJO (pide %s)' % minimo}")
    c = cr(col("sobre-accion"), col("accion")); mal += c < 4.5
    print(f"  sobre-accion sobre accion       {c:5.1f} : 1  {'ok' if c >= 4.5 else 'BAJO'}")
sys.exit(1 if mal else 0)
