# Convierte un 3MF de Bambu Studio en mallas por pieza (posiciones float32) + datos JSON.
import re, sys, json, os, struct
import xml.etree.ElementTree as ET
import numpy as np

carpeta, salida = sys.argv[1], sys.argv[2]
NS = {'m': 'http://schemas.microsoft.com/3dmanufacturing/core/2015/02'}
P = '{http://schemas.microsoft.com/3dmanufacturing/production/2015/06}path'

def matriz(t):
    if not t: return np.eye(4)
    v = [float(x) for x in t.split()]
    M = np.eye(4)
    M[0, :3] = v[0:3]; M[1, :3] = v[3:6]; M[2, :3] = v[6:9]; M[3, :3] = v[9:12]
    return M  # fila: [x y z 1] @ M

cache = {}
def objetos(ruta):
    if ruta in cache: return cache[ruta]
    texto = open(os.path.join(carpeta, ruta.lstrip('/')), encoding='utf-8').read()
    res = {}
    for m in re.finditer(r'<object id="(\d+)"[^>]*>(.*?)</object>', texto, re.S):
        oid, cuerpo = m.group(1), m.group(2)
        if '<mesh>' in cuerpo:
            vs = np.array(re.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', cuerpo), dtype=np.float32)
            ts = np.array(re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"', cuerpo), dtype=np.int64)
            res[oid] = ('malla', vs, ts)
        else:
            comps = []
            for c in re.finditer(r'<component ([^>]*)/>', cuerpo):
                a = dict(re.findall(r'([\w:]+)="([^"]*)"', c.group(1)))
                comps.append((a.get('p:path', ruta), a['objectid'], matriz(a.get('transform'))))
            res[oid] = ('comp', comps)
    cache[ruta] = res
    return res

# Configuración: extrusor por objeto/pieza y piezas negativas
conf = open(os.path.join(carpeta, 'Metadata/model_settings.config'), encoding='utf-8').read()
extrusor_obj, extrusor_pieza, negativas = {}, {}, set()
for m in re.finditer(r'<object id="(\d+)">(.*?)</object>', conf, re.S):
    oid, cuerpo = m.group(1), m.group(2)
    e = re.search(r'<metadata key="extruder" value="(\d+)"/>\s*(?:<metadata[^>]*>\s*)*<part', cuerpo)
    ex = re.search(r'^\s*<metadata key="name"[^>]*/>\s*<metadata key="extruder" value="(\d+)"', cuerpo)
    extrusor_obj[oid] = int(ex.group(1)) if ex else 1
    for p in re.finditer(r'<part id="(\d+)" subtype="(\w+)">(.*?)</part>', cuerpo, re.S):
        if p.group(2) != 'normal_part': negativas.add((oid, p.group(1)))
        pe = re.search(r'<metadata key="extruder" value="(\d+)"', p.group(3))
        if pe: extrusor_pieza[(oid, p.group(1))] = int(pe.group(1))

raiz = '/3D/3dmodel.model'
principal = objetos(raiz)
texto = open(os.path.join(carpeta, '3D/3dmodel.model'), encoding='utf-8').read()
build = re.search(r'<build[^>]*>(.*?)</build>', texto, re.S).group(1)
piezas = []
def juntar(ruta, oid, M, obj_raiz, pieza):
    o = objetos(ruta)[oid]
    if o[0] == 'malla':
        if (obj_raiz, pieza) in negativas: return
        vs, ts = o[1], o[2]
        h = np.hstack([vs, np.ones((len(vs), 1), np.float32)]) @ M
        tri = h[:, :3][ts].reshape(-1, 3).astype(np.float32)
        ex = extrusor_pieza.get((obj_raiz, pieza), extrusor_obj.get(obj_raiz, 1))
        piezas.append({'extrusor': ex, 'pos': tri})
    else:
        for (r, cid, Mc) in o[1]:
            juntar(r, cid, Mc @ M, obj_raiz, cid if pieza is None else pieza)

for it in re.finditer(r'<item ([^>]*)/>', build):
    a = dict(re.findall(r'([\w:]+)="([^"]*)"', it.group(1)))
    juntar(raiz, a['objectid'], matriz(a.get('transform')), a['objectid'], None)

os.makedirs(salida, exist_ok=True)
todo = np.vstack([p['pos'] for p in piezas])
mn, mx = todo.min(0), todo.max(0)
meta = {'min': mn.tolist(), 'max': mx.tolist(), 'piezas': []}
for k, p in enumerate(piezas):
    nombre = 'pieza%d.bin' % k
    p['pos'].tofile(os.path.join(salida, nombre))
    meta['piezas'].append({'archivo': nombre, 'extrusor': p['extrusor'], 'triangulos': len(p['pos']) // 3})
json.dump(meta, open(os.path.join(salida, 'meta.json'), 'w'), indent=1)
print(os.path.basename(salida), 'tamaño mm:', (mx - mn).round(1).tolist(), meta['piezas'])
