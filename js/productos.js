// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// muestra: color o degradado CSS que se ve en el círculo del color.
// imagenes: la primera es la principal. Las fotos (.jpg) llenan el cuadro; los dibujos (.svg) van centrados.
window.PRODUCTOS = [
  {
    id: 'estrella-grande',
    nombre: 'Estrella grande',
    descripcion: '20 capas que se estiran y giran. Unos 17 cm de diámetro.',
    precio: 9900,
    categoria: 'Fidgets',
    colores: [
      { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 0%, #d2333f 45%, #1c1a22 55%, #1c1a22 100%)' },
      { nombre: 'Otro color (a pedido)', muestra: 'conic-gradient(#ff6b8b, #ffc24b, #3ccf9e, #4f7bff, #a15bff, #ff6b8b)' }
    ],
    estado: 'disponible',
    imagenes: ['img/estrella-grande.jpg'],
    fondo: '#ffe3e6',
    detalles: ['Material: PLA silk', 'Medida: 17 cm de diámetro', 'Edad: a partir de 8 años', 'Se imprime en una sola pieza, sin armado'],
    credito: { autor: 'BeninManc', licencia: 'CC BY 4.0', url: '' }
  },
  {
    id: 'estrella-chica',
    nombre: 'Estrella chica',
    descripcion: '12 capas, entra en el bolsillo. Unos 10 cm de diámetro.',
    precio: 5500,
    categoria: 'Fidgets',
    colores: [
      { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 0%, #d2333f 45%, #1c1a22 55%, #1c1a22 100%)' },
      { nombre: 'Otro color (a pedido)', muestra: 'conic-gradient(#ff6b8b, #ffc24b, #3ccf9e, #4f7bff, #a15bff, #ff6b8b)' }
    ],
    estado: 'disponible',
    imagenes: ['img/estrella-chica.svg'],
    fondo: '#e4e1ff',
    detalles: ['Material: PLA silk', 'Medida: 10 cm de diámetro', 'Edad: a partir de 8 años', 'Se imprime en una sola pieza, sin armado'],
    credito: { autor: 'BeninManc', licencia: 'CC BY 4.0', url: '' }
  }
];
