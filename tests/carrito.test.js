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
