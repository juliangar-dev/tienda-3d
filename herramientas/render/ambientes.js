// Ambientes realistas para las fotos secundarias de los productos.
// Todo está en milímetros, a escala real: una taza mide 82 mm de diámetro y 95 mm de alto.
import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import departamento from './node_modules/@pmndrs/assets/hdri/apartment.exr.js';

// ---------- Ruido para texturas ----------
function hash(x, y, s) { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); }
function ruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s) { let t = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { t += a * ruido(x * f, y * f, s + i); f *= 2; a *= 0.5; } return t; }

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function aTextura(c, srgb, rep) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}

// Madera en tablas, con veta, poros y diferencias de tono entre tablas.
function madera(claro, oscuro, semilla, tablasAlto) {
  const W = 1024, H = 512, color = lienzo(W, H), relieve = lienzo(W, H);
  const gc = color.getContext('2d'), gr = relieve.getContext('2d');
  const ic = gc.createImageData(W, H), ir = gr.createImageData(W, H);
  const A = new THREE.Color(claro), B = new THREE.Color(oscuro), C = new THREE.Color();
  const altoTabla = H / tablasAlto;
  for (let y = 0; y < H; y++) {
    const tabla = Math.floor(y / altoTabla), yl = (y % altoTabla) / altoTabla;
    const tono = (hash(tabla, 3, semilla) - 0.5) * 0.18, corrida = hash(tabla, 9, semilla) * 900;
    for (let x = 0; x < W; x++) {
      const xx = x + corrida;
      const d = fbm(xx * 0.004, y * 0.03, semilla) * 7 + yl * 9;
      let veta = 0.5 + 0.5 * Math.sin(d * 3.1);
      veta = Math.pow(veta, 2.2);
      const poro = ruido(xx * 0.9, y * 0.18, semilla + 5) > 0.82 ? 0.25 : 0;
      let f = 0.55 + veta * 0.35 + fbm(xx * 0.02, y * 0.15, semilla + 2) * 0.25 - poro;
      const borde = Math.min(yl, 1 - yl) * altoTabla;
      if (borde < 1.2) f *= 0.45;
      C.copy(B).lerp(A, Math.min(1, Math.max(0, f + tono)));
      const k = (y * W + x) * 4;
      ic.data[k] = C.r * 255; ic.data[k + 1] = C.g * 255; ic.data[k + 2] = C.b * 255; ic.data[k + 3] = 255;
      const r = borde < 1.2 ? 0 : 160 + veta * 60 - poro * 200;
      ir.data[k] = ir.data[k + 1] = ir.data[k + 2] = r; ir.data[k + 3] = 255;
    }
  }
  gc.putImageData(ic, 0, 0); gr.putImageData(ir, 0, 0);
  return { color, relieve };
}

// Pared pintada: casi lisa, con un relieve muy fino de enduido.
function pared(tono) {
  const W = 512, c = lienzo(W, W), r = lienzo(W, W);
  const gc = c.getContext('2d'), gr = r.getContext('2d');
  const ic = gc.createImageData(W, W), ir = gr.createImageData(W, W);
  const base = new THREE.Color(tono);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * 0.03, y * 0.03, 11), g = ruido(x * 0.6, y * 0.6, 4);
    const k = (y * W + x) * 4, v = 1 + (n - 0.5) * 0.035;
    ic.data[k] = base.r * 255 * v; ic.data[k + 1] = base.g * 255 * v; ic.data[k + 2] = base.b * 255 * v; ic.data[k + 3] = 255;
    ir.data[k] = ir.data[k + 1] = ir.data[k + 2] = 128 + (n - 0.5) * 60 + (g - 0.5) * 40; ir.data[k + 3] = 255;
  }
  gc.putImageData(ic, 0, 0); gr.putImageData(ir, 0, 0);
  return { color: c, relieve: r };
}

