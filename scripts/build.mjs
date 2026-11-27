import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const outputPath = resolve(root, 'index.html');

// Bundle the course's static named imports as scoped scripts for file://.
function bundle(entry) {
  const modules = new Map();
  const visiting = new Set();
  const importLine = /^import \{ ([^\n}]+) \} from "([^"\n]+)";$/gm;
  const exportLine = /^export \{ ([^\n}]+) \};$/m;

  function visit(path) {
    const name = relative(root, path).split(sep).join('/');
    if (modules.has(path)) return modules.get(path).index;
    if (visiting.has(path)) throw new Error('Циклический импорт в ' + name);
    visiting.add(path);

    const source = readFileSync(path, 'utf8');
    const body = source.replace(importLine, (_, names, dependency) => {
      if (!dependency.startsWith('./') && !dependency.startsWith('../')) {
        throw new Error('Нужен относительный импорт в ' + name);
      }
      const index = visit(resolve(dirname(path), dependency));
      return 'const { ' + names.replace(/\s+as\s+/g, ': ') + ' } = modules[' + index + '];';
    }).replace(exportLine, (_, names) => 'return { ' + names.replace(/(\w+) as (\w+)/g, '$2: $1') + ' };');
    const index = modules.size;
    modules.set(path, { index, script: '// ' + name + '\nmodules[' + index + '] = (() => {\n' + body + '})();' });
    visiting.delete(path);
    return index;
  }

  visit(entry);
  const code = '(() => {\n"use strict";\nconst modules = [];\n\n' +
    [...modules.values()].map(module => module.script).join('\n\n') + '\n})();';
  new Script(code, { filename: 'index.html (inline script)' });
  return code;
}

function renderIndex() {
  const template = readFileSync(resolve(root, 'src/index.template.html'), 'utf8');
  const css = readFileSync(resolve(root, 'src/styles.css'), 'utf8');
  const js = bundle(resolve(root, 'src/app.js'));
  if (/<\/style\b/i.test(css) || /<\/script\b/i.test(js)) {
    throw new Error('Исходник содержит закрывающий HTML-тег внутри CSS или JavaScript');
  }
  return '<!-- Сборка из src/. Команда: npm run build. -->\n' + template
    .replace('<!-- COURSE_CSS -->', () => '<style>\n' + css + '</style>')
    .replace('<!-- COURSE_JS -->', () => '<script>\n' + js + '\n</script>');
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? '')).href) {
  writeFileSync(outputPath, renderIndex());
  console.log('Собран index.html');
}

export { outputPath, renderIndex };
