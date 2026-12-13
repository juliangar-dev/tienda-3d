# Render de productos

Genera las imágenes de la tienda a partir de los modelos 3D (3MF de Bambu Studio), con el mismo fondo, luz y sombra, en cada color y vista.

1. Convertir un 3MF en mallas:
   `python3 convertir.py carpeta-del-3mf-descomprimido mallas/id-del-producto`
2. Instalar three.js y Playwright: `npm install three playwright`
3. Servir la raíz del proyecto: `python3 -m http.server 8766`
4. Generar: `node generar.js` (o `node generar.js id-del-producto`)

Las mallas no se suben al repositorio: son de los diseñadores originales.
Las fotos en ambiente usan iluminación HDR de Poly Haven (CC0), incluida en `@pmndrs/assets` (`npm install @pmndrs/assets`).
Las imágenes salen en `img/productos/<id>/<color>-<vista>.jpg`.
