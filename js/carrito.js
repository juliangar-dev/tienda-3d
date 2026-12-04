// Lógica del carrito: funciones puras, sin tocar la página.
// Así se pueden probar con node --test.

(function (global) {
  function buscar(productos, id) {
    return productos.find(function (p) { return p.id === id; });
  }

  function agregar(carrito, id, color, cantidad) {
    cantidad = cantidad || 1;
    var nuevo = carrito.map(function (i) { return Object.assign({}, i); });
    var item = nuevo.find(function (i) { return i.id === id && i.color === color; });
    if (item) item.cantidad += cantidad;
    else nuevo.push({ id: id, color: color, cantidad: cantidad });
    return nuevo;
  }

  function cambiarCantidad(carrito, id, color, cantidad) {
    return carrito
      .map(function (i) {
        if (i.id === id && i.color === color) return Object.assign({}, i, { cantidad: cantidad });
        return Object.assign({}, i);
      })
      .filter(function (i) { return i.cantidad > 0; });
  }

  function quitar(carrito, id, color) {
    return cambiarCantidad(carrito, id, color, 0);
  }

  function cantidadTotal(carrito) {
    return carrito.reduce(function (s, i) { return s + i.cantidad; }, 0);
  }

  function total(carrito, productos) {
    return carrito.reduce(function (s, i) {
      var p = buscar(productos, i.id);
      return p ? s + p.precio * i.cantidad : s;
    }, 0);
  }

  // 10900 -> "$10.900"
  function formatoPrecio(n) {
    var entero = Math.round(n).toString();
    return '$' + entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // datos (opcional): { nombre, entrega, pago, nota }
  function mensajePedido(carrito, productos, tienda, datos) {
    var lineas = ['Hola! Quiero hacer este pedido en ' + tienda.nombre + ':', ''];
    carrito.forEach(function (i) {
      var p = buscar(productos, i.id);
      if (!p) return;
      lineas.push('- ' + i.cantidad + ' x ' + p.nombre + ' (' + i.color + ') = ' +
        formatoPrecio(p.precio * i.cantidad));
    });
    lineas.push('');
    lineas.push('Total: ' + formatoPrecio(total(carrito, productos)));
    if (datos) {
      lineas.push('');
      if (datos.nombre) lineas.push('Nombre: ' + datos.nombre);
      if (datos.entrega) lineas.push('Entrega: ' + datos.entrega);
      if (datos.pago) lineas.push('Pago: ' + datos.pago);
      if (datos.nota) lineas.push('Nota: ' + datos.nota);
    }
    return lineas.join('\n');
  }

  function pedidoCompleto(datos) {
    return !!(datos && datos.nombre && datos.nombre.trim() && datos.entrega && datos.pago);
  }

  function linkWhatsApp(numero, mensaje) {
    var limpio = String(numero).replace(/\D/g, '');
    return 'https://wa.me/' + limpio + '?text=' + encodeURIComponent(mensaje);
  }

  var api = {
    agregar: agregar,
    cambiarCantidad: cambiarCantidad,
    quitar: quitar,
    cantidadTotal: cantidadTotal,
    total: total,
    formatoPrecio: formatoPrecio,
    mensajePedido: mensajePedido,
    linkWhatsApp: linkWhatsApp,
    pedidoCompleto: pedidoCompleto
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Carrito = api;
})(this);
