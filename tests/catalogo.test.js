const test = require('node:test');
const assert = require('node:assert');
global.window = {};
require('../js/productos.js');
const I = require('../js/ilustraciones.js');
const C = require('../js/carrito.js');
const visibles = window.PRODUCTOS.filter(p => p.visible !== false);

test('cada producto visible tiene ilustración o foto', () => {
  for (const p of visibles) {
    assert.ok(p.dibujo ? I.svg(p.dibujo, ['#c4202f', '#ffffff']).startsWith('<svg') : (p.fotos || p.imagenes || []).length, p.id);
  }
});

test('los colores usan filamentos que existen y hay al menos uno con stock', () => {
  for (const p of visibles) {
    for (const c of p.colores) for (const id of c.usa || []) assert.ok(window.FILAMENTOS[id], p.id + ': ' + id);
    assert.ok(C.hayStock(p, window.FILAMENTOS), p.id + ' sin colores disponibles');
  }
});

test('los ids no se repiten', () => {
  const ids = window.PRODUCTOS.map(p => p.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});
