"""
Druckfähige QR-Codes (SVG) für die Kampagnenseite /kennenlernen, je Welle
ein Code mit ?welle=XX. Fehlerkorrektur M, Ruhezone 4 Module (Norm).

Ausgabe nach print-assets/qr/ (wird nicht mit deployt, nur public/ geht
online). Benötigt segno:  pip install segno

  python scripts/qr-codes.py            Wellen 01 bis 05
  python scripts/qr-codes.py 6 12       Wellen 06 bis 12
"""
import os
import sys

import segno

BASIS = 'https://quadratblick.de/kennenlernen?welle='
ZIEL = 'print-assets/qr'


def main():
    von, bis = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) == 3 else (1, 5)
    os.makedirs(ZIEL, exist_ok=True)
    for n in range(von, bis + 1):
        welle = f'{n:02d}'
        qr = segno.make_qr(BASIS + welle, error='m', boost_error=False)
        # scale=10: 10 Einheiten je Modul, im Layout frei skalierbar (Vektor)
        qr.save(f'{ZIEL}/kennenlernen-welle-{welle}.svg', scale=10, border=4, dark='#000000', light='#ffffff')
        print(welle, qr.designator, BASIS + welle)


if __name__ == '__main__':
    main()
