// Lógica del carrito: funciones puras, sin tocar la página.
// Así se pueden probar con node --test.

(function (global) {
  function buscar(productos, id) {
    return productos.find(function (p) { return p.id === id; });
  }
  function buscarPorNombre(productos, nombre) {
    return productos.find(function (p) { return p.nombre === nombre; });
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

  // Precio con el descuento por transferencia (redondeado a $10).
  function precioTransferencia(precio, promos) {
    var pct = (promos && promos.descuentoTransferencia) || 0;
    return Math.round(precio * (1 - pct / 100) / 10) * 10;
  }

  // Cupón de descuento: devuelve { codigo, porcentaje } si existe, o null.
  // promos.cupones: { GRACIAS10: 10 }  (el código no distingue mayúsculas ni espacios)
  function cupon(codigo, promos) {
    var c = String(codigo || '').trim().toUpperCase().replace(/\s+/g, '');
    var lista = (promos && promos.cupones) || {};
    if (!c || !Object.prototype.hasOwnProperty.call(lista, c)) return null;
    return { codigo: c, porcentaje: Number(lista[c]) };
  }

  // Subtotal, descuentos, total y si corresponde envío gratis.
  // datos: { pago, entrega, cupon }  promos: { descuentoTransferencia, envioGratis: { desde, entrega }, cupones }
  // El cupón se aplica sobre el total después del descuento por transferencia (redondeado a $10).
  function totales(carrito, productos, datos, promos) {
    var subtotal = total(carrito, productos);
    var conDescuento = datos && promos && datos.pago === 'Transferencia' && promos.descuentoTransferencia;
    var final = subtotal;
    if (conDescuento) {
      final = carrito.reduce(function (s, i) {
        var p = buscar(productos, i.id);
        return p ? s + precioTransferencia(p.precio, promos) * i.cantidad : s;
      }, 0);
    }
    var descuentoTransferencia = subtotal - final;
    var cp = cupon(datos && datos.cupon, promos);
    var descuentoCupon = 0;
    if (cp && final > 0) {
      var conCupon = Math.round(final * (1 - cp.porcentaje / 100) / 10) * 10;
      descuentoCupon = final - conCupon;
      final = conCupon;
    }
    var eg = promos && promos.envioGratis;
    return {
      subtotal: subtotal,
      descuento: descuentoTransferencia,
      cupon: cp,
      descuentoCupon: descuentoCupon,
      total: final,
      envioGratis: !!(eg && subtotal >= eg.desde && datos && datos.entrega === eg.entrega),
      faltaEnvioGratis: eg ? Math.max(0, eg.desde - subtotal) : 0
    };
  }

  // 10900 -> "$10.900"
  function formatoPrecio(n) {
    var entero = Math.round(n).toString();
    return '$' + entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Código corto que depende de los productos, colores, cantidades y total.
  // Si alguien edita el mensaje, el código deja de coincidir.
  function codigoPedido(carrito, totalFinal) {
    var texto = carrito
      .map(function (i) { return i.id + '|' + i.color + '|' + i.cantidad; })
      .sort()
      .join(';') + '#' + totalFinal;
    var h = 5381;
    for (var k = 0; k < texto.length; k++) h = ((h << 5) + h + texto.charCodeAt(k)) >>> 0;
    return 'PX-' + h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
  }

  // datos (opcional): { nombre, entrega, pago, cupon }
  function mensajePedido(carrito, productos, tienda, datos) {
    var t = totales(carrito, productos, datos, tienda.promos);
    var lineas = ['Hola! Quiero hacer este pedido en ' + tienda.nombre + ':', ''];
    carrito.forEach(function (i) {
      var p = buscar(productos, i.id);
      if (!p) return;
      lineas.push('- ' + i.cantidad + ' x ' + p.nombre + ' (' + i.color + ') = ' +
        formatoPrecio(p.precio * i.cantidad));
    });
    lineas.push('');
    if (t.descuento > 0 || t.descuentoCupon > 0) lineas.push('Subtotal: ' + formatoPrecio(t.subtotal));
    if (t.descuento > 0) lineas.push('Descuento por transferencia: -' + formatoPrecio(t.descuento));
    if (t.descuentoCupon > 0) {
      lineas.push('Cupón ' + t.cupon.codigo + ' (' + t.cupon.porcentaje + '%): -' + formatoPrecio(t.descuentoCupon));
    }
    if (envioAConfirmar(datos, tienda, t)) lineas.push('Envío: a confirmar');
    lineas.push('Total: ' + formatoPrecio(t.total));
    if (datos) {
      lineas.push('');
      if (datos.nombre) lineas.push('Nombre: ' + datos.nombre);
      if (datos.entrega) lineas.push('Entrega: ' + datos.entrega + (t.envioGratis ? ' (envío gratis)' : ''));
      if (datos.pago) lineas.push('Pago: ' + datos.pago);
    }
    lineas.push('');
    lineas.push('Código: ' + codigoPedido(carrito, t.total));
    return lineas.join('\n');
  }

  function pedidoCompleto(datos) {
    return !!(datos && datos.nombre && datos.nombre.trim() && datos.entrega && datos.pago);
  }

  // Envío con costo a confirmar: eligió un envío (no retiro) y no le toca gratis.
  function envioAConfirmar(datos, tienda, t) {
    if (!datos || !datos.entrega || (t && t.envioGratis)) return false;
    var op = ((tienda && tienda.entregas) || []).find(function (e) { return e.nombre === datos.entrega; });
    return !!(op && op.id !== 'retiro');
  }

  // Lee un mensaje de pedido y lo compara con los precios reales.
  function verificarMensaje(texto, productos, tienda) {
    var errores = [];
    var carrito = [];
    var datos = {};
    var totalDicho = null;
    var codigoDicho = null;

    String(texto).split(/\r?\n/).forEach(function (linea) {
      linea = linea.trim();
      var m = linea.match(/^-\s*(\d+)\s*x\s*(.+?)\s*\((.+)\)\s*=\s*\$([\d.]+)$/);
      if (m) {
        var cant = Number(m[1]);
        var p = buscarPorNombre(productos, m[2]);
        if (!p) { errores.push('No existe el producto "' + m[2] + '".'); return; }
        var real = p.precio * cant;
        var dicho = Number(m[4].replace(/\./g, ''));
        if (dicho !== real) {
          errores.push(p.nombre + ': dice ' + formatoPrecio(dicho) + ' y el precio real es ' + formatoPrecio(real) + '.');
        }
        carrito = agregar(carrito, p.id, m[3], cant);
        return;
      }
      var t = linea.match(/^Total:\s*\$([\d.]+)/);
      if (t) totalDicho = Number(t[1].replace(/\./g, ''));
      var pg = linea.match(/^Pago:\s*(.+)$/);
      if (pg) datos.pago = pg[1];
      var en = linea.match(/^Entrega:\s*(.+?)(\s*\(envío gratis\))?$/);
      if (en) datos.entrega = en[1];
      var cu = linea.match(/^Cupón\s+([A-Z0-9]+)/);
      if (cu) {
        if (cupon(cu[1], tienda.promos)) datos.cupon = cu[1];
        else errores.push('El cupón ' + cu[1] + ' no existe.');
      }
      var c = linea.match(/^Código:\s*(PX-[A-Z0-9]+)/);
      if (c) codigoDicho = c[1];
    });

    if (carrito.length === 0) errores.push('No encontré productos en el mensaje.');
    var tot = totales(carrito, productos, datos, tienda.promos);
    if (totalDicho !== null && totalDicho !== tot.total) {
      errores.push('El total dice ' + formatoPrecio(totalDicho) + ' y el real es ' + formatoPrecio(tot.total) + '.');
    }
    if (codigoDicho && codigoDicho !== codigoPedido(carrito, tot.total)) {
      errores.push('El código no coincide: el mensaje fue modificado.');
    }
    if (!codigoDicho) errores.push('El mensaje no tiene código de pedido.');

    return { ok: errores.length === 0, errores: errores, total: tot.total, carrito: carrito };
  }

  // ---------- Colores ----------
  // Un color de producto puede ser libre ({ nombre, muestra }) o usar filamentos
  // de la paleta ({ nombre, usa: ['rojo', 'blanco'] }). Si falta alguno, está sin stock.
  function colorDisponible(color, filamentos) {
    if (!color.usa) return color.stock !== false;
    return color.usa.every(function (id) { return filamentos[id] && filamentos[id].stock; });
  }

  function muestraColor(color, filamentos) {
    if (color.muestra) return color.muestra;
    var tonos = (color.usa || []).map(function (id) { return filamentos[id] ? filamentos[id].muestra : '#ccc'; });
    if (tonos.length === 0) return '#ccc';
    if (tonos.length === 1) return tonos[0];
    if (tonos.length === 2) return 'linear-gradient(135deg, ' + tonos[0] + ' 50%, ' + tonos[1] + ' 50%)';
    return 'conic-gradient(' + tonos.concat(tonos[0]).join(', ') + ')';
  }

  // Primero los disponibles, después los sin stock. Cada color sabe si está disponible.
  function coloresDe(producto, filamentos) {
    var lista = producto.colores.map(function (c) {
      return { nombre: c.nombre, muestra: muestraColor(c, filamentos), disponible: colorDisponible(c, filamentos) };
    });
    return lista.filter(function (c) { return c.disponible; })
      .concat(lista.filter(function (c) { return !c.disponible; }));
  }

  function hayStock(producto, filamentos) {
    if (producto.estado === 'sin-stock') return false;
    return producto.colores.some(function (c) { return colorDisponible(c, filamentos); });
  }

  // Ordena sin modificar la lista original. 'destacados' respeta el orden del catálogo.
  function ordenar(productos, criterio) {
    var copia = productos.slice();
    if (criterio === 'menor') copia.sort(function (a, b) { return a.precio - b.precio; });
    if (criterio === 'mayor') copia.sort(function (a, b) { return b.precio - a.precio; });
    return copia;
  }

  // Manda al final (sin cambiar su orden) los productos de las categorías indicadas,
  // por ejemplo los de Navidad cuando ya pasó la fecha.
  function alFinal(productos, categorias) {
    if (!categorias || !categorias.length) return productos.slice();
    var fuera = function (p) { return categorias.indexOf(p.categoria) !== -1; };
    return productos.filter(function (p) { return !fuera(p); }).concat(productos.filter(fuera));
  }
  function fueraDeTemporada(temporadas, ahora) {
    ahora = ahora || new Date();
    return (temporadas || []).filter(function (t) {
      return (!t.desde || new Date(t.desde) <= ahora) && (!t.hasta || new Date(t.hasta) > ahora);
    }).map(function (t) { return t.categoria; });
  }

  // Productos de la misma categoría primero, después el resto. Nunca incluye el actual.
  function relacionados(productos, actual, cuantos) {
    var otros = productos.filter(function (p) { return p.id !== actual.id; });
    var misma = otros.filter(function (p) { return p.categoria === actual.categoria; });
    var resto = otros.filter(function (p) { return p.categoria !== actual.categoria; });
    return misma.concat(resto).slice(0, cuantos || 3);
  }

  function limpio(v) { return String(v || '').trim(); }

  // Mensaje del botón de arrepentimiento (Res. 424/2020).
  function mensajeArrepentimiento(tienda, d) {
    var lineas = [
      'Hola! Quiero revocar mi compra en ' + tienda.nombre + ' (botón de arrepentimiento).',
      '',
      'Nombre: ' + limpio(d.nombre),
      'Código de pedido: ' + (limpio(d.codigo).toUpperCase() || 'no lo tengo'),
      'Fecha en que lo recibí: ' + (limpio(d.fecha) || 'no la recuerdo')
    ];
    if (limpio(d.motivo)) lineas.push('Motivo (opcional): ' + limpio(d.motivo));
    lineas.push('', 'Pido el código de identificación de esta solicitud.');
    return lineas.join('\n');
  }

  function arrepentimientoCompleto(d) {
    return limpio(d.nombre).length > 1;
  }

  // Mensaje para pedir presupuesto de algo a medida.
  function mensajeAMedida(tienda, d) {
    var lineas = ['Hola! Quiero pedir un presupuesto en ' + tienda.nombre + '.', '', 'Qué necesito: ' + limpio(d.idea)];
    if (limpio(d.medida)) lineas.push('Medida aproximada: ' + limpio(d.medida));
    if (limpio(d.color)) lineas.push('Color: ' + limpio(d.color));
    if (limpio(d.cuando)) lineas.push('Para cuándo: ' + limpio(d.cuando));
    if (limpio(d.nombre)) lineas.push('Nombre: ' + limpio(d.nombre));
    lineas.push('', 'Si tengo foto o referencia, la mando en el próximo mensaje.');
    return lineas.join('\n');
  }

  function linkWhatsApp(numero, mensaje) {
    var limpio = String(numero).replace(/\D/g, '');
    return 'https://wa.me/' + limpio + '?text=' + encodeURIComponent(mensaje);
  }

  // Fecha en que queda listo un pedido hecho en 'desde', sumando n días hábiles
  // (sin sábados, domingos ni feriados 'AAAA-MM-DD').
  // Feriados nacionales inamovibles (Ley 27.399). Los trasladables y los días no laborables
  // con fines turísticos se agregan cuando el Gobierno los confirma.
  var FERIADOS = [
    '2026-12-08', '2026-12-25',
    '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-24', '2027-03-26', '2027-04-02',
    '2027-05-01', '2027-05-25', '2027-06-20', '2027-07-09', '2027-12-08', '2027-12-25'
  ];
  function sumarHabiles(desde, n, feriados) {
    feriados = feriados || FERIADOS;
    var d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate());
    var clave = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    while (n > 0) {
      d.setDate(d.getDate() + 1);
      var dia = d.getDay();
      if (dia !== 0 && dia !== 6 && feriados.indexOf(clave(d)) === -1) n--;
    }
    return d;
  }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function fechaCorta(d) { return DIAS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  // "Pedí hoy y está listo entre el lunes 21/12 y el miércoles 23/12"
  function textoEntrega(hoy, min, max, feriados) {
    return 'Pedí hoy y está listo entre el ' + fechaCorta(sumarHabiles(hoy, min, feriados)) + ' y el ' + fechaCorta(sumarHabiles(hoy, max, feriados)) + '.';
  }

  var api = {
    sumarHabiles: sumarHabiles,
    textoEntrega: textoEntrega,
    agregar: agregar,
    cambiarCantidad: cambiarCantidad,
    quitar: quitar,
    cantidadTotal: cantidadTotal,
    total: total,
    totales: totales,
    precioTransferencia: precioTransferencia,
    formatoPrecio: formatoPrecio,
    codigoPedido: codigoPedido,
    cupon: cupon,
    mensajePedido: mensajePedido,
    pedidoCompleto: pedidoCompleto,
    envioAConfirmar: envioAConfirmar,
    verificarMensaje: verificarMensaje,
    linkWhatsApp: linkWhatsApp,
    ordenar: ordenar,
    alFinal: alFinal,
    fueraDeTemporada: fueraDeTemporada,
    colorDisponible: colorDisponible,
    muestraColor: muestraColor,
    coloresDe: coloresDe,
    hayStock: hayStock,
    relacionados: relacionados,
    mensajeArrepentimiento: mensajeArrepentimiento,
    arrepentimientoCompleto: arrepentimientoCompleto,
    mensajeAMedida: mensajeAMedida
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Carrito = api;
})(this);
