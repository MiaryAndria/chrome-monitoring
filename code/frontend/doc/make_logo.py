from PIL import Image, ImageDraw, ImageFont
import pathlib

FONT = r"C:\Users\miary\AppData\Local\Microsoft\Windows\Fonts\DMSans-SemiBold.ttf"  # graisse 600, comme .brand-title
NAVY = "#09405A"
SURFACE = "#E4F4F7"

# Le logo est du texte : DM Sans SemiBold 19px, letter-spacing -0.01em
TAILLE = 152          # 8x la taille réelle (19px)
TRACKING = -0.01 * TAILLE

police = ImageFont.truetype(FONT, TAILLE)


def largeur_texte(texte):
    total = 0
    for i, ch in enumerate(texte):
        total += police.getlength(ch)
        if i < len(texte) - 1:
            total += TRACKING
    return total


def dessiner(texte, couleur, fond=None):
    w = int(largeur_texte(texte))
    bbox = police.getbbox("GT")
    h = bbox[3] - bbox[1]
    marge = int(TAILLE * 0.45)
    largeur, hauteur = w + marge * 2, h + marge * 2

    image = Image.new("RGBA", (largeur, hauteur), fond if fond else (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    x = marge
    base = marge - bbox[1]
    for i, ch in enumerate(texte):
        draw.text((x, base), ch, font=police, fill=couleur)
        x += police.getlength(ch)
        if i < len(texte) - 1:
            x += TRACKING

    return image


out = pathlib.Path("doc")

# 1) Version telle qu'affichée dans la navbar (texte clair sur navy)
navy = dessiner("GT", SURFACE, NAVY)
navy.convert("RGB").save(out / "logo-gt.png")

# 2) Version transparente, texte navy (pour fond clair)
dessiner("GT", NAVY).save(out / "logo-gt-transparent.png")

# 3) Version transparente, texte clair (pour fond sombre)
dessiner("GT", SURFACE).save(out / "logo-gt-light.png")

# 4) SVG vectoriel équivalent
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">
  <text x="8" y="31"
        font-family="'DM Sans', system-ui, sans-serif"
        font-size="19"
        font-weight="600"
        letter-spacing="-0.19"
        fill="{NAVY}">GT</text>
</svg>
'''
(out / "logo-gt.svg").write_text(svg, encoding="utf-8")

for f in ["logo-gt.png", "logo-gt-transparent.png", "logo-gt-light.png", "logo-gt.svg"]:
    print(f, (out / f).stat().st_size, "octets")
