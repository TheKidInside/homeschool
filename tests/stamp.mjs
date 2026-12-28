// Gives sw.js a version made from the files it saves. node tests/stamp.mjs
import { createHash } from 'node:crypto'; import { readFileSync, writeFileSync } from 'node:fs';
const at = f => new URL('../' + f, import.meta.url), sw = readFileSync(at('sw.js'), 'utf8');
const list = new Function(sw.match(/const FILES = .*;/)[0] + ' return FILES;')(), h = createHash('sha256'); for (const f of list) h.update(readFileSync(at(f === './' ? 'index.html' : f)));
export const files = list, want = 'homeschool-' + h.digest('hex').slice(0, 10), have = sw.match(/const V = '(.*?)'/)[1];
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) { writeFileSync(at('sw.js'), sw.replace(/const V = '.*?'/, `const V = '${want}'`)); console.log(want); }
