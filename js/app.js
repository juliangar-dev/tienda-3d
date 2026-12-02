// Conecta los datos y el carrito con la página.
(function () {
  var tienda = window.TIENDA;
  var productos = window.PRODUCTOS;
  var C = window.Carrito;

  var ESTADOS = {
    'disponible': 'Disponible',
    'a-pedido': 'A pedido',
    'sin-stock': 'Sin stock'
  };

  function cargar() {
    try { return JSON.parse(localStorage.getItem('carrito')) || []; }
    catch (e) { return []; }
  }
  function guardar() {
    try { localStorage.setItem('carrito', JSON.stringify(carrito)); } catch (e) {}
  }

  var carrito = cargar();

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function dibujarCatalogo() {
    var cont = document.getElementById('catalogo');
    cont.innerHTML = '';
    productos.forEach(function (p) {
      var card = el('article', 'tarjeta');
      var img = el('img');
      img.src = p.imagen;
      img.alt = p.nombre;
      card.appendChild(img);

      var cuerpo = el('div', 'cuerpo');
      cuerpo.appendChild(el('span', 'estado ' + p.estado, ESTADOS[p.estado]));
      cuerpo.appendChild(el('h3', '', p.nombre));
      cuerpo.appendChild(el('p', 'suave', p.descripcion));
      cuerpo.appendChild(el('p', 'precio', C.formatoPrecio(p.precio)));

      var select = el('select');
      p.colores.forEach(function (c) {
        var o = el('option', '', c);
        o.value = c;
        select.appendChild(o);
      });
      cuerpo.appendChild(select);

      var boton = el('button', 'boton', 'Agregar');
      if (p.estado === 'sin-stock') {
        boton.disabled = true;
        boton.textContent = 'Sin stock';
      }
      boton.addEventListener('click', function () {
        carrito = C.agregar(carrito, p.id, select.value, 1);
        guardar();
        dibujarCarrito();
      });
      cuerpo.appendChild(boton);
      card.appendChild(cuerpo);
      cont.appendChild(card);
    });
  }

  function dibujarCarrito() {
    document.getElementById('contador').textContent = C.cantidadTotal(carrito);
    var lista = document.getElementById('items');
    lista.innerHTML = '';

    if (carrito.length === 0) {
      lista.appendChild(el('li', 'suave', 'Todavía no agregaste nada.'));
    }

    carrito.forEach(function (i) {
      var p = productos.find(function (x) { return x.id === i.id; });
      if (!p) return;
      var li = el('li', 'item');
      var info = el('div');
      info.appendChild(el('strong', '', p.nombre));
      info.appendChild(el('div', 'suave chico', i.color));
      li.appendChild(info);

      var controles = el('div', 'controles');
      var menos = el('button', 'mini', '−');
      var cant = el('span', '', String(i.cantidad));
      var mas = el('button', 'mini', '+');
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

  function dibujarCreditos() {
    var pie = document.getElementById('creditos');
    var vistos = {};
    var partes = [];
    productos.forEach(function (p) {
      if (!p.credito) return;
      var clave = p.credito.autor + p.credito.licencia;
      if (vistos[clave]) return;
      vistos[clave] = true;
      partes.push('Diseño de ' + p.credito.autor + ' (' + p.credito.licencia + ')');
    });
    pie.textContent = partes.join(' · ');
  }

  document.getElementById('nombre-tienda').textContent = tienda.nombre;
  document.title = tienda.nombre;
  document.getElementById('lema').textContent = tienda.lema;
  document.getElementById('envios').textContent = tienda.envios;

  var panel = document.getElementById('panel-carrito');
  document.getElementById('abrir-carrito').addEventListener('click', function () { panel.hidden = false; });
  document.getElementById('cerrar-carrito').addEventListener('click', function () { panel.hidden = true; });

  dibujarCatalogo();
  dibujarCarrito();
  dibujarCreditos();
})();
