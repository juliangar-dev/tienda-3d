// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// visible: false oculta el producto sin borrarlo.
// etiqueta: texto corto sobre la imagen (ej. 'Nuevo', 'Navidad'). Vacío: sin etiqueta.
// etiquetaHasta: último día en que se muestra la etiqueta (AAAA-MM-DD). Después desaparece sola.
// credito: solo si la licencia del diseño pide nombrar al autor (aparece en el detalle).
// colorPortada: el color lógico del objeto (ej. árbol verde). Se muestra primero aunque no haya stock.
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
  'rojo':         { nombre: 'Rojo (PLA mate Ruby Red)', muestra: '#b8343c', tonos: ['#b3303a'], stock: true },
  'celeste':      { nombre: 'Celeste', muestra: '#8cc6ea', tonos: ['#8cc6ea'], stock: true },
  'marron':       { nombre: 'Marrón (PLA mate Earth Brown)', muestra: '#7a5641', tonos: ['#7a5641'], stock: true },
  'gris-claro':   { nombre: 'Gris claro', muestra: '#c8c8c6', tonos: ['#c8c8c6'], stock: true },
  'gris-oscuro':  { nombre: 'Gris oscuro', muestra: '#4b4b4b', tonos: ['#4b4b4b'], stock: true },
  'rojo-negro-silk': { nombre: 'Silk dual rojo y negro', muestra: 'linear-gradient(135deg, #c8333d 50%, #141414 50%)', tonos: ['#c8333d', '#1c1c1c'], acabado: 'dual', stock: true },
  'transparente': { nombre: 'Transparente (PETG HS)', muestra: 'linear-gradient(135deg, #fbfdfe, #c9d6da)', tonos: ['#eef4f5'], acabado: 'translucido', material: 'PETG', stock: true },
  'verde':        { nombre: 'Verde', muestra: '#1f8a4c', tonos: ['#1f8a4c'], stock: false },
  'amarillo':     { nombre: 'Amarillo', muestra: '#f4c20d', tonos: ['#f4c20d'], stock: false },
  'naranja':      { nombre: 'Naranja', muestra: '#f07c1b', tonos: ['#f07c1b'], stock: false },
  'azul':         { nombre: 'Azul', muestra: '#1e4fb8', tonos: ['#1e4fb8'], stock: false },
  'rosa':         { nombre: 'Rosa', muestra: '#ff6fa8', tonos: ['#ff6fa8'], stock: false },
  'dorado':       { nombre: 'Dorado silk', muestra: 'linear-gradient(135deg, #f3d27a, #b8892d)', tonos: ['#d6ab4c'], acabado: 'silk', stock: false },
  'arcoiris':     { nombre: 'Arcoíris', muestra: MULTICOLOR, tonos: ['#ff5470', '#ffb43a', '#3fd18f', '#3aa7ff', '#9a5cff'], stock: false }
};

