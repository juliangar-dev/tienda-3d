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

test('Carnaval 2027 (8 y 9 de febrero) no cuenta como día hábil', () => {
  // viernes 5/2/2027 + 1 hábil → miércoles 10/2 (salta fin de semana y Carnaval)
  const d = C.sumarHabiles(new Date(2027, 1, 5), 1);
  assert.strictEqual(d.getDate(), 10);
  assert.strictEqual(d.getMonth(), 1);
});

test('Viernes Santo 2027 (26/3) no cuenta como día hábil', () => {
  // jueves 25/3/2027 + 1 hábil → lunes 29/3
  const d = C.sumarHabiles(new Date(2027, 2, 25), 1);
  assert.strictEqual(d.getDate(), 29);
});
