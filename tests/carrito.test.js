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
  assert.strictEqual(C.pedidoCompleto({ nombre: 'Ana Gómez', entrega: '', pago: 'Transferencia' }), false);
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

const catalogo = [
  { id: 'x', nombre: 'X', precio: 5000, categoria: 'Navidad' },
  { id: 'y', nombre: 'Y', precio: 2000, categoria: 'Fidgets' },
  { id: 'z', nombre: 'Z', precio: 9000, categoria: 'Navidad' },
  { id: 'w', nombre: 'W', precio: 3000, categoria: 'Fidgets' }
];

test('ordenar por precio no modifica la lista original', () => {
  assert.deepStrictEqual(C.ordenar(catalogo, 'menor').map(p => p.id), ['y', 'w', 'x', 'z']);
  assert.deepStrictEqual(C.ordenar(catalogo, 'mayor').map(p => p.id), ['z', 'x', 'w', 'y']);
  assert.deepStrictEqual(C.ordenar(catalogo, 'destacados').map(p => p.id), ['x', 'y', 'z', 'w']);
  assert.strictEqual(catalogo[0].id, 'x');
});

test('relacionados pone primero la misma categoría y excluye el actual', () => {
  const r = C.relacionados(catalogo, catalogo[0], 3).map(p => p.id);
  assert.deepStrictEqual(r, ['z', 'y', 'w']);
});

test('mensaje de arrepentimiento lleva nombre, código y pide identificación', () => {
  const m = C.mensajeArrepentimiento(tienda, { nombre: ' Ana ', codigo: 'px-abc123', fecha: '' });
  assert.match(m, /Nombre: Ana\n/);
  assert.match(m, /Código de pedido: PX-ABC123/);
  assert.match(m, /no la recuerdo/);
  assert.match(m, /código de identificación/);
  assert.ok(!/Motivo/.test(m));
  assert.strictEqual(C.arrepentimientoCompleto({ nombre: ' ' }), false);
});

test('mensaje a medida omite los campos vacíos', () => {
  const m = C.mensajeAMedida(tienda, { idea: 'Repuesto de perilla', color: 'Negro' });
  assert.match(m, /Qué necesito: Repuesto de perilla/);
  assert.match(m, /Color: Negro/);
  assert.ok(!/Medida/.test(m));
});

const filamentos = {
  rojo: { nombre: 'Rojo', muestra: '#c00', stock: true },
  blanco: { nombre: 'Blanco', muestra: '#fff', stock: true },
  verde: { nombre: 'Verde', muestra: '#0a0', stock: false }
};

test('un color con un filamento sin stock queda sin stock', () => {
  assert.strictEqual(C.colorDisponible({ nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] }, filamentos), true);
  assert.strictEqual(C.colorDisponible({ nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }, filamentos), false);
  assert.strictEqual(C.colorDisponible({ nombre: 'Libre', muestra: '#123' }, filamentos), true);
});

test('la muestra de dos filamentos es mitad y mitad', () => {
  assert.strictEqual(C.muestraColor({ usa: ['rojo', 'blanco'] }, filamentos), 'linear-gradient(135deg, #c00 50%, #fff 50%)');
  assert.strictEqual(C.muestraColor({ usa: ['rojo'] }, filamentos), '#c00');
});

test('coloresDe pone primero los disponibles y hayStock mira todos', () => {
  const p = { colores: [{ nombre: 'Verde', usa: ['verde'] }, { nombre: 'Rojo', usa: ['rojo'] }] };
  assert.deepStrictEqual(C.coloresDe(p, filamentos).map(c => c.nombre + ':' + c.disponible), ['Rojo:true', 'Verde:false']);
  assert.strictEqual(C.hayStock(p, filamentos), true);
  assert.strictEqual(C.hayStock({ colores: [{ nombre: 'Verde', usa: ['verde'] }] }, filamentos), false);
});

