# Tienda 3D

Tienda web para vender piezas impresas en 3D: catálogo con categorías, detalle de producto, carrito y pedido por WhatsApp con forma de entrega y de pago.

## Qué hace

- Muestra los productos con precio, colores y estado (disponible, a pedido o sin stock).
- Carrito que se guarda en el navegador.
- El cliente completa su nombre, cómo recibe el pedido y cómo paga.
- Arma el mensaje del pedido con el detalle, el total y esos datos, y lo abre en WhatsApp.
- Los productos se pueden ocultar sin borrarlos (`visible: false`).
- Promociones reales configurables: descuento por transferencia, envío gratis desde un monto y campañas con cuenta regresiva que se suceden solas por fecha (por ejemplo Navidad y después Reyes).
- Fecha estimada de entrega en cada producto y en el carrito, contando días hábiles y feriados.
- Temporadas: fuera de fecha, los productos de una categoría (por ejemplo Navidad) pasan al final, y las etiquetas como "Nuevo" vencen solas.
- Cada pedido lleva un código; `verificar.html` compara el mensaje recibido con los precios reales y detecta si fue modificado.
- Ordenar por precio, link propio para cada producto y productos relacionados en el detalle.
- Formulario de pedido a medida que arma el mensaje de presupuesto.
- Botón de arrepentimiento con formulario (Res. 424/2020), términos y condiciones y política de privacidad.
- Página propia para cada producto (`p/<id>/`) con título, descripción y vista previa al compartir, datos estructurados (schema.org), sitemap y página 404.
- Miniaturas WebP y tipografías alojadas en el sitio, sin pedidos a terceros.
- Paleta de filamentos con stock: los colores que faltan se ven tachados y no se pueden elegir.
- Ilustraciones propias de cada producto (`js/ilustraciones.js`) que se pintan con el color elegido, hasta tener fotos reales.
- Galería con zoom, visor a pantalla completa y deslizar en el celular.
- Opiniones de clientes (`js/resenas.js`); la sección aparece cuando hay al menos una.

## Cómo usarla

1. Editá `js/config.js` con el nombre de la tienda y el número de WhatsApp.
2. Cargá los productos en `js/productos.js`.
3. Abrí `index.html` en el navegador, o publicala con GitHub Pages.
4. Después de cambiar productos, imágenes o `index.html`, regenerá las miniaturas y las páginas de producto:

```
python3 herramientas/miniaturas.py
node herramientas/paginas-producto.js
```

Para revisar la tienda en un navegador real (portada y todos los productos, en celular y compu), con la tienda servida en el puerto 8790: `node herramientas/revisar.js`.

Cada producto tiene su página en `p/<id>/` (título, descripción y vista previa propias al compartir el link), y la grilla usa las miniaturas WebP de `img/productos/<id>/chica/`.

## Pruebas

```
node --test
```

## Estructura

```
index.html            tienda
arrepentimiento.html  botón de arrepentimiento
terminos.html         términos y condiciones
privacidad.html       política de privacidad
404.html              página no encontrada
verificar.html        verificador de pedidos
css/estilos.css
js/config.js      datos de la tienda
js/productos.js   catálogo y filamentos
js/resenas.js     opiniones de clientes
js/ilustraciones.js  dibujos de los productos
js/carrito.js     lógica del carrito (probada)
js/app.js         dibuja la página
js/pagina.js      formulario de arrepentimiento
tests/            pruebas automáticas
p/<id>/           página de cada producto (generada)
herramientas/     scripts para miniaturas y páginas de producto
```

## Créditos de diseños

Cada producto indica el autor y la licencia del modelo 3D. Solo se venden modelos cuya licencia lo permite (por ejemplo, CC BY 4.0).
