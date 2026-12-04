// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// visible: false oculta el producto sin borrarlo.
// etiqueta: texto corto sobre la foto (ej. 'Nuevo', 'Navidad'). Vacío: sin etiqueta.
// credito: solo si la licencia del diseño pide nombrar al autor (aparece en el detalle).
// Las fotos van en 4:3 (ej. 1000 x 750).

var MULTICOLOR = 'conic-gradient(#ff5470, #ffb43a, #3fd18f, #3aa7ff, #9a5cff, #ff5470)';

window.PRODUCTOS = [
  {
    id: 'posavasos',
    nombre: 'Posavasos copo de nieve x6',
    descripcion: 'Set de 6 posavasos con copos en relieve y su soporte.',
    precio: 14900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Rojo y blanco', muestra: 'linear-gradient(135deg, #d8282f 50%, #ffffff 50%)' },
      { nombre: 'Verde y blanco', muestra: 'linear-gradient(135deg, #1f8a4c 50%, #ffffff 50%)' }
    ],
    detalles: ['Material: PLA', 'Incluye 6 posavasos y soporte', 'Unos 10 cm de diámetro cada uno'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/posavasos.jpg']
  },
  {
    id: 'marco-puerta',
    nombre: 'Adorno navideño para puerta',
    descripcion: 'Trineo, renos, árboles y estrellas que se calzan en el marco.',
    precio: 6900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Negro', muestra: '#111111' },
      { nombre: 'Dorado', muestra: 'linear-gradient(135deg, #f3d27a, #b8892d)' },
      { nombre: 'Blanco', muestra: '#ffffff' }
    ],
    detalles: ['Material: PLA', 'Se calza en la esquina del marco, sin tornillos', 'Para marcos de puerta estándar'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/marco-puerta.jpg']
  },
  {
    id: 'baston',
    nombre: 'Bastones de caramelo x2',
    descripcion: 'Dos bastones rayados para el árbol, regalos o la mesa navideña.',
    precio: 3500,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Rojo y blanco', muestra: 'linear-gradient(135deg, #d8282f 50%, #ffffff 50%)' },
      { nombre: 'Verde y blanco', muestra: 'linear-gradient(135deg, #1f8a4c 50%, #ffffff 50%)' }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de alto cada uno', 'Se venden de a dos'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/baston.jpg']
  },
  {
    id: 'llavero-nombre',
    nombre: 'Llavero con tu nombre',
    descripcion: 'Con el nombre o la palabra que quieras. Ideal para regalar.',
    precio: 3900,
    categoria: 'Personalizados',
    etiqueta: 'Personalizable',
    colores: [
      { nombre: 'Blanco con letras negras', muestra: 'linear-gradient(135deg, #ffffff 50%, #111111 50%)' },
      { nombre: 'Negro con letras blancas', muestra: 'linear-gradient(135deg, #111111 50%, #ffffff 50%)' },
      { nombre: 'Otro color (a pedido)', muestra: MULTICOLOR }
    ],
    detalles: ['Material: PLA', 'Hasta 12 letras', 'Escribí el nombre en la nota del pedido', 'Incluye argolla'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/llavero.svg?v=2']
  },
  {
    id: 'estrella',
    nombre: 'Estrella antiestrés',
    descripcion: 'Capas que se estiran y giran alrededor de un eje central.',
    precio: 9900,
    categoria: 'Fidgets',
    etiqueta: 'Nuevo',
    colores: [
      { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 50%, #141414 50%)' },
      { nombre: 'Otro color (a pedido)', muestra: MULTICOLOR }
    ],
    detalles: ['Material: PLA silk', 'Medida: 17 cm de diámetro', 'Una sola pieza, sin armado', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/estrella.jpg'],
    credito: 'BeninManc'
  },
  {
    id: 'serpiente',
    nombre: 'Serpiente articulada',
    descripcion: 'Se mueve, se enrosca y se dobla en cualquier dirección.',
    precio: 4500,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Un color a elección', muestra: '#ff5fa2' },
      { nombre: 'Arcoíris (a pedido)', muestra: MULTICOLOR }
    ],
    detalles: ['Material: PLA', 'Unos 30 cm de largo', 'Una sola pieza, articulada', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    imagenes: ['img/serpiente.jpg']
  },
  {
    // Revisar la licencia antes de mostrarlo.
    id: 'bandeja',
    nombre: 'Bandeja navideña',
    descripcion: 'Bandeja con aldea nevada para servir chocolates y caramelos.',
    precio: 13900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [{ nombre: 'Blanco', muestra: '#ffffff' }],
    detalles: ['Material: PETG', 'Unos 20 cm de largo'],
    estado: 'disponible',
    visible: false,
    imagenes: ['img/bandeja.jpg']
  },
  {
    // Revisar la licencia antes de mostrarlo.
    id: 'helice',
    nombre: 'Hélice imposible',
    descripcion: 'Las piezas atraviesan la hélice girando, como si pasaran por adentro.',
    precio: 11900,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Multicolor', muestra: MULTICOLOR },
      { nombre: 'Un color a elección', muestra: '#a6e22e' }
    ],
    detalles: ['Material: PLA', 'Incluye 4 piezas intercambiables'],
    estado: 'disponible',
    visible: false,
    imagenes: ['img/helice.jpg']
  },
  {
    // Revisar la licencia antes de mostrarlo.
    id: 'reloj',
    nombre: 'Reloj de arena antiestrés',
    descripcion: 'El cuerpo gira y se desliza en espiral, como un reloj de arena.',
    precio: 8900,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Turquesa', muestra: '#1fb5b8' },
      { nombre: 'Violeta', muestra: '#b02bc0' },
      { nombre: 'Verde', muestra: '#8bc34a' }
    ],
    detalles: ['Material: PLA silk', 'Para tener en el escritorio'],
    estado: 'disponible',
    visible: false,
    imagenes: ['img/reloj.jpg']
  }
];
