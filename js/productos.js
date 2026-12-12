// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// visible: false oculta el producto sin borrarlo.
// etiqueta: texto corto sobre la imagen (ej. 'Nuevo', 'Navidad'). Vacío: sin etiqueta.
// credito: solo si la licencia del diseño pide nombrar al autor (aparece en el detalle).
// colores: { nombre, usa: [ids de FILAMENTOS] }. Si falta un filamento, el color aparece tachado.
// dibujo: ilustración de js/ilustraciones.js, se pinta con el color elegido.
// fotos: fotos reales (4:3, ej. 1000 x 750). Cuando hay fotos, se muestran después del dibujo;
//        con fotoPrincipal: true la primera foto pasa a ser la imagen principal.
// fuente: de dónde sale el modelo y qué permite su licencia (no se muestra en la tienda).

var MULTICOLOR = 'conic-gradient(#ff5470, #ffb43a, #3fd18f, #3aa7ff, #9a5cff, #ff5470)';

// Filamentos. stock: true si lo tenés; false lo muestra tachado y no se puede elegir.
// tonos: colores para pintar la ilustración.
window.FILAMENTOS = {
  'negro':        { nombre: 'Negro', muestra: '#151515', tonos: ['#1c1c1c'], stock: true },
  'blanco':       { nombre: 'Blanco', muestra: '#ffffff', tonos: ['#ffffff'], stock: true },
  'rojo':         { nombre: 'Rojo mate', muestra: '#c4202f', tonos: ['#c4202f'], stock: true },
  'celeste':      { nombre: 'Celeste', muestra: '#8cc6ea', tonos: ['#8cc6ea'], stock: true },
  'marron-claro': { nombre: 'Marrón claro mate', muestra: '#c39a6b', tonos: ['#c39a6b'], stock: true },
  'gris-claro':   { nombre: 'Gris claro', muestra: '#c8c8c6', tonos: ['#c8c8c6'], stock: true },
  'gris-oscuro':  { nombre: 'Gris oscuro', muestra: '#4b4b4b', tonos: ['#4b4b4b'], stock: true },
  'verde':        { nombre: 'Verde', muestra: '#1f8a4c', tonos: ['#1f8a4c'], stock: false },
  'amarillo':     { nombre: 'Amarillo', muestra: '#f4c20d', tonos: ['#f4c20d'], stock: false },
  'naranja':      { nombre: 'Naranja', muestra: '#f07c1b', tonos: ['#f07c1b'], stock: false },
  'azul':         { nombre: 'Azul', muestra: '#1e4fb8', tonos: ['#1e4fb8'], stock: false },
  'rosa':         { nombre: 'Rosa', muestra: '#ff6fa8', tonos: ['#ff6fa8'], stock: false },
  'dorado':       { nombre: 'Dorado silk', muestra: 'linear-gradient(135deg, #f3d27a, #b8892d)', tonos: ['#d6ab4c'], stock: false },
  'rojo-negro-silk': { nombre: 'Rojo y negro silk', muestra: 'linear-gradient(135deg, #d2333f 50%, #141414 50%)', tonos: ['#d2333f', '#1c1c1c'], stock: false },
  'arcoiris':     { nombre: 'Arcoíris', muestra: MULTICOLOR, tonos: ['#ff5470', '#ffb43a', '#3fd18f', '#3aa7ff', '#9a5cff'], stock: false }
};

