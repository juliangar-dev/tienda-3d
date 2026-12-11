// Conecta los datos y el carrito con la página.
(function () {
  var tienda = window.TIENDA;
  var promos = tienda.promos || {};
  var productos = window.PRODUCTOS.filter(function (p) { return p.visible !== false; });
  var C = window.Carrito;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Guardado en el navegador ---------- */
  function leer(clave, porDefecto) {
    try { return JSON.parse(localStorage.getItem(clave)) || porDefecto; }
    catch (e) { return porDefecto; }
  }
  function escribir(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
  }

  function buscar(id) { return productos.find(function (p) { return p.id === id; }); }
  var carrito = leer('carrito', []).filter(function (i) { return buscar(i.id); });
  var datos = leer('datos-pedido', { nombre: '', entrega: '', pago: '', nota: '' });
  var filtro = 'Todos';
  var orden = 'destacados';
  var texto = '';
  function guardar() { escribir('carrito', carrito); }

  function el(tag, clase, contenido) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (contenido !== undefined) e.textContent = contenido;
    return e;
  }
  function imagen(src, alt) {
    var img = el('img');
    img.src = src; img.alt = alt; img.loading = 'lazy';
    return img;
  }
  function principal(p) { return p.imagenes[0]; }
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-'); }

  /* ---------- Barra de anuncios ---------- */
  function iniciarAnuncios() {
    var mensajes = [];
    if (promos.descuentoTransferencia) mensajes.push(promos.descuentoTransferencia + '% OFF pagando con transferencia');
    if (promos.envioGratis) mensajes.push('Envío gratis en CABA en compras desde ' + C.formatoPrecio(promos.envioGratis.desde));
    if (tienda.campaña) mensajes.push(tienda.campaña.texto);
    var i = 0;
    function mostrar() {
      var barra = $('anuncio');
      barra.innerHTML = '';
      barra.appendChild(el('span', '', mensajes[i % mensajes.length]));
      i++;
    }
    if (!mensajes.length) { $('anuncio').hidden = true; return; }
    mostrar();
    setInterval(mostrar, 4000);
  }

  /* ---------- Ojos del logo ---------- */
  function iniciarOjos() {
    var svg = $('logo-ojos');
    var ojos = svg.querySelectorAll('.ojo');
    window.addEventListener('pointermove', function (e) {
      var caja = svg.getBoundingClientRect();
      var escala = 100 / caja.width;
      ojos.forEach(function (ojo) {
        var cx = caja.left + Number(ojo.dataset.cx) / escala;
        var cy = caja.top + Number(ojo.dataset.cy) / escala;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var dist = Math.hypot(dx, dy) || 1;
        var alcance = Math.min(1, dist / 200);
        var mx = (dx / dist) * 3.5 * alcance;
        var my = (dy / dist) * 7 * alcance - 4 * alcance;
        ojo.querySelector('.pupila').setAttribute('transform', 'translate(' + mx.toFixed(2) + ' ' + my.toFixed(2) + ')');
      });
    });
    function parpadear() {
      ojos.forEach(function (o) {
        o.classList.remove('parpadeo');
        requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('parpadeo'); }); });
      });
    }
    setInterval(parpadear, 4500);
  }

  /* ---------- Campaña y cuenta regresiva ---------- */
  function iniciarCampaña() {
    var camp = tienda.campaña;
    var hasta = camp ? new Date(camp.hasta) : null;
    if (!camp || !(hasta > new Date())) { $('campaña').hidden = true; return; }

    $('campaña-titulo').textContent = camp.titulo;
    $('campaña-bajada').textContent = camp.texto;
    $('campaña-boton').addEventListener('click', function () {
      elegirFiltro(camp.categoria);
      $('productos').scrollIntoView();
    });

    var fotos = productos.filter(function (p) { return p.categoria === camp.categoria; }).slice(0, 2);
    if (fotos.length < 2) fotos = productos.slice(0, 2);
    fotos.forEach(function (p) { $('campaña-fotos').appendChild(imagen(principal(p), p.nombre)); });

    var cuenta = $('cuenta');
    var partes = [['días', 86400], ['horas', 3600], ['min', 60], ['seg', 1]];
    var cajas = partes.map(function (par) {
      var d = el('div');
      var n = el('strong', '', '0');
      d.appendChild(n);
      d.appendChild(el('span', '', par[0]));
      cuenta.appendChild(d);
      return n;
    });
    function tic() {
      var resto = Math.max(0, Math.floor((hasta - new Date()) / 1000));
      partes.forEach(function (par, k) {
        var v = Math.floor(resto / par[1]);
        resto -= v * par[1];
        cajas[k].textContent = k === 0 ? v : String(v).padStart(2, '0');
      });
    }
    tic();
    setInterval(tic, 1000);
  }

  function dibujarBeneficios() {
    if (promos.descuentoTransferencia) $('beneficio-descuento').textContent = promos.descuentoTransferencia + '% OFF';
    if (promos.envioGratis) {
      $('beneficio-envio').textContent = 'Envío gratis en CABA';
      $('beneficio-envio-texto').textContent = 'en compras desde ' + C.formatoPrecio(promos.envioGratis.desde);
    }
  }

  /* ---------- Catálogo ---------- */
  var TOPE = tienda.filtroPrecio || 5000;
  var FILTRO_PRECIO = 'Hasta ' + C.formatoPrecio(TOPE);
  function categorias() {
    var cats = [];
    productos.forEach(function (p) { if (cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    return cats;
  }
  function pasaFiltro(p, f) {
    if (f === 'Todos') return true;
    if (f === FILTRO_PRECIO) return p.precio <= TOPE;
    return p.categoria === f;
  }
  function elegirFiltro(f) { filtro = f; dibujarFiltros(); dibujarCatalogo(); }

  function dibujarFiltros() {
    var cont = $('filtros');
    cont.innerHTML = '';
    var opciones = ['Todos'].concat(categorias());
    if (productos.some(function (p) { return p.precio <= TOPE; })) opciones.push(FILTRO_PRECIO);
    if (opciones.length <= 2) return;
    opciones.forEach(function (f) {
      var n = productos.filter(function (p) { return pasaFiltro(p, f); }).length;
      var b = el('button', 'chip' + (f === filtro ? ' activo' : ''), f);
      b.appendChild(el('small', '', String(n)));
      b.addEventListener('click', function () { elegirFiltro(f); });
      cont.appendChild(b);
    });
  }

  function dibujarCatalogo() {
    var cont = $('catalogo');
    cont.innerHTML = '';
    var q = slug(texto.trim());
    var lista = productos.filter(function (p) {
      var okCat = pasaFiltro(p, filtro);
      var okTexto = !q || slug(p.nombre + ' ' + p.descripcion + ' ' + p.categoria).indexOf(q) !== -1;
      return okCat && okTexto;
    });
    C.ordenar(lista, orden).forEach(function (p) { cont.appendChild(tarjeta(p)); });
    $('sin-resultados').hidden = lista.length > 0;
    $('cantidad-resultados').textContent = lista.length === 1 ? '1 producto' : lista.length + ' productos';
    $('titulo-productos').textContent = filtro === 'Todos' ? 'Productos' : filtro;
  }

  function selectorColores(p, elegido) {
    var colores = el('div', 'colores');
    var nombre = el('span', 'color-nombre', elegido.color);
    p.colores.forEach(function (c) {
      var m = el('button', 'muestra' + (c.nombre === elegido.color ? ' elegida' : ''));
      m.type = 'button';
      m.style.background = c.muestra;
      m.setAttribute('aria-label', c.nombre);
      m.title = c.nombre;
      m.addEventListener('click', function () {
        elegido.color = c.nombre;
        nombre.textContent = c.nombre;
        colores.querySelectorAll('.muestra').forEach(function (x) { x.classList.remove('elegida'); });
        m.classList.add('elegida');
      });
      colores.appendChild(m);
    });
    colores.appendChild(nombre);
    return colores;
  }

  function precioTransferencia(p) {
    if (!promos.descuentoTransferencia) return null;
    var linea = el('p', 'precio-transferencia');
    linea.textContent = C.formatoPrecio(C.precioTransferencia(p.precio, promos)) + ' ';
    linea.appendChild(el('span', '', 'con transferencia'));
    return linea;
  }

  function botonAgregar(p, elegido) {
    var boton = el('button', 'boton boton-agregar', 'Agregar al carrito');
    if (p.estado === 'sin-stock') { boton.disabled = true; boton.textContent = 'Sin stock'; }
    boton.addEventListener('click', function () {
      carrito = C.agregar(carrito, p.id, elegido.color, 1);
      guardar();
      dibujarCarrito();
      confirmar(boton, p);
    });
    return boton;
  }

  function etiquetaDe(p) {
    if (p.estado === 'sin-stock') return el('span', 'etiqueta sin-stock', 'Sin stock');
    if (p.estado === 'a-pedido') return el('span', 'etiqueta', 'A pedido');
    if (p.etiqueta) return el('span', 'etiqueta ' + slug(p.etiqueta), p.etiqueta);
    return null;
  }

  function tarjeta(p) {
    var card = el('article', 'tarjeta');
    var elegido = { color: p.colores[0].nombre };

    var marco = el('button', 'tarjeta-imagen');
    marco.setAttribute('aria-label', 'Ver ' + p.nombre);
    marco.appendChild(imagen(principal(p), p.nombre));
    var et = etiquetaDe(p);
    if (et) marco.appendChild(et);
    marco.addEventListener('click', function () { abrirDetalle(p); });
    card.appendChild(marco);

    var titulo = el('h3');
    var enlace = el('button', 'enlace-titulo', p.nombre);
    enlace.addEventListener('click', function () { abrirDetalle(p); });
    titulo.appendChild(enlace);
    card.appendChild(titulo);
    card.appendChild(el('span', 'precio', C.formatoPrecio(p.precio)));
    var pt = precioTransferencia(p);
    if (pt) card.appendChild(pt);
    card.appendChild(selectorColores(p, elegido));
    card.appendChild(botonAgregar(p, elegido));
    return card;
  }

  /* ---------- Detalle ---------- */
  var dialogo = $('detalle');
  function abrirDetalle(p) {
    var foto = $('detalle-foto'), minis = $('detalle-miniaturas'), info = $('detalle-info');
    foto.innerHTML = ''; minis.innerHTML = ''; info.innerHTML = '';
    function mostrar(src) {
      foto.innerHTML = '';
      foto.appendChild(imagen(src, p.nombre));
      var et = etiquetaDe(p);
      if (et) foto.appendChild(et);
    }
    mostrar(principal(p));
    if (p.imagenes.length > 1) {
      p.imagenes.forEach(function (src) {
        var b = el('button', 'miniatura');
        b.appendChild(imagen(src, ''));
        b.addEventListener('click', function () { mostrar(src); });
        minis.appendChild(b);
      });
    }
    var elegido = { color: p.colores[0].nombre };
    info.appendChild(el('h2', '', p.nombre));
    info.appendChild(el('span', 'precio', C.formatoPrecio(p.precio)));
    var pt = precioTransferencia(p);
    if (pt) info.appendChild(pt);
    info.appendChild(el('p', 'suave', p.descripcion));
    if (p.detalles && p.detalles.length) {
      var ul = el('ul', 'detalles');
      p.detalles.forEach(function (d) { ul.appendChild(el('li', '', d)); });
      info.appendChild(ul);
    }
    info.appendChild(selectorColores(p, elegido));
    info.appendChild(botonAgregar(p, elegido));
    var compartir = el('button', 'boton boton-compartir', 'Copiar link del producto');
    compartir.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + p.id;
      var listo = function () { compartir.textContent = '✓ Link copiado'; setTimeout(function () { compartir.textContent = 'Copiar link del producto'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(listo, listo); else listo();
    });
    info.appendChild(compartir);
    var consultar = el('a', 'enlace-consulta', 'Consultar por este producto');
    consultar.href = C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + p.nombre + ' (' + location.origin + location.pathname + '#' + p.id + ').');
    consultar.target = '_blank'; consultar.rel = 'noopener';
    info.appendChild(consultar);

    var compra = el('ul', 'info-compra');
    [
      ['Producción', 'Se imprime a pedido, estimado 3 a 5 días hábiles.'],
      ['Entrega', 'Retiro sin costo, envío en CABA o a todo el país.'],
      ['Arrepentimiento', p.categoria === 'Personalizados' ? 'No aplica a productos personalizados.' : '10 días corridos desde que lo recibís.']
    ].forEach(function (par) {
      var li = el('li');
      li.appendChild(el('strong', '', par[0]));
      li.appendChild(el('span', '', par[1]));
      compra.appendChild(li);
    });
    info.appendChild(compra);
    if (p.credito) info.appendChild(el('p', 'credito', 'Diseño original: ' + p.credito));

    var rel = $('detalle-relacionados');
    rel.innerHTML = '';
    var sugeridos = C.relacionados(productos, p, 3);
    if (sugeridos.length) {
      rel.appendChild(el('h3', '', 'También te puede gustar'));
      var fila = el('div', 'relacionados-fila');
      sugeridos.forEach(function (q) {
        var b = el('button', 'relacionado');
        b.type = 'button';
        b.appendChild(imagen(principal(q), ''));
        b.appendChild(el('span', '', q.nombre));
        b.appendChild(el('strong', '', C.formatoPrecio(q.precio)));
        b.addEventListener('click', function () { abrirDetalle(q); dialogo.scrollTop = 0; });
        fila.appendChild(b);
      });
      rel.appendChild(fila);
    }
    if (location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);

    if (dialogo.open) return;
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  }
  function cerrarDetalle() {
    if (typeof dialogo.close === 'function') dialogo.close();
    else dialogo.removeAttribute('open');
  }
  dialogo.addEventListener('close', function () {
    if (location.hash && buscar(location.hash.slice(1))) history.replaceState(null, '', location.pathname);
  });
  function abrirDesdeLink() {
    var p = buscar(location.hash.slice(1));
    if (p) abrirDetalle(p);
  }
  window.addEventListener('hashchange', abrirDesdeLink);

  /* ---------- Respuesta al agregar ---------- */
  var tiempoAviso;
  function confirmar(boton, p) {
    boton.textContent = '✓ Agregado';
    boton.classList.add('listo');
    setTimeout(function () { boton.textContent = 'Agregar al carrito'; boton.classList.remove('listo'); }, 1300);

    var contador = $('contador');
    contador.classList.remove('salto');
    void contador.offsetWidth;
    contador.classList.add('salto');

    var aviso = $('aviso');
    $('aviso-texto').textContent = 'Agregaste ' + p.nombre;
    aviso.classList.add('visible');
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(function () { aviso.classList.remove('visible'); }, 2800);
  }

  /* ---------- Formulario del pedido ---------- */
  function armarFormulario() {
    var form = $('datos-pedido');
    form.nombre.value = datos.nombre || '';
    form.nota.value = datos.nota || '';

    tienda.entregas.forEach(function (op) {
      var label = el('label', 'opcion');
      var input = el('input');
      input.type = 'radio'; input.name = 'entrega'; input.value = op.nombre;
      input.checked = datos.entrega === op.nombre;
      label.appendChild(input);
      var t = el('span');
      t.appendChild(el('strong', '', op.nombre + ' '));
      if (promos.envioGratis && promos.envioGratis.entrega === op.nombre) {
        t.appendChild(el('span', 'extra', 'Gratis desde ' + C.formatoPrecio(promos.envioGratis.desde)));
      }
      t.appendChild(el('small', '', op.detalle));
      label.appendChild(t);
      $('opciones-entrega').appendChild(label);
    });

    tienda.pagos.forEach(function (nombre) {
      var label = el('label', 'opcion');
      var input = el('input');
      input.type = 'radio'; input.name = 'pago'; input.value = nombre;
      input.checked = datos.pago === nombre;
      label.appendChild(input);
      var t = el('span', '', nombre);
      if (nombre === 'Transferencia' && promos.descuentoTransferencia) {
        t.appendChild(el('span', 'extra', ' −' + promos.descuentoTransferencia + '%'));
      }
      label.appendChild(t);
      $('opciones-pago').appendChild(label);
    });

    form.addEventListener('input', function () {
      datos = {
        nombre: form.nombre.value,
        entrega: (form.querySelector('input[name="entrega"]:checked') || {}).value || '',
        pago: (form.querySelector('input[name="pago"]:checked') || {}).value || '',
        nota: form.nota.value
      };
      escribir('datos-pedido', datos);
      dibujarResumen();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  function fila(clase, izq, der) {
    var p = el('p', clase);
    p.appendChild(el('span', '', izq));
    p.appendChild(der.nodeType ? der : el('span', '', der));
    return p;
  }

  function dibujarResumen() {
    var t = C.totales(carrito, productos, datos, promos);
    var resumen = $('resumen');
    resumen.innerHTML = '';
    if (t.descuento > 0) {
      resumen.appendChild(fila('', 'Subtotal', C.formatoPrecio(t.subtotal)));
      resumen.appendChild(fila('descuento', 'Descuento por transferencia', '−' + C.formatoPrecio(t.descuento)));
    }
    if (t.envioGratis) resumen.appendChild(fila('descuento', 'Envío', 'Gratis'));
    resumen.appendChild(fila('total', 'Total', el('strong', '', C.formatoPrecio(t.total))));

    // Barra de envío gratis
    var barra = $('progreso-envio');
    var eg = promos.envioGratis;
    barra.hidden = !eg || carrito.length === 0;
    if (eg && carrito.length) {
      $('progreso-texto').textContent = t.faltaEnvioGratis > 0
        ? 'Te faltan ' + C.formatoPrecio(t.faltaEnvioGratis) + ' para el envío gratis en CABA.'
        : '¡Tenés envío gratis en CABA!';
      $('progreso-relleno').style.width = Math.min(100, t.subtotal / eg.desde * 100) + '%';
    }

    // Botón de envío
    var enviar = $('enviar-pedido'), falta = $('falta');
    if (carrito.length === 0) falta.textContent = '';
    else if (!datos.nombre || !datos.nombre.trim()) falta.textContent = 'Completá tu nombre para enviar el pedido.';
    else if (!datos.entrega) falta.textContent = 'Elegí cómo lo recibís.';
    else if (!datos.pago) falta.textContent = 'Elegí cómo pagás.';
    else falta.textContent = 'Se abre WhatsApp con el pedido listo para enviar.';

    if (carrito.length > 0 && C.pedidoCompleto(datos)) {
      enviar.href = C.linkWhatsApp(tienda.whatsapp, C.mensajePedido(carrito, productos, tienda, datos));
      enviar.classList.remove('apagado');
      enviar.removeAttribute('aria-disabled');
    } else {
      enviar.removeAttribute('href');
      enviar.classList.add('apagado');
      enviar.setAttribute('aria-disabled', 'true');
    }
  }

  /* ---------- Carrito ---------- */
  function dibujarCarrito() {
    $('contador').textContent = C.cantidadTotal(carrito);
    var lista = $('items');
    lista.innerHTML = '';
    $('datos-pedido').hidden = carrito.length === 0;

    if (carrito.length === 0) {
      var vacio = el('li', 'vacio');
      vacio.appendChild(el('p', '', 'Todavía no agregaste productos.'));
      var ir = el('button', 'boton', 'Ver productos');
      ir.addEventListener('click', function () { cerrarPanel(); $('productos').scrollIntoView(); });
      vacio.appendChild(ir);
      lista.appendChild(vacio);
    }

    carrito.forEach(function (i) {
      var p = buscar(i.id);
      if (!p) return;
      var li = el('li', 'item');
      var mini = el('div', 'item-img');
      mini.appendChild(imagen(principal(p), ''));
      li.appendChild(mini);
      var info = el('div', 'item-info');
      info.appendChild(el('strong', '', p.nombre));
      info.appendChild(el('span', '', i.color + ' — ' + C.formatoPrecio(p.precio * i.cantidad)));
      li.appendChild(info);
      var controles = el('div', 'controles');
      var menos = el('button', 'mini', '−');
      menos.setAttribute('aria-label', 'Quitar uno');
      var mas = el('button', 'mini', '+');
      mas.setAttribute('aria-label', 'Agregar uno');
      menos.addEventListener('click', function () {
        carrito = C.cambiarCantidad(carrito, i.id, i.color, i.cantidad - 1); guardar(); dibujarCarrito();
      });
      mas.addEventListener('click', function () {
        carrito = C.cambiarCantidad(carrito, i.id, i.color, i.cantidad + 1); guardar(); dibujarCarrito();
      });
      controles.appendChild(menos);
      controles.appendChild(el('span', '', String(i.cantidad)));
      controles.appendChild(mas);
      var quitar = el('button', 'quitar', 'Quitar');
      quitar.type = 'button';
      quitar.setAttribute('aria-label', 'Quitar ' + p.nombre + ' del carrito');
      quitar.addEventListener('click', function () {
        carrito = C.quitar(carrito, i.id, i.color); guardar(); dibujarCarrito();
      });
      controles.appendChild(quitar);
      li.appendChild(controles);
      lista.appendChild(li);
    });
    var vaciar = $('vaciar-carrito');
    vaciar.hidden = carrito.length === 0;
    vaciar.textContent = 'Vaciar carrito';
    vaciar.classList.remove('confirmar');
    dibujarResumen();
    dibujarBarraCelu();
  }

  function dibujarBarraCelu() {
    var barra = $('barra-celu');
    var n = C.cantidadTotal(carrito);
    barra.hidden = n === 0;
    $('barra-celu-cantidad').textContent = n === 1 ? '1 producto' : n + ' productos';
    $('barra-celu-total').textContent = C.formatoPrecio(C.total(carrito, productos));
  }

  $('vaciar-carrito').addEventListener('click', function () {
    var b = this;
    if (!b.classList.contains('confirmar')) {
      b.classList.add('confirmar');
      b.textContent = 'Tocá de nuevo para vaciar';
      setTimeout(function () { b.classList.remove('confirmar'); b.textContent = 'Vaciar carrito'; }, 3000);
      return;
    }
    carrito = []; guardar(); dibujarCarrito();
  });

  var panel = $('panel-carrito'), fondo = $('fondo-panel');
  function abrirPanel() {
    panel.classList.add('abierto'); fondo.classList.add('visible');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sin-scroll');
    $('aviso').classList.remove('visible');
    setTimeout(function () { $('cerrar-carrito').focus(); }, 50);
  }
  function cerrarPanel() {
    panel.classList.remove('abierto'); fondo.classList.remove('visible');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sin-scroll');
  }

  /* ---------- Preguntas y redes ---------- */
  function dibujarPreguntas() {
    (tienda.preguntas || []).forEach(function (q) {
      var d = el('details', 'pregunta');
      d.appendChild(el('summary', '', q.p));
      d.appendChild(el('p', '', q.r));
      $('lista-preguntas').appendChild(d);
    });
    $('consulta-wpp').href = C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + tienda.nombre + '.');
  }

  var ICONO_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6"/></svg>';
  var ICONO_WPP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z"/></svg>';
  function dibujarRedes() {
    var ig = el('a', 'red');
    if (tienda.instagram) {
      ig.href = 'https://instagram.com/' + tienda.instagram;
      ig.target = '_blank'; ig.rel = 'noopener';
      ig.innerHTML = ICONO_IG + '<span>@' + tienda.instagram + '</span>';
    } else {
      ig.innerHTML = ICONO_IG + '<span>Instagram <span class="pronto">(próximamente)</span></span>';
    }
    $('redes').appendChild(ig);
    var wpp = el('a', 'red');
    wpp.href = C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + tienda.nombre + '.');
    wpp.target = '_blank'; wpp.rel = 'noopener';
    wpp.innerHTML = ICONO_WPP + '<span>WhatsApp</span>';
    $('redes').appendChild(wpp);
  }

  function dibujarPie() {
    var ul = $('pie-categorias');
    categorias().forEach(function (c) {
      var li = el('li');
      var a = el('a', '', c);
      a.href = '#productos';
      a.addEventListener('click', function () { elegirFiltro(c); });
      li.appendChild(a);
      ul.appendChild(li);
    });
    tienda.pagos.forEach(function (nombre) { $('pie-pagos').appendChild(el('li', '', nombre)); });
    if (tienda.mail) {
      var m = el('a', 'red');
      m.href = 'mailto:' + tienda.mail;
      m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
      m.appendChild(el('span', '', tienda.mail));
      $('redes').appendChild(m);
    }
  }

  /* ---------- Pedido a medida ---------- */
  var dMedida = $('dialogo-medida');
  function abrirMedida(e) {
    if (e) e.preventDefault();
    if (typeof dMedida.showModal === 'function') dMedida.showModal(); else dMedida.setAttribute('open', '');
    var form = $('form-medida');
    if (!form.nombre.value && datos.nombre) form.nombre.value = datos.nombre;
    setTimeout(function () { form.idea.focus(); }, 50);
  }
  function cerrarMedida() {
    if (typeof dMedida.close === 'function') dMedida.close(); else dMedida.removeAttribute('open');
  }
  function iniciarMedida() {
    var form = $('form-medida'), enviar = $('enviar-medida'), falta = $('falta-medida');
    function actualizar() {
      var d = { idea: form.idea.value, medida: form.medida.value, color: form.color.value, cuando: form.cuando.value, nombre: form.nombre.value };
      var ok = d.idea.trim().length > 2;
      if (ok) {
        enviar.href = C.linkWhatsApp(tienda.whatsapp, C.mensajeAMedida(tienda, d));
        enviar.classList.remove('apagado'); enviar.removeAttribute('aria-disabled');
        falta.textContent = 'Si tenés una foto o referencia, mandala después por WhatsApp.';
      } else {
        enviar.removeAttribute('href');
        enviar.classList.add('apagado'); enviar.setAttribute('aria-disabled', 'true');
        falta.textContent = 'Contanos qué querés imprimir.';
      }
    }
    form.addEventListener('input', actualizar);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('a-medida-abrir').addEventListener('click', abrirMedida);
    $('pie-a-medida').addEventListener('click', abrirMedida);
    $('cerrar-medida').addEventListener('click', cerrarMedida);
    dMedida.addEventListener('click', function (e) { if (e.target === dMedida) cerrarMedida(); });
    actualizar();
  }

  // Datos para buscadores: lista de productos con precio.
  function datosEstructurados() {
    var base = 'https://pixelin.com.ar/';
    var lista = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: productos.map(function (p, k) {
        return {
          '@type': 'ListItem',
          position: k + 1,
          item: {
            '@type': 'Product',
            name: p.nombre,
            description: p.descripcion,
            image: base + principal(p).split('?')[0],
            url: base + '#' + p.id,
            category: p.categoria,
            brand: { '@type': 'Brand', name: tienda.nombre },
            offers: {
              '@type': 'Offer',
              price: p.precio,
              priceCurrency: 'ARS',
              availability: p.estado === 'sin-stock' ? 'https://schema.org/OutOfStock' : 'https://schema.org/MadeToOrder',
              url: base + '#' + p.id
            }
          }
        };
      })
    };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(lista);
    document.head.appendChild(s);
  }

  /* ---------- Inicio ---------- */
  $('nombre-tienda').textContent = tienda.nombre;
  $('buscar').addEventListener('input', function (e) { texto = e.target.value; dibujarCatalogo(); });
  $('buscar').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('productos').scrollIntoView(); });
  $('ordenar').addEventListener('change', function (e) { orden = e.target.value; dibujarCatalogo(); });
  $('limpiar-busqueda').addEventListener('click', function () {
    texto = ''; $('buscar').value = ''; elegirFiltro('Todos');
  });
  $('abrir-carrito').addEventListener('click', abrirPanel);
  $('barra-celu').addEventListener('click', abrirPanel);
  $('aviso-ver').addEventListener('click', abrirPanel);
  $('cerrar-carrito').addEventListener('click', cerrarPanel);
  fondo.addEventListener('click', cerrarPanel);
  $('cerrar-detalle').addEventListener('click', cerrarDetalle);
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) cerrarDetalle(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarPanel(); });

  guardar();
  iniciarAnuncios();
  iniciarOjos();
  iniciarCampaña();
  dibujarBeneficios();
  armarFormulario();
  dibujarFiltros();
  dibujarCatalogo();
  dibujarCarrito();
  dibujarPreguntas();
  dibujarRedes();
  dibujarPie();
  iniciarMedida();
  datosEstructurados();
  abrirDesdeLink();
})();
