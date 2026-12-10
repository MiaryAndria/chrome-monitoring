from PIL import Image, ImageDraw, ImageFont
import os, pathlib

W, H = 1440, 980
BG = "#F7F8F9"
CARD = "#FFFFFF"
INK = "#09405A"
SUB = "#3F6B7B"

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)


def font(size, bold=False):
    candidates = [
        (r"C:\Windows\Fonts\seguisb.ttf", True),
        (r"C:\Windows\Fonts\segoeuib.ttf", True),
        (r"C:\Windows\Fonts\segoeui.ttf", False),
        (r"C:\Windows\Fonts\arial.ttf", False),
    ]
    for path, is_bold in candidates:
        if os.path.exists(path) and (is_bold == bold):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


F_TITLE = font(30, True)
F_SUB = font(14)
F_SECTION = font(17, True)
F_HEX = font(19, True)
F_ROLE = font(12)
F_SMALL = font(11)


def lum(h):
    h = h.lstrip("#")
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x/12.92 if x <= 0.04045 else ((x+0.055)/1.055) ** 2.4 for x in c]
    return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]


def contrast(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


SURFACE = "#E4F4F7"

COLORS = [
    ("#09405A", "Texte, navbar, éléments actifs", "navy"),
    ("#3F6B7B", "Texte secondaire", "slate"),
    ("#2789A0", "Icônes, graphiques, TOUTES les bordures", "teal"),
    ("#74D6B7", "Succès (remplace 5CC9A7)", "mint"),
    ("#F2B84B", "Avertissement", "amber"),
    ("#D64545", "Critique", "red"),
    ("#E4F4F7", "Cartes, tableaux, texte sur fond sombre", "white"),
    ("#D2E6EA", "Fond de page UNIQUEMENT", "canvas"),
]

d.text((60, 42), "Palette SFI · 8 couleurs, aucune autre", font=F_TITLE, fill=INK)
d.text((60, 84), "Couleurs autorisées dans tout le site. Les transparences (rgba) sont les mêmes couleurs.",
       font=F_SUB, fill=SUB)

card_w, card_h, gap = 320, 200, 22
x0, y0 = 60, 140
for i, (hexv, role, name) in enumerate(COLORS):
    col, row = i % 4, i // 4
    x = x0 + col * (card_w + gap)
    y = y0 + row * (card_h + gap)
    d.rounded_rectangle([x, y, x + card_w, y + card_h], radius=14, fill=CARD, outline="#E3E8EA")
    d.rounded_rectangle([x + 16, y + 16, x + card_w - 16, y + 104], radius=10, fill=hexv, outline="#DCE3E6")
    d.text((x + 18, y + 118), hexv, font=F_HEX, fill=INK)
    d.text((x + 18, y + 146), name, font=F_SMALL, fill="#6E8791")
    d.text((x + 18, y + 164), role, font=F_ROLE, fill=SUB)
    cr = contrast(hexv, SURFACE)
    label = "surface de référence" if hexv.upper() == SURFACE else f"contraste sur E4F4F7 : {cr:.2f}:1"
    d.text((x + 18, y + 182), label, font=F_SMALL, fill="#6E8791")

# règles
ry = 620
d.text((60, ry), "Règles appliquées", font=F_SECTION, fill=INK)
rules = [
    "19657C supprimé  →  remplacé partout par 09405A (sauf menu actif sur navbar navy, passé en 2789A0).",
    "5CC9A7 supprimé  →  remplacé partout par 74D6B7.",
    "Bordures de cartes, champs et boutons : 2789A0 à 45 % d'opacité.",
    "Filets internes / séparateurs : 2789A0 à 28 %. Pistes de barres : 2789A0 à 16 %.",
    "Fond de page : D2E6EA uniquement. Cartes et tableaux : E4F4F7.",
    "Libellés posés sur un bandeau navy : E4F4F7.",
    "Aucune encre ni nuance dérivée : plus de 147053, 7A5210, A83232, 1A6A7D, B2CBD2, CBDFE4…",
]
for i, r in enumerate(rules):
    d.text((60, ry + 38 + i * 26), "•  " + r, font=F_ROLE, fill=SUB)

out = pathlib.Path("doc") / "palette-couleurs.png"
img.save(out)
print(out.resolve(), img.size)
