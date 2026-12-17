const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/carrito.js');

test('los días hábiles saltean fin de semana y feriados', () => {
  // jueves 17/12/2026 + 5 hábiles: 18, 21, 22, 23, 24 (el 25 es feriado)
  const d = C.sumarHabiles(new Date(2026, 11, 17), 5);
  assert.strictEqual(d.getDate(), 24);
  // miércoles 23/12 + 3 hábiles: 24, 28, 29
  assert.strictEqual(C.sumarHabiles(new Date(2026, 11, 23), 3).getDate(), 29);
});

test('el texto de entrega dice el rango de fechas', () => {
  assert.strictEqual(C.textoEntrega(new Date(2026, 11, 17), 3, 5), 'Pedí hoy y está listo entre el martes 22/12 y el jueves 24/12.');
});