let M = null, entorno = null;
export function preparar(renderer) {
  if (M) return;
  const pm = new THREE.PMREMGenerator(renderer);
  return new Promise((ok) => {
    new EXRLoader().load(departamento, (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      entorno = pm.fromEquirectangular(tex).texture;
      const roble = madera('#e2c29a', '#a77a50', 3, 4);
      const nogal = madera('#8a6142', '#3e2617', 8, 3);
      const yeso = pared('#ece6dd'), yesoFrio = pared('#e4e2dd');
      M = {
        roble: new THREE.MeshStandardMaterial({ map: aTextura(roble.color, true, [1 / 900, 1 / 450]), bumpMap: aTextura(roble.relieve, false, [1 / 900, 1 / 450]), bumpScale: 1.2, roughness: 0.5 }),
        nogal: new THREE.MeshStandardMaterial({ map: aTextura(nogal.color, true, [1 / 900, 1 / 600]), bumpMap: aTextura(nogal.relieve, false, [1 / 900, 1 / 600]), bumpScale: 1.2, roughness: 0.42 }),
        pared: new THREE.MeshStandardMaterial({ map: aTextura(yeso.color, true, [5, 5]), bumpMap: aTextura(yeso.relieve, false, [5, 5]), bumpScale: 0.35, roughness: 0.92 }),
        paredFria: new THREE.MeshStandardMaterial({ map: aTextura(yesoFrio.color, true, [5, 5]), bumpMap: aTextura(yesoFrio.relieve, false, [5, 5]), bumpScale: 0.35, roughness: 0.92 }),
        laca: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.32 }),
        lacaPuerta: new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.38 }),
        metal: new THREE.MeshStandardMaterial({ color: 0xb8b6b2, roughness: 0.28, metalness: 1 }),
        aluminio: new THREE.MeshStandardMaterial({ color: 0x9c9fa3, roughness: 0.35, metalness: 0.9 }),
        pantalla: new THREE.MeshStandardMaterial({ color: 0x0d0f12, roughness: 0.15, metalness: 0.2 }),
        teclas: new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 }),
        ceramica: new THREE.MeshPhysicalMaterial({ color: 0xf2eee7, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }),
        ceramicaGris: new THREE.MeshPhysicalMaterial({ color: 0x9aa3a6, roughness: 0.35, clearcoat: 0.8 }),
        cafe: new THREE.MeshPhysicalMaterial({ color: 0x2b1709, roughness: 0.05, clearcoat: 1 }),
        tela: new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 1 }),
        tapaVerde: new THREE.MeshStandardMaterial({ color: 0x35493f, roughness: 0.85 }),
        tapaArena: new THREE.MeshStandardMaterial({ color: 0xc8b79a, roughness: 0.85 }),
        tapaTerracota: new THREE.MeshStandardMaterial({ color: 0x8c4a35, roughness: 0.85 }),
        tapaAzul: new THREE.MeshStandardMaterial({ color: 0x3b4a5e, roughness: 0.85 }),
        hojas: new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.95 }),
        cuaderno: new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.75 }),
        lapiz: new THREE.MeshStandardMaterial({ color: 0xd6a03c, roughness: 0.45 }),
        maceta: new THREE.MeshStandardMaterial({ color: 0xd9d0c3, roughness: 0.9 }),
        tierra: new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 1 }),
        planta: new THREE.MeshStandardMaterial({ color: 0x4d6b3a, roughness: 0.6, side: THREE.DoubleSide }),
        ventana: new THREE.MeshBasicMaterial({ color: 0xfff8ee }),
        zocalo: new THREE.MeshStandardMaterial({ color: 0xf2f0eb, roughness: 0.4 }),
        regalo: new THREE.MeshStandardMaterial({ color: 0x8f2e2e, roughness: 0.7 }),
        cinta: new THREE.MeshStandardMaterial({ color: 0xd8b56a, roughness: 0.4, metalness: 0.3 })
      };
      ok();
    });
  });
}
export function entornoAmbiente() { return entorno; }

function sombras(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function caja(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); return m; }
// Caja con cantos redondeados (se ve mucho más real que una caja perfecta).
function cajaSuave(w, h, d, r, mat) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r); s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); s.lineTo(-w / 2, -d / 2 + r); s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * Math.min(r, h / 3), bevelEnabled: true, bevelThickness: Math.min(r, h / 3), bevelSize: Math.min(r, h / 3) * 0.9, bevelSegments: 4, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); g.translate(0, Math.min(r, h / 3), 0);
  return new THREE.Mesh(g, mat);
}

