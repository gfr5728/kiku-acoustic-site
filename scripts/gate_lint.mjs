import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const FORBIDDEN = [
  'domain52', 'domain48', 'domain32', '52维', '52-dim', 'route n2',
  'xc7a', 'jlcpcb', 'lcsc', 'lceda', 'jfe2140', 'opa1612', 'adum3165',
  'usb3300', 'si53307', 'as318', 'pwm3-cpc', '168.29', '850 uv', '850µv',
  '192.168', '/users/ray', '逆向', '拆解', 'mailto:', '<form',
  'type="email"', "type='email'", '联系我们', 'contact us',
];

const SCAN_DIRS = ['src', 'dist'];
const TEXT_EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.js', '.mjs', '.json']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (TEXT_EXTS.has(path.extname(ent.name).toLowerCase())) out.push(full);
  }
  return out;
}

const hits = [];
let filesChecked = 0;

for (const d of SCAN_DIRS) {
  for (const file of walk(path.join(ROOT, d))) {
    filesChecked++;
    const content = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const term of FORBIDDEN) {
      if (content.includes(term.toLowerCase())) {
        hits.push({ file: path.relative(ROOT, file), term });
      }
    }
  }
}

// Check Emil forbidden CSS anti-patterns in src/styles
const cssHits = [];
for (const file of walk(path.join(ROOT, 'src'))) {
  if (!file.endsWith('.css')) continue;
  const raw = fs.readFileSync(file, 'utf8');
  if (/transition\s*:\s*all\b/i.test(raw)) {
    cssHits.push({ file: path.relative(ROOT, file), rule: 'no transition: all' });
  }
  if (/scale\(\s*0\s*\)/i.test(raw)) {
    cssHits.push({ file: path.relative(ROOT, file), rule: 'no scale(0)' });
  }
  if (/ease-in\b(?!-out)/i.test(raw)) {
    cssHits.push({ file: path.relative(ROOT, file), rule: 'no raw ease-in' });
  }
}

const result = {
  filesChecked,
  forbiddenTermHits: hits,
  emilCssHits: cssHits,
  pass: hits.length === 0 && cssHits.length === 0,
};

console.log(JSON.stringify(result, null, 2));
if (!result.pass) process.exit(1);
