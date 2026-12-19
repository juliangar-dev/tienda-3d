// Datos de la tienda. Cambiá estos valores por los tuyos.
window.TIENDA = {
  nombre: 'Pixelin',
  lema: 'Objetos impresos en 3D, hechos a pedido en Buenos Aires.',
  // Número de WhatsApp con código de país, sin + ni espacios. Ej: 5491100000000
  whatsapp: '5491127550775',
  // Mail de contacto (opcional, vacío para no mostrarlo).
  mail: '',
  // Usuario de Instagram sin @. Vacío: el ícono aparece como "próximamente".
  instagram: 'pixelin3d',

  // Promociones reales (se aplican solas en el carrito).
  promos: {
    descuentoTransferencia: 10,                                   // % de descuento pagando con transferencia (no tiene comisión)
    envioGratis: { desde: 25000, entrega: 'Envío en CABA' },     // envío gratis desde ese monto
    cupones: { GRACIAS10: 10 }                                    // código: % de descuento (tarjeta de agradecimiento)
  },

  // Fuera de temporada: entre estas fechas, los productos de la categoría van al final de la lista.
  fueraDeTemporada: [
    { categoria: 'Navidad', desde: '2026-12-26T00:00:00-03:00', hasta: '2027-11-01T00:00:00-03:00' }
  ],

  // Cuenta regresiva de la portada. Se muestra la primera campaña que no venció
  // ("hasta" = último momento para pedir y que llegue a tiempo). Cuando vencen todas, no se muestra nada.
  campañas: [
    {
      titulo: 'Regalos para Navidad',
      texto: 'Pedidos hasta el 18 de diciembre para entregar antes de Navidad.',
      hasta: '2026-12-18T23:59:00-03:00',
      categoria: 'Navidad'
    },
    {
      titulo: 'Regalos para Reyes',
      texto: 'Pedidos hasta el 28 de diciembre para entregar antes del 6 de enero.',
      hasta: '2026-12-28T23:59:00-03:00',
      categoria: 'Todos'
    }
  ],

  // Formas de entrega que el cliente elige en el carrito.
  entregas: [
    { id: 'retiro', nombre: 'Retiro en Villa Urquiza', detalle: 'Sin costo. Coordinamos día, hora y punto de encuentro.' },
    { id: 'envio-caba', nombre: 'Envío en CABA', detalle: 'Te lo llevamos. El costo depende de la zona.' },
    { id: 'envio-pais', nombre: 'Envío a todo el país', detalle: 'Por Correo Argentino. Te pasamos el costo antes de confirmar.' }
  ],
  // Formas de pago. "soloCon": solo se puede elegir con esa forma de entrega.
  pagos: [
    { nombre: 'Transferencia', detalle: 'A nuestro alias, desde cualquier banco o billetera virtual (también desde la app de Mercado Pago).' },
    { nombre: 'Mercado Pago', detalle: 'Te mandamos un link de pago: tarjeta de crédito, débito o dinero en cuenta.' },
    { nombre: 'Efectivo', detalle: 'Al retirar en persona.', soloCon: 'Retiro en Villa Urquiza' }
  ],

  envios: 'Producción estimada de 3 a 5 días hábiles. Envíos en CABA y a todo el país.',

  // Preguntas frecuentes. Revisalas y ajustalas a cómo trabajás.
  preguntas: [
    { p: '¿Cuánto tarda mi pedido?', r: 'Cada pieza se imprime a pedido. La producción estimada es de 3 a 5 días hábiles, y al confirmar el pedido te pasamos la fecha de entrega.' },
    { p: '¿Cuánto cuesta el envío?', r: 'Depende de la zona y del tamaño del paquete. Te pasamos el costo antes de confirmar el pedido, así sabés el total.' },
    { p: '¿Cómo pago?', r: 'Por transferencia a nuestro alias, con 10% de descuento; con Mercado Pago (tarjeta de crédito o débito, por link de pago); o en efectivo si retirás. Te pasamos los datos cuando confirmamos el pedido.' },
    { p: '¿Puedo arrepentirme de la compra?', r: 'Sí. Tenés 10 días corridos desde que recibís el producto para revocar la compra, como establece el artículo 34 de la Ley 24.240 de Defensa del Consumidor. Podés hacerlo desde el Botón de arrepentimiento, al pie de la página. Esto no aplica a los productos personalizados, por ejemplo con un nombre.' },
    { p: '¿Y si el producto llega con un problema?', r: 'Escribinos por WhatsApp con una foto del producto y lo revisamos para encontrar una solución.' },
    { p: '¿Los colores son iguales a las fotos?', r: 'Pueden variar un poco según la luz de la foto y el lote del filamento. Si buscás un tono exacto, consultanos antes de pedir.' },
    { p: '¿Son aptos para chicos?', r: 'Son objetos decorativos y antiestrés, no juguetes. Algunos tienen piezas pequeñas, así que no son aptos para menores de 3 años y recomendamos que los chicos los usen con un adulto.' }
  ]
};
