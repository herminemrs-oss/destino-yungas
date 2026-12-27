import fs from 'node:fs';
import { site } from './site.mjs';

// Dibujos de Lucide (licencia ISC), uno por título de ficha.
const icons = JSON.parse(fs.readFileSync(new URL('./data/iconos.json', import.meta.url), 'utf8'));
const icon = (name) => {
  if (!icons[name]) throw new Error(`iconos.json: falta el icono de "${name}"`);
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
};

// Ficha larga: los seis datos más útiles a la vista, el resto detrás de «Ver más».
const FIRST = ['Temporada', 'Entrada', 'Tiempo total', 'Dificultad', 'Acceso', 'Base más cercana', 'Guía', 'Horario'];
const rank = (row) => (FIRST.indexOf(row.match(/<dt>(.*?)<\/dt>/)[1]) + 1) || 99;
const withMore = (html) => html.replace(/<dl class="ficha">([\s\S]*?)<\/dl>/, (dl, inner) => {
  const rows = inner.match(/<dt>.*?<\/dt><dd>.*?<\/dd>/g);
  if (rows.length < 8) return dl;
  const sorted = rows.toSorted((a, b) => rank(a) - rank(b));
  return `<div class="plegable"><dl class="ficha" id="ficha">\n${sorted.join('\n')}\n</dl><button class="ver-mas" type="button" aria-expanded="false" aria-controls="ficha">Ver más</button></div>`;
});

// Ficha y enlaces: icono, título y dato.
const withIcons = (html) => html
  .replace(/<dt>(.*?)<\/dt>(<dd>.*?<\/dd>)/g, (_, label, dd) => `<div class="dato"><dt>${icon(label)}${label}</dt>${dd}</div>`)
  .replace(/<ul class="enlaces">[\s\S]*?<\/ul>/g, (ul) => ul.replace(/<li><strong>(.*?):<\/strong> /g, (_, t) => `<li class="dato">${icon(t === 'Contacto' ? t : 'enlace')}<strong>${t}</strong>`));

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const pathOf = (slug) => (slug === 'index' ? '/' : `/${slug}.html`);

const link = (p, current) =>
  `<a href="${pathOf(p.slug)}"${p.slug === current ? ' aria-current="page"' : ''}>${esc(p.nav)}</a>`;

const header = (page, pages) => `<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="/">Destino <span>Yungas</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
    <nav id="menu" aria-label="Principal">
${site.sections.map((s) => `      <details name="menu"${s.id === page.section ? ' class="active"' : ''}>
        <summary>${s.label}</summary>
        <div class="submenu">${s.pages.map((slug) => link(pages.get(slug), page.slug)).join('')}</div>
      </details>`).join('\n')}
    </nav>
  </div>
</header>`;

const footer = (page, pages) => `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
${site.sections.map((s) => `      <div><h2>${s.label}</h2><ul>${s.pages.map((slug) => `<li>${link(pages.get(slug), page.slug)}</li>`).join('')}</ul></div>`).join('\n')}
    </div>
    <p>${site.name} · ${site.tagline}${page.note ? ` · ${esc(page.note)}` : ''}</p>
  </div>
</footer>`;

const sectionOf = (page) => site.sections.find((s) => s.id === page.section);

const breadcrumb = (page) => {
  const s = sectionOf(page);
  return s ? `<nav class="breadcrumb" aria-label="Ruta"><a href="/">Inicio</a> › <span>${s.label}</span> › <span aria-current="page">${esc(page.nav)}</span></nav>\n` : '';
};

const related = (page, pages) => `<section class="related">
  <h2>${page.slug === 'index' ? 'Por dónde empezar' : 'Seguí el camino'}</h2>
  <div class="cards">
${page.related.map((slug) => pages.get(slug)).map((p) => `    <a class="card" href="${pathOf(p.slug)}"><h3>${esc(p.nav)}</h3><p>${esc(p.description)}</p></a>`).join('\n')}
  </div>
</section>`;

// Índice de una parte larga.
const withIndex = (html) => {
  const h2 = [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
  if (h2.length < 6) return html;
  return `<details class="indice"><summary>En esta sección</summary><ul>${h2.map(([, id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul></details>
${html}`;
};

// Pestañas: cada <parte nombre="…"> del texto es un panel. Sin JavaScript, los paneles se leen uno debajo del otro.
const withTabs = (html) => {
  const [head, ...parts] = html.split(/^<parte nombre="([^"]+)">\n/m);
  if (!parts.length) return html;
  const tabs = parts.filter((_, i) => i % 2 === 0).map((name, i) => ({ name, id: `parte-${name.toLowerCase()}`, html: parts[i * 2 + 1] }));
  return `${head}<div class="pestanas" role="tablist" aria-label="Secciones">${tabs.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="${t.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t.name}</button>`).join('')}</div>
${tabs.map((t, i) => `<div class="panel${i ? '' : ' activo'}" role="tabpanel" id="${t.id}" aria-labelledby="tab-${t.id}">\n${withIndex(t.html)}</div>`).join('\n')}`;
};

const jsonLd = (page) => {
  const url = site.url + pathOf(page.slug);
  const graph = [];
  if (page.schema === 'WebSite') {
    graph.push({ '@type': 'WebSite', name: site.name, url, description: page.description, inLanguage: site.lang });
  } else if (page.schema) {
    graph.push({ '@type': page.schema, name: page.nav, url, description: page.description, address: { '@type': 'PostalAddress', addressRegion: 'Jujuy', addressCountry: 'AR' }, ...(page.points[0]?.n === 1 && { geo: { '@type': 'GeoCoordinates', latitude: page.points[0].lat, longitude: page.points[0].lng } }) });
  }
  if (page.section) {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${site.url}/` },
      { '@type': 'ListItem', position: 2, name: page.nav, item: url },
    ] });
  }
  const faq = [...page.body.matchAll(/<summary>(.*?)<\/summary>([\s\S]*?)<\/details>/g)];
  if (faq.length) {
    graph.push({ '@type': 'FAQPage', mainEntity: faq.map(([, q, a]) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').trim() },
    })) });
  }
  if (!graph.length) return '';
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
};

export function render(page, pages) {
  const url = site.url + pathOf(page.slug);
  const seo = page.slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta property="og:type" content="${page.slug === 'index' ? 'website' : 'article'}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="es_AR">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}${page.image}">
<meta name="twitter:card" content="summary_large_image">
${jsonLd(page)}`;
  return `<!DOCTYPE html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${seo}
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/brand.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#contenido">Ir al contenido</a>
${header(page, pages)}
<main class="wrap prose" id="contenido">
${/<parte |foto portada/.test(page.body) ? '' : breadcrumb(page)}${withIcons(withMore(withTabs(page.body)))}
${related(page, pages)}
</main>
${footer(page, pages)}
<script src="/js/site.js" defer></script>${page.points.length ? '\n<script src="/js/mapa.js" defer></script>' : ''}
</body>
</html>
`;
}
