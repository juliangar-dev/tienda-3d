// Conecta los datos y el carrito con la página.
(function () {
  var tienda = window.TIENDA;
  var productos = window.PRODUCTOS;
  var C = window.Carrito;

  var ESTADOS = { 'disponible': 'Disponible', 'a-pedido': 'A pedido', 'sin-stock': 'Sin stock' };

  function cargar() {
    try { return JSON.parse(localStorage.getItem('carrito')) || []; }
    catch (e) { return []; }
  }
  function guardar() {
    try { localStorage.setItem('carrito', JSON.stringify(carrito)); } catch (e) {}
  }

  var carrito = cargar();
  var filtro = 'Todos';

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function buscar(id) { return productos.find(function (p) { return p.id === id; }); }

  /* ---------- Estrella de la portada ---------- */
  function puntosEstrella(R, r, n, giro) {
    var pts = [];
    for (var i = 0; i < 2 * n; i++) {
      var a = Math.PI * i / n - Math.PI / 2 + giro;
      var rad = i % 2 === 0 ? R : r;
      pts.push((200 + rad * Math.cos(a)).toFixed(1) + ',' + (200 + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  function armarEstrella() {
    var svg = document.getElementById('estrella-svg');
    var capas = 16;
    var colores = ['#5b3df5', '#ff6b8b', '#1c1a33'];
    for (var k = 0; k < capas; k++) {
      var t = k / (capas - 1);
      var R = 185 - t * 150;
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      p.setAttribute('points', puntosEstrella(R, R * 0.8, 10, 0));
      p.setAttribute('stroke', colores[k % colores.length]);
      p.setAttribute('stroke-width', (7 - t * 3).toFixed(1));
      p.style.transitionDelay = (k * 0.035) + 's';
      p.dataset.capa = k;
      svg.appendChild(p);
    }
    return svg.querySelectorAll('polygon');
  }

  function iniciarEstrella() {
    var boton = document.getElementById('estrella-viva');
    var capas = armarEstrella();
    var vueltas = 0;
    var estirada = false;

    function aplicar(extra) {
      capas.forEach(function (p) {
        var k = Number(p.dataset.capa);
        var giro = vueltas * 36 * (k + 1) / capas.length + (extra || 0) * k;
        var sube = estirada ? -k * 5 : 0;
        p.style.transform = 'translateY(' + sube + 'px) rotate(' + giro + 'deg)';
      });
    }

    boton.addEventListener('click', function () {
      vueltas += 1;
      estirada = !estirada;
      boton.classList.add('usada');
      aplicar();
    });

    boton.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var caja = boton.getBoundingClientRect();
      var x = (e.clientX - caja.left) / caja.width - 0.5;
      aplicar(x * 2);
    });
    boton.addEventListener('pointerleave', function () { aplicar(0); });

    // Pequeño movimiento al cargar para mostrar que se mueve.
    setTimeout(function () { estirada = true; vueltas = 1; aplicar(); }, 400);
    setTimeout(function () { estirada = false; aplicar(); }, 1600);
  }

  /* ---------- Catálogo ---------- */
  function dibujarFiltros() {
    var cont = document.getElementById('filtros');
    var cats = ['Todos'];
    productos.forEach(function (p) { if (cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    cont.innerHTML = '';
    if (cats.length <= 2) return; // con una sola categoría no hace falta filtrar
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

  function tarjeta(p) {
    var card = el('article', 'tarjeta');
    var colorElegido = p.colores[0].nombre;

    var marco = el('div', 'tarjeta-imagen');
    marco.style.background = p.fondo || '#fff';
    var img = el('img');
    img.src = p.imagen;
    img.alt = p.nombre;
    marco.appendChild(img);
    marco.appendChild(el('span', 'estado ' + p.estado, ESTADOS[p.estado]));
    card.appendChild(marco);

    var fila = el('div', 'tarjeta-fila');
    fila.appendChild(el('h3', '', p.nombre));
    fila.appendChild(el('span', 'precio', C.formatoPrecio(p.precio)));
    card.appendChild(fila);
    card.appendChild(el('p', '', p.descripcion));

    var colores = el('div', 'colores');
    var nombreColor = el('span', 'color-nombre', colorElegido);
    p.colores.forEach(function (c, i) {
      var m = el('button', 'muestra' + (i === 0 ? ' elegida' : ''));
      m.style.background = c.muestra;
      m.setAttribute('aria-label', c.nombre);
      m.title = c.nombre;
      m.addEventListener('click', function () {
        colorElegido = c.nombre;
        nombreColor.textContent = c.nombre;
        colores.querySelectorAll('.muestra').forEach(function (x) { x.classList.remove('elegida'); });
        m.classList.add('elegida');
      });
      colores.appendChild(m);
    });
    colores.appendChild(nombreColor);
    card.appendChild(colores);

    var boton = el('button', 'boton boton-agregar', 'Agregar al carrito');
    if (p.estado === 'sin-stock') {
      boton.disabled = true;
      boton.textContent = 'Sin stock';
    }
    boton.addEventListener('click', function () {
      carrito = C.agregar(carrito, p.id, colorElegido, 1);
      guardar();
      dibujarCarrito();
      confirmar(boton, p);
    });
    card.appendChild(boton);
    return card;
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
    var botonCarrito = document.getElementById('abrir-carrito');
    contador.classList.remove('salto');
    botonCarrito.classList.remove('sacudida');
    void contador.offsetWidth; // reinicia la animación
    contador.classList.add('salto');
    botonCarrito.classList.add('sacudida');

    var aviso = document.getElementById('aviso');
    document.getElementById('aviso-texto').textContent = 'Agregaste ' + p.nombre;
    aviso.classList.add('visible');
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(function () { aviso.classList.remove('visible'); }, 2800);
  }

  /* ---------- Carrito ---------- */
  function dibujarCarrito() {
    document.getElementById('contador').textContent = C.cantidadTotal(carrito);
    var lista = document.getElementById('items');
    lista.innerHTML = '';

    if (carrito.length === 0) {
      var vacio = el('li', 'vacio');
      vacio.appendChild(el('p', '', 'Tu carrito está vacío.'));
      var ir = el('button', 'boton', 'Ver productos');
      ir.addEventListener('click', function () {
        cerrarPanel();
        document.getElementById('productos').scrollIntoView({ behavior: 'smooth' });
      });
      vacio.appendChild(ir);
      lista.appendChild(vacio);
    }

    carrito.forEach(function (i) {
      var p = buscar(i.id);
      if (!p) return;
      var li = el('li', 'item');

      var mini = el('div', 'item-img');
      mini.style.background = p.fondo || '#fff';
      var img = el('img');
      img.src = p.imagen;
      img.alt = '';
      mini.appendChild(img);
      li.appendChild(mini);

      var info = el('div', 'item-info');
      info.appendChild(el('strong', '', p.nombre));
      info.appendChild(el('span', '', i.color + ' · ' + C.formatoPrecio(p.precio * i.cantidad)));
      li.appendChild(info);

      var controles = el('div', 'controles');
      var menos = el('button', 'mini', '−');
      menos.setAttribute('aria-label', 'Quitar uno');
      var cant = el('span', '', String(i.cantidad));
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
      controles.appendChild(cant);
      controles.appendChild(mas);
      li.appendChild(controles);
      lista.appendChild(li);
    });

    document.getElementById('total').textContent = C.formatoPrecio(C.total(carrito, productos));
    var enviar = document.getElementById('enviar-pedido');
    if (carrito.length === 0) {
      enviar.removeAttribute('href');
      enviar.classList.add('apagado');
    } else {
      enviar.href = C.linkWhatsApp(tienda.whatsapp, C.mensajePedido(carrito, productos, tienda));
      enviar.classList.remove('apagado');
    }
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

  /* ---------- Créditos ---------- */
  function dibujarCreditos() {
    var pie = document.getElementById('creditos');
    var vistos = {};
    productos.forEach(function (p) {
      if (!p.credito) return;
      var clave = p.credito.autor + p.credito.licencia;
      if (vistos[clave]) return;
      vistos[clave] = true;
      pie.appendChild(el('p', '', 'Diseño de las estrellas: ' + p.credito.autor + ', licencia ' + p.credito.licencia + '.'));
    });
    pie.appendChild(el('p', '', tienda.nombre));
  }

  /* ---------- Inicio ---------- */
  document.getElementById('nombre-tienda').textContent = tienda.nombre;
  document.title = tienda.nombre;
  document.getElementById('lema').textContent = tienda.lema;
  document.getElementById('envios').textContent = tienda.envios;

  document.getElementById('abrir-carrito').addEventListener('click', abrirPanel);
  document.getElementById('aviso-ver').addEventListener('click', abrirPanel);
  document.getElementById('cerrar-carrito').addEventListener('click', cerrarPanel);
  fondo.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarPanel(); });

  iniciarEstrella();
  dibujarFiltros();
  dibujarCatalogo();
  dibujarCarrito();
  dibujarCreditos();
})();
