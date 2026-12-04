// Datos de la tienda. Cambiá estos valores por los tuyos.
window.TIENDA = {
  nombre: 'Pixelin',
  lema: 'Fidgets y juguetes impresos en 3D, hechos a pedido en Buenos Aires.',
  // Número de WhatsApp con código de país, sin + ni espacios. Ej: 5491100000000
  whatsapp: '5491127550775',
  // Usuario de Instagram sin @. Vacío: el ícono aparece como "próximamente".
  instagram: '',

  // Formas de entrega que el cliente elige en el carrito.
  entregas: [
    { id: 'retiro', nombre: 'Retiro en CABA', detalle: 'Coordinamos día y punto de encuentro.' },
    { id: 'envio-caba', nombre: 'Envío en CABA', detalle: 'El costo depende de la zona.' },
    { id: 'envio-pais', nombre: 'Envío a todo el país', detalle: 'Por correo, se cotiza aparte.' }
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
