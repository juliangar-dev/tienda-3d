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
// Fotos en ambiente: cámara cerca, producto en foco y el resto desenfocado, como una foto real.
const MESA = (props, extra) => Object.assign({ ambiente: 'mesa', props, elevacion: 11, azimut: 24, llenar: 0.42 }, extra || {});
const ESCRITORIO = (props, extra) => Object.assign({ ambiente: 'escritorio', props, elevacion: 12, azimut: 24, llenar: 0.38 }, extra || {});
const ESTANTE = (props, extra) => Object.assign({ ambiente: 'estante', props, elevacion: 6, azimut: 18, llenar: 0.5 }, extra || {});
const CONFIG = {
  'arbol-nordico': {
    modelo: 'arbol-nordico', modo: 'una',
    vistas: {
      '34': { elevacion: 20, azimut: 30, llenar: 0.84 },
      ambiente: ESTANTE([{ tipo: 'librosParados', x: 110, z: -70 }, { tipo: 'planta', x: -200, z: -50 }]),
      frente: { elevacion: 6, azimut: 0, llenar: 0.84 },
      arriba: { elevacion: 58, azimut: 15, llenar: 0.98 }
    }
  },
  'set-arboles': {
    modelo: 'arbol-nordico', modo: 'una',
    copias: [{ escala: 0.72, x: -150, z: 20 }, { escala: 1, x: 0, z: -20 }, { escala: 0.86, x: 150, z: 10 }],
    vistas: {
      '34': { elevacion: 16, azimut: 20, llenar: 0.86 },
      ambiente: ESTANTE([{ tipo: 'librosParados', x: 260, z: -70 }, { tipo: 'planta', x: -330, z: -50 }], { llenar: 0.6 }),
      frente: { elevacion: 5, azimut: 0, llenar: 0.88 }
    }
  },
  'fidget-espiral': {
    modelo: 'fidget-espiral', modo: 'piezas',
    vistas: {
      '34': { elevacion: 18, azimut: 30, armar: true, llenar: 0.84 },
      ambiente: ESCRITORIO([{ tipo: 'laptop', x: 120, z: -280, giro: -0.15 }, { tipo: 'taza', x: -150, z: -80 }, { tipo: 'cuaderno', x: 190, z: 40, giro: -0.3 }], { armar: true }),
      arriba: { elevacion: 62, azimut: 30, armar: true, llenar: 0.98 },
      piezas: { elevacion: 20, azimut: 0, llenar: 0.84 }
    }
  },
  'fidget-hexagonal': {
    modelo: 'fidget-hexagonal', modo: 'altura', corte: 6,
    vistas: {
      '34': { elevacion: 48, azimut: 30, giroModelo: 0.5, llenar: 0.8 },
      ambiente: MESA([{ tipo: 'llaves', x: 55, z: 15, giro: 0.6 }, { tipo: 'taza', x: -130, z: -150 }], { giroModelo: 0.5, elevacion: 22, llenar: 0.42 }),
      arriba: { elevacion: 88, azimut: 0, llenar: 0.78 }
    }
  },
  'estrella': {
    modelo: 'estrella', modo: 'una',
    vistas: {
      '34': { elevacion: 22, azimut: 25, llenar: 0.84 },
      ambiente: ESCRITORIO([{ tipo: 'laptop', x: 150, z: -300, giro: -0.2 }, { tipo: 'taza', x: -170, z: -90 }, { tipo: 'cuaderno', x: 200, z: 30, giro: -0.3 }]),
      arriba: { elevacion: 70, azimut: 10, llenar: 0.9 }
    }
  },
  'serpiente': {
    modelo: 'serpiente', modo: 'una',
    vistas: {
      '34': { elevacion: 42, azimut: 20, llenar: 0.84 },
      ambiente: ESCRITORIO([{ tipo: 'cuaderno', x: 210, z: -40, giro: -0.25 }, { tipo: 'taza', x: -170, z: -150 }], { elevacion: 24, llenar: 0.5 }),
      arriba: { elevacion: 86, azimut: 0, llenar: 0.86 }
    }
  },
  'baston': {
    modelo: 'baston', modo: 'piezas',
    copias: [{ escala: 1, x: -15, z: 0, giro: 0 }, { escala: 1, x: 15, z: 0, giro: Math.PI }],
    vistas: {
      '34': { armar: true, parado: true, elevacion: 12, azimut: 22, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'regalo', x: -190, z: -260, giro: 0.4 }, { tipo: 'taza', x: 140, z: -150 }], { armar: true, elevacion: 20, llenar: 0.5 }),
      frente: { armar: true, parado: true, elevacion: 4, azimut: 0, llenar: 0.84 }
    }
  },
  'posavasos': {
    modelo: 'posavasos', modo: 'alternar',
    vistas: {
      '34': { colocar: { ref: 6, piezas: RANURAS.map((y, i) => ({ pieza: i, rotX: 90, y, base: 3 })) }, elevacion: 22, azimut: 35, llenar: 0.84 },
      ambiente: MESA([{ tipo: 'taza', x: -120, z: -90 }, { tipo: 'plato', x: 150, z: -40 }], { colocar: { ref: 6, piezas: RANURAS.map((y, i) => ({ pieza: i, rotX: 90, y, base: 3 })) } }),
      plano: { solo: [0, 1, 2, 3, 4, 5], grilla: { columnas: 3, paso: 112 }, elevacion: 86, azimut: 0, llenar: 0.9 }
    }
  },
  'marco-puerta': {
    modelo: 'marco-puerta', modo: 'una',
    vistas: {
      frente: { parado: true, invertir: true, elevacion: 4, azimut: 0, llenar: 0.86 },
      ambiente: { parado: true, invertir: true, ambiente: 'puerta', posicion: [-20, -77, 9], elevacion: -8, azimut: 22, llenar: 0.84, encuadre: [[-330, -330, -100], [170, 160, 20]] }
    }
  }
};

function luz(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}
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
    for (const color of (process.env.PRIMERO ? prod.colores.filter(c => c.nombre === (prod.colorPortada || prod.colores[0].nombre)) : prod.colores)) {
      for (const [vista, v] of Object.entries(conf.vistas)) {
        if (process.env.VISTA && vista !== process.env.VISTA) continue;
        const piezas = pintura(color, conf);
        const claro = luz(piezas[0].color) > 0.7;
        if (process.env.CLAROS && (!claro || v.ambiente)) continue;
        // Los productos claros (blanco, transparente, gris claro) van sobre un gris más oscuro para que se distinga la forma.
        const fondo = (claro && !v.ambiente) ? { fondo: '#c2bdb5', exposicion: 0.8 } : {};
        const cfg = Object.assign({ modelo: conf.modelo, copias: conf.copias, piezas }, v, fondo);
        const url = await p.evaluate(c => window.renderizar(c), cfg);
        const archivo = path.join(TIENDA, 'img', 'productos', prod.id, slug(color.nombre) + '-' + vista + '.jpg');
        fs.writeFileSync(archivo, Buffer.from(url.split(',')[1], 'base64'));
      }
      console.log(prod.id, color.nombre);
    }
  }
  await b.close();
})();