// ---------- Objetos a escala real ----------
const OBJETOS = {
  taza() {
    const g = new THREE.Group();
    const perfil = [[0, 0], [33, 0], [38, 2], [40.5, 8], [41, 92], [40, 95], [37.5, 95], [37.5, 7], [0, 7]].map(p => new THREE.Vector2(p[0], p[1]));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 72), M.ceramica));
    const asa = new THREE.Mesh(new THREE.TorusGeometry(21, 5, 20, 48, Math.PI * 1.15), M.ceramica);
    asa.position.set(43, 50, 0); asa.rotation.z = -Math.PI * 0.575; g.add(asa);
    const cafe = new THREE.Mesh(new THREE.CircleGeometry(37.5, 64), M.cafe); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 80; g.add(cafe);
    return g;
  },
  plato() {
    const perfil = [[0, 0], [60, 0], [72, 4], [95, 14], [96, 16], [94, 16], [71, 7], [0, 5]].map(p => new THREE.Vector2(p[0], p[1]));
    return new THREE.Mesh(new THREE.LatheGeometry(perfil, 72), M.ceramica);
  },
  servilleta() {
    const g = cajaSuave(200, 3, 130, 1.2, M.tela); return g;
  },
  librosParados() {
    const g = new THREE.Group();
    const lista = [[24, 225, M.tapaVerde], [30, 210, M.tapaArena], [20, 235, M.tapaTerracota], [28, 200, M.tapaAzul], [22, 215, M.tapaArena]];
    let x = 0;
    lista.forEach(([ancho, alto, mat], i) => {
      const l = cajaSuave(ancho, alto, 150, 2, mat); l.position.x = x + ancho / 2; g.add(l);
      const hojas = caja(ancho - 3, alto - 6, 3, M.hojas, x + ancho / 2, alto / 2, 74); g.add(hojas);
      x += ancho + 1;
    });
    const ultimo = cajaSuave(26, 205, 150, 2, M.tapaVerde);
    ultimo.position.set(x + 50, 0, 0); ultimo.rotation.z = -0.32; g.add(ultimo);
    return g;
  },
  librosApilados() {
    const g = new THREE.Group();
    [[230, 30, 160, M.tapaVerde, 0], [215, 24, 150, M.tapaArena, 0.06], [200, 20, 140, M.tapaTerracota, -0.05]].reduce((y, [w, h, d, m, giro]) => {
      const t = cajaSuave(w, h, d, 2, m); t.position.y = y; t.rotation.y = giro; g.add(t);
      const hojas = caja(w - 6, h - 5, d - 4, M.hojas, 0, y + h / 2, 3); hojas.rotation.y = giro; g.add(hojas);
      return y + h;
    }, 0);
    return g;
  },
  planta() {
    const g = new THREE.Group();
    const perfil = [[0, 0], [42, 0], [52, 110], [49, 112], [40, 8], [0, 8]].map(p => new THREE.Vector2(p[0], p[1]));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), M.maceta));
    const tierra = new THREE.Mesh(new THREE.CircleGeometry(48, 32), M.tierra); tierra.rotation.x = -Math.PI / 2; tierra.position.y = 100; g.add(tierra);
    for (let i = 0; i < 16; i++) {
      const largo = 150 + (i % 5) * 28, a = i / 16 * Math.PI * 2 + (i % 3) * 0.2;
      const forma = new THREE.Shape();
      forma.moveTo(0, 0); forma.quadraticCurveTo(14, largo * 0.45, 0, largo); forma.quadraticCurveTo(-14, largo * 0.45, 0, 0);
      const hoja = new THREE.Mesh(new THREE.ShapeGeometry(forma, 12), M.planta);
      hoja.position.set(Math.cos(a) * 12, 100, Math.sin(a) * 12);
      hoja.rotation.set(0, -a + Math.PI / 2, 0);
      hoja.rotateX(-0.25 - (i % 4) * 0.08);
      g.add(hoja);
    }
    return g;
  },
  cuaderno() {
    const g = new THREE.Group();
    g.add(cajaSuave(148, 10, 210, 3, M.cuaderno));
    const hojas = caja(144, 7, 3, M.hojas, 0, 5, 104); g.add(hojas);
    const lapiz = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 150, 6), M.lapiz);
    lapiz.rotation.z = Math.PI / 2; lapiz.rotation.y = 0.4; lapiz.position.set(6, 14, 30); g.add(lapiz);
    return g;
  },
  laptop() {
    const g = new THREE.Group();
    g.add(cajaSuave(304, 9, 212, 6, M.aluminio));
    const teclado = caja(270, 1, 105, M.teclas, 0, 9.2, -30); g.add(teclado);
    const tapa = new THREE.Group();
    const t = cajaSuave(304, 6, 212, 6, M.aluminio); t.rotation.x = Math.PI / 2; t.position.set(0, 106, -3); tapa.add(t);
    const pant = caja(284, 190, 1, M.pantalla, 0, 106, 1); tapa.add(pant);
    tapa.position.z = -106; tapa.rotation.x = -0.32;
    g.add(tapa);
    return g;
  },
  llaves() {
    const g = new THREE.Group();
    const aro = new THREE.Mesh(new THREE.TorusGeometry(14, 1.4, 10, 40), M.metal); aro.rotation.x = Math.PI / 2; aro.position.y = 1.4; g.add(aro);
    for (let i = 0; i < 2; i++) {
      const k = cajaSuave(14, 2, 55, 1, M.metal); k.position.set(18 + i * 6, 0, 22 + i * 4); k.rotation.y = -0.5 - i * 0.35; g.add(k);
    }
    return g;
  },
  regalo() {
    const g = new THREE.Group();
    g.add(cajaSuave(160, 110, 120, 3, M.regalo));
    g.add(caja(162, 111, 18, M.cinta, 0, 55, 0)); g.add(caja(18, 111, 122, M.cinta, 0, 55, 0));
    return g;
  }
};

