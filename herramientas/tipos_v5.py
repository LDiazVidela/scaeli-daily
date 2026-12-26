#!/usr/bin/env python3
"""2.49 · Los ocho estilos de letra sobre la 2.46.1 (guía de diseño de Lorenzo, 26/12/2026).

Lee css/app.css, css/v2.css y css/v3.css y escribe css/v5-tipos.css: cada regla que fija un tamaño de letra en px
se repite con el mismo selector (y dentro del mismo @media), pero con el tamaño del estilo más cercano de la escala
(etiqueta 12, nota 15, cuerpo 17, título de sección 20, título 28, título grande 34), en rem, para que crezca con
la letra del teléfono. El interlineado va con el estilo. La letra fina (300) pasa a normal (400).
Después, css/v5.css ajusta por función (los nombres de las filas en «destacado», las oraciones en «oración», etc.).

Uso: python3 herramientas/tipos_v5.py   (desde la raíz del repo; se vuelve a correr si cambia el CSS de la 2.46.1)
"""
import re, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTES = ["css/app.css", "css/v2.css", "css/v3.css"]
# (hasta px, nombre, tamaño rem, interlineado)
ESCALA = [(12.9, "etiqueta", ".706rem", "1.333"), (15.9, "nota", ".882rem", "1.333"), (18.4, "cuerpo", "1rem", "1.294"),
          (23.9, "titulo-seccion", "1.176rem", "1.25"), (30.9, "titulo", "1.647rem", "1.214"), (9e9, "titulo-grande", "2rem", "1.206")]


def estilo(px):
    for tope, n, rem, lh in ESCALA:
        if px <= tope:
            return n, rem, lh


def reglas(css):
    """Devuelve (contexto, selector, cuerpo) de cada regla, con el @media o @supports que la envuelve."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    i, n, pila, out = 0, len(css), [], []
    buf = ""
    while i < n:
        c = css[i]
        if c == "{":
            cab = buf.strip(); buf = ""
            if cab.startswith("@"):
                if cab.startswith("@keyframes") or cab.startswith("@font-face") or cab.startswith("@-webkit-keyframes"):
                    # saltear el bloque entero
                    d = 1; i += 1
                    while i < n and d:
                        d += {"{": 1, "}": -1}.get(css[i], 0); i += 1
                    continue
                pila.append(cab)
            else:
                j = css.index("}", i)
                out.append((tuple(pila), cab, css[i + 1:j])); i = j + 1; continue
        elif c == "}":
            if pila: pila.pop()
            buf = ""
        else:
            buf += c
        i += 1
    return out


def main():
    lineas = ["/* GENERADO por herramientas/tipos_v5.py (2.49): no editar a mano. Los tamaños de letra de la 2.46.1 llevados a los ocho estilos. */"]
    vistos = 0
    for f in FUENTES:
        css = (RAIZ / f).read_text(encoding="utf-8")
        lineas.append(f"/* ── {f} ── */")
        for ctx, sel, cuerpo in reglas(css):
            decl = []
            for d in cuerpo.split(";"):
                if ":" not in d: continue
                k, v = d.split(":", 1); k = k.strip().lower(); v = v.strip()
                imp = " !important" if "!important" in v else ""
                if k == "font-size":
                    m = re.match(r"^([\d.]+)px", v)
                    if m:
                        n, rem, lh = estilo(float(m.group(1)))
                        decl.append(f"font-size:{rem}{imp}"); decl.append(f"line-height:{lh}{imp}")
                elif k == "font":
                    m = re.search(r"([\d.]+)px", v)
                    if m:
                        n, rem, lh = estilo(float(m.group(1)))
                        decl.append(f"font-size:{rem}{imp}"); decl.append(f"line-height:{lh}{imp}")
                    if re.search(r"\b300\b", v): decl.append(f"font-weight:400{imp}")
                elif k == "font-weight" and v.startswith("300"):
                    decl.append(f"font-weight:400{imp}")
                elif k == "line-height" and re.match(r"^[\d.]+px", v):
                    pass  # el interlineado en px lo pisa el del estilo (va con el font-size de la misma regla)
            if not decl: continue
            vistos += 1
            regla = sel + "{" + ";".join(dict.fromkeys(decl)) + "}"
            for c in reversed(ctx):
                regla = c + "{" + regla + "}"
            lineas.append(regla)
    # ── 2 · los rellenos dorados: --accent pasa a ser el dorado para TEXTO (oro-texto, que se lee sobre pergamino) y donde la
    #    2.46.1 lo usaba de relleno (botones, tildes, barras, puntos) va el dorado de acción, con su texto (sobre-accion)
    lineas.append("/* ── los rellenos dorados (--accent era relleno y texto a la vez; ahora el relleno es --accion) ── */")
    rell = 0
    PROPS = ("background", "background-color", "fill", "border", "border-color", "border-left", "border-top", "border-bottom", "border-right", "outline", "box-shadow")
    for f in FUENTES:
        css = (RAIZ / f).read_text(encoding="utf-8")
        for ctx, sel, cuerpo in reglas(css):
            decl, tiene_fondo, color = [], False, None
            for d in cuerpo.split(";"):
                if ":" not in d: continue
                k, v = d.split(":", 1); k = k.strip().lower(); v = v.strip()
                if k == "color": color = v
                if k in PROPS and re.search(r"var\(--accent\)", v) and "color-mix" not in v:
                    decl.append(k + ":" + v.replace("var(--accent)", "var(--accion)"))
                    if k in ("background", "background-color", "fill"): tiene_fondo = True
            if not decl: continue
            if tiene_fondo and color and "accent-ink" not in color and "--accent)" not in color:
                decl.append("color:var(--sobre-accion)" + (" !important" if "!important" in color else ""))
            rell += 1
            regla = sel + "{" + ";".join(decl) + "}"
            for c in reversed(ctx):
                regla = c + "{" + regla + "}"
            lineas.append(regla)
    # ── 3 · los colores de Scaeli+ (data-acento, también el litúrgico): quien eligió uno lo sigue viendo. El dorado es el de siempre;
    #    con un color elegido, el texto va en su tono (el oscuro en pergamino, el claro en negro) y los rellenos en el claro.
    lineas.append("/* ── los colores elegidos (Scaeli+ y premios): texto en su tono y rellenos en el claro ── */")
    v3 = (RAIZ / "css/v3.css").read_text(encoding="utf-8")
    ac = 0
    for m in re.finditer(r'^(:root(?:\[data-theme="light"\])?\[data-acento="[^"]+"\](?:\[data-lit="[^"]+"\])?)\{--accent:(#[0-9A-Fa-f]{6})', v3, flags=re.M):
        sel, col = m.group(1), m.group(2)
        r, g, b = int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)
        claro = '[data-theme="light"]' in sel
        d = [f"--accent:{col}!important", f"--accent-dim:rgba({r},{g},{b},.14)!important", f"--accent-line:rgba({r},{g},{b},.45)!important"]
        if not claro: d.append(f"--accion:{col}!important")
        lineas.append(":root" + sel + "{" + ";".join(d) + "}"); ac += 1
    (RAIZ / "css/v5-tipos.css").write_text("\n".join(lineas) + "\n", encoding="utf-8")
    print("v5-tipos.css:", vistos, "reglas de letra,", rell, "de relleno dorado,", ac, "de colores elegidos")


if __name__ == "__main__":
    main()
