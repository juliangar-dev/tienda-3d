const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('las páginas de producto y el sitemap están al día', () => {
  const script = path.join(__dirname, '..', 'herramientas', 'paginas-producto.js');
  assert.doesNotThrow(() => execFileSync(process.execPath, [script, '--verificar'], { stdio: 'pipe' }),
    'Corré: node herramientas/paginas-producto.js');
});
