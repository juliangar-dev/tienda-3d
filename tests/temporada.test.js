const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/carrito.js');

const lista = [{ id: 'a', categoria: 'Navidad' }, { id: 'b', categoria: 'Fidgets' }, { id: 'c', categoria: 'Navidad' }, { id: 'd', categoria: 'Juegos' }];
const temporadas = [{ categoria: 'Navidad', desde: '2026-12-26T00:00:00-03:00', hasta: '2027-11-01T00:00:00-03:00' }];

test('antes del 26/12 los de Navidad quedan donde estaban', () => {
  const fuera = C.fueraDeTemporada(temporadas, new Date('2026-12-20T12:00:00-03:00'));
  assert.deepStrictEqual(C.alFinal(lista, fuera).map(p => p.id), ['a', 'b', 'c', 'd']);
});

test('después del 26/12 los de Navidad van al final, en el mismo orden', () => {
  const fuera = C.fueraDeTemporada(temporadas, new Date('2027-01-10T12:00:00-03:00'));
  assert.deepStrictEqual(C.alFinal(lista, fuera).map(p => p.id), ['b', 'd', 'a', 'c']);
});
