# Scaeli Daily 2.47 · tildes de la Torres Amat (Lorenzo, 25/12: «corregí "El estaba" → "él estaba" y las demás tildes»).
# La edición antigua no acentúa las mayúsculas ni sigue la ortografía de hoy. Se corrige solo lo seguro:
#  · «El» pronombre al empezar la oración → «Él» (cuando lo que sigue es un verbo, un pronombre átono, «no», «entonces»…; «El Señor», «El que» quedan)
#  · «dió», «fué», «vió» → «dio», «fue», «vio»
#  · mayúscula inicial sin tilde cuando la palabra, en minúscula, solo aparece con tilde («Angeles» → «Ángeles», «Animo» → «Ánimo»)
# Uso: python3 herramientas/ta_tildes.py   (corrige biblia-ta/*.json y el campo «ta» de evangelio/*.json; se puede correr de nuevo sin efecto)
import json, glob, re, collections, os
R = os.path.join(os.path.dirname(__file__), "..")
PRON_SIG = set("""me te se le les lo los la las nos os no entonces luego y en a sólo solo es estaba era ha había tiene respondió manda hace fue hablará conoce guarda
procuraba enseñaba bajó edificará dirigirá puso cambia revela triunfará será abrió preparó permanecerá convirtió hará abate estableció dirá juzgará
escuchó despacha despide anuncia traslada conmueve hizo descubre sale juzga llega extendió atrae esconde está desprecia duerme resplandecerá tendrá
sea amenaza destruirá dará podía alcanza penetra existe celebra rociará asentó confesó pondrá construirá restauró llama dijo""".split())
LIBROS = [f for f in glob.glob(os.path.join(R, "biblia-ta", "*.json")) if not f.endswith(("indice.json", "mapa.json"))]
pal = collections.Counter()
for f in LIBROS:
    for cap in json.load(open(f, encoding="utf-8"))["c"]:
        for v in cap: pal.update(re.findall(r"\w+", v))
ACC = {"a": "á", "e": "é", "i": "í", "o": "ó", "u": "ú"}
MAY = {}
for w in pal:
    if len(w) > 1 and w[0] in "AEIOU" and w[1:].islower():
        lw = w.lower(); c = ACC[lw[0]] + lw[1:]
        if pal.get(c, 0) and not pal.get(lw, 0): MAY[w] = c[0].upper() + c[1:]
def tildes(t):
    if not isinstance(t, str): return t
    t = re.sub(r"\bEl(?=(,| (\w+)))", lambda m: "Él" if m.group(1) == "," or (m.group(2) in PRON_SIG) else "El", t)
    t = re.sub(r"\b(d|f|v)(ió|ué)\b", lambda m: {"dió": "dio", "fué": "fue", "vió": "vio"}.get(m.group(0), m.group(0)), t)
    t = re.sub(r"\b(Dió|Fué|Vió)\b", lambda m: {"Dió": "Dio", "Fué": "Fue", "Vió": "Vio"}[m.group(0)], t)
    t = re.sub(r"\b\w+\b", lambda m: MAY.get(m.group(0), m.group(0)), t)
    return t
n = 0
for f in LIBROS:
    d = json.load(open(f, encoding="utf-8")); antes = json.dumps(d, ensure_ascii=False)
    d["c"] = [[tildes(v) for v in cap] for cap in d["c"]]
    s = json.dumps(d, ensure_ascii=False)
    if s != antes:
        n += 1; open(f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")) if "\n" not in open(f, encoding="utf-8").read(200) else json.dumps(d, ensure_ascii=False, indent=1))
e = 0
for f in glob.glob(os.path.join(R, "evangelio", "2*.json")):
    d = json.load(open(f, encoding="utf-8")); antes = json.dumps(d, ensure_ascii=False)
    for k in ("primera", "salmo", "segunda", "evangelio"):
        if isinstance(d.get(k), dict) and "ta" in d[k]: d[k]["ta"] = tildes(d[k]["ta"])
    if json.dumps(d, ensure_ascii=False) != antes:
        e += 1; open(f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
print("libros cambiados", n, "· días cambiados", e, "· mayúsculas", MAY)
