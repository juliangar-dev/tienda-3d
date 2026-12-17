// Genera una página estática por producto (p/<id>/index.html) y el sitemap.xml.
// Cada página es la tienda (index.html) con su propio título, descripción, vista previa
// para WhatsApp/Instagram (Open Graph) y datos estructurados Product/Offer en ARS.
// Al abrirla, la tienda muestra el detalle de ese producto.
//
// Uso:   node herramientas/paginas-producto.js             (genera)
//        node herramientas/paginas-producto.js --verificar (falla si hay páginas desactualizadas)
// Correrlo cada vez que cambian index.html o js/productos.js.

const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DOMINIO = 'https://' + fs.readFileSync(path.join(RAIZ, 'CNAME'), 'utf8').trim();
const NOMBRE = 'Pixelin';
const MARCA = '<!-- generado por herramientas/paginas-producto.js -->';
const verificar = process.argv.includes('--verificar');

global.window = {};
require(path.join(RAIZ, 'js/productos.js'));
const C = require(path.join(RAIZ, 'js/carrito.js'));
const productos = window.PRODUCTOS.filter(p => p.visible !== false);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const corto = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');

function imagenDe(p) {
  if (p.fotos && p.fotos.length) return p.fotos[0];
  if (p.render && p.render.length) return 'img/productos/' + p.id + '/' + slug(p.colorPortada || p.colores[0].nombre) + '-' + p.render[0] + '.jpg';
  return 'img/compartir.jpg';
}

// Reemplaza exactamente una coincidencia; si no la encuentra, corta con un error claro.
function cambiar(html, patron, nuevo, que) {
  if (!patron.test(html)) throw new Error('No encontré ' + que + ' en index.html');
  return html.replace(patron, nuevo);
}

function pagina(base, p) {
  const url = DOMINIO + '/p/' + p.id + '/';
  const img = DOMINIO + '/' + imagenDe(p);
  const titulo = p.nombre + ' | ' + NOMBRE;
  const precio = C.formatoPrecio(p.precio);
  const desc = corto(precio + ' · ' + p.descripcion, 160);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    description: p.descripcion,
    image: img,
    url: url,
    category: p.categoria,
    brand: { '@type': 'Brand', name: NOMBRE },
    offers: {
      '@type': 'Offer',
      price: p.precio,
      priceCurrency: 'ARS',
      availability: C.hayStock(p, window.FILAMENTOS) ? 'https://schema.org/MadeToOrder' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: url
    }
  };
  let h = base;
  h = cambiar(h, /<meta charset="UTF-8">/i, '<meta charset="UTF-8">\n  ' + MARCA + '\n  <base href="/">', 'meta charset');
  const tituloTienda = (base.match(/<title>([^<]*)<\/title>/) || [])[1] || NOMBRE;
  h = cambiar(h, /<html lang="es">/, '<html lang="es" data-titulo-tienda="' + esc(tituloTienda) + '">', '<html lang="es">');
  h = cambiar(h, /<title>[^<]*<\/title>/, '<title>' + esc(titulo) + '</title>', '<title>');
  h = cambiar(h, /<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">', 'meta description');
  h = cambiar(h, /<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">', 'canonical');
  h = cambiar(h, /<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="product">', 'og:type');
  h = cambiar(h, /<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(p.nombre + ' · ' + precio) + '">', 'og:title');
  h = cambiar(h, /<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(corto(p.descripcion, 200)) + '">', 'og:description');
  h = cambiar(h, /<meta property="og:image" content="[^"]*">/,
    '<meta property="og:image" content="' + img + '">\n  <meta property="og:image:width" content="1000">\n  <meta property="og:image:height" content="750">\n  <meta property="og:image:alt" content="' + esc(p.nombre) + '">\n  <meta property="product:price:amount" content="' + p.precio + '">\n  <meta property="product:price:currency" content="ARS">', 'og:image');
  h = cambiar(h, /<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">', 'og:url');
  // Datos estructurados del producto (el de la tienda queda igual)
  h = cambiar(h, /<\/head>/, '  <script type="application/ld+json">\n  ' + JSON.stringify(ld) + '\n  </script>\n</head>', '</head>');
  // Abre el detalle del producto apenas carga la tienda
  h = cambiar(h, /(\s*)<script src="js\/config\.js/, '$1<script>if (!location.hash) history.replaceState(null, \'\', location.pathname + \'#' + p.id + '\');</script>$1<script src="js/config.js', 'script config.js');
  return h;
}

function sitemap() {
  const hoy = new Date().toISOString().slice(0, 10);
  const urls = [['/', '1.0']]
    .concat(productos.map(p => ['/p/' + p.id + '/', '0.8']))
    .concat([['/arrepentimiento.html', '0.4'], ['/terminos.html', '0.3'], ['/privacidad.html', '0.3']]);
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(([u, pr]) => '  <url><loc>' + DOMINIO + u + '</loc><lastmod>' + hoy + '</lastmod><priority>' + pr + '</priority></url>').join('\n') +
    '\n</urlset>\n';
}

const base = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const salida = {};
productos.forEach(p => { salida['p/' + p.id + '/index.html'] = pagina(base, p); });

// Páginas de productos que ya no están visibles
const dirP = path.join(RAIZ, 'p');
const viejas = fs.existsSync(dirP) ? fs.readdirSync(dirP).filter(id => !productos.some(p => p.id === id)) : [];

if (verificar) {
  const mal = Object.keys(salida).filter(f => !fs.existsSync(path.join(RAIZ, f)) || fs.readFileSync(path.join(RAIZ, f), 'utf8') !== salida[f]);
  // el sitemap se compara sin las fechas
  const sinFecha = s => s.replace(/<lastmod>[^<]*<\/lastmod>/g, '');
  const sm = path.join(RAIZ, 'sitemap.xml');
  if (!fs.existsSync(sm) || sinFecha(fs.readFileSync(sm, 'utf8')) !== sinFecha(sitemap())) mal.push('sitemap.xml');
  viejas.forEach(id => mal.push('p/' + id + '/ (producto oculto o borrado)'));
  if (mal.length) { console.error('Páginas desactualizadas, corré node herramientas/paginas-producto.js:\n  ' + mal.join('\n  ')); process.exit(1); }
  console.log('Páginas de producto al día (' + productos.length + ').');
} else {
  for (const [f, html] of Object.entries(salida)) {
    fs.mkdirSync(path.dirname(path.join(RAIZ, f)), { recursive: true });
    fs.writeFileSync(path.join(RAIZ, f), html);
  }
  viejas.forEach(id => {
    const f = path.join(dirP, id, 'index.html');
    if (fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(MARCA)) fs.rmSync(path.join(dirP, id), { recursive: true });
  });
  fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), sitemap());
  console.log('Generadas ' + productos.length + ' páginas en p/ y sitemap.xml' + (viejas.length ? '; borradas: ' + viejas.join(', ') : ''));
}
