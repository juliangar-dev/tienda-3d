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
const RANURAS = [13.8, 24.8, 35.8, 46.8, 57.8, 66.8];
const MESA = (props, encuadre, extra) => Object.assign({ ambiente: 'mesa', props, encuadre, elevacion: 14, azimut: 18, llenar: 0.62 }, extra || {});
const ESTANTE = (props, encuadre, extra) => Object.assign({ ambiente: 'estante', props, encuadre, elevacion: 9, azimut: 12, llenar: 0.66 }, extra || {});
const CONFIG = {
  'arbol-nordico': {
    modelo: 'arbol-nordico', modo: 'una',
    vistas: {
      '34': { elevacion: 20, azimut: 30, llenar: 0.84 },
      ambiente: ESTANTE([{ tipo: 'libros', x: 205, z: -30, giro: 0.08 }, { tipo: 'planta', x: -215, z: -50 }], [[-200, 0, -60], [250, 230, 60]]),
      frente: { elevacion: 6, azimut: 0, llenar: 0.84 },
      arriba: { elevacion: 58, azimut: 15, llenar: 0.98 }
    }
  },
  'set-arboles': {
    modelo: 'arbol-nordico', modo: 'una',
    copias: [{ escala: 0.72, x: -150, z: 20 }, { escala: 1, x: 0, z: -20 }, { escala: 0.86, x: 150, z: 10 }],
    vistas: {
      '34': { elevacion: 16, azimut: 20, llenar: 0.86 },
      ambiente: ESTANTE([{ tipo: 'libros', x: 380, z: -30, giro: -0.06 }], [[-240, 0, -60], [330, 200, 60]], { llenar: 0.72 }),
      frente: { elevacion: 5, azimut: 0, llenar: 0.88 }
    }
  },
  'fidget-espiral': {
    modelo: 'fidget-espiral', modo: 'piezas',
    vistas: {
      '34': { elevacion: 18, azimut: 30, armar: true, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'cuaderno', x: 125, z: -40, giro: -0.25 }, { tipo: 'taza', x: -110, z: -80 }], [[-100, 0, -80], [110, 90, 45]], { armar: true, llenar: 0.66 }),
      arriba: { elevacion: 62, azimut: 30, armar: true, llenar: 0.98 },
      piezas: { elevacion: 20, azimut: 0, llenar: 0.84 }
    }
  },
  'fidget-hexagonal': {
    modelo: 'fidget-hexagonal', modo: 'altura', corte: 6,
    vistas: {
      '34': { elevacion: 48, azimut: 30, giroModelo: 0.5, llenar: 0.8 },
      ambiente: MESA([{ tipo: 'cuaderno', x: 150, z: -110, giro: -0.15 }, { tipo: 'taza', x: -120, z: -120 }], [[-90, 0, -90], [110, 30, 45]], { giroModelo: 0.5, elevacion: 26, azimut: 22, llenar: 0.68 }),
      arriba: { elevacion: 88, azimut: 0, llenar: 0.78 }
    }
  },
  'estrella': {
    modelo: 'estrella', modo: 'una',
    vistas: {
      '34': { elevacion: 22, azimut: 25, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'cuaderno', x: 140, z: -50, giro: -0.2 }, { tipo: 'taza', x: -125, z: -90 }], [[-120, 0, -90], [130, 95, 50]], { llenar: 0.66 }),
      arriba: { elevacion: 70, azimut: 10, llenar: 0.9 }
    }
  },
  'serpiente': {
    modelo: 'serpiente', modo: 'una',
    vistas: {
      '34': { elevacion: 42, azimut: 20, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'taza', x: 165, z: -100 }], [[-100, 0, -95], [150, 60, 90]], { elevacion: 28, llenar: 0.68 }),
      arriba: { elevacion: 86, azimut: 0, llenar: 0.86 }
    }
  },
  'baston': {
    modelo: 'baston', modo: 'piezas',
    copias: [{ escala: 1, x: -15, z: 0, giro: 0 }, { escala: 1, x: 15, z: 0, giro: Math.PI }],
    vistas: {
      '34': { armar: true, parado: true, elevacion: 12, azimut: 22, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'taza', x: -125, z: -60 }], [[-120, 0, -70], [75, 40, 55]], { armar: true, elevacion: 34, llenar: 0.68 }),
      frente: { armar: true, parado: true, elevacion: 4, azimut: 0, llenar: 0.84 }
    }
  },
  'posavasos': {
    modelo: 'posavasos', modo: 'alternar',
    vistas: {
      '34': { colocar: { ref: 6, piezas: RANURAS.map((y, i) => ({ pieza: i, rotX: 90, y, base: 3 })) }, elevacion: 22, azimut: 35, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'taza', x: -150, z: -40 }], [[-160, 0, -90], [120, 120, 60]], { colocar: { ref: 6, piezas: RANURAS.map((y, i) => ({ pieza: i, rotX: 90, y, base: 3 })) }, azimut: 25 }),
      plano: { solo: [0, 1, 2, 3, 4, 5], grilla: { columnas: 3, paso: 112 }, elevacion: 86, azimut: 0, llenar: 0.9 }
    }
  },
  'marco-puerta': {
    modelo: 'marco-puerta', modo: 'una',
    vistas: {
      frente: { parado: true, invertir: true, elevacion: 4, azimut: 0, llenar: 0.86 },
      ambiente: { parado: true, invertir: true, ambiente: 'puerta', posicion: [-20, -77, -14], elevacion: -4, azimut: 10, llenar: 0.74, encuadre: [[-320, -260, -20], [170, 140, 10]] }
    }
  }
};

function pintura(color, conf) {
  // Cada filamento sabe su tono y su acabado (mate, silk, dual o translúcido).
  const f = color.usa.map(id => FIL[id]);
  const capa = x => ({ color: x.tonos[0], dual: x.acabado === 'dual' ? x.tonos[1] : undefined, acabado: x.acabado || 'mate' });
  if (conf.modo === 'piezas') return [capa(f[0]), capa(f[1] || f[0])];
  if (conf.modo === 'alternar') return [0, 1, 2, 3, 4, 5, 6].map(i => capa(i < 6 && i % 2 && f[1] ? f[1] : f[0]));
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
    for (const color of (process.env.PRIMERO ? prod.colores.slice(0, 1) : prod.colores)) {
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
