# Tienda 3D

Tienda web para vender piezas impresas en 3D: catálogo con categorías, detalle de producto, carrito y pedido por WhatsApp con forma de entrega y de pago.

## Qué hace

- Muestra los productos con precio, colores y estado (disponible, a pedido o sin stock).
- Carrito que se guarda en el navegador.
- El cliente completa su nombre, cómo recibe el pedido y cómo paga.
- Arma el mensaje del pedido con el detalle, el total y esos datos, y lo abre en WhatsApp.
- Los productos se pueden ocultar sin borrarlos (`visible: false`).
- Promociones reales configurables: descuento por transferencia, envío gratis desde un monto y cuenta regresiva de campaña.
- Cada pedido lleva un código; `verificar.html` compara el mensaje recibido con los precios reales y detecta si fue modificado.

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
