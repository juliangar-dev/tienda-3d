// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
window.PRODUCTOS = [
  {
    id: 'estrella-grande',
    nombre: 'Estrella antiestrés grande',
    descripcion: 'Estrella de 20 capas que se estira y gira. Mide unos 17 cm de diámetro.',
    precio: 9900,
    colores: ['Rojo y negro (silk)', 'Otros colores a pedido'],
    estado: 'disponible',
    imagen: 'img/estrella.svg',
    credito: { autor: 'BeninManc', licencia: 'CC BY 4.0', url: '' }
  },
  {
    id: 'estrella-chica',
    nombre: 'Estrella antiestrés chica',
    descripcion: 'Versión de bolsillo de 12 capas. Mide unos 10 cm de diámetro.',
    precio: 5500,
    colores: ['Rojo y negro (silk)', 'Otros colores a pedido'],
    estado: 'disponible',
    imagen: 'img/estrella.svg',
    credito: { autor: 'BeninManc', licencia: 'CC BY 4.0', url: '' }
  }
];