window.PRODUCTOS = [
  // ---------- Nuevos ----------
  {
    id: 'varita-tarjeta',
    nombre: 'Varita mágica para pagar con tarjeta',
    descripcion: 'Metés tu tarjeta adentro de la estrella, enroscás el palo y pagás acercando la varita al posnet. Funciona con cualquier tarjeta que tenga pago sin contacto.',
    precio: 14900,
    categoria: 'Regalos',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-31',
    colorPortada: 'Estrella celeste y palo marrón',
    colores: [
      { nombre: 'Estrella celeste y palo marrón', usa: ['celeste', 'marron'] },
      { nombre: 'Estrella roja y palo negro', usa: ['rojo', 'negro'] },
      { nombre: 'Estrella blanca y palo celeste', usa: ['blanco', 'celeste'] },
      { nombre: 'Estrella negra y palo gris', usa: ['negro', 'gris-oscuro'] },
      { nombre: 'Estrella rojo y negro brillante', usa: ['rojo-negro-silk', 'negro'] },
      { nombre: 'Estrella dorada y palo marrón', usa: ['dorado', 'marron'] },
      { nombre: 'Estrella rosa y palo blanco', usa: ['rosa', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 38 cm de largo; la estrella mide 17 cm', 'Se arma en segundos: el palo se enrosca a la estrella', 'La tarjeta queda guardada adentro y se saca cuando quieras', 'Funciona con tarjetas con pago sin contacto (el símbolo de ondas). La tarjeta no está incluida'],
    estado: 'disponible',
    visible: true,
    fotos: ['img/productos/varita-tarjeta/escena-1.jpg', 'img/productos/varita-tarjeta/escena-2.jpg'],
    fotoPrincipal: true,
    encuadre: '80% 50%',
    render: ['34', 'ambiente', 'piezas'],
    fuente: 'makerworld.com/models/2282000 (Magic credit card wand V2). MakerWorld Exclusive License: no permite vender sin autorización del autor'
  },
  {
    id: 'dino-balance',
    nombre: 'Juego Dino Balance',
    descripcion: 'Juego de equilibrio para toda la familia: por turnos, cada uno apoya un dinosaurio sobre la base que se hamaca. El que hace caer alguno, se lo queda. Gana el que termina con menos.',
    precio: 19900,
    categoria: 'Juegos',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-31',
    colorPortada: 'Colores surtidos',
    colores: [
      { nombre: 'Colores surtidos', usa: ['negro', 'rojo', 'celeste', 'blanco', 'marron'] },
      { nombre: 'Base negra y dinos blancos', usa: ['negro', 'blanco', 'blanco', 'blanco', 'blanco'] },
      { nombre: 'Colores vivos', usa: ['blanco', 'verde', 'amarillo', 'naranja', 'azul'] }
    ],
    detalles: ['Material: PLA', 'Incluye la base (12 cm) y 10 dinosaurios de 5 especies, de unos 4 a 5 cm', 'Para 2 o más jugadores, desde 6 años', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    fotos: ['img/productos/dino-balance/escena-1.jpg', 'img/productos/dino-balance/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'piezas'],
    fuente: 'makerworld.com/models/1590791 (Dino Balance Game), Engineer’s Mind. Licencia del autor: revisar en la página antes de vender'
  },
  {
    id: 'huevo-dragon',
    nombre: 'Huevo de dragón antiestrés',
    descripcion: 'Un huevo de escamas que se retuerce y se abre en espiral con un giro. Entra en el bolsillo y no hay forma de dejarlo quieto.',
    precio: 4900,
    categoria: 'Fidgets',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-31',
    colorPortada: 'Rojo y negro brillante',
    colores: [
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Unos 3,3 cm de ancho y 3,8 cm de alto', 'Una sola pieza, sale lista para usar', 'El rojo y negro brillante es un filamento silk de dos colores: cambia según de qué lado lo mires', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    fotos: ['img/productos/huevo-dragon/escena-1.jpg', 'img/productos/huevo-dragon/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'arriba'],
    fuente: 'makerworld.com/models/2614414 (Twisty Micro Dragon Egg Fidget). Licencia del autor: revisar en la página antes de vender'
  },
  {
    id: 'laberinto-regalo',
    nombre: 'Caja laberinto para regalar plata',
    descripcion: 'Diez laberintos, uno adentro del otro. Guardás un billete enrollado o una sorpresa chica en el centro y, para sacarla, hay que resolverlos todos. El regalo es la plata y el desafío.',
    precio: 59900,
    categoria: 'Regalos',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-31',
    colorPortada: 'Celeste',
    colores: [
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Marrón', usa: ['marron'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Unos 9,5 cm de diámetro y 12 cm de alto', '10 niveles de laberinto encastrados', 'En el centro entra un billete enrollado o algo chico', 'Es una pieza grande: lleva unos días de impresión'],
    estado: 'disponible',
    visible: true,
    fotos: ['img/productos/laberinto-regalo/escena-1.jpg', 'img/productos/laberinto-regalo/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'abierto', 'piezas'],
    fuente: 'MakerWorld, archivo Ultimatelabyrinth-10.3mf (laberinto de 10 niveles). Licencia del autor: revisar en la página antes de vender'
  },
  {
    id: 'rosa-eterna',
    nombre: 'Rosa eterna',
    descripcion: 'Una rosa que no se marchita, con todos sus pétalos en capas. Para dejar en una cajita, sumar a un regalo o decorar un rincón.',
    precio: 4500,
    categoria: 'Regalos',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-31',
    colorPortada: 'Roja',
    colores: [
      { nombre: 'Roja', usa: ['rojo'] },
      { nombre: 'Blanca', usa: ['blanco'] },
      { nombre: 'Negra', usa: ['negro'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Transparente', usa: ['transparente'] },
      { nombre: 'Rosa', usa: ['rosa'] },
      { nombre: 'Dorada', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA (la transparente es PETG)', 'Unos 5,6 cm de diámetro', 'Es la flor sola, sin tallo'],
    estado: 'disponible',
    visible: true,
    fotos: ['img/productos/rosa-eterna/escena-1.jpg', 'img/productos/rosa-eterna/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'ramo'],
    fuente: 'MakerWorld, archivo Rose_profile_modifier.3mf. Licencia del autor: revisar en la página antes de vender'
  },

  // ---------- Navidad ----------
  {
    id: 'arbol-nordico',
    nombre: 'Árbol de Navidad facetado',
    descripcion: 'Arbolito de capas facetadas, impreso en una sola pared. Queda lindo solo o en grupo, en la mesa o un estante.',
    precio: 7900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    etiquetaHasta: '2026-12-25',
    colorPortada: 'Verde',
    colores: [
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Transparente', usa: ['transparente'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Verde', usa: ['verde'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA (el transparente es PETG)', 'Unos 20 cm de alto', 'Una sola pieza, sin armado', 'En transparente queda ideal con una vela LED debajo (no incluida)'],
    estado: 'disponible',
    visible: true,
    dibujo: 'arbol-nordico',
    fotos: ['img/productos/arbol-nordico/escena-1.jpg', 'img/productos/arbol-nordico/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'frente', 'arriba'],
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
    etiquetaHasta: '2026-12-25',
    colorPortada: 'Verde',
    colores: [
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Transparente', usa: ['transparente'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Verde', usa: ['verde'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA (el transparente es PETG)', 'Alturas: 14, 17 y 20 cm', 'Los tres del mismo color', 'En transparente quedan ideales con velas LED debajo (no incluidas)'],
    estado: 'disponible',
    visible: true,
    dibujo: 'set-arboles',
    fotos: ['img/productos/set-arboles/escena-1.jpg', 'img/productos/set-arboles/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'frente'],
    credito: 'LangHjornArt (CC BY-SA 4.0)',
    fuente: 'makerworld.com/models/1950737, LangHjornArt, CC BY-SA 4.0 (permite vender nombrando al autor)'
  },
  {
    id: 'posavasos',
    nombre: 'Posavasos copos de nieve x6 con soporte',
    descripcion: 'Seis posavasos, cada uno con un copo distinto, que se guardan parados en su soporte. Para la mesa de las fiestas.',
    precio: 14900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    etiquetaHasta: '2026-12-25',
    colorPortada: 'Blanco',
    colores: [
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro y blanco', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Transparente', usa: ['transparente'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA (el transparente es PETG)', 'Incluye 6 posavasos y el soporte', 'Unos 10 cm cada uno', 'En dos colores, se alternan de a uno'],
    estado: 'disponible',
    visible: true,
    dibujo: 'posavasos',
    credito: 'mimibot',
    fotos: ['img/productos/posavasos/escena-1.jpg', 'img/productos/posavasos/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'plano'],
    fuente: 'Schneeflocken-Untersetzer-Set de mimibot en MakerWorld. Licencia: Standard Digital File License (no permite vender sin autorización del autor)'
  },
  {
    id: 'marco-puerta',
    nombre: 'Adorno de puerta: Papá Noel en trineo',
    descripcion: 'Papá Noel en su trineo con los renos, y los regalos cayendo por el costado. Se apoya en la esquina del marco de la puerta, sin pegar ni clavar.',
    precio: 6900,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    etiquetaHasta: '2026-12-25',
    colorPortada: 'Negro',
    colores: [
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Marrón', usa: ['marron'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Unos 24 x 20 cm', 'Se apoya en la esquina superior del marco', 'Para marcos de puerta estándar'],
    estado: 'disponible',
    visible: true,
    dibujo: 'marco-puerta',
    credito: 'Skotty1986',
    fotos: ['img/productos/marco-puerta/escena-1.jpg', 'img/productos/marco-puerta/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['frente', 'ambiente'],
    fuente: 'Türrahmen Deko Weihnachtsmann de Skotty1986 en MakerWorld. Licencia: Standard Digital File License (no permite vender sin autorización del autor)'
  },
  {
    id: 'baston',
    nombre: 'Bastones de caramelo x2',
    descripcion: 'Dos bastones rayados que se arman encastrando una cinta roja y una blanca. Para el árbol, los regalos o la mesa navideña.',
    precio: 3500,
    categoria: 'Navidad',
    etiqueta: 'Navidad',
    etiquetaHasta: '2026-12-25',
    colorPortada: 'Rojo y blanco',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Gris oscuro y blanco', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 9 cm de alto cada uno', 'Se venden de a dos'],
    estado: 'disponible',
    visible: true,
    dibujo: 'baston',
    fotos: ['img/productos/baston/escena-1.jpg', 'img/productos/baston/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'frente'],
    fuente: 'Christmas Candy Cane de sammy en MakerWorld, CC0 (dominio público)'
  },

  // ---------- Fidgets ----------
  {
    id: 'estrella',
    nombre: 'Estrella giratoria antiestrés',
    descripcion: 'Una estrella de puntas que gira sobre su eje y se expande en la mano. Hace un ruidito que engancha.',
    precio: 9900,
    categoria: 'Fidgets',
    etiqueta: '',
    colorPortada: 'Dorado',
    colores: [
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Dorado', usa: ['dorado'] }
    ],
    detalles: ['Material: PLA', 'Unos 9 cm de ancho y 8 cm de alto', 'Una sola pieza, sale lista para usar', 'El rojo y negro brillante es un filamento silk de dos colores: cambia según de qué lado lo mires', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'estrella',
    credito: 'Big-D-SyneS (CC BY-SA 4.0)',
    fotos: ['img/productos/estrella/escena-1.jpg', 'img/productos/estrella/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'arriba'],
    fuente: 'makerworld.com/models/1665158, Big-D-SyneS, CC BY-SA 4.0 (permite vender nombrando al autor)'
  },
  {
    id: 'fidget-espiral',
    nombre: 'Cono espiral antiestrés',
    descripcion: 'Un cono en espiral que, con un giro, se abre en una hélice entrelazada y vuelve a su forma. Queda lindo en el escritorio.',
    precio: 6900,
    categoria: 'Fidgets',
    etiqueta: 'Nuevo',
    etiquetaHasta: '2027-01-15',
    colorPortada: 'Rojo y blanco',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro y blanco', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Negro y gris claro', usa: ['negro', 'gris-claro'] },
      { nombre: 'Rojo y negro', usa: ['rojo', 'negro'] },
      { nombre: 'Marrón y blanco', usa: ['marron', 'blanco'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Transparente y negro', usa: ['transparente', 'negro'] },
      { nombre: 'Verde y blanco', usa: ['verde', 'blanco'] }
    ],
    detalles: ['Material: PLA (el transparente es PETG)', 'Unos 7 cm de alto', 'Dos piezas que encastran: el centro gira dentro de la jaula', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'fidget-espiral',
    fotos: ['img/productos/fidget-espiral/escena-1.jpg', 'img/productos/fidget-espiral/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'arriba', 'piezas'],
    credito: 'Nerdherderz (CC BY-ND 4.0)',
    fuente: 'makerworld.com/models/3072298, Nerdherderz, CC BY-ND 4.0 (permite vender nombrando al autor, sin modificar el diseño)'
  },
  {
    id: 'serpiente',
    nombre: 'Serpiente articulada',
    descripcion: 'Se mueve, se enrosca y se dobla en cualquier dirección.',
    precio: 4500,
    categoria: 'Fidgets',
    etiqueta: '',
    colorPortada: 'Verde',
    colores: [
      { nombre: 'Negro', usa: ['negro'] },
      { nombre: 'Blanco', usa: ['blanco'] },
      { nombre: 'Rojo', usa: ['rojo'] },
      { nombre: 'Celeste', usa: ['celeste'] },
      { nombre: 'Gris claro', usa: ['gris-claro'] },
      { nombre: 'Gris oscuro', usa: ['gris-oscuro'] },
      { nombre: 'Marrón', usa: ['marron'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Verde', usa: ['verde'] },
      { nombre: 'Rosa', usa: ['rosa'] },
      { nombre: 'Arcoíris', usa: ['arcoiris'] }
    ],
    detalles: ['Material: PLA', 'Unos 19 x 17 cm enroscada', 'Una sola pieza, articulada', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'serpiente',
    fotos: ['img/productos/serpiente/escena-1.jpg', 'img/productos/serpiente/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'arriba'],
    fuente: 'makerworld.com/models/2524565, Austin’s Lab, CC0 (dominio público)'
  },
  {
    id: 'fidget-hexagonal',
    nombre: 'Llavero hexágono antiestrés',
    descripcion: 'Anillos hexagonales escalonados para pasar el dedo una y otra vez. Va colgado en las llaves o la mochila.',
    precio: 2900,
    categoria: 'Fidgets',
    etiqueta: '',
    colorPortada: 'Rojo y blanco',
    colores: [
      { nombre: 'Rojo y blanco', usa: ['rojo', 'blanco'] },
      { nombre: 'Negro y blanco', usa: ['negro', 'blanco'] },
      { nombre: 'Celeste y blanco', usa: ['celeste', 'blanco'] },
      { nombre: 'Gris oscuro y blanco', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Negro y gris claro', usa: ['negro', 'gris-claro'] },
      { nombre: 'Rojo y negro brillante', usa: ['rojo-negro-silk'] },
      { nombre: 'Marrón', usa: ['marron'] },
      { nombre: 'Naranja y negro', usa: ['naranja', 'negro'] }
    ],
    detalles: ['Material: PLA', 'Unos 5 x 4 cm', 'Incluye argolla', 'Contiene piezas pequeñas: no apto para menores de 3 años'],
    estado: 'disponible',
    visible: true,
    dibujo: 'fidget-hexagonal',
    fotos: ['img/productos/fidget-hexagonal/escena-1.jpg', 'img/productos/fidget-hexagonal/escena-2.jpg'],
    fotoPrincipal: true,
    render: ['34', 'ambiente', 'arriba'],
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
      { nombre: 'Gris oscuro con letras blancas', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Marrón con letras blancas', usa: ['marron', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Hasta 12 letras', 'Escribí el nombre en la nota del pedido', 'Incluye argolla'],
    estado: 'disponible',
    visible: false,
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
      { nombre: 'Gris oscuro con letras blancas', usa: ['gris-oscuro', 'blanco'] },
      { nombre: 'Marrón con letras blancas', usa: ['marron', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de largo', 'Hasta 10 letras', 'Escribí el nombre en la nota del pedido'],
    estado: 'disponible',
    visible: false,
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
      { nombre: 'Celeste con letras blancas', usa: ['celeste', 'blanco'] },
      { nombre: 'Marrón con letras blancas', usa: ['marron', 'blanco'] }
    ],
    detalles: ['Material: PLA', 'Unos 15 cm de largo', 'Hasta 10 letras', 'Escribí el texto en la nota del pedido'],
    estado: 'disponible',
    visible: false,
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
