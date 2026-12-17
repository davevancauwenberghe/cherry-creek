// Checks the built pages for two mistakes that are easy to miss in review.
// Run after `npm run build`.
//
// 1. A word glued to an inline element, as in "with a<strong>golden shovel</strong>",
//    which renders as "agolden shovel".
// 2. An inline script. The Content Security Policy only allows scripts served
//    as files, so an inline one would silently stop working on the live site.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/client/', import.meta.url));

async function htmlFiles(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await htmlFiles(path)));
    else if (entry.name.endsWith('.html')) found.push(path);
  }
  return found;
}

// A letter directly before an opening <strong>/<a>/<code>, or a letter or
// digit directly after its closing tag.
const GLUED =
  /[A-Za-z,](?:<(?:strong|a|code)\b[^>]*>)[A-Za-z0-9/€]|[A-Za-z0-9](?:<\/(?:strong|a|code)>)[A-Za-z0-9€]/g;

// A <script> with no src. JSON data blocks (structured data) are not run, so
// the policy does not apply to them.
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const isDataBlock = (attributes) => /type="application\/(ld\+)?json"/.test(attributes);

let glued = 0;
let inline = 0;
for (const file of await htmlFiles(dist)) {
  const raw = await readFile(file, 'utf8');
  const name = relative(dist, file);

  for (const [, attributes] of raw.matchAll(SCRIPT)) {
    if (/\bsrc=/.test(attributes) || isDataBlock(attributes)) continue;
    inline++;
    console.error(`${name}: inline <script${attributes}> would be blocked by the CSP.`);
  }

  const html = raw.replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  for (const match of html.matchAll(GLUED)) {
    glued++;
    const context = html
      .slice(Math.max(0, match.index - 40), match.index + match[0].length + 30)
      .replace(/<[^>]+>/g, '¦')
      .replace(/\s+/g, ' ');
    console.error(`${name}: …${context}…`);
  }
}

if (glued > 0) {
  console.error(
    `\n${glued} place(s) where text is glued to an inline element. Add {' '} in the source.`,
  );
}
if (inline > 0) {
  console.error(
    `\n${inline} inline script(s). Move the code into src/scripts/ and import it from a <script> tag.`,
  );
}
if (glued + inline > 0) process.exit(1);
console.log('Built HTML: no glued text, no inline scripts.');
