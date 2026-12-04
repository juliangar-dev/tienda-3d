// Datos de la tienda. Cambiá estos valores por los tuyos.
window.TIENDA = {
  nombre: 'Pixelin',
  lema: 'Objetos impresos en 3D, hechos a pedido en Buenos Aires.',
  // Número de WhatsApp con código de país, sin + ni espacios. Ej: 5491100000000
  whatsapp: '5491127550775',
  // Mail de contacto (opcional, vacío para no mostrarlo).
  mail: '',
  // Usuario de Instagram sin @. Vacío: el ícono aparece como "próximamente".
  instagram: '',

  // Promociones reales (se aplican solas en el carrito).
  promos: {
    descuentoTransferencia: 10,                                   // % de descuento pagando con transferencia
    envioGratis: { desde: 25000, entrega: 'Envío en CABA' }      // envío gratis desde ese monto
  },

  // Cuenta regresiva de la portada. Último día para pedir y que llegue a tiempo.
  campaña: {
    titulo: 'Regalos para Navidad',
    texto: 'Pedí antes del 18 de diciembre y lo tenés para el 24.',
    hasta: '2026-12-18T23:59:00-03:00',
    categoria: 'Navidad'
  },

  // Formas de entrega que el cliente elige en el carrito.
  entregas: [
    { id: 'retiro', nombre: 'Retiro en Villa Urquiza', detalle: 'Sin costo. Coordinamos día, hora y punto de encuentro.' },
    { id: 'envio-caba', nombre: 'Envío en CABA', detalle: 'Te lo llevamos. El costo depende de la zona.' },
    { id: 'envio-pais', nombre: 'Envío a todo el país', detalle: 'Por Correo Argentino. Te pasamos el costo antes de confirmar.' }
  ],
  // Formas de pago.
  pagos: ['Mercado Pago', 'Transferencia', 'Efectivo al retirar'],

  envios: 'Producción de 3 a 5 días hábiles. Envíos en CABA y a todo el país.',

  // Preguntas frecuentes. Revisalas y ajustalas a cómo trabajás.
  preguntas: [
    { p: '¿Cuánto tarda mi pedido?', r: 'Cada pieza se imprime cuando la pedís. La producción lleva de 3 a 5 días hábiles, y después coordinamos la entrega.' },
    { p: '¿Cuánto cuesta el envío?', r: 'Depende de la zona. Te pasamos el costo por WhatsApp antes de confirmar el pedido.' },
    { p: '¿Cómo pago?', r: 'Con Mercado Pago, transferencia o efectivo si retirás. Te mandamos los datos cuando confirmamos el pedido.' },
    { p: '¿Y si llega roto o no funciona?', r: 'Escribinos con una foto dentro de los 7 días y te lo reimprimimos sin costo.' },
    { p: '¿Es apto para chicos?', r: 'Sí, a partir de 8 años. Para chicos más chicos, usalo con supervisión de un adulto.' }
  ]
};