// ---------- Cupones ----------
test('cupón: reconoce el código sin importar mayúsculas ni espacios', () => {
  const promos = { cupones: { GRACIAS10: 10 } };
  assert.deepStrictEqual(C.cupon(' gracias10 ', promos), { codigo: 'GRACIAS10', porcentaje: 10 });
  assert.strictEqual(C.cupon('NOEXISTE', promos), null);
  assert.strictEqual(C.cupon('', promos), null);
  assert.strictEqual(C.cupon('GRACIAS10', {}), null);
});

test('cupón: descuenta sobre el total y se suma al de transferencia', () => {
  const productos = [{ id: 'a', nombre: 'A', precio: 10000 }];
  const carrito = [{ id: 'a', color: 'Negro', cantidad: 1 }];
  const promos = { descuentoTransferencia: 10, cupones: { GRACIAS10: 10 } };
  const solo = C.totales(carrito, productos, { pago: 'Mercado Pago', cupon: 'gracias10' }, promos);
  assert.strictEqual(solo.descuentoCupon, 1000);
  assert.strictEqual(solo.total, 9000);
  const ambos = C.totales(carrito, productos, { pago: 'Transferencia', cupon: 'GRACIAS10' }, promos);
  assert.strictEqual(ambos.descuento, 1000);
  assert.strictEqual(ambos.descuentoCupon, 900);
  assert.strictEqual(ambos.total, 8100);
  const invalido = C.totales(carrito, productos, { pago: 'Mercado Pago', cupon: 'TRUCHO' }, promos);
  assert.strictEqual(invalido.total, 10000);
});

test('cupón: el mensaje lo muestra y la verificación lo acepta', () => {
  const productos = [{ id: 'a', nombre: 'Árbol', precio: 7900 }];
  const tienda = { nombre: 'Pixelin', promos: { descuentoTransferencia: 10, cupones: { GRACIAS10: 10 } } };
  const carrito = [{ id: 'a', color: 'Verde', cantidad: 2 }];
  const datos = { nombre: 'Ana', entrega: 'Retiro', pago: 'Transferencia', cupon: 'GRACIAS10' };
  const msg = C.mensajePedido(carrito, productos, tienda, datos);
  assert.match(msg, /Cupón GRACIAS10 \(10%\): -\$/);
  const v = C.verificarMensaje(msg, productos, tienda);
  assert.ok(v.ok, v.errores.join(' '));
  const trucho = msg.replace('GRACIAS10', 'GRATIS50');
  assert.ok(!C.verificarMensaje(trucho, productos, tienda).ok);
});

test('envío con costo a confirmar: se aclara en el mensaje, salvo retiro o envío gratis', () => {
  const t = { nombre: 'Tienda 3D', entregas: [{ id: 'retiro', nombre: 'Retiro' }, { id: 'envio-caba', nombre: 'Envío en CABA' }],
    promos: { envioGratis: { desde: 25000, entrega: 'Envío en CABA' } } };
  const poco = [{ id: 'a', color: 'Rojo', cantidad: 1 }];
  const mucho = [{ id: 'a', color: 'Rojo', cantidad: 3 }];
  const m1 = C.mensajePedido(poco, productos, t, { nombre: 'Ana', entrega: 'Envío en CABA', pago: 'Transferencia' });
  assert.match(m1, /Envío: a confirmar/);
  const m2 = C.mensajePedido(mucho, productos, t, { nombre: 'Ana', entrega: 'Envío en CABA', pago: 'Transferencia' });
  assert.doesNotMatch(m2, /a confirmar/);
  const m3 = C.mensajePedido(poco, productos, t, { nombre: 'Ana', entrega: 'Retiro', pago: 'Transferencia' });
  assert.doesNotMatch(m3, /a confirmar/);
  assert.strictEqual(C.verificarMensaje(m1, productos, t).ok, true, 'el verificador acepta la línea nueva');
});
