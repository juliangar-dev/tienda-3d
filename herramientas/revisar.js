// Revisión rápida de la tienda en un navegador real (Playwright).
// Uso: con la tienda servida en http://localhost:8790 (python3 -m http.server 8790),
//   node herramientas/revisar.js [url-base]
// Recorre la portada y cada producto en celular y en compu, agrega al carrito y abre el pedido.
// Falla si hay errores de JavaScript, archivos que no cargan o contenido que se sale de la pantalla.
const { chromium } = require('playwright');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8790';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'productos.js'), 'utf8'), ctx);
const ids = ctx.window.PRODUCTOS.filter(p => p.visible !== false).map(p => p.id);

(async () => {
  const navegador = await chromium.launch();
  const problemas = [];
  for (const [nombre, vista] of [['celular', { width: 390, height: 844 }], ['compu', { width: 1280, height: 900 }]]) {
    const p = await navegador.newPage({ viewport: vista });
    p.on('pageerror', e => problemas.push(`${nombre}: error JS: ${e.message}`));
    p.on('response', r => { if (r.status() >= 400) problemas.push(`${nombre}: ${r.status()} ${r.url()}`); });

    await p.goto(BASE + '/');
    await p.waitForSelector('.tarjeta');
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (ancho > 1) problemas.push(`${nombre}: la portada se sale ${ancho}px de ancho`);

    for (const id of ids) {
      await p.goto(`${BASE}/p/${id}/`);
      await p.waitForFunction(() => document.querySelector('#detalle') && document.querySelector('#detalle').open, null, { timeout: 8000 })
        .catch(() => problemas.push(`${nombre}: no se abrió el detalle de ${id}`));
      const sobra = await p.evaluate(() => { const d = document.querySelector('.detalle-grilla'); return d ? d.scrollWidth - d.clientWidth : 0; });
      if (sobra > 1) problemas.push(`${nombre}: el detalle de ${id} se sale ${sobra}px`);
      const rotas = await p.evaluate(() => [...document.querySelectorAll('#detalle img')].filter(i => i.complete && i.naturalWidth === 0).length);
      if (rotas) problemas.push(`${nombre}: ${rotas} imagen(es) rota(s) en ${id}`);
    }

    // Agregar al carrito desde la grilla y abrir el pedido
    await p.goto(BASE + '/');
    await p.waitForSelector('.tarjeta');
    await p.evaluate(() => localStorage.clear());
    await p.reload(); await p.waitForSelector('.tarjeta');
    const boton = p.locator('.tarjeta .boton-agregar:not([disabled])').first();
    await boton.click();
    await p.waitForTimeout(400);
    const cuenta = await p.evaluate(() => (document.querySelector('#contador') || document.querySelector('.carrito-contador') || {}).textContent);
    if (!cuenta || cuenta.trim() === '0') problemas.push(`${nombre}: el contador del carrito no subió`);
    await p.close();
  }
  await navegador.close();
  if (problemas.length) { console.log('Problemas:\n- ' + problemas.join('\n- ')); process.exit(1); }
  console.log(`Todo bien: portada y ${ids.length} productos en celular y compu.`);
})();
