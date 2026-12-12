// Ilustraciones de los productos mientras no haya fotos propias.
// Todas comparten fondo, luz y sombra, y se pintan con el color que elige el cliente.
// Cada función recibe una lista de colores (hex): t[0] es el principal, t[1] el secundario.
(function (global) {
  var FONDO = '#ecebe7', DISCO = '#f6f5f2';
  var BORDE = 'stroke="#000" stroke-opacity=".14" stroke-width="1.5" stroke-linejoin="round"';
  var LETRA = 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle"';

  function mezclar(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) {
      return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
    });
    return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join('');
  }
  function claro(hex) { return luz(hex) > 200; }
  // Sombra para dar volumen: si el color es muy oscuro, aclara en vez de oscurecer.
  function luz(hex) {
    var n = parseInt(hex.slice(1), 16);
    return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
  }
  function sombra(hex, f) { return luz(hex) < 45 ? mezclar(hex, f * 0.8) : mezclar(hex, -f); }
  function segundo(t) { return t[1] || sombra(t[0], 0.28); }
  function contraste(t) { return t[1] || (claro(t[0]) ? '#151515' : '#ffffff'); }

  function lienzo(contenido, sinSombra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
      '<rect width="400" height="300" fill="' + FONDO + '"/>' +
      '<circle cx="200" cy="146" r="122" fill="' + DISCO + '"/>' +
      (sinSombra ? '' : '<ellipse cx="200" cy="252" rx="118" ry="11" fill="#000" opacity=".08"/>') +
      contenido + '</svg>';
  }
  function puntosEstrella(cx, cy, R, r, n, giro) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var a = (Math.PI / n) * i + giro;
      var rad = i % 2 ? r : R;
      p.push((cx + Math.sin(a) * rad).toFixed(1) + ',' + (cy - Math.cos(a) * rad).toFixed(1));
    }
    return p.join(' ');
  }
  function hexagono(cx, cy, R) {
    var p = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i;
      p.push((cx + Math.sin(a) * R).toFixed(1) + ',' + (cy - Math.cos(a) * R).toFixed(1));
    }
    return p.join(' ');
  }
  function arbol(id, x, base, h, w, c) {
    var forma = 'M' + x + ',' + (base - h) + ' Q' + (x + w * 0.18) + ',' + (base - h * 0.45) + ' ' + (x + w / 2) + ',' + base +
      ' Q' + x + ',' + (base + 9) + ' ' + (x - w / 2) + ',' + base + ' Q' + (x - w * 0.18) + ',' + (base - h * 0.45) + ' ' + x + ',' + (base - h) + 'Z';
    var lineas = '';
    for (var y = base - h - 20; y < base + 20; y += 17) {
      lineas += '<line x1="' + (x - w) + '" y1="' + (y + 22) + '" x2="' + (x + w) + '" y2="' + (y - 22) + '" stroke="' + sombra(c, 0.2) + '" stroke-width="5"/>';
    }
    return '<clipPath id="' + id + '"><path d="' + forma + '"/></clipPath>' +
      '<path d="' + forma + '" fill="' + c + '" ' + BORDE + '/>' +
      '<g clip-path="url(#' + id + ')">' + lineas +
      '<path d="M' + x + ',' + (base - h) + ' L' + (x + w / 2) + ',' + (base + 10) + ' L' + (x + w) + ',' + base + ' L' + x + ',' + (base - h) + 'Z" fill="#000" opacity=".1"/></g>';
  }

  var dibujos = {
    posavasos: function (t) {
      var c = t[0], s = '';
      for (var i = 0; i < 4; i++) {
        var y = 236 - i * 11;
        s += '<path d="M120,' + y + ' v9 a80,26 0 0 0 160,0 v-9z" fill="' + sombra(c, 0.25) + '" ' + BORDE + '/>' +
          '<ellipse cx="200" cy="' + y + '" rx="80" ry="26" fill="' + c + '" ' + BORDE + '/>';
      }
      var y0 = 203, copo = '';
      [0, 60, 120].forEach(function (g) {
        var a = g * Math.PI / 180, dx = Math.cos(a) * 58, dy = Math.sin(a) * 19;
        copo += '<line x1="' + (200 - dx) + '" y1="' + (y0 - dy) + '" x2="' + (200 + dx) + '" y2="' + (y0 + dy) + '"/>';
        [-1, 1].forEach(function (lado) {
          var bx = 200 + lado * dx * 0.62, by = y0 + lado * dy * 0.62;
          copo += '<line x1="' + bx + '" y1="' + by + '" x2="' + (bx + lado * Math.cos(a + 0.8) * 16) + '" y2="' + (by + lado * Math.sin(a + 0.8) * 5.5) + '"/>' +
            '<line x1="' + bx + '" y1="' + by + '" x2="' + (bx + lado * Math.cos(a - 0.8) * 16) + '" y2="' + (by + lado * Math.sin(a - 0.8) * 5.5) + '"/>';
        });
      });
      return lienzo('<g transform="translate(200 228) scale(1.45) translate(-200 -228)">' + s +
        '<g stroke="' + contraste(t) + '" stroke-width="5" stroke-linecap="round">' + copo + '</g>' +
        '<ellipse cx="200" cy="' + y0 + '" rx="64" ry="21" fill="none" stroke="' + contraste(t) + '" stroke-width="3"/></g>');
    },

    'marco-puerta': function (t) {
      var c = t[0], madera = '#c79f74';
      var s = '<rect x="70" y="96" width="250" height="22" fill="' + madera + '" ' + BORDE + '/>' +
        '<rect x="298" y="96" width="22" height="156" fill="' + mezclar(madera, -0.12) + '" ' + BORDE + '/>' +
        '<rect x="70" y="118" width="228" height="134" fill="#ffffff" opacity=".45"/>';
      s += '<path d="M105,96 l22,-46 l22,46z M215,96 l18,-38 l18,38z" fill="' + c + '" ' + BORDE + '/>';
      s += '<g fill="' + c + '" ' + BORDE + '><ellipse cx="172" cy="80" rx="20" ry="9"/><rect x="157" y="84" width="4" height="12"/><rect x="183" y="84" width="4" height="12"/>' +
        '<circle cx="193" cy="70" r="6"/><path d="M195,64 l6,-12 M198,62 l10,-6" stroke="' + c + '" stroke-width="3"/></g>';
      [140, 180, 220].forEach(function (y) { s += '<polygon points="' + puntosEstrella(334, y, 14, 6, 5, 0) + '" fill="' + c + '" ' + BORDE + '/>'; });
      return lienzo('<g transform="translate(205 160) scale(1.18) translate(-205 -160)">' + s + '</g>');
    },

    baston: function (t) {
      function uno(x, dir, giro) {
        var d = 'M' + x + ',246 V122 a28,28 0 0 ' + (dir > 0 ? 1 : 0) + ' ' + (56 * dir) + ',0 v16';
        return '<g transform="rotate(' + giro + ' ' + x + ' 200)">' +
          '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="22" stroke-linecap="round"/>' +
          '<path d="' + d + '" fill="none" stroke="' + t[0] + '" stroke-width="19" stroke-linecap="round"/>' +
          '<path d="' + d + '" fill="none" stroke="' + contraste(t) + '" stroke-width="19" stroke-dasharray="11 13"/></g>';
      }
      return lienzo(uno(165, 1, -6) + uno(235, -1, 6));
    },

    'llavero-nombre': function (t) {
      return lienzo('<g transform="rotate(-7 210 160)">' +
        '<rect x="112" y="118" width="210" height="88" rx="22" fill="' + t[0] + '" ' + BORDE + '/>' +
        '<circle cx="138" cy="162" r="9" fill="' + DISCO + '" ' + BORDE + '/>' +
        '<text x="232" y="178" font-size="44" fill="' + contraste(t) + '" ' + LETRA + '>SOFÍA</text></g>' +
        '<circle cx="104" cy="140" r="27" fill="none" stroke="#a3a3a3" stroke-width="5"/>');
    },

    estrella: function (t) {
      var s = '';
      for (var k = 0; k < 6; k++) {
        var R = 112 - k * 15;
        var color = k % 2 ? (t[1] || sombra(t[0], 0.35)) : t[0];
        s += '<polygon points="' + puntosEstrella(200, 150, R, R * 0.66, 8, k * 0.13) + '" fill="' + color + '" ' + BORDE + '/>';
      }
      return lienzo(s + '<circle cx="200" cy="150" r="13" fill="' + mezclar(t[0], 0.25) + '" ' + BORDE + '/>', true);
    },

    serpiente: function (t) {
      var s = '', n = 16;
      for (var i = 0; i < n; i++) {
        var x = 82 + i * 15, y = 178 + Math.sin(i * 0.62) * 30;
        var color = t.length > 2 ? t[i % t.length] : (i % 2 ? t[0] : sombra(t[0], 0.14));
        s += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + color + '" ' + BORDE + '/>';
      }
      var hx = 82 + n * 15 + 6, hy = 178 + Math.sin(n * 0.62) * 30;
      var cabeza = t.length > 2 ? t[n % t.length] : t[0];
      s += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="24" ry="20" fill="' + cabeza + '" ' + BORDE + '/>' +
        '<circle cx="' + (hx + 6) + '" cy="' + (hy - 7) + '" r="6" fill="#fff"/><circle cx="' + (hx + 8) + '" cy="' + (hy - 7) + '" r="3" fill="#111"/>';
      return lienzo('<ellipse cx="200" cy="222" rx="140" ry="10" fill="#000" opacity=".07"/>' + s, true);
    },

    'arbol-nordico': function (t) {
      return lienzo(arbol('a1', 200, 248, 205, 128, t[0]));
    },

    'set-arboles': function (t) {
      var c = t[0];
      return lienzo(arbol('a1', 112, 248, 128, 84, c) + arbol('a3', 290, 248, 150, 96, c) + arbol('a2', 200, 250, 182, 112, c));
    },

    'fidget-espiral': function (t) {
      var s = '';
      for (var k = 0; k < 9; k++) {
        var y = 240 - k * 19, rx = 92 - k * 9.5, ry = rx * 0.3;
        var c = k % 2 ? t[0] : segundo(t);
        s += '<path d="M' + (200 - rx) + ',' + y + ' v-11 a' + rx + ',' + ry + ' 0 0 0 ' + (rx * 2) + ',0 v11 a' + rx + ',' + ry + ' 0 0 1 ' + (-rx * 2) + ',0z" fill="' + sombra(c, 0.2) + '" ' + BORDE + '/>' +
          '<ellipse cx="200" cy="' + (y - 11) + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '" ' + BORDE + '/>' +
          '<path d="M' + (200 + rx * 0.3) + ',' + (y - 11 + ry * 0.95) + ' l6,9" stroke="#000" stroke-opacity=".18" stroke-width="2"/>';
      }
      return lienzo(s + '<circle cx="200" cy="64" r="9" fill="' + t[0] + '" ' + BORDE + '/>');
    },

    'fidget-hexagonal': function (t) {
      var s = '<circle cx="200" cy="42" r="19" fill="none" stroke="#a3a3a3" stroke-width="5"/>' +
        '<rect x="196" y="58" width="8" height="12" rx="3" fill="#a3a3a3"/>';
      for (var R = 104, k = 0; R > 14; R -= 15, k++) {
        s += '<polygon points="' + hexagono(200, 168, R) + '" fill="' + (k % 2 ? segundo(t) : t[0]) + '" ' + BORDE + '/>';
      }
      return lienzo(s, true);
    },

    'twisty-fidget': function (t) {
      var bandas = '';
      for (var x = 60; x < 360; x += 40) {
        bandas += '<rect x="' + x + '" y="20" width="20" height="300" fill="' + segundo(t) + '" transform="rotate(28 200 150)"/>';
      }
      return lienzo('<clipPath id="h"><ellipse cx="200" cy="146" rx="74" ry="100"/></clipPath>' +
        '<ellipse cx="200" cy="146" rx="74" ry="100" fill="' + t[0] + '" ' + BORDE + '/>' +
        '<g clip-path="url(#h)">' + bandas + '<ellipse cx="236" cy="160" rx="60" ry="100" fill="#000" opacity=".1"/></g>' +
        '<ellipse cx="174" cy="100" rx="14" ry="26" fill="#fff" opacity=".28" transform="rotate(20 174 100)"/>');
    },

    'cartel-nombre': function (t) {
      var c = t[0];
      return lienzo('<polygon points="78,162 100,142 344,142 322,162" fill="' + mezclar(c, 0.18) + '" ' + BORDE + '/>' +
        '<polygon points="322,162 344,142 344,226 322,246" fill="' + sombra(c, 0.22) + '" ' + BORDE + '/>' +
        '<rect x="78" y="162" width="244" height="84" rx="4" fill="' + c + '" ' + BORDE + '/>' +
        '<text x="200" y="222" font-size="50" fill="' + contraste(t) + '" ' + LETRA + '>MATEO</text>');
    },

    'senalador-nombre': function (t) {
      return lienzo('<g transform="rotate(12 200 150)">' +
        '<rect x="174" y="36" width="54" height="214" rx="10" fill="' + t[0] + '" ' + BORDE + '/>' +
        '<circle cx="201" cy="60" r="7" fill="' + DISCO + '" ' + BORDE + '/>' +
        '<text transform="translate(212 150) rotate(-90)" x="0" y="0" font-size="30" fill="' + contraste(t) + '" ' + LETRA + '>LUCÍA</text></g>' +
        '<path d="M186,40 C170,20 150,28 140,10" fill="none" stroke="' + contraste(t) + '" stroke-width="3"/>', true);
    }
  };

  function svg(nombre, tonos) {
    var fn = dibujos[nombre];
    if (!fn) return null;
    return fn(tonos && tonos.length ? tonos : ['#c8c8c6']);
  }
  function url(nombre, tonos) {
    var s = svg(nombre, tonos);
    return s ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : null;
  }

  var api = { svg: svg, url: url, nombres: Object.keys(dibujos) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Ilustraciones = api;
})(this);
