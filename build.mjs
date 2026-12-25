// Puts src and fonts into one file, index.html. Run: node build.mjs
import { readFileSync as read, writeFileSync as write } from 'node:fs';
const at = p => new URL(p, import.meta.url), src = f => read(at('src/' + f), 'utf8');
const fonts = [['Protest Strike', 'protest-strike-latin-400', 400], ['Familjen Grotesk', 'familjen-grotesk-latin-500', 500], ['Familjen Grotesk', 'familjen-grotesk-latin-600', 600], ['Commit Mono', 'commit-mono-latin-400', 400]]
  .map(([name, file, w]) => `@font-face{font-family:"${name}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${read(at(`fonts/${file}.woff2`)).toString('base64')}) format("woff2")}`).join('\n');
const js = ['scenes', 'art', 'daily', 'plan', 'stand', 'music', 'app'].map(f => src(f + '.js')).join('\n');
write(at('index.html'), src('page.html').replace('/*FONTS*/', () => fonts).replace('/*JS*/', () => js));
