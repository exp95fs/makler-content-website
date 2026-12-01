"""
Bilder der Kampagnenseite /kennenlernen: Vorher-Nachher-Paare und
zugeschnittene Kundenlogos. Schreibt src/content/kennenlernen-bilder.json.

Zwei Betriebsarten, gesteuert über src/content/kennenlernen.json:

1. Echte Bildpaare ("vorschauBilder": false)
   Originale unter public/images/kennenlernen/ mit festen Namen
   vorher-1.jpg ... vorher-3.jpg und nachher-1.jpg ... nachher-3.jpg (3:2).
   Varianten (AVIF, WebP, JPG) landen in public/images/opt/.

2. Vorschau ("vorschauBilder": true), NUR FÜR DIE VORSCHAU, NICHT LIVE
   Nachher = vorhandenes Bild eines Beispiel-Inserats ("vorschauQuelle",
   z. B. "wohnung-lauf-18", aus src/content/beispiele.json).
   Vorher  = künstlich abgedunkelte, entsättigte, flauere Kopie davon,
   gespeichert als public/images/opt/kennenlernen-paar-N-vorschau-vorher-*.
   Diese Kopien zeigen keine echte Vorher-Aufnahme und müssen vor der
   Veröffentlichung durch echte Paare ersetzt werden (README).

Logos: schneidet die transparenten Ränder der Kundenlogos ab
(public/images/logos/<name>-zuschnitt.png), damit sie sich nach ihrer
tatsächlichen Fläche ausgleichen lassen.

  python scripts/kennenlernen-bilder.py
"""
import json
import os
import sys

from PIL import Image, ImageEnhance

sys.path.insert(0, os.path.dirname(__file__))
from bilder import oeffnen, varianten  # noqa: E402

KONFIG = 'src/content/kennenlernen.json'
BEISPIELE = 'src/content/beispiele.json'
QUELLE = 'public/images/kennenlernen'
ZIEL = 'public/images/opt'
MANIFEST = 'src/content/kennenlernen-bilder.json'
PAAR = [640, 960, 1440, 1920]


def beispielbild(beispiele, kennung):
    """'wohnung-lauf-18' -> Bild-Metadaten aus beispiele.json."""
    for l in beispiele['listings']:
        for b in l['bilder']:
            if b['basis'].rsplit('/', 1)[-1] == kennung:
                return b
    sys.exit(f'Beispielbild nicht gefunden: {kennung}')


def vorher_simulieren(bild):
    """Flauer, dunkler, entsättigter: nur damit der Slider in der Vorschau
    sichtbar arbeitet."""
    bild = ImageEnhance.Color(bild).enhance(0.45)
    bild = ImageEnhance.Brightness(bild).enhance(0.72)
    bild = ImageEnhance.Contrast(bild).enhance(0.78)
    schleier = Image.new('RGB', bild.size, (128, 124, 118))
    return Image.blend(bild, schleier, 0.12)


def logos_zuschneiden(konfig):
    for l in konfig['logos']:
        pfad = 'public' + l['quelle']
        im = Image.open(pfad).convert('RGBA')
        maske = im.getchannel('A').point(lambda a: 255 if a > 20 else 0)
        rand = 4
        x0, y0, x1, y1 = maske.getbbox()
        box = (max(0, x0 - rand), max(0, y0 - rand), min(im.width, x1 + rand), min(im.height, y1 + rand))
        ziel = 'public' + l['src']
        im.crop(box).save(ziel, optimize=True)
        print('Logo', ziel, im.crop(box).size)


def main():
    with open(KONFIG, encoding='utf-8') as f:
        konfig = json.load(f)
    manifest = {}
    os.makedirs(ZIEL, exist_ok=True)

    if konfig.get('vorschauBilder'):
        with open(BEISPIELE, encoding='utf-8') as f:
            beispiele = json.load(f)
        for n, paar in enumerate(konfig['bildpaare'], 1):
            meta = beispielbild(beispiele, paar['vorschauQuelle'])
            manifest[paar['nachher']] = {k: meta[k] for k in ('basis', 'breiten', 'fallback', 'width', 'height')}
            quelle = f"public{meta['basis']}-{max(meta['breiten'])}.webp"
            slug = f'kennenlernen-paar-{n}-vorschau-vorher'
            bild = vorher_simulieren(oeffnen(quelle))
            manifest[paar['vorher']] = {'basis': f'/images/opt/{slug}', **varianten(bild, ZIEL, slug, meta['breiten'])}
            print('Vorschau-Paar', n, paar['vorschauQuelle'])
    else:
        for paar in konfig['bildpaare']:
            for name in (paar['vorher'], paar['nachher']):
                pfad = f'{QUELLE}/{name}.jpg'
                if not os.path.exists(pfad):
                    sys.exit(f'Fehlt: {pfad}')
                slug = f'kennenlernen-{name}'
                manifest[name] = {'basis': f'/images/opt/{slug}', **varianten(oeffnen(pfad), ZIEL, slug, PAAR)}

    logos_zuschneiden(konfig)
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(len(manifest), 'Bilder im Manifest')


if __name__ == '__main__':
    main()
