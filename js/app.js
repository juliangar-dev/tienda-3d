// Conecta los datos y el carrito con la página.
(function () {
  var tienda = window.TIENDA;
  var promos = tienda.promos || {};
  var productos = window.PRODUCTOS.filter(function (p) { return p.visible !== false; });
  var C = window.Carrito;
  var $ = function (id) { return document.getElementById(id); };

  // En el sitio publicado, la dirección del producto abierto es /p/<id>/: así el link que se copia
  // de la barra o se comparte desde el navegador muestra la foto y el precio del producto.
  // Para eso las rutas relativas tienen que salir siempre de la raíz.
  var enLinea = /^https?:$/.test(location.protocol);
  if (enLinea && !document.querySelector('base')) {
    var base = document.createElement('base'); base.href = '/';
    document.head.insertBefore(base, document.head.firstChild);
  }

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
  var datos = leer('datos-pedido', { nombre: '', entrega: '', pago: '', cupon: '' });
  delete datos.nota;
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
  // Subir este número cuando se regeneran las imágenes, para que el navegador no muestre las viejas.
  var VERSION_IMAGENES = 3;

  // Imágenes: la ilustración pintada con el color elegido y, si hay, las fotos reales.
  function tonosDe(p, nombreColor) {
    var FILS = window.FILAMENTOS || {};
    var c = p.colores.find(function (x) { return x.nombre === nombreColor; }) || p.colores[0];
    var tonos = [];
    (c.usa || []).forEach(function (id) { if (FILS[id]) tonos = tonos.concat(FILS[id].tonos || [FILS[id].muestra]); });
    return tonos;
  }
  function esDibujo(src) { return src.indexOf('data:image/svg') === 0; }
  // delColor: true cuando el cliente eligió un color, para mostrar ese color primero aunque haya foto de portada.
  function imagenesDe(p, nombreColor, delColor) {
    var fotos = (p.fotos || p.imagenes || []).slice();
    if (p.render && p.render.length) {
      var base = 'img/productos/' + p.id + '/' + slug(nombreColor || primerColor(p)) + '-';
      var renders = p.render.map(function (v) { return base + v + '.jpg?v=' + VERSION_IMAGENES; });
      return p.fotoPrincipal && fotos.length && !delColor ? fotos.concat(renders) : renders.concat(fotos);
    }
    var dibujo = p.dibujo && window.Ilustraciones ? window.Ilustraciones.url(p.dibujo, tonosDe(p, nombreColor || primerColor(p))) : null;
    if (!dibujo) return fotos;
    return p.fotoPrincipal && fotos.length ? fotos.concat(dibujo) : [dibujo].concat(fotos);
  }
  function principal(p, nombreColor, delColor) { return imagenesDe(p, nombreColor, delColor)[0]; }
  // Versión chica (480 px, WebP) para grilla, relacionados, carrito y miniaturas. La generan herramientas/miniaturas.py.
  function chica(src) { return /^img\/productos\//.test(src) ? src.replace(/([^/]+)\.jpg(\?.*)?$/, 'chica/$1.webp$2') : src; }
  function marcaIlustracion() { return el('span', 'marca-ilustracion', 'Ilustración'); }
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-'); }

  /* ---------- Campaña vigente ---------- */
  // Acepta una lista (campañas) o una sola (campaña); devuelve la primera que no venció.
  function campañaActual(ahora) {
    var lista = tienda.campañas || (tienda.campaña ? [tienda.campaña] : []);
    ahora = ahora || new Date();
    return lista.find(function (c) { return new Date(c.hasta) > ahora && (!c.desde || new Date(c.desde) <= ahora); }) || null;
  }

  /* ---------- Barra de anuncios ---------- */
  function iniciarAnuncios() {
    var mensajes = [];
    if (promos.descuentoTransferencia) mensajes.push(promos.descuentoTransferencia + '% OFF pagando con transferencia');
    if (promos.envioGratis) mensajes.push('Envío gratis en CABA en compras desde ' + C.formatoPrecio(promos.envioGratis.desde));
    var vigente = campañaActual();
    if (vigente) mensajes.push(vigente.texto);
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
    var camp = campañaActual();
    var hasta = camp ? new Date(camp.hasta) : null;
    // Sin campaña vigente: portada fija, sin cuenta regresiva ni nieve.
    if (!camp) {
      camp = tienda.portada || { titulo: 'Objetos impresos en 3D', texto: 'Fidgets, juegos y regalos hechos a pedido, en el color que elijas.', categoria: 'Todos', boton: 'Ver productos' };
      hasta = null;
      $('cuenta').hidden = true;
      document.querySelector('#campaña .nieve').hidden = true;
    }
    if (camp.boton) $('campaña-boton').textContent = camp.boton;

    $('campaña-titulo').textContent = camp.titulo;
    $('campaña-bajada').textContent = camp.texto;
    $('campaña-boton').addEventListener('click', function () {
      elegirFiltro(camp.categoria);
      $('productos').scrollIntoView();
    });

    var fotos = productos.filter(function (p) { return p.categoria === camp.categoria; }).slice(0, 2);
    if (fotos.length < 2) fotos = productos.slice(0, 2);
    fotos.forEach(function (p) {
      var im = imagen(principal(p), p.nombre);
      if (p.encuadre) im.style.objectPosition = p.encuadre; // qué parte de la foto se ve si hay que recortarla
      $('campaña-fotos').appendChild(im);
    });

    if (!hasta) return;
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
    var ordenada = C.ordenar(lista, orden);
    if (orden === 'destacados') ordenada = C.alFinal(ordenada, C.fueraDeTemporada(tienda.fueraDeTemporada));
    ordenada.forEach(function (p) { cont.appendChild(tarjeta(p)); });
    $('sin-resultados').hidden = lista.length > 0;
    $('cantidad-resultados').textContent = lista.length === 1 ? '1 producto' : lista.length + ' productos';
    $('titulo-productos').textContent = filtro === 'Todos' ? 'Productos' : filtro;
  }

  var FIL = window.FILAMENTOS || {};
  // El color de portada (el lógico para el objeto, ej. un árbol verde) va primero aunque no haya stock.
  function colores(p) {
    var lista = C.coloresDe(p, FIL);
    if (!p.colorPortada) return lista;
    var k = lista.findIndex(function (c) { return c.nombre === p.colorPortada; });
    return k > 0 ? [lista[k]].concat(lista.slice(0, k), lista.slice(k + 1)) : lista;
  }
  // Elegido de entrada: el de portada si hay stock; si no, el primero que se pueda comprar ya
  // (la foto de portada se sigue viendo igual).
  function primerColor(p) {
    if (p.colorPortada && colorDisponible(p, p.colorPortada)) return p.colorPortada;
    var c = colores(p).find(function (x) { return x.disponible; });
    return c ? c.nombre : p.colores[0].nombre;
  }
  function colorDisponible(p, nombre) {
    var c = colores(p).find(function (x) { return x.nombre === nombre; });
    return !!(c && c.disponible);
  }
  function textoColor(p, nombre) { return colorDisponible(p, nombre) ? nombre : nombre + ' (sin stock)'; }
  function conStock(p) { return C.hayStock(p, FIL); }

  // tope: cuántas muestras mostrar (en la tarjeta se resumen con "+N").
  function selectorColores(p, elegido, tope, alCambiar) {
    var cont = el('div', 'colores');
    var nombre = el('span', 'color-nombre', textoColor(p, elegido.color));
    var lista = colores(p);
    var visibles = tope ? lista.slice(0, tope) : lista;
    visibles.forEach(function (c) {
      var m = el('button', 'muestra' + (c.nombre === elegido.color ? ' elegida' : '') + (c.disponible ? '' : ' agotada'));
      m.type = 'button';
      m.style.background = c.muestra;
      m.title = c.disponible ? c.nombre : c.nombre + ' (sin stock)';
      m.setAttribute('aria-label', m.title);
      m.addEventListener('click', function () {
        elegido.color = c.nombre;
        nombre.textContent = textoColor(p, c.nombre);
        if (elegido.refrescar) elegido.refrescar();
        cont.querySelectorAll('.muestra').forEach(function (x) { x.classList.remove('elegida'); });
        m.classList.add('elegida');
        if (alCambiar) alCambiar(c.nombre);
      });
      cont.appendChild(m);
    });
    if (tope && lista.length > tope) cont.appendChild(el('span', 'mas-colores', '+' + (lista.length - tope)));
    cont.appendChild(nombre);
    return cont;
  }

  function leyendaStock(p) {
    var agotados = colores(p).filter(function (c) { return !c.disponible; });
    if (!agotados.length) return null;
    return el('p', 'leyenda-stock', 'Tachados: sin stock por ahora (' + agotados.map(function (c) { return c.nombre; }).join(', ') + ').');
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
    elegido.refrescar = function () {
      var hay = colorDisponible(p, elegido.color);
      boton.disabled = !hay;
      boton.textContent = hay ? 'Agregar al carrito' : 'Sin stock en este color';
    };
    elegido.refrescar();
    boton.addEventListener('click', function () {
      if (!colorDisponible(p, elegido.color)) return;
      carrito = C.agregar(carrito, p.id, elegido.color, 1);
      guardar();
      dibujarCarrito();
      confirmar(boton, p, elegido.color);
    });
    return boton;
  }

  function etiquetaDe(p) {
    if (!conStock(p)) return el('span', 'etiqueta sin-stock', 'Sin stock');
    if (p.estado === 'a-pedido') return el('span', 'etiqueta', 'A pedido');
    var vence = p.etiquetaHasta && new Date() > new Date(p.etiquetaHasta + 'T23:59:59-03:00');
    if (p.etiqueta && !vence) return el('span', 'etiqueta ' + slug(p.etiqueta), p.etiqueta);
    return null;
  }

  function tarjeta(p) {
    var card = el('article', 'tarjeta');
    var elegido = { color: primerColor(p) };

    var marco = el('button', 'tarjeta-imagen');
    marco.setAttribute('aria-label', 'Ver ' + p.nombre);
    var img = imagen(chica(principal(p, elegido.color)), p.nombre);
    marco.appendChild(img);
    var et = etiquetaDe(p);
    if (et) marco.appendChild(et);
    if (esDibujo(img.src)) marco.appendChild(marcaIlustracion());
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
    card.appendChild(selectorColores(p, elegido, 5, function (color) { img.src = chica(principal(p, color, true)); }));
    card.appendChild(botonAgregar(p, elegido));
    return card;
  }

  /* ---------- Detalle ---------- */
  var dialogo = $('detalle');
  function linkProducto(p) { return location.origin + '/p/' + p.id + '/'; }
  // En las páginas p/<id>/ el <title> es el del producto; el de la tienda viene en data-titulo-tienda.
  var tituloTienda = document.documentElement.dataset.tituloTienda || document.title;
  function abrirDetalle(p) {
    document.title = p.nombre + ' | ' + tienda.nombre;
    var foto = $('detalle-foto'), minis = $('detalle-miniaturas'), info = $('detalle-info');
    foto.innerHTML = ''; minis.innerHTML = ''; info.innerHTML = '';
    var actual = 0;
    var elegido = { color: primerColor(p) };
    var lista = imagenesDe(p, elegido.color);
    var varias = lista.length > 1;
    function mostrar(k) {
      actual = (k + lista.length) % lista.length;
      foto.innerHTML = '';
      var img = imagen(lista[actual], p.nombre + (varias ? ' (imagen ' + (actual + 1) + ' de ' + lista.length + ')' : ''));
      img.loading = 'eager';
      foto.appendChild(img);
      var et = etiquetaDe(p);
      if (et) foto.appendChild(et);
      var lupa = el('button', 'lupa');
      lupa.type = 'button';
      lupa.setAttribute('aria-label', 'Ver foto en pantalla completa');
      lupa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8v6M8 11h6"/></svg>';
      lupa.addEventListener('click', function (e) { e.stopPropagation(); abrirVisor(lista, actual, p.nombre); });
      foto.appendChild(lupa);
      if (esDibujo(lista[actual])) foto.appendChild(marcaIlustracion());
      if (varias) {
        ['anterior', 'siguiente'].forEach(function (lado) {
          var f = el('button', 'flecha flecha-' + lado, lado === 'anterior' ? '‹' : '›');
          f.type = 'button';
          f.setAttribute('aria-label', lado === 'anterior' ? 'Foto anterior' : 'Foto siguiente');
          f.addEventListener('click', function (e) { e.stopPropagation(); mostrar(actual + (lado === 'anterior' ? -1 : 1)); });
          foto.appendChild(f);
        });
      }
      minis.querySelectorAll('.miniatura').forEach(function (m, i) { m.classList.toggle('activa', i === actual); });
    }
    if (varias) {
      lista.forEach(function (src, k) {
        var b = el('button', 'miniatura');
        b.type = 'button';
        b.setAttribute('aria-label', 'Foto ' + (k + 1));
        b.appendChild(imagen(chica(src), ''));
        b.addEventListener('click', function () { mostrar(k); });
        minis.appendChild(b);
      });
    }
    mostrar(0);

    // Zoom con el mouse y deslizar en el celu.
    foto.onmousemove = function (e) {
      if (!window.matchMedia('(hover: hover)').matches) return;
      var img = foto.querySelector('img'), caja = foto.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - caja.left) / caja.width * 100) + '% ' + ((e.clientY - caja.top) / caja.height * 100) + '%';
      foto.classList.add('con-zoom');
    };
    foto.onmouseleave = function () { foto.classList.remove('con-zoom'); };
    foto.onclick = function () { abrirVisor(lista, actual, p.nombre); };
    function cambiarColor(color) {
      lista = imagenesDe(p, color);
      var minisImg = minis.querySelectorAll('.miniatura img');
      lista.forEach(function (src, k) { if (minisImg[k]) minisImg[k].src = chica(src); });
      // si estaba viendo la foto de portada, salta a la primera imagen del color elegido
      var nFotos = p.fotoPrincipal && p.render ? (p.fotos || []).length : 0;
      mostrar(actual < nFotos ? nFotos : (actual < lista.length ? actual : 0));
    }
    deslizar(foto, function (dir) { if (varias) mostrar(actual + dir); });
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
    var bloqueColor = el('div', 'bloque-color');
    bloqueColor.appendChild(el('span', 'rotulo', 'Color'));
    bloqueColor.appendChild(selectorColores(p, elegido, 0, cambiarColor));
    info.appendChild(bloqueColor);
    var plazo = p.produccion || [3, 5];
    info.appendChild(el('p', 'entrega-estimada', C.textoEntrega(new Date(), plazo[0], plazo[1])));
    info.appendChild(botonAgregar(p, elegido));
    // En el celular abre el menú de compartir del teléfono (WhatsApp, Instagram, etc.); si no se puede, copia el link.
    var puedeCompartir = !!navigator.share && matchMedia('(pointer: coarse)').matches;
    var textoBoton = puedeCompartir ? 'Compartir' : 'Copiar link del producto';
    var compartir = el('button', 'boton boton-compartir', textoBoton);
    compartir.addEventListener('click', function () {
      var url = linkProducto(p);
      if (puedeCompartir) {
        navigator.share({ title: p.nombre, text: p.nombre + ' · ' + C.formatoPrecio(p.precio), url: url }).catch(function () {});
        return;
      }
      var listo = function () { compartir.textContent = '✓ Link copiado'; setTimeout(function () { compartir.textContent = textoBoton; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(listo, listo); else listo();
    });
    info.appendChild(compartir);
    var consultar = el('a', 'enlace-consulta', 'Consultar por este producto');
    consultar.href = C.linkWhatsApp(tienda.whatsapp, 'Hola! Tengo una consulta sobre ' + p.nombre + ' (' + linkProducto(p) + ').');
    consultar.target = '_blank'; consultar.rel = 'noopener';
    info.appendChild(consultar);

    var compra = el('ul', 'info-compra');
    [
      ['Producción', 'Se imprime a pedido, estimado 3 a 5 días hábiles.'],
      ['Entrega', 'Retiro sin costo, envío en CABA o a todo el país.'],
      ['Arrepentimiento', (p.categoria === 'Personalizados' || p.etiqueta === 'Personalizable') ? 'No aplica a productos personalizados.' : '10 días corridos desde que lo recibís.']
    ].forEach(function (par) {
      var li = el('li');
      li.appendChild(el('strong', '', par[0]));
      li.appendChild(el('span', '', par[1]));
      compra.appendChild(li);
    });
    info.appendChild(compra);
    var propias = resenas.filter(function (x) { return x.producto === p.id; });
    if (propias.length) {
      var bloque = el('div', 'resenas-producto');
      var prom = propias.reduce(function (a, x) { return a + x.estrellas; }, 0) / propias.length;
      var cab = el('p', 'resenas-cabecera');
      cab.appendChild(estrellas(prom));
      cab.appendChild(el('span', '', prom.toFixed(1).replace('.', ',') + ' · ' + propias.length + (propias.length === 1 ? ' opinión' : ' opiniones')));
      bloque.appendChild(cab);
      propias.slice(0, 3).forEach(function (x) { bloque.appendChild(tarjetaResena(x, false)); });
      info.appendChild(bloque);
    }
    if (p.render && p.render.length) info.appendChild(el('p', 'credito', 'Imágenes generadas desde el modelo 3D real que se imprime. El tono puede variar un poco según la pantalla.'));
    else if (p.dibujo && !(p.fotos && p.fotos.length)) info.appendChild(el('p', 'credito', 'La imagen es una ilustración del producto. Pronto subimos fotos reales.'));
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
        b.appendChild(imagen(chica(principal(q)), ''));
        b.appendChild(el('span', '', q.nombre));
        b.appendChild(el('strong', '', C.formatoPrecio(q.precio)));
        b.addEventListener('click', function () { abrirDetalle(q); dialogo.scrollTop = 0; });
        fila.appendChild(b);
      });
      rel.appendChild(fila);
    }
    var destino = enLinea ? '/p/' + p.id + '/' : location.pathname + '#' + p.id;
    if (location.pathname + location.hash !== destino) history.replaceState(null, '', destino);

    if (dialogo.open) return;
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  }
  function cerrarDetalle() {
    if (typeof dialogo.close === 'function') dialogo.close();
    else dialogo.removeAttribute('open');
  }
  dialogo.addEventListener('close', function () {
    document.title = tituloTienda;
    if (/^\/p\//.test(location.pathname)) history.replaceState(null, '', '/');
    else if (location.hash && buscar(location.hash.slice(1))) history.replaceState(null, '', location.pathname);
  });
  function abrirDesdeLink() {
    var p = buscar(location.hash.slice(1));
    if (p) abrirDetalle(p);
  }
  window.addEventListener('hashchange', abrirDesdeLink);

  /* ---------- Visor de fotos ---------- */
  var visor = $('visor');
  var visorFotos = [], visorK = 0;
  function mostrarVisor(k) {
    visorK = (k + visorFotos.length) % visorFotos.length;
    $('visor-img').src = visorFotos[visorK];
    $('visor-contador').textContent = visorFotos.length > 1 ? (visorK + 1) + ' / ' + visorFotos.length : '';
    visor.classList.toggle('una', visorFotos.length < 2);
  }
  function abrirVisor(lista, k, nombre) {
    visorFotos = lista;
    $('visor-img').alt = nombre;
    mostrarVisor(k);
    if (typeof visor.showModal === 'function') visor.showModal(); else visor.setAttribute('open', '');
  }
  function cerrarVisor() { if (typeof visor.close === 'function') visor.close(); else visor.removeAttribute('open'); }
  $('visor-cerrar').addEventListener('click', cerrarVisor);
  $('visor-anterior').addEventListener('click', function () { mostrarVisor(visorK - 1); });
  $('visor-siguiente').addEventListener('click', function () { mostrarVisor(visorK + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) cerrarVisor(); });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrarVisor(visorK - 1);
    if (e.key === 'ArrowRight') mostrarVisor(visorK + 1);
  });
  deslizar(visor, function (dir) { if (visorFotos.length > 1) mostrarVisor(visorK + dir); });

  // Llama a fn(+1) o fn(-1) cuando se desliza horizontalmente con el dedo.
  function deslizar(elemento, fn) {
    var x0 = null, y0 = null;
    elemento.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    elemento.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) fn(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Opiniones ---------- */
  var resenas = (window.RESENAS || []).filter(function (x) { return x && x.texto && x.nombre; });
  function estrellas(n) {
    var cont = el('span', 'estrellas');
    cont.setAttribute('aria-label', n.toFixed(1).replace('.', ',') + ' de 5 estrellas');
    var lleno = el('span', 'estrellas-llenas', '★★★★★');
    lleno.style.width = (n / 5 * 100) + '%';
    cont.appendChild(el('span', 'estrellas-vacias', '★★★★★'));
    cont.appendChild(lleno);
    return cont;
  }
  function tarjetaResena(x, conProducto) {
    var art = el('article', 'resena');
    if (x.foto) art.appendChild(imagen(x.foto, 'Foto de ' + x.nombre));
    art.appendChild(estrellas(x.estrellas || 5));
    art.appendChild(el('p', 'resena-texto', x.texto));
    var pie = el('p', 'resena-pie');
    pie.appendChild(el('strong', '', x.nombre));
    var prod = buscar(x.producto);
    if (conProducto && prod) {
      var link = el('button', 'resena-producto', prod.nombre);
      link.type = 'button';
      link.addEventListener('click', function () { abrirDetalle(prod); });
      pie.appendChild(link);
    }
    art.appendChild(pie);
    return art;
  }
  function dibujarResenas() {
    var opinar = C.linkWhatsApp(tienda.whatsapp, 'Hola! Quiero dejar mi opinión sobre lo que compré en ' + tienda.nombre + ':');
    $('dejar-opinion').href = opinar;
    if (!resenas.length) return;
    $('opiniones').hidden = false;
    var prom = resenas.reduce(function (a, x) { return a + (x.estrellas || 5); }, 0) / resenas.length;
    var res = $('opiniones-promedio');
    res.appendChild(estrellas(prom));
    res.appendChild(el('span', '', prom.toFixed(1).replace('.', ',') + ' de 5 · ' + resenas.length + (resenas.length === 1 ? ' opinión' : ' opiniones')));
    resenas.slice(0, 6).forEach(function (x) { $('lista-opiniones').appendChild(tarjetaResena(x, true)); });
  }

  /* ---------- Respuesta al agregar ---------- */
  var tiempoAviso;
  function confirmar(boton, p, color) {
    boton.textContent = '✓ Agregado';
    boton.classList.add('listo');
    setTimeout(function () { boton.textContent = 'Agregar al carrito'; boton.classList.remove('listo'); }, 1300);

    var contador = $('contador');
    contador.classList.remove('salto');
    void contador.offsetWidth;
    contador.classList.add('salto');

    var aviso = $('aviso');
    $('aviso-texto').textContent = 'Agregaste ' + p.nombre + (color && p.colores.length > 1 ? ' · ' + color : '');
    aviso.classList.add('visible');
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(function () { aviso.classList.remove('visible'); }, 2800);
  }

  /* ---------- Formulario del pedido ---------- */
  function pagoPermitido(op, entrega) { return !op.soloCon || op.soloCon === entrega; }

  function actualizarPagos() {
    // Efectivo solo si retira: si cambia la entrega, se desactiva y se avisa por qué.
    tienda.pagos.forEach(function (op) {
      var input = $('opciones-pago').querySelector('input[value="' + op.nombre + '"]');
      if (!input) return;
      var ok = pagoPermitido(op, datos.entrega);
      input.disabled = !ok;
      input.closest('.opcion').classList.toggle('deshabilitada', !ok);
      if (!ok && input.checked) { input.checked = false; datos.pago = ''; escribir('datos-pedido', datos); }
    });
  }

  function armarFormulario() {
    var form = $('datos-pedido');
    form.nombre.value = datos.nombre || '';
    if (!tienda.pagos.some(function (op) { return op.nombre === datos.pago; })) datos.pago = '';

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

    tienda.pagos.forEach(function (op) {
      var label = el('label', 'opcion');
      var input = el('input');
      input.type = 'radio'; input.name = 'pago'; input.value = op.nombre;
      input.checked = datos.pago === op.nombre;
      label.appendChild(input);
      var t = el('span');
      t.appendChild(el('strong', '', op.nombre + ' '));
      if (op.nombre === 'Transferencia' && promos.descuentoTransferencia) {
        t.appendChild(el('span', 'extra', promos.descuentoTransferencia + '% OFF'));
      }
      t.appendChild(el('small', '', op.detalle));
      label.appendChild(t);
      $('opciones-pago').appendChild(label);
    });
    actualizarPagos();

    form.addEventListener('input', function (e) {
      if (e.target.id === 'cupon-input') return;   // el código se aplica recién con "Aplicar"
      datos.nombre = form.nombre.value;
      datos.entrega = (form.querySelector('input[name="entrega"]:checked') || {}).value || '';
      datos.pago = (form.querySelector('input[name="pago"]:checked') || {}).value || '';
      actualizarPagos();
      escribir('datos-pedido', datos);
      dibujarResumen();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    armarCupon();
  }

  /* ---------- Código de descuento: oculto detrás de un enlace, se aplica con el botón ---------- */
  function armarCupon() {
    var abrir = $('cupon-abrir'), caja = $('cupon-form'), input = $('cupon-input'), estado = $('estado-cupon');

    function mostrarEstado(texto, tipo) {
      estado.textContent = texto;
      estado.className = 'estado-cupon' + (tipo ? ' ' + tipo : '');
      input.setAttribute('aria-invalid', tipo === 'error' ? 'true' : 'false');
    }
    function aplicar() {
      var escrito = input.value.trim();
      if (!escrito) { mostrarEstado('Escribí el código.', 'error'); input.focus(); return; }
      var cp = C.cupon(escrito, promos);
      if (!cp) { mostrarEstado('Ese código no es válido. Revisá cómo está escrito.', 'error'); return; }
      datos.cupon = cp.codigo;
      escribir('datos-pedido', datos);
      input.value = ''; mostrarEstado('');
      dibujarCupon(); dibujarResumen();
    }
    abrir.addEventListener('click', function () {
      var abierto = abrir.getAttribute('aria-expanded') === 'true';
      abrir.setAttribute('aria-expanded', String(!abierto));
      caja.hidden = abierto;
      if (!abierto) input.focus();
    });
    $('cupon-aplicar').addEventListener('click', aplicar);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); aplicar(); } });
    input.addEventListener('input', function () { if (estado.textContent) mostrarEstado(''); });
    $('cupon-quitar').addEventListener('click', function () {
      datos.cupon = '';
      escribir('datos-pedido', datos);
      dibujarCupon(); dibujarResumen();
      abrir.focus();
    });
    dibujarCupon();
  }

  function dibujarCupon() {
    var cp = C.cupon(datos.cupon, promos);
    if (datos.cupon && !cp) { datos.cupon = ''; escribir('datos-pedido', datos); }
    $('cupon-aplicado').hidden = !cp;
    $('cupon-abrir').hidden = !!cp;
    if (cp) {
      $('cupon-form').hidden = true;
      $('cupon-abrir').setAttribute('aria-expanded', 'false');
      var txt = $('cupon-aplicado-texto'); txt.innerHTML = '';
      txt.appendChild(document.createTextNode('Código '));
      txt.appendChild(el('strong', '', cp.codigo));
      txt.appendChild(document.createTextNode(' aplicado: ' + cp.porcentaje + '% OFF'));
    }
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
    if (t.descuento > 0 || t.descuentoCupon > 0) resumen.appendChild(fila('', 'Subtotal', C.formatoPrecio(t.subtotal)));
    if (t.descuento > 0) resumen.appendChild(fila('descuento', 'Descuento por transferencia', '−' + C.formatoPrecio(t.descuento)));
    if (t.descuentoCupon > 0) resumen.appendChild(fila('descuento', 'Código ' + t.cupon.codigo, '−' + C.formatoPrecio(t.descuentoCupon)));

    var aConfirmar = C.envioAConfirmar(datos, tienda, t);
    var entrega = tienda.entregas.find(function (e) { return e.nombre === datos.entrega; });
    if (t.envioGratis) resumen.appendChild(fila('descuento', 'Envío', 'Gratis'));
    else if (aConfirmar) resumen.appendChild(fila('envio-pendiente', 'Envío', 'A confirmar'));
    else if (entrega && entrega.id === 'retiro') resumen.appendChild(fila('', 'Retiro', 'Sin costo'));
    resumen.appendChild(fila('total', aConfirmar ? 'Total sin envío' : 'Total', el('strong', '', C.formatoPrecio(t.total))));
    if (aConfirmar) resumen.appendChild(el('p', 'nota-envio', 'El costo del envío depende de la zona. Te lo pasamos por WhatsApp antes de confirmar el pedido.'));
    // Cuándo estaría listo: manda el producto que más tarda.
    if (carrito.length) {
      var plazo = carrito.reduce(function (m, i) { var p = buscar(i.id); var x = (p && p.produccion) || [3, 5]; return [Math.max(m[0], x[0]), Math.max(m[1], x[1])]; }, [0, 0]);
      resumen.appendChild(el('p', 'entrega-estimada', C.textoEntrega(new Date(), plazo[0], plazo[1]).replace('Pedí hoy y está listo', 'Si lo pedís hoy, está listo')));
    }

    // Barra de envío gratis
    var barra = $('progreso-envio');
    var eg = promos.envioGratis;
    // Solo tiene sentido si no eligió otra forma de entrega (el envío gratis es en CABA).
    var otraEntrega = eg && datos.entrega && datos.entrega !== eg.entrega;
    barra.hidden = !eg || carrito.length === 0 || otraEntrega;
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
      mini.appendChild(imagen(chica(principal(p, i.color, true)), ''));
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
  panel.inert = true;
  function abrirPanel() {
    panel.classList.add('abierto'); fondo.classList.add('visible');
    panel.setAttribute('aria-hidden', 'false');
    panel.inert = false;
    document.body.classList.add('sin-scroll');
    $('aviso').classList.remove('visible');
    setTimeout(function () { $('cerrar-carrito').focus(); }, 50);
  }
  function cerrarPanel() {
    panel.classList.remove('abierto'); fondo.classList.remove('visible');
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;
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
    tienda.pagos.forEach(function (op) { $('pie-pagos').appendChild(el('li', '', op.nombre)); });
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
            image: base + ((p.fotos && p.fotos[0]) || (p.render ? principal(p) : 'img/compartir.jpg')).split('?')[0],
            url: base + '#' + p.id,
            category: p.categoria,
            brand: { '@type': 'Brand', name: tienda.nombre },
            offers: {
              '@type': 'Offer',
              price: p.precio,
              priceCurrency: 'ARS',
              availability: !conStock(p) ? 'https://schema.org/OutOfStock' : 'https://schema.org/MadeToOrder',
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

  /* ---------- Medición: clics a WhatsApp ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var tipo = a.id === 'enviar-pedido' ? 'pedido' : a.id === 'enviar-medida' ? 'a-medida' : 'consulta';
    window.goatcounter.count({ path: 'whatsapp-' + tipo, title: 'WhatsApp: ' + tipo, event: true });
  });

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
  dibujarResenas();
  datosEstructurados();
  abrirDesdeLink();
})();
