"""GoAssistance – zdjęcia do bloga (kopia skryptu GoDetailer).

Z jednego zdjęcia robi trzy pliki w assets/img/blog/:
  <nazwa>-1600.webp  zdjęcie główne wpisu (1600×900, 16:9)
  <nazwa>-800.webp   miniatura na liście (800×450)
  <nazwa>-og.jpg     grafika do udostępniania (1200×630)
<nazwa> = nazwa pliku źródłowego + dzisiejsza data, np. parujace-szyby-20261209.
Nowa data w nazwie = przeglądarki nie pokażą starej wersji (obrazki mają cache na rok).

Użycie (z katalogu repo):
  npm run blog:zdjecia -- content/blog/zdjecia/parujace-szyby.jpg
  npm run blog:zdjecia -- zdjecie.jpg --kadr 50,40
  npm run blog:zdjecia -- zdjecie.jpg --rozmyj 62,70,20,8 --rozmyj 10,10,15,20

  --kadr X,Y         który fragment ma zostać przy przycinaniu (w % szerokości i wysokości, domyślnie 50,50)
  --rozmyj x,y,s,w   rozmyj prostokąt (lewy górny róg x,y + szerokość, wysokość – wszystko w % zdjęcia);
                     do tablic rejestracyjnych i twarzy, można podać kilka razy
  --nazwa NAZWA      własna nazwa zamiast nazwy pliku (bez daty)
Wymaga: pip install pillow (opcjonalnie pillow-heif dla zdjęć .HEIC z iPhone'a).
"""
import argparse
import datetime
import os
import re
import sys
import unicodedata

from PIL import Image, ImageFilter, ImageOps

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:
    pass

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "img", "blog")
PL = str.maketrans("ąćęłńóśźżĄĆĘŁŃÓŚŹŻ", "acelnoszzACELNOSZZ")


def slugify(s):
    s = unicodedata.normalize("NFKD", s.translate(PL)).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def pair(s, n):
    vals = [float(v) for v in s.split(",")]
    if len(vals) != n or not all(0 <= v <= 100 for v in vals):
        raise argparse.ArgumentTypeError(f"podaj {n} liczby 0–100 oddzielone przecinkami")
    return vals


def crop_to(img, ratio, fx, fy):
    """Przytnij do proporcji ratio (szer/wys), zachowując punkt (fx, fy) w % możliwie w środku."""
    w, h = img.size
    if w / h > ratio:
        cw, ch = round(h * ratio), h
    else:
        cw, ch = w, round(w / ratio)
    left = min(max(round(w * fx / 100 - cw / 2), 0), w - cw)
    top = min(max(round(h * fy / 100 - ch / 2), 0), h - ch)
    return img.crop((left, top, left + cw, top + ch))


def main():
    ap = argparse.ArgumentParser(description="Zdjęcia do bloga GoAssistance")
    ap.add_argument("zdjecie")
    ap.add_argument("--kadr", type=lambda s: pair(s, 2), default=[50, 50])
    ap.add_argument("--rozmyj", type=lambda s: pair(s, 4), action="append", default=[])
    ap.add_argument("--nazwa")
    a = ap.parse_args()

    img = ImageOps.exif_transpose(Image.open(a.zdjecie)).convert("RGB")
    w, h = img.size
    for x, y, rw, rh in a.rozmyj:
        box = (round(w * x / 100), round(h * y / 100), round(w * (x + rw) / 100), round(h * (y + rh) / 100))
        region = img.crop(box)
        radius = max(12, round(max(region.size) / 6))
        img.paste(region.filter(ImageFilter.GaussianBlur(radius)), box)

    if w < 1600:
        print(f"Uwaga: zdjęcie ma tylko {w} px szerokości (zalecane min. 1600) – na dużych ekranach może być mniej ostre.")

    name = f"{slugify(a.nazwa or os.path.splitext(os.path.basename(a.zdjecie))[0])}-{datetime.date.today():%Y%m%d}"
    os.makedirs(OUT, exist_ok=True)
    fx, fy = a.kadr

    wide = crop_to(img, 16 / 9, fx, fy)
    wide.resize((1600, 900), Image.LANCZOS).save(os.path.join(OUT, f"{name}-1600.webp"), "WEBP", quality=80, method=6)
    wide.resize((800, 450), Image.LANCZOS).save(os.path.join(OUT, f"{name}-800.webp"), "WEBP", quality=78, method=6)
    crop_to(img, 1200 / 630, fx, fy).resize((1200, 630), Image.LANCZOS).save(
        os.path.join(OUT, f"{name}-og.jpg"), "JPEG", quality=82, optimize=True, progressive=True)

    for suf in ("-1600.webp", "-800.webp", "-og.jpg"):
        p = os.path.join(OUT, name + suf)
        print(f"  assets/img/blog/{name}{suf}  ({os.path.getsize(p) // 1024} KB)")
    print(f"\nW nagłówku wpisu wpisz:  zdjecie: {name}")
    print("Sprawdź pliki – tablice rejestracyjne i twarze muszą być nieczytelne.")


if __name__ == "__main__":
    main()
