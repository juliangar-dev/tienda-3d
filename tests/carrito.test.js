const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/carrito.js');

const productos = [
  { id: 'a', nombre: 'Estrella grande', precio: 9900 },
  { id: 'b', nombre: 'Estrella chica', precio: 5500 }
];
const tienda = { nombre: 'Tienda 3D' };

test('agregar suma cantidad si el producto y color ya están', () => {
  let c = C.agregar([], 'a', 'Rojo', 1);
  c = C.agregar(c, 'a', 'Rojo', 2);
  assert.strictEqual(c.length, 1);
  assert.strictEqual(c[0].cantidad, 3);
});

test('mismo producto en otro color es otra línea', () => {
  let c = C.agregar([], 'a', 'Rojo');
  c = C.agregar(c, 'a', 'Azul');
  assert.strictEqual(c.length, 2);
});

test('agregar no modifica el carrito original', () => {
  const original = [{ id: 'a', color: 'Rojo', cantidad: 1 }];
  C.agregar(original, 'a', 'Rojo', 5);
  assert.strictEqual(original[0].cantidad, 1);
});

test('cantidad en cero quita el producto', () => {
  let c = C.agregar([], 'a', 'Rojo');
  c = C.cambiarCantidad(c, 'a', 'Rojo', 0);
  assert.strictEqual(c.length, 0);
});

test('total suma precio por cantidad', () => {
  let c = C.agregar([], 'a', 'Rojo', 2);
  c = C.agregar(c, 'b', 'Azul', 1);
  assert.strictEqual(C.total(c, productos), 25300);
  assert.strictEqual(C.cantidadTotal(c), 3);
});

test('formato de precio con puntos de miles', () => {
  assert.strictEqual(C.formatoPrecio(10900), '$10.900');
  assert.strictEqual(C.formatoPrecio(500), '$500');
  assert.strictEqual(C.formatoPrecio(1250000), '$1.250.000');
});

test('mensaje del pedido incluye cada línea y el total', () => {
  const c = C.agregar([], 'a', 'Rojo', 2);
  const m = C.mensajePedido(c, productos, tienda);
  assert.ok(m.includes('2 x Estrella grande (Rojo) = $19.800'));
  assert.ok(m.includes('Total: $19.800'));
});

test('link de WhatsApp limpia el número y codifica el texto', () => {
  const link = C.linkWhatsApp('+54 9 11 0000-0000', 'Hola mundo');
  assert.strictEqual(link, 'https://wa.me/5491100000000?text=Hola%20mundo');
});

test('el mensaje suma nombre, entrega y pago', () => {
  const c = C.agregar([], 'a', 'Rojo', 1);
  const m = C.mensajePedido(c, productos, tienda, { nombre: 'Ana', entrega: 'Envío en CABA', pago: 'Transferencia' });
  assert.ok(m.includes('Nombre: Ana'));
  assert.ok(m.includes('Entrega: Envío en CABA'));
  assert.ok(m.includes('Pago: Transferencia'));
});

test('el pedido necesita nombre, entrega y pago', () => {
  assert.strictEqual(C.pedidoCompleto({ nombre: 'Ana', entrega: 'Retiro', pago: 'Transferencia' }), true);
  assert.strictEqual(C.pedidoCompleto({ nombre: '  ', entrega: 'Retiro', pago: 'Transferencia' }), false);
  assert.strictEqual(C.pedidoCompleto({ nombre: 'Ana', entrega: '', pago: 'Transferencia' }), false);
});

const tiendaPromo = {
  nombre: 'Tienda 3D',
  promos: { descuentoTransferencia: 10, envioGratis: { desde: 20000, entrega: 'Envío en CABA' } }
};

test('10% de descuento pagando con transferencia', () => {
  const c = C.agregar([], 'a', 'Rojo', 2); // 19.800
  const t = C.totales(c, productos, { pago: 'Transferencia' }, tiendaPromo.promos);
  assert.strictEqual(t.subtotal, 19800);
  assert.strictEqual(t.total, 17820);
  assert.strictEqual(t.descuento, 1980);
});

test('envío gratis solo desde el mínimo y con esa entrega', () => {
  const c = C.agregar([], 'a', 'Rojo', 3); // 29.700
  assert.strictEqual(C.totales(c, productos, { entrega: 'Envío en CABA' }, tiendaPromo.promos).envioGratis, true);
  assert.strictEqual(C.totales(c, productos, { entrega: 'Retiro en CABA' }, tiendaPromo.promos).envioGratis, false);
  const chico = C.agregar([], 'b', 'Azul', 1);
  assert.strictEqual(C.totales(chico, productos, {}, tiendaPromo.promos).faltaEnvioGratis, 14500);
});

test('un mensaje sin tocar pasa la verificación', () => {
  const c = C.agregar([], 'a', 'Rojo', 2);
  const datos = { nombre: 'Ana', entrega: 'Envío en CABA', pago: 'Transferencia' };
  const m = C.mensajePedido(c, productos, tiendaPromo, datos);
  const r = C.verificarMensaje(m, productos, tiendaPromo);
  assert.strictEqual(r.ok, true, r.errores.join(' '));
});

test('si cambian un precio en el mensaje, la verificación lo detecta', () => {
  const c = C.agregar([], 'a', 'Rojo', 2);
  const m = C.mensajePedido(c, productos, tiendaPromo, { pago: 'Transferencia' })
    .replace('= $19.800', '= $9.800')
    .replace('Total: $17.820', 'Total: $8.820');
  const r = C.verificarMensaje(m, productos, tiendaPromo);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errores.length >= 2);
});