window.PRODUCTOS = [
  // ---------- Navidad ----------
  {
    id: 'arbol-nordico',
    nombre: 'Árbol de Navidad facetado',
    descripcion: 'Arbolito de capas facetadas, impreso en una sola pared. Queda lindo solo o en grupo, en la mesa o un estante.',
    precio: 7900,
    categoria: 'Navidad',
    etiqueta: 'Nuevo',
    colores: [
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Verde', usa: ['verde'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Unos 20 cm de alto', 'Una sola pieza, sin armado'],
    estado: 'disponible',
    visible: true,
    dibujo: 'arbol-nordico',
    render: ['34', 'frente', 'arriba'],
    credito: 'LangHjornArt (CC BY-SA 4.0)',
    fuente: 'makerworld.com/models/1950737, LangHjornArt, CC BY-SA 4.0 (permite vender nombrando al autor)'
  },
  {
    id: 'set-arboles',
    nombre: 'Set de 3 árboles facetados',
    descripcion: 'Tres arbolitos facetados de distintas alturas para armar un rincón navideño.',
    precio: 16900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Verde', usa: ['verde'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Alturas: 14, 17 y 20 cm', 'Los tres del mismo color'],
    estado: 'disponible',
    visible: true,
    dibujo: 'set-arboles',
    render: ['34', 'frente'],
    credito: 'LangHjornArt (CC BY-SA 4.0)',
    fuente: 'makerworld.com/models/1950737, LangHjornArt, CC BY-SA 4.0 (permite vender nombrando al autor)'
  },
  {
    id: 'posavasos',
    nombre: 'Posavasos copo de nieve x6',
    descripcion: 'Set de 6 posavasos con copos en relieve, para la mesa de las fiestas.',
    precio: 14900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Incluye 6 posavasos', 'Unos 10 cm de diámetro cada uno'],
    estado: 'disponible',
    visible: true,
    dibujo: 'posavasos'
  },
  {
    id: 'marco-puerta',
    nombre: 'Adorno navideño para puerta',
    descripcion: 'Trineo, renos, árboles y estrellas que se calzan en el marco de la puerta.',
    precio: 6900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Marrón claro', usa: ['marron-claro'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Se calza en la esquina del marco, sin tornillos', 'Para marcos de puerta estándar'],
    estado: 'disponible',
    visible: true,
    dibujo: 'marco-puerta'
  },
  {
    id: 'baston',
    nombre: 'Bastones de caramelo x2',
    descripcion: 'Dos bastones rayados para el árbol, los regalos o la mesa navideña.',
    precio: 3500,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de alto cada uno', 'Se venden de a dos'],
    estado: 'disponible',
    visible: true,
    dibujo: 'baston'
  },

  // ---------- Fidgets ----------
  {
    id: 'estrella',
    nombre: 'Estrella antiestrés',
    descripcion: 'Capas que se estiran y giran alrededor de un eje central.',
    precio: 9900,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Rojo mate', usa: ['rojo'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Rojo y negro silk', usa: ['rojo-negro-silk'] },
      { nombre: 'Dorado silk', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Medida: 17 cm de diámetro', 'Una sola pieza, sin armado', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'estrella',
    credito: 'BeninManc'
  },
  {
    id: 'fidget-espiral',
    nombre: 'Cono espiral antiestrés',
    descripcion: 'Un cono en espiral que, con un giro, se abre en una hélice entrelazada y vuelve a su forma. Queda lindo en el escritorio.',
    precio: 6900,
    categoria: 'Fidgets',
    etiqueta: 'Nuevo',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Negro y gris claro', usa: ['negro', 'gris-claro'] },
      { nombre: 'Marrón claro', usa: ['marron-claro'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 7 cm de alto', 'Dos piezas que encastran: el centro gira dentro de la jaula', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'fidget-espiral',
    render: ['34', 'arriba', 'piezas'],
    credito: 'Nerdherderz (CC BY-ND 4.0)',
    fuente: 'makerworld.com/models/3072298, Nerdherderz, CC BY-ND 4.0 (permite vender nombrando al autor, sin modificar el diseño)'
  },
  {
    id: 'twisty-fidget',
    nombre: 'Cápsula twist',
    descripcion: 'Dos mitades que se enroscan y giran con un clic suave. Entra en el bolsillo.',
    precio: 5900,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro y gris claro', usa: ['gris-oscuro', 'gris-claro'] },
      { nombre: 'Amarillo y negro', usa: ['amarillo', 'negro'] }
    ],
    detalles: ['Material: PLA', 'Tamaño de bolsillo', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'twisty-fidget',
    credito: '3D Printy (CC BY 4.0)',
    fuente: '"Mix and Match Twisty Fidget" de 3D Printy, CC BY 4.0 (permite vender nombrando al autor)'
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
    detalles: ['Material: PLA', 'Unos 30 cm de largo', 'Una sola pieza, articulada', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'serpiente'
  },
  {
    id: 'fidget-hexagonal',
    nombre: 'Llavero hexágono antiestrés',
    descripcion: 'Anillos hexagonales escalonados para pasar el dedo una y otra vez. Va colgado en las llaves o la mochila.',
    precio: 2900,
    categoria: 'Fidgets',
    etiqueta: '',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Marrón claro', usa: ['marron-claro'] },
      { nombre: 'Naranja y negro', usa: ['naranja', 'negro'] }
    ],
    detalles: ['Material: PLA', 'Unos 5 x 4 cm', 'Incluye argolla', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'fidget-hexagonal',
    render: ['34', 'arriba'],
    credito: 'LangHjornArt (CC BY-SA 4.0)',
    fuente: 'makerworld.com/models/1066167, LangHjornArt, CC BY-SA 4.0 (permite vender nombrando al autor)'
  },

  // ---------- Personalizados ----------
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
      { nombre: 'Celeste con letras blancas', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro con letras blancas', usa: ['gris-oscuro', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Hasta 12 letras', 'Escribí el nombre en la nota del pedido', 'Incluye argolla'],
    estado: 'disponible',
    visible: true,
    dibujo: 'llavero-nombre'
  },
  {
    id: 'senalador-nombre',
    nombre: 'Señalador con nombre',
    descripcion: 'Señalador para libros con el nombre que quieras. Un regalo chico que se usa todos los días.',
    precio: 2900,
    categoria: 'Personalizados',
    etiqueta: 'Personalizable',
    colores: [
      { nombre: 'Negro con letras blancas', usa: ['negro', 'blanco'] },
      { nombre: 'Blanco con letras negras', usa: ['blanco', 'negro'] },
      { nombre: 'Rojo con letras blancas', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste con letras blancas', usa: ['celeste', 'blanco'] },
      { nombre: 'Marrón claro con letras blancas', usa: ['marron-claro', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de largo', 'Hasta 10 letras', 'Escribí el nombre en la nota del pedido'],
    estado: 'disponible',
    visible: true,
    dibujo: 'senalador-nombre'
  },

  // ---------- Escritorio ----------
  {
    id: 'cartel-nombre',
    nombre: 'Cartel con nombre para escritorio',
    descripcion: 'Un bloque con tu nombre, el de tu equipo o tu canal para el escritorio o el setup.',
    precio: 6500,
    categoria: 'Escritorio',
    etiqueta: 'Personalizable',
    colores: [
      { nombre: 'Negro con letras blancas', usa: ['negro', 'blanco'] },
      { nombre: 'Blanco con letras negras', usa: ['blanco', 'negro'] },
      { nombre: 'Gris oscuro con letras blancas', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Rojo con letras blancas', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste con letras blancas', usa: ['celeste', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de largo', 'Hasta 10 letras', 'Escribí el texto en la nota del pedido'],
    estado: 'disponible',
    visible: true,
    dibujo: 'cartel-nombre'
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
