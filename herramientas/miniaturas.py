# Crea versiones chicas (480 px de ancho, WebP) de las imágenes de producto para la grilla,
# los relacionados, el carrito y las miniaturas del detalle.
# img/productos/<id>/<nombre>.jpg  ->  img/productos/<id>/chica/<nombre>.webp
# Solo rehace las que cambiaron. Correrlo después de generar o cambiar imágenes:
#   python3 herramientas/miniaturas.py
# Requiere Pillow: pip install pillow
import os, sys
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CARPETA = os.path.join(RAIZ, 'img', 'productos')
ANCHO, CALIDAD = 480, 78

hechas = total_antes = total_despues = 0
for prod in sorted(os.listdir(CARPETA)):
    dir_prod = os.path.join(CARPETA, prod)
    if not os.path.isdir(dir_prod):
        continue
    dir_chica = os.path.join(dir_prod, 'chica')
    os.makedirs(dir_chica, exist_ok=True)
    jpgs = [f for f in os.listdir(dir_prod) if f.lower().endswith('.jpg')]
    for f in jpgs:
        origen = os.path.join(dir_prod, f)
        destino = os.path.join(dir_chica, f[:-4] + '.webp')
        if os.path.exists(destino) and os.path.getmtime(destino) >= os.path.getmtime(origen):
            continue
        with Image.open(origen) as im:
            alto = round(im.height * ANCHO / im.width)
            im.convert('RGB').resize((ANCHO, alto), Image.LANCZOS).save(destino, 'WEBP', quality=CALIDAD, method=6)
        hechas += 1
        total_antes += os.path.getsize(origen)
        total_despues += os.path.getsize(destino)
    # borrar miniaturas de imágenes que ya no existen
    for f in os.listdir(dir_chica):
        if f.endswith('.webp') and f[:-5] + '.jpg' not in jpgs:
            os.remove(os.path.join(dir_chica, f))

if hechas:
    print(f'{hechas} miniaturas: {total_antes // 1024} KB -> {total_despues // 1024} KB')
else:
    print('Miniaturas al día.')
