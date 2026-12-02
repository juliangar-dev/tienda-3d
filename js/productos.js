// Catálogo. Para agregar un producto, copiá un bloque y cambiá los datos.
// estado: 'disponible' | 'a-pedido' | 'sin-stock'
// muestra: color o degradado CSS que se ve en el círculo del color.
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
    imagen: 'img/estrella-grande.svg',
    fondo: '#ffe3e6',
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
    imagen: 'img/estrella-chica.svg',
    fondo: '#e4e1ff',
    credito: { autor: 'BeninManc', licencia: 'CC BY 4.0', url: '' }
  }
];
