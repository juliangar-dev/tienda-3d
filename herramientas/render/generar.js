// Genera las imágenes de los productos desde los modelos 3D, en cada color y vista.
const { chromium } = require('playwright');
const fs = require('fs');
const vm = require('vm');

const path = require('path');
const TIENDA = path.join(__dirname, '..', '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(TIENDA + '/js/productos.js', 'utf8'), ctx);
const FIL = ctx.window.FILAMENTOS;
const PRODUCTOS = ctx.window.PRODUCTOS;
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

// Cómo se pinta y se mira cada producto.
const CONFIG = {
  'arbol-nordico': {
    modelo: 'arbol-nordico', modo: 'una',
    vistas: { '34': { elevacion: 20, azimut: 30, llenar: 0.84 }, frente: { elevacion: 6, azimut: 0, llenar: 0.84 }, arriba: { elevacion: 58, azimut: 15, llenar: 0.98 } }
  },
  'set-arboles': {
    modelo: 'arbol-nordico', modo: 'una',
    copias: [{ escala: 0.72, x: -150, z: 20 }, { escala: 1, x: 0, z: -20 }, { escala: 0.86, x: 150, z: 10 }],
    vistas: { '34': { elevacion: 16, azimut: 20, llenar: 0.86 }, frente: { elevacion: 5, azimut: 0, llenar: 0.88 } }
  },
  'fidget-espiral': {
    modelo: 'fidget-espiral', modo: 'piezas',
    vistas: { '34': { elevacion: 18, azimut: 30, armar: true, llenar: 0.84 }, arriba: { elevacion: 62, azimut: 30, armar: true, llenar: 0.98 }, piezas: { elevacion: 20, azimut: 0, llenar: 0.84 } }
  },
  'fidget-hexagonal': {
    modelo: 'fidget-hexagonal', modo: 'altura', corte: 6,
    vistas: { '34': { elevacion: 48, azimut: 30, giroModelo: 0.5, llenar: 0.8 }, arriba: { elevacion: 88, azimut: 0, llenar: 0.78 } }
  }
};

function pintura(color, conf) {
  // Cada filamento sabe su tono y su acabado (mate, silk, dual o translúcido).
  const f = color.usa.map(id => FIL[id]);
  const capa = x => ({ color: x.tonos[0], dual: x.acabado === 'dual' ? x.tonos[1] : undefined, acabado: x.acabado || 'mate' });
  if (conf.modo === 'piezas') return [capa(f[0]), capa(f[1] || f[0])];
  if (conf.modo === 'altura') {
    const base = capa(f[0]);
    return [Object.assign(base, { arriba: (f[1] || f[0]).tonos[0], corte: f[1] ? conf.corte : undefined })];
  }
  return [capa(f[0])];
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  p.on('pageerror', e => console.log('error:', e.message));
  await p.goto('http://localhost:8766/herramientas/render/escena.html');
  await p.waitForFunction(() => window.listo);
  const solo = process.argv.slice(2);
  for (const prod of PRODUCTOS) {
    const conf = CONFIG[prod.id];
    if (!conf || (solo.length && !solo.includes(prod.id))) continue;
    const dir = TIENDA + '/img/productos/' + prod.id;
    fs.mkdirSync(dir, { recursive: true });
    for (const color of prod.colores) {
      for (const [vista, v] of Object.entries(conf.vistas)) {
        const cfg = Object.assign({ modelo: conf.modelo, copias: conf.copias, piezas: pintura(color, conf) }, v);
        const url = await p.evaluate(c => window.renderizar(c), cfg);
        const archivo = path.join(TIENDA, 'img', 'productos', prod.id, slug(color.nombre) + '-' + vista + '.jpg');
        
        fs.writeFileSync(archivo, Buffer.from(url.split(',')[1], 'base64'));
      }
      console.log(prod.id, color.nombre);
    }
  }
  await b.close();
})();
