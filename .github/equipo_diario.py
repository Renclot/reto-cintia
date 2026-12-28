"""Reto Cintia: equipo nuevo cada día a las 00:00 de España, sin que nadie lo sepa antes (ni Renclot).

APAGADO mientras dure la serie de vídeos: entonces el equipo es el de su vídeo de las 19:00 y lo sube el PC de Renclot.
Se enciende con «desde» en .github/automatico.json (lo pone web_diario.py --fin-serie): primer día con equipo automático.

Lo ejecuta GitHub (.github/workflows/equipo_diario.yml) y, de reserva, el PC de Renclot (web_diario.py).
Saca 6 Pokémon al azar (estadísticas base de 420 a 580, sin repetir los de los últimos 20 días) y los pone en la partida:
  hoy_tope.sav (Nv 80, de datos.js), hoy_normal.sav (los mismos a Nv 60, de .github/nivel60.json), hoy.json y dias/indice.json.
Si el equipo de hoy ya está, no toca nada: se puede lanzar las veces que haga falta.

Uso: python .github/equipo_diario.py [--esperar]     (--esperar: si falta poco para las 00:00, espera)
Sale con «NUEVO» en la última línea si ha cambiado el equipo.
"""
import base64, datetime, json, os, secrets, struct, subprocess, sys, time

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN, MAX, SIN_REPETIR = 420, 580, 20
ESPERA_MAX = 70 * 60
OFF_N, OFF_EQ, TAM, BLOQUE_INI, BLOQUE_FIN, OFF_CRC = 0x4009C, 0x400A0, 236, 0x40000, 0x4CF18, 0x4CF2A


def ahora():
    """Hora de España (a mano: en Windows puede no haber zonas horarias). Verano: último domingo de marzo a último de octubre."""
    u = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    def ultimo_domingo(mes):
        d = datetime.datetime(u.year, mes, 31, 1)
        return d - datetime.timedelta(days=(d.weekday() + 1) % 7)
    return u + datetime.timedelta(hours=2 if ultimo_domingo(3) <= u < ultimo_domingo(10) else 1)


def ruta(*p):
    return os.path.join(WEB, *p)


def leer(*p):
    return json.load(open(ruta(*p), encoding="utf-8"))


def escribir(dato, *p):
    with open(ruta(*p), "w", encoding="utf-8", newline="\n") as f:
        json.dump(dato, f, ensure_ascii=False, indent=1)


def crc16(d, ini, fin):
    c = 0xFFFF
    for x in d[ini:fin]:
        c ^= x << 8
        for _ in range(8):
            c = ((c << 1) ^ 0x1021) & 0xFFFF if c & 0x8000 else (c << 1) & 0xFFFF
    return c


def poner(base, crudos):
    d = bytearray(base)
    d[OFF_EQ:OFF_EQ + 6 * TAM] = b"".join(crudos)
    d[OFF_N:OFF_N + 4] = (6).to_bytes(4, "little")
    d[OFF_CRC:OFF_CRC + 2] = crc16(d, BLOQUE_INI, BLOQUE_FIN).to_bytes(2, "little")
    return bytes(d)


def inicio():
    d = leer(".github", "automatico.json")["desde"]
    return datetime.date.fromisoformat(d) if d else datetime.date.max


def falta(fecha):
    return fecha >= inicio() and leer("hoy.json")["fecha"] < fecha.isoformat()


def hacer(fecha):
    t = open(ruta("datos.js"), encoding="utf-8").read()
    pokes = json.loads(t[t.index("["):t.rindex(";")])
    n60 = leer(".github", "nivel60.json")
    base = open(ruta("hoy_tope.sav"), "rb").read()
    indice = leer("dias", "indice.json")
    vistos = {e for d in indice[-SIN_REPETIR:] for e in d["especies"]}
    lista = [i for i, p in enumerate(pokes) if MIN <= p["b"] <= MAX and i + 1 not in vistos]
    salon = base[0x20000:0x22AC0] + base[0x60000:0x62AC0]
    while True:
        ids = secrets.SystemRandom().sample(lista, 6)
        var = [secrets.randbelow(2) for _ in ids]
        tope = [base64.b64decode(pokes[i]["80"][v][0]) for i, v in zip(ids, var)]
        normal = [base64.b64decode(n60[str(i + 1)][v]) for i, v in zip(ids, var)]
        pids = [struct.unpack_from("<I", c, 0)[0] for c in tope]
        # nunca uno que ya esté en el Salón de la Fama de la partida: valdría como victoria sin jugar
        if len(set(pids)) == 6 and not any(struct.pack("<I", p) in salon for p in pids):
            break
    if any(len(c) != TAM for c in tope + normal) or pids != [struct.unpack_from("<I", c, 0)[0] for c in normal]:
        sys.exit("datos raros: no se cambia el equipo")
    dia = max(d["dia"] for d in indice) + 1
    hoy = fecha.isoformat()
    equipo = [{"n": pokes[i]["n"], "especie": i + 1, "pid": p, "t": pokes[i]["t"], "ataques": pokes[i]["80"][v][1]}
              for i, v, p in zip(ids, var, pids)]
    open(ruta("hoy_tope.sav"), "wb").write(poner(base, tope))
    open(ruta("hoy_normal.sav"), "wb").write(poner(base, normal))
    escribir({"fecha": hoy, "dia": dia, "cambia": 0, "equipo": equipo,
              "pk": {"tope": [base64.b64encode(c).decode() for c in tope], "normal": [base64.b64encode(c).decode() for c in normal]}}, "hoy.json")
    indice = [d for d in indice if d["fecha"] != hoy and d["dia"] != dia]
    indice.append({"fecha": hoy, "dia": dia, "pids": pids, "especies": [i + 1 for i in ids]})
    escribir(indice, "dias", "indice.json")
    return dia


def git(*c):
    return subprocess.run(["git", "-C", WEB, *c], capture_output=True, text=True, encoding="utf-8")


def publicar():
    """Hace el equipo de hoy sobre lo último publicado y lo sube. Solo en una copia que se pueda pisar (GitHub o web_auto)."""
    for n in range(6):
        git("fetch", "-q", "origin", "main")
        git("reset", "-q", "--hard", "origin/main")
        fecha = ahora().date()
        if not falta(fecha):
            print("nada que hacer; equipo publicado:", leer("hoy.json")["fecha"], "| automático desde:", leer(".github", "automatico.json")["desde"])
            return False
        dia = hacer(fecha)
        git("add", "hoy.json", "hoy_tope.sav", "hoy_normal.sav", "dias/indice.json")
        git("commit", "-q", "-m", f"Día {dia} ({fecha.isoformat()})")
        r = git("push", "-q", "origin", "HEAD:main")
        if r.returncode == 0:
            print(f"Día {dia} ({fecha.isoformat()}) subido a las {ahora():%H:%M:%S}\nNUEVO")
            return True
        print("no ha subido, se intenta otra vez:", r.stderr.strip()[-200:])
        time.sleep(5 * (n + 1))
    sys.exit("no se ha podido subir")


if __name__ == "__main__":
    a = ahora()
    if not falta(a.date()) and "--esperar" in sys.argv:
        manana = datetime.datetime.combine(a.date() + datetime.timedelta(days=1), datetime.time(0, 0, 2))
        s = (manana - a).total_seconds()
        if s > ESPERA_MAX or manana.date() < inicio():
            sys.exit(print(f"son las {a:%H:%M} en España: aún no toca"))
        print(f"son las {a:%H:%M} en España: espero {s / 60:.0f} min", flush=True)
        time.sleep(s)
    publicar()