// ---------- Escenas ----------
let actual = null;
export function armar(tipo, objetos) {
  const g = new THREE.Group();
  if (tipo === 'puerta') {
    // Pared, contramarco con moldura, jamba y hoja con tableros. La esquina superior derecha del contramarco queda en (0, 0).
    const forma = new THREE.Shape();
    forma.moveTo(-3000, -3000); forma.lineTo(3000, -3000); forma.lineTo(3000, 3000); forma.lineTo(-3000, 3000); forma.lineTo(-3000, -3000);
    const hueco = new THREE.Path();
    hueco.moveTo(-850, -2400); hueco.lineTo(-10, -2400); hueco.lineTo(-10, -80); hueco.lineTo(-850, -80); hueco.lineTo(-850, -2400);
    forma.holes.push(hueco);
    const geoPared = new THREE.ShapeGeometry(forma);
    const uv = geoPared.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1200, uv.getY(i) / 1200);
    const paredM = new THREE.Mesh(geoPared, M.pared); g.add(paredM);
    // Fondo del otro lado de la puerta entreabierta (un pasillo en penumbra).
    const pasillo = new THREE.Mesh(new THREE.PlaneGeometry(2000, 3000), new THREE.MeshStandardMaterial({ color: 0xb9b1a6, roughness: 1 }));
    pasillo.position.set(-400, -1200, -900); g.add(pasillo);
    const contramarco = (largo, vertical) => {
      const p = new THREE.Group();
      const base = caja(70, largo, 12, M.lacaPuerta); base.position.z = 6; p.add(base);
      const moldura = caja(44, largo, 7, M.lacaPuerta); moldura.position.set(-6, 0, 15.5); p.add(moldura);
      const canto = caja(14, largo, 4, M.lacaPuerta); canto.position.set(22, 0, 14); p.add(canto);
      if (!vertical) p.rotation.z = Math.PI / 2;
      return p;
    };
    const derecho = contramarco(2200, true); derecho.position.set(35, -1100 + 0, 0); g.add(derecho);
    const superior = contramarco(1000, false); superior.position.set(-500 + 70, -35, 0); g.add(superior);
    // Jamba (el espesor del marco dentro del vano) y la hoja.
    const vanoDer = -12, vanoArriba = -82;
    g.add(caja(16, 2200, 140, M.lacaPuerta, vanoDer - 8 + 12, -1100, -70));
    g.add(caja(900, 16, 140, M.lacaPuerta, -450 + 4, vanoArriba + 8 - 12, -70));
    const hoja = new THREE.Group();
    hoja.add(caja(800, 2000, 40, M.lacaPuerta, 0, 0, 0));
    [[-560], [-140]].forEach(([y]) => {
      const tablero = caja(560, y === -560 ? 700 : 420, 6, M.lacaPuerta, 0, y + 500, 22); hoja.add(tablero);
      const marcoT = caja(600, y === -560 ? 740 : 460, 3, M.lacaPuerta, 0, y + 500, 20.5); hoja.add(marcoT);
    });
    hoja.position.set(-400, vanoArriba - 14 - 1000, -150);
    // bisagras a la izquierda: la hoja queda apenas abierta hacia adentro
    const pivote = new THREE.Group(); pivote.position.set(-820, 0, -130); hoja.position.x -= -820; hoja.position.z -= -130;
    pivote.add(hoja); pivote.rotation.y = -0.38; g.add(pivote);
    // picaporte
    const pic = new THREE.Group();
    const roseta = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 8, 32), M.metal); roseta.rotation.x = Math.PI / 2; pic.add(roseta);
    const palanca = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 120, 16), M.metal); palanca.rotation.z = Math.PI / 2; palanca.position.set(-55, 0, 30); pic.add(palanca);
    pic.position.set(330, -50, 24); hoja.add(pic);
  } else {
    const estante = tipo === 'estante';
    const sup = estante ? M.roble : (tipo === 'escritorio' ? M.nogal : M.roble);
    const fondo = estante ? 240 : 800, espesor = estante ? 28 : 34;
    const tabla = cajaSuave(estante ? 1300 : 2000, espesor, fondo, 3, sup);
    tabla.position.set(0, -espesor, estante ? -fondo / 2 + 120 : -fondo / 2 + 220);
    g.add(tabla);
    const paredZ = estante ? -fondo + 120 : -900;
    const paredM = new THREE.Mesh(new THREE.PlaneGeometry(8000, 5000), tipo === 'escritorio' ? M.paredFria : M.pared);
    paredM.position.set(0, 1200, paredZ); g.add(paredM);
    if (!estante) {
      // Ventana luminosa al fondo, fuera de foco: da profundidad.
      // zócalo al pie de la pared del fondo
      g.add(caja(8000, 70, 14, M.zocalo, 0, -400, paredZ + 7));
    } else {
      // Soportes del estante.
      g.add(caja(18, 90, 140, M.metal, -420, -espesor - 45, -40));
      g.add(caja(18, 90, 140, M.metal, 420, -espesor - 45, -40));
    }
  }
  for (const o of objetos || []) {
    const obj = OBJETOS[o.tipo]();
    obj.position.set(o.x || 0, o.y || 0, o.z || 0); obj.rotation.y = o.giro || 0;
    g.add(obj);
  }
  sombras(g);
  actual = g;
  return g;
}

