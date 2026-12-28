const test = require('node:test');
const assert = require('node:assert');
global.window = {};
require('../js/config.js');
const C = require('../js/carrito.js');
const campañas = window.TIENDA.campañas;

test('cada campaña tiene título, texto y una fecha válida', () => {
  for (const c of campañas) {
    assert.ok(c.titulo && c.texto, c.titulo);
    assert.ok(!isNaN(new Date(c.hasta).getTime()), c.titulo);
  }
});

test('las campañas están ordenadas por fecha (se muestra la primera que no venció)', () => {
  for (let i = 1; i < campañas.length; i++) {
    assert.ok(new Date(campañas[i - 1].hasta) < new Date(campañas[i].hasta), campañas[i].titulo);
  }
});

test('un pedido del último día de Reyes llega antes del 6 de enero', () => {
  const reyes = campañas.find(c => c.titulo.includes('Reyes'));
  if (!reyes) return;
  // 28/12 + 5 hábiles: 29, 30, 31, 4 y 5 de enero (el 1 es feriado)
  const listo = C.sumarHabiles(new Date(reyes.hasta), 5);
  assert.ok(listo < new Date(2027, 0, 6), listo.toDateString());
});
