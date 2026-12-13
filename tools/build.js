// Builds the single-file game (index.html) and a Node module of the engine (dist/engine.js) for tests.
// Usage: node tools/build.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const engine = read('src/engine/head.js') +
  'const RUBEZH_REAL = ' + read('data/real_maps.json').trim() + ';\n' +
  read('src/engine/map.js') + read('src/engine/game.js');
const ui = ['src/ui/core.js', 'src/ui/menu.js', 'src/ui/meta.js', 'src/ui/boot.js'].map(read).join('\n');

const page = read('src/page.html')
  .replace('<!--ENGINE-->', () => '<script>\n' + engine + '\n</script>')
  .replace('<!--UI-->', () => '<script>\n' + ui + '\n</script>');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/engine.js'), engine);
fs.writeFileSync(path.join(root, 'index.html'), page);
console.log('index.html:', fs.statSync(path.join(root, 'index.html')).size, 'bytes');
