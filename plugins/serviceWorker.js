// Vite plugin: emits sw.js with the exact list of built files to precache.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, resolve } from 'node:path';

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

export default function serviceWorker() {
  let root;
  let outDir;
  return {
    name: 'learnloop-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const template = readFileSync(join(root, 'plugins/sw-template.js'), 'utf8');
      const hash = createHash('sha256').update(template);
      const files = walk(outDir)
        .map((path) => ({ path, url: '/' + relative(outDir, path).replaceAll('\\', '/') }))
        // Lesson bodies are deliberately excluded: they are stored only when downloaded.
        .filter(({ url }) => url !== '/sw.js' && !url.startsWith('/content/courses/'))
        // Only the Latin font subsets; other scripts load on demand.
        .filter(({ url }) => !url.endsWith('.woff2') || /-latin-wght/.test(url))
        .sort((a, b) => a.url.localeCompare(b.url));
      for (const file of files) hash.update(file.url).update(readFileSync(file.path));
      const sw = template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE__', JSON.stringify(files.map((file) => file.url)));
      writeFileSync(join(outDir, 'sw.js'), sw);
    },
  };
}
