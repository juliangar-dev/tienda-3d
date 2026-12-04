// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// visible: false oculta el producto de la tienda sin borrarlo.
// muestra: color o degradado CSS del círculo de color.
// autor: diseñador del modelo 3D (aparece en los créditos del pie).

var MULTICOLOR = 'conic-gradient(#ff5470, #ffb43a, #3fd18f, #3aa7ff, #9a5cff, #ff5470)';

window.PRODUCTOS = [
  {
    id: 'estrella',
    nombre: 'Estrella antiestrés',
    descripcion: 'Capas que se estiran y giran alrededor de un eje central.',
    precio: 9900,
    categoria: 'Antiestrés',
    colores: [
      { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 50%, #141414 50%)' },
      { nombre: 'Otro color (a pedido)', muestra: MULTICOLOR }
    ],
    detalles: ['Material: PLA silk', 'Medida: 17 cm de diámetro', 'Una sola pieza, sin armado', 'Recomendado a partir de 8 años'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/estrella.jpg'],
    autor: 'BeninManc'
  },
  {
    id: 'serpiente',
    nombre: 'Serpiente articulada',
    descripcion: 'Se mueve, se enrosca y se dobla en cualquier dirección.',
    precio: 4500,
    categoria: 'Articulados',
    colores: [
      { nombre: 'Un color a elección', muestra: '#ff5fa2' },
      { nombre: 'Arcoíris (a pedido)', muestra: MULTICOLOR }
    ],
    detalles: ['Material: PLA', 'Medida: unos 30 cm de largo', 'Una sola pieza, articulada', 'Recomendado a partir de 8 años'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/serpiente.jpg'],
    autor: 'Amanda Roos'
  },
  {
    // Revisar la licencia antes de mostrarlo (visible: true).
    id: 'helice',
    nombre: 'Hélice imposible',
    descripcion: 'Las piezas atraviesan la hélice girando, como si pasaran por adentro.',
    precio: 11900,
    categoria: 'Antiestrés',
    colores: [
      { nombre: 'Multicolor', muestra: MULTICOLOR },
      { nombre: 'Un color a elección', muestra: '#a6e22e' }
    ],
    detalles: ['Material: PLA', 'Incluye 4 piezas intercambiables', 'Recomendado a partir de 8 años'],
    estado: 'disponible',
    visible: false,
    imagenes: ['img/helice.jpg'],
    autor: 'Delphir'
  },
  {
    // Revisar la licencia antes de mostrarlo (visible: true).
    id: 'reloj',
    nombre: 'Reloj de arena antiestrés',
    descripcion: 'El cuerpo gira y se desliza en espiral, como un reloj de arena.',
    precio: 8900,
    categoria: 'Antiestrés',
    colores: [
      { nombre: 'Turquesa', muestra: '#1fb5b8' },
      { nombre: 'Violeta', muestra: '#b02bc0' },
      { nombre: 'Verde', muestra: '#8bc34a' }
    ],
    detalles: ['Material: PLA silk', 'Para tener en el escritorio', 'Recomendado a partir de 8 años'],
    estado: 'disponible',
    visible: false,
    imagenes: ['img/reloj.jpg'],
    autor: 'Antonz84'
  }
];
