"""GoAssistance – okładki wpisów na blogu (bez zdjęcia).

Dopóki nie mamy własnych zdjęć z akcji, każdy wpis dostaje okładkę graficzną w kolorach marki:
grafitowe tło, żółte skosy (motyw z sygnetu), logo, etykieta i tytuł wpisu.
Robi trzy pliki w assets/img/blog/ – tak samo nazwane jak przy zdjęciach (zdjecia.py):
  <nazwa>-1600.webp  okładka wpisu (1600×900)
  <nazwa>-800.webp   miniatura na liście (800×450)
  <nazwa>-og.jpg     grafika do udostępniania (1200×630)

Użycie (z katalogu repo):
  npm run blog:okladka -- --nazwa rozladowany-akumulator --tytul "Rozładowany akumulator – co zrobić?"
  npm run blog:okladka -- --nazwa ... --tytul "..." --etykieta "Awaria auta"
Do nazwy dopisywana jest dzisiejsza data (np. rozladowany-akumulator-20261214) – wpisz ją w pole „zdjecie:”.
Zdjęcia własne dalej robi się skryptem zdjecia.py (npm run blog:zdjecia).
Wymaga: pip install pillow fonttools. Czcionki (Unbounded, Outfit – licencja SIL OFL) są w tools/blog/fonts/.
"""
import argparse
import datetime
import math
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "img", "blog")
FONTS = os.path.join(os.path.dirname(__file__), "fonts")

DARK = (20, 20, 20)
YEL = (255, 196, 0)
WHITE = (255, 255, 255)
GREY = (138, 141, 144)
SKEW = math.tan(math.radians(17))
S1 = [(78.2, 0), (148.5, 0), (72.8, 132.8), (0, 132.8)]
S2 = [(174.7, 0), (223.1, 0), (145.5, 132.8), (97.5, 132.8)]


class Font:
    """Unbounded/Outfit są podzielone na latin i latin-ext – znak bierzemy z pliku, który go ma."""

    def __init__(self, family, px):
        self.parts = []
        for sub in ("latin", "latin-ext"):
            path = os.path.join(FONTS, f"{family}-{sub}.ttf")
            self.parts.append((ImageFont.truetype(path, px), self._cmap(path)))

    @staticmethod
    def _cmap(path):
        from fontTools.ttLib import TTFont
        return set(TTFont(path).getBestCmap())

    def pick(self, ch):
        for f, cmap in self.parts:
            if ord(ch) in cmap:
                return f
        return self.parts[0][0]


def text_width(draw, text, font, track=0.0):
    return sum(draw.textlength(ch, font=font.pick(ch)) + track for ch in text) - (track if text else 0)


def draw_text(draw, xy, text, font, fill, track=0.0):
    x, y = xy
    for ch in text:
        f = font.pick(ch)
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + track
    return x


def wrap(draw, text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = f"{cur} {w}".strip()
        if text_width(draw, test, font) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def render(W, H, title, label):
    ss = 2
    im = Image.new("RGB", (W * ss, H * ss), DARK)
    d = ImageDraw.Draw(im)
    k = W * ss / 1600  # skala względem okładki 1600 px

    # dwa skosy przy prawej krawędzi (żółty szeroki + biały wąski)
    def slab(x_bottom, width, color):
        Hs = H * ss
        d.polygon([(x_bottom + Hs * SKEW, 0), (x_bottom + width + Hs * SKEW, 0), (x_bottom + width, Hs), (x_bottom, Hs)], fill=color)
    slab(W * ss - 430 * k, 230 * k, YEL)
    slab(W * ss - 520 * k, 46 * k, WHITE)

    M = 96 * k
    # logo: sygnet + linia + napis
    sw = 92 * k
    for poly, c in ((S1, YEL), (S2, WHITE)):
        d.polygon([(M + px * sw / 223.1, M + py * sw / 223.1) for px, py in poly], fill=c)
    lh = sw * 132.8 / 223.1
    d.rectangle([M + sw + 22 * k, M - 6 * k, M + sw + 24 * k, M + lh + 6 * k], fill=GREY)
    fw = Font("unbounded-500", int(28 * k))
    draw_text(d, (M + sw + 46 * k, M + lh / 2 - 19 * k), "GOASSISTANCE", fw, WHITE, track=3.2 * k)

    # etykieta z żółtym paskiem
    fl = Font("outfit-500", int(26 * k))
    ly = H * ss * 0.30
    d.polygon([(M + 8 * k, ly + 11 * k), (M + 40 * k, ly + 11 * k), (M + 34 * k, ly + 21 * k), (M + 2 * k, ly + 21 * k)], fill=YEL)
    draw_text(d, (M + 56 * k, ly), label.upper(), fl, YEL, track=4 * k)

    # tytuł – największy rozmiar, który mieści się w 4 liniach
    max_w = W * ss - M - 560 * k
    max_h = H * ss - ly - 60 * k - 190 * k
    size = 92
    while size > 40:
        ft = Font("unbounded-500", int(size * k))
        lines = wrap(d, title, ft, max_w)
        line_h = size * k * 1.2
        if len(lines) <= 4 and len(lines) * line_h <= max_h:
            break
        size -= 4
    y = ly + 70 * k
    for line in lines:
        draw_text(d, (M, y), line, ft, WHITE, track=-0.5 * k)
        y += line_h

    # stopka okładki
    fb = Font("outfit-500", int(28 * k))
    draw_text(d, (M, H * ss - M - 28 * k), "Pomoc drogowa 24/7 · Kraków i okolice · 727 707 513", fb, (205, 205, 205), track=1 * k)
    return im.resize((W, H), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser(description="Okładki wpisów na blogu GoAssistance")
    ap.add_argument("--nazwa", required=True, help="nazwa pliku bez daty, np. rozladowany-akumulator")
    ap.add_argument("--tytul", required=True, help="tytuł na okładce")
    ap.add_argument("--etykieta", default="Poradnik", help="mały napis nad tytułem")
    ap.add_argument("--data", default=None, help="data w nazwie (RRRRMMDD), domyślnie dzisiejsza")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.nazwa):
        sys.exit("--nazwa: tylko małe litery bez polskich znaków, cyfry i myślniki")
    stamp = a.data or datetime.date.today().strftime("%Y%m%d")
    name = f"{a.nazwa}-{stamp}"
    os.makedirs(OUT, exist_ok=True)
    big = render(1600, 900, a.tytul, a.etykieta)
    big.save(os.path.join(OUT, f"{name}-1600.webp"), "WEBP", quality=84, method=6)
    big.resize((800, 450), Image.LANCZOS).save(os.path.join(OUT, f"{name}-800.webp"), "WEBP", quality=82, method=6)
    render(1200, 630, a.tytul, a.etykieta).save(os.path.join(OUT, f"{name}-og.jpg"), "JPEG", quality=86, optimize=True, progressive=True)
    print(f"zdjecie: {name}")


if __name__ == "__main__":
    main()
