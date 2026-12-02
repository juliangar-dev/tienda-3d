# Tienda 3D

Tienda web para vender piezas impresas en 3D: catálogo, carrito y pedido por WhatsApp.

## Qué hace

- Muestra los productos con precio, colores y estado (disponible, a pedido o sin stock).
- Carrito que se guarda en el navegador.
- Arma el mensaje del pedido con el detalle y el total, y lo abre en WhatsApp.
- Muestra el crédito de cada diseño según su licencia.

## Cómo usarla

1. Editá `js/config.js` con el nombre de la tienda y el número de WhatsApp.
2. Cargá los productos en `js/productos.js`.
3. Abrí `index.html` en el navegador, o publicala con GitHub Pages.

## Pruebas

```
node --test
```

## Estructura

```
index.html
css/estilos.css
js/config.js      datos de la tienda
js/productos.js   catálogo
js/carrito.js     lógica del carrito (probada)
js/app.js         dibuja la página
tests/            pruebas automáticas
```

## Créditos de diseños

Cada producto indica el autor y la licencia del modelo 3D. Solo se venden modelos cuya licencia lo permite (por ejemplo, CC BY 4.0).
