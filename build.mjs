// Genera el sitio en dist/. Sin dependencias: `node build.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { site } from './src/site.mjs';
import { directory, linkContacts } from './src/contacts.mjs';
import { map, links, pointsOf, withAccess } from './src/places.mjs';
import { toMarkdown } from './src/markdown.mjs';
import { render, pathOf, esc } from './src/layout.mjs';

const root = import.meta.dirname;
const PAGES = path.join(root, 'src/pages');
const STATIC = path.join(root, 'src/static');
const DIST = path.join(root, 'dist');
const errors = [];
const missingPhotos = [];

function photoFile(name) {
  return ['webp', 'jpg', 'jpeg', 'png'].map((ext) => `/fotos/${name}.${ext}`)
    .find((p) => fs.existsSync(path.join(STATIC, p)));
}

const caption = ({ clase, texto, credito }) => {
  const text = [clase.includes('portada') ? '' : texto, credito && `Foto: ${credito}`].filter(Boolean).join(' · ');
  return text && `<figcaption>${text}</figcaption>`;
};

// <foto nombre="x" clase="foto wide" texto="…" credito="…"> → <figure>, o nada si la foto todavía no está.
function expandPhotos(page) {
  page.body = page.body.replace(/^[ \t]*<foto ([^>]*)>\n?/gm, (_, raw) => {
    const a = Object.fromEntries([...raw.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
    const src = photoFile(a.nombre);
    if (!src) {
      missingPhotos.push(`${a.nombre}: ${a.texto}`);
      return '';
    }
    const first = !page.image;
    page.image ??= src;
    return `<figure class="${a.clase}"><img src="${src}" alt="${a.texto}"${first ? '' : ' loading="lazy"'}>${caption(a)}</figure>\n`;
  });
  page.image ??= '/img/og.png';
}

const slugify = (t) => t.replace(/<[^>]+>/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function readPage(file) {
  const slug = path.basename(file, '.html');
  const m = fs.readFileSync(path.join(PAGES, file), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: falta el encabezado ---`);
  const page = { slug, body: m[2].trim() };
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    page[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ['title', 'description', 'nav']) if (!page[key]) errors.push(`${file}: falta "${key}"`);
  page.body = page.body.replace(/^<directorio lugar="([\w-]+)"(?: tipo="(\w+)")?>$/gm, (_, place, type) => directory(place, type));
  if (page.body.includes('<directorio')) errors.push(`${file}: etiqueta <directorio> mal escrita`);
  page.body = page.body.replace(/^<mapa>$/m, () => map(slug)).replace(/^<enlaces>$/m, () => links(slug));
  page.body = withAccess(page.body, slug);
  page.points = pointsOf(slug);
  page.body = linkContacts(page.body);
  page.body = page.body.replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="${slugify(t)}">${t}</h2>`);
  page.related = (page.related ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  page.body = page.body.replace(/href="([\w-]+)\.html(#[^"]*)?"/g, (_, s, hash = '') => `href="${pathOf(s)}${hash}"`);
  return page;
}

const pages = new Map(fs.readdirSync(PAGES).filter((f) => f.endsWith('.html')).map(readPage).map((p) => [p.slug, p]));

// Coherencia entre páginas, menú y enlaces.
const inMenu = new Map(site.sections.flatMap((s) => s.pages.map((slug) => [slug, s.id])));
for (const slug of inMenu.keys()) if (!pages.has(slug)) errors.push(`site.mjs: "${slug}" no existe`);
for (const p of pages.values()) {
  if (!['index', '404'].includes(p.slug) && inMenu.get(p.slug) !== p.section) errors.push(`${p.slug}: no está en la sección "${p.section}" del menú`);
  for (const r of p.related) if (!pages.has(r)) errors.push(`${p.slug}: related "${r}" no existe`);
  for (const [, s] of p.body.matchAll(/href="\/([\w-]+)\.html/g)) if (!pages.has(s)) errors.push(`${p.slug}: enlace roto a ${s}.html`);
  for (const [, s, id] of p.body.matchAll(/href="(?:\/([\w-]+)\.html)?#([\w-]+)"/g)) {
    if (!(s ? pages.get(s) : p)?.body.includes(`id="${id}"`)) errors.push(`${p.slug}: ancla inexistente ${s ?? ''}#${id}`);
  }
}
if (errors.length) {
  console.error(`Errores:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(STATIC, DIST, { recursive: true, filter: (f) => path.basename(f) !== '.gitkeep' });
const write = (name, content) => fs.writeFileSync(path.join(DIST, name), content);

for (const p of pages.values()) expandPhotos(p);
for (const p of pages.values()) write(`${p.slug}.html`, render(p, pages));

const listed = [pages.get('index'), ...[...inMenu.keys()].map((s) => pages.get(s))];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${esc(site.url + pathOf(p.slug))}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
write('llms.txt', `${fs.readFileSync(path.join(root, 'src/llms-intro.txt'), 'utf8').trim()}

## Páginas
${listed.map((p) => `- [${p.nav}](${site.url}${pathOf(p.slug)}): ${p.description}`).join('\n')}
`);
write('llms-full.txt', `# ${site.name}: guía completa\n\n${listed.map((p) => `<!-- ${site.url}${pathOf(p.slug)} -->\n${toMarkdown(p.body, site.url)}${p.note ? `\n\n${p.note}` : ''}`).join('\n\n---\n\n')}\n`);
write('_redirects', [
  `https://destinoyungas.com.ar/* ${site.url}/:splat 301!`,
  `https://www.destinoyungas.com.ar/* ${site.url}/:splat 301!`,
  ...Object.entries(site.moved).flatMap(([from, to]) => [`/${from}.html /${to}.html 301`, `/${from} /${to}.html 301`]),
  ...listed.slice(1).map((p) => `/${p.slug} /${p.slug}.html 200`),
].join('\n') + '\n');

console.log(`${pages.size} páginas generadas en dist/`);
if (missingPhotos.length) console.log(`Fotos pendientes (${missingPhotos.length}), en src/static/fotos/:\n- ${missingPhotos.join('\n- ')}`);
