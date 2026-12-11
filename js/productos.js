// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// visible: false oculta el producto sin borrarlo.
// etiqueta: texto corto sobre la foto (ej. 'Nuevo', 'Navidad'). Vacío: sin etiqueta.
// credito: solo si la licencia del diseño pide nombrar al autor (aparece en el detalle).
// colores: { nombre, usa: [ids de FILAMENTOS] }. Si falta un filamento, el color aparece tachado.
// Las fotos van en 4:3 (ej. 1000 x 750).

var MULTICOLOR = 'conic-gradient(#ff5470, #ffb43a, #3fd18f, #3aa7ff, #9a5cff, #ff5470)';

// Filamentos. stock: true si lo tenés; false lo muestra tachado y no se puede elegir.
window.FILAMENTOS = {
  'negro':        { nombre: 'Negro', muestra: '#151515', stock: true },
  'blanco':       { nombre: 'Blanco', muestra: '#ffffff', stock: true },
  'rojo':         { nombre: 'Rojo mate', muestra: '#c4202f', stock: true },
  'celeste':      { nombre: 'Celeste', muestra: '#8cc6ea', stock: true },
  'marron-claro': { nombre: 'Marrón claro mate', muestra: '#c39a6b', stock: true },
  'gris-claro':   { nombre: 'Gris claro', muestra: '#c8c8c6', stock: true },
  'gris-oscuro':  { nombre: 'Gris oscuro', muestra: '#4b4b4b', stock: true },
  'verde':        { nombre: 'Verde', muestra: '#1f8a4c', stock: false },
  'amarillo':     { nombre: 'Amarillo', muestra: '#f4c20d', stock: false },
  'naranja':      { nombre: 'Naranja', muestra: '#f07c1b', stock: false },
  'azul':         { nombre: 'Azul', muestra: '#1e4fb8', stock: false },
  'rosa':         { nombre: 'Rosa', muestra: '#ff6fa8', stock: false },
  'dorado':       { nombre: 'Dorado silk', muestra: 'linear-gradient(135deg, #f3d27a, #b8892d)', stock: false },
  'rojo-negro-silk': { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 50%, #141414 50%)', stock: false },
  'arcoiris':     { nombre: 'Arcoíris', muestra: MULTICOLOR, stock: false }
};

window.PRODUCTOS = [
  {
    id: 'posavasos',
    nombre: 'Posavasos copo de nieve x6',
    descripcion: 'Set de 6 posavasos con copos en relieve y su soporte.',
    precio: 14900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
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
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Marrón claro', usa: ['marron-claro'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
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
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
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
      { nombre: 'Blanco con letras negras', usa: ['blanco', 'negro'] },
      { nombre: 'Negro con letras blancas', usa: ['negro', 'blanco'] },
      { nombre: 'Rojo con letras blancas', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste con letras blancas', usa: ['celeste', 'blanco'] }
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
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Rojo y negro silk', usa: ['rojo-negro-silk'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Medida: 17 cm de diámetro', 'En la foto: rojo y negro silk', 'Una sola pieza, sin armado', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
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
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Rosa', usa: ['rosa'] },
      { nombre: 'Arcoíris', usa: ['arcoiris'] }
    ],
    detalles: ['Material: PLA', 'Unos 30 cm de largo', 'En la foto: arcoíris y rosa', 'Una sola pieza, articulada', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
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
