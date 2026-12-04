// Conecta los datos y el carrito con la página.
(function () {
  var tienda = window.TIENDA;
  var productos = window.PRODUCTOS.filter(function (p) { return p.visible !== false; });
  var C = window.Carrito;

  var ESTADOS = { 'disponible': 'Disponible', 'a-pedido': 'A pedido', 'sin-stock': 'Sin stock' };

  /* ---------- Guardado en el navegador ---------- */
  function leer(clave, porDefecto) {
    try { return JSON.parse(localStorage.getItem(clave)) || porDefecto; }
    catch (e) { return porDefecto; }
  }
  function escribir(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
  }

  // Solo quedan en el carrito productos que siguen en la tienda.
  var carrito = leer('carrito', []).filter(function (i) { return buscar(i.id); });
  var datos = leer('datos-pedido', { nombre: '', entrega: '', pago: '', nota: '' });
  var filtro = 'Todos';

  function guardar() { escribir('carrito', carrito); }

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function buscar(id) { return productos.find(function (p) { return p.id === id; }); }
  function principal(p) { return p.imagenes[0]; }
  function imagen(src, alt) {
    var img = el('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'lazy';
    return img;
  }

  /* ---------- Ojos de la portada ---------- */
  function iniciarOjos() {
    var cont = document.getElementById('ojos');
    var ojos = cont.querySelectorAll('.ojo');
    var svg = cont.querySelector('svg');

    function mirar(x, y) {
      var caja = svg.getBoundingClientRect();
      var escala = 432 / caja.width;
      ojos.forEach(function (ojo) {
        var cx = caja.left + Number(ojo.dataset.cx) / escala;
        var cy = caja.top + Number(ojo.dataset.cy) / escala;
        var dx = x - cx, dy = y - cy;
        var dist = Math.hypot(dx, dy) || 1;
        var alcance = Math.min(1, dist / 300);
        var mx = (dx / dist) * 16 * alcance;
        var my = (dy / dist) * 30 * alcance - 18 * alcance;
        ojo.querySelector('.pupila').setAttribute('transform', 'translate(' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')');
      });
    }

    function parpadear() {
      ojos.forEach(function (o) {
        o.classList.remove('parpadeo');
        void o.getBBox;
        requestAnimationFrame(function () { o.classList.add('parpadeo'); });
      });
    }

    window.addEventListener('pointermove', function (e) { mirar(e.clientX, e.clientY); });
    cont.addEventListener('click', parpadear);
    setInterval(parpadear, 4500);
  }

  /* ---------- Catálogo ---------- */
  function dibujarFiltros() {
    var cont = document.getElementById('filtros');
    var cats = ['Todos'];
    productos.forEach(function (p) { if (cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    cont.innerHTML = '';
    if (cats.length <= 2) return;
    cats.forEach(function (c) {
      var b = el('button', 'chip' + (c === filtro ? ' activo' : ''), c);
      b.addEventListener('click', function () { filtro = c; dibujarFiltros(); dibujarCatalogo(); });
      cont.appendChild(b);
    });
  }

  function dibujarCatalogo() {
    var cont = document.getElementById('catalogo');
    cont.innerHTML = '';
    productos
      .filter(function (p) { return filtro === 'Todos' || p.categoria === filtro; })
      .forEach(function (p) { cont.appendChild(tarjeta(p)); });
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

  function tarjeta(p) {
    var card = el('article', 'tarjeta');
    var elegido = { color: p.colores[0].nombre };

    var marco = el('button', 'tarjeta-imagen');
    marco.setAttribute('aria-label', 'Ver ' + p.nombre);
    marco.appendChild(imagen(principal(p), p.nombre));
    marco.appendChild(el('span', 'estado ' + p.estado, ESTADOS[p.estado]));
    marco.addEventListener('click', function () { abrirDetalle(p); });
    card.appendChild(marco);

    var fila = el('div', 'tarjeta-fila');
    var titulo = el('h3');
    var enlace = el('button', 'enlace-titulo', p.nombre);
    enlace.addEventListener('click', function () { abrirDetalle(p); });
    titulo.appendChild(enlace);
    fila.appendChild(titulo);
    fila.appendChild(el('span', 'precio', C.formatoPrecio(p.precio)));
    card.appendChild(fila);
    card.appendChild(el('p', '', p.descripcion));
    card.appendChild(selectorColores(p, elegido));
    card.appendChild(botonAgregar(p, elegido));
    return card;
  }

  /* ---------- Detalle ---------- */
  var dialogo = document.getElementById('detalle');

  function abrirDetalle(p) {
    var foto = document.getElementById('detalle-foto');
    var minis = document.getElementById('detalle-miniaturas');
    var info = document.getElementById('detalle-info');
    foto.innerHTML = ''; minis.innerHTML = ''; info.innerHTML = '';

    function mostrar(src) { foto.innerHTML = ''; foto.appendChild(imagen(src, p.nombre)); }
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
    info.appendChild(el('p', 'precio-grande', C.formatoPrecio(p.precio)));
    info.appendChild(el('p', 'suave', p.descripcion));
    if (p.detalles && p.detalles.length) {
      var ul = el('ul', 'detalles');
      p.detalles.forEach(function (d) { ul.appendChild(el('li', '', d)); });
      info.appendChild(ul);
    }
    info.appendChild(selectorColores(p, elegido));
    info.appendChild(botonAgregar(p, elegido));

    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  }
  function cerrarDetalle() {
    if (typeof dialogo.close === 'function') dialogo.close();
    else dialogo.removeAttribute('open');
  }

  /* ---------- Respuesta al agregar ---------- */
  var tiempoAviso;
  function confirmar(boton, p) {
    boton.textContent = '✓ Agregado';
    boton.classList.add('listo');
    setTimeout(function () {
      boton.textContent = 'Agregar al carrito';
      boton.classList.remove('listo');
    }, 1300);

    var contador = document.getElementById('contador');
    contador.classList.remove('salto');
    void contador.offsetWidth;
    contador.classList.add('salto');

    var aviso = document.getElementById('aviso');
    document.getElementById('aviso-texto').textContent = 'Agregaste ' + p.nombre;
    aviso.classList.add('visible');
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(function () { aviso.classList.remove('visible'); }, 2800);
  }

  /* ---------- Formulario del pedido ---------- */
  function armarFormulario() {
    var form = document.getElementById('datos-pedido');
    form.nombre.value = datos.nombre || '';
    form.nota.value = datos.nota || '';

    var entregas = document.getElementById('opciones-entrega');
    tienda.entregas.forEach(function (op) {
      var label = el('label', 'opcion');
      var input = el('input');
      input.type = 'radio';
      input.name = 'entrega';
      input.value = op.nombre;
      input.checked = datos.entrega === op.nombre;
      label.appendChild(input);
      var texto = el('span');
      texto.appendChild(el('strong', '', op.nombre));
      texto.appendChild(el('small', '', op.detalle));
      label.appendChild(texto);
      entregas.appendChild(label);
    });

    var pagos = document.getElementById('opciones-pago');
    tienda.pagos.forEach(function (nombre) {
      var label = el('label', 'opcion');
      var input = el('input');
      input.type = 'radio';
      input.name = 'pago';
      input.value = nombre;
      input.checked = datos.pago === nombre;
      label.appendChild(input);
      label.appendChild(el('span', '', nombre));
      pagos.appendChild(label);
    });

    form.addEventListener('input', function () {
      datos = {
        nombre: form.nombre.value,
        entrega: (form.querySelector('input[name="entrega"]:checked') || {}).value || '',
        pago: (form.querySelector('input[name="pago"]:checked') || {}).value || '',
        nota: form.nota.value
      };
      escribir('datos-pedido', datos);
      actualizarEnvio();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  function actualizarEnvio() {
    var enviar = document.getElementById('enviar-pedido');
    var falta = document.getElementById('falta');
    var listo = carrito.length > 0 && C.pedidoCompleto(datos);

    if (carrito.length === 0) falta.textContent = '';
    else if (!datos.nombre || !datos.nombre.trim()) falta.textContent = 'Completá tu nombre para enviar el pedido.';
    else if (!datos.entrega) falta.textContent = 'Elegí cómo lo recibís.';
    else if (!datos.pago) falta.textContent = 'Elegí cómo pagás.';
    else falta.textContent = 'Se abre WhatsApp con el pedido listo para enviar.';

    if (listo) {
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
    var contador = document.getElementById('contador');
    var cantidad = C.cantidadTotal(carrito);
    contador.textContent = cantidad;
    contador.classList.toggle('cero', cantidad === 0);

    var lista = document.getElementById('items');
    lista.innerHTML = '';
    document.getElementById('datos-pedido').hidden = carrito.length === 0;

    if (carrito.length === 0) {
      var vacio = el('li', 'vacio');
      vacio.appendChild(el('p', '', 'Todavía no agregaste productos.'));
      var ir = el('button', 'boton', 'Ver productos');
      ir.addEventListener('click', function () {
        cerrarPanel();
        document.getElementById('productos').scrollIntoView();
      });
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
        carrito = C.cambiarCantidad(carrito, i.id, i.color, i.cantidad - 1);
        guardar(); dibujarCarrito();
      });
      mas.addEventListener('click', function () {
        carrito = C.cambiarCantidad(carrito, i.id, i.color, i.cantidad + 1);
        guardar(); dibujarCarrito();
      });
      controles.appendChild(menos);
      controles.appendChild(el('span', '', String(i.cantidad)));
      controles.appendChild(mas);
      li.appendChild(controles);
      lista.appendChild(li);
    });

    document.getElementById('total').textContent = C.formatoPrecio(C.total(carrito, productos));
    actualizarEnvio();
  }

  var panel = document.getElementById('panel-carrito');
  var fondo = document.getElementById('fondo-panel');
  function abrirPanel() {
    panel.classList.add('abierto');
    fondo.classList.add('visible');
    panel.setAttribute('aria-hidden', 'false');
    document.getElementById('aviso').classList.remove('visible');
  }
  function cerrarPanel() {
    panel.classList.remove('abierto');
    fondo.classList.remove('visible');
    panel.setAttribute('aria-hidden', 'true');
  }

  /* ---------- Preguntas, redes y créditos ---------- */
  function dibujarPreguntas() {
    var cont = document.getElementById('lista-preguntas');
    (tienda.preguntas || []).forEach(function (q) {
      var d = el('details', 'pregunta');
      d.appendChild(el('summary', '', q.p));
      d.appendChild(el('p', '', q.r));
      cont.appendChild(d);
    });
    document.getElementById('consulta-wpp').href =
      C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + tienda.nombre + '.');
  }

  var ICONO_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6"/></svg>';
  var ICONO_WPP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z"/></svg>';

  function dibujarPie() {
    var redes = document.getElementById('redes');
    var ig = el('a', 'red');
    if (tienda.instagram) {
      ig.href = 'https://instagram.com/' + tienda.instagram;
      ig.target = '_blank'; ig.rel = 'noopener';
      ig.innerHTML = ICONO_IG + '<span>@' + tienda.instagram + '</span>';
    } else {
      ig.innerHTML = ICONO_IG + '<span>Instagram <span class="pronto">(próximamente)</span></span>';
    }
    redes.appendChild(ig);

    var wpp = el('a', 'red');
    wpp.href = C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + tienda.nombre + '.');
    wpp.target = '_blank'; wpp.rel = 'noopener';
    wpp.innerHTML = ICONO_WPP + '<span>WhatsApp</span>';
    redes.appendChild(wpp);

    var autores = [];
    productos.forEach(function (p) { if (p.autor && autores.indexOf(p.autor) === -1) autores.push(p.autor); });
    if (autores.length) {
      document.getElementById('creditos').textContent = 'Diseños originales de ' + autores.join(', ') + '.';
    }
  }

  /* ---------- Inicio ---------- */
  document.title = tienda.nombre;
  document.getElementById('nombre-tienda').textContent = tienda.nombre;
  document.getElementById('lema').textContent = tienda.lema;
  document.getElementById('envios').textContent = tienda.envios;

  document.getElementById('abrir-carrito').addEventListener('click', abrirPanel);
  document.getElementById('aviso-ver').addEventListener('click', abrirPanel);
  document.getElementById('cerrar-carrito').addEventListener('click', cerrarPanel);
  fondo.addEventListener('click', cerrarPanel);
  document.getElementById('cerrar-detalle').addEventListener('click', cerrarDetalle);
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) cerrarDetalle(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarPanel(); });

  guardar();
  iniciarOjos();
  armarFormulario();
  dibujarFiltros();
  dibujarCatalogo();
  dibujarCarrito();
  dibujarPreguntas();
  dibujarPie();
})();
