"""
Bildvarianten (AVIF, WebP, JPEG-Fallback) für die Kampagnenseite
/kennenlernen. Nutzt `varianten` aus scripts/bilder.py, schreibt aber ein
eigenes Manifest, damit die übrigen Bilder der Website unberührt bleiben.

Originale liegen unter public/images/kennenlernen/ mit festen Namen:
  vorher-1.jpg ... vorher-4.jpg, nachher-1.jpg ... nachher-4.jpg (3:2)
  portrait-fabian.jpg (4:5)
Paar 1 steht im Einstieg, die Paare 2 bis 4 im Abschnitt Vorher-Nachher.
Zum Austauschen die Datei mit gleichem Namen ersetzen und ausführen:

  python scripts/kennenlernen-bilder.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from bilder import oeffnen, varianten  # noqa: E402

QUELLE = 'public/images/kennenlernen'
ZIEL = 'public/images/opt'
MANIFEST = 'src/content/kennenlernen-bilder.json'

PAAR = [640, 960, 1440, 1920]
BILDER = {f'{art}-{n}': PAAR for n in range(1, 5) for art in ('vorher', 'nachher')}
BILDER['portrait-fabian'] = [480, 800, 1200]


def main():
    os.makedirs(ZIEL, exist_ok=True)
    manifest = {}
    for name, breiten in BILDER.items():
        pfad = f'{QUELLE}/{name}.jpg'
        if not os.path.exists(pfad):
            sys.exit(f'Fehlt: {pfad}')
        slug = f'kennenlernen-{name}'
        manifest[name] = {'basis': f'/images/opt/{slug}', **varianten(oeffnen(pfad), ZIEL, slug, breiten)}
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(len(manifest), 'Bilder')


if __name__ == '__main__':
    main()