// ---------- Cámara de fotos: oclusión, foco, grano y viñeta ----------
const Terminacion = {
  uniforms: { tDiffuse: { value: null }, uGrano: { value: 0.018 }, uVineta: { value: 0.22 }, uSemilla: { value: 1.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uGrano; uniform float uVineta; uniform float uSemilla; varying vec2 vUv;
    float az(vec2 c){ return fract(sin(dot(c, vec2(12.9898,78.233)) + uSemilla) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; float v = 1.0 - uVineta * dot(d, d) * 2.2;
      c.rgb *= v;
      c.rgb += (az(vUv * 1000.0) - 0.5) * uGrano;
      c.rgb = mix(c.rgb, c.rgb * vec3(1.03, 1.0, 0.95), 0.6);
      gl_FragColor = c;
    }`
};
let compositor = null, pases = null;
export function fotografiar(renderer, escena, camara, distanciaFoco) {
  const w = renderer.domElement.width, h = renderer.domElement.height;
  if (!compositor) {
    compositor = new EffectComposer(renderer);
    const render = new RenderPass(escena, camara);
    const ao = new GTAOPass(escena, camara, w, h);
    ao.updateGtaoMaterial({ radius: 40, distanceExponent: 1.5, thickness: 6, scale: 1.0, samples: 16 });
    ao.blendIntensity = 1.0;
    const foco = new BokehPass(escena, camara, { focus: 500, aperture: 0.00005, maxblur: 0.007 });
    const term = new ShaderPass(Terminacion);
    compositor.addPass(render); compositor.addPass(ao); compositor.addPass(foco); compositor.addPass(new OutputPass()); compositor.addPass(term);
    pases = { render, ao, foco, term };
  }
  pases.render.camera = camara; pases.ao.camera = camara;
  pases.foco.uniforms.focus.value = distanciaFoco;
  pases.foco.uniforms.aspect.value = camara.aspect;
  compositor.render();
}
