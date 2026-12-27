import fs from 'node:fs';

// Puntos GPS y enlaces de cada lugar: src/data/lugares.json
const data = JSON.parse(fs.readFileSync(new URL('./data/lugares.json', import.meta.url), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const gmaps = (p) => `https://www.google.com/maps/search/?api=1&amp;query=${p.lat ? `${p.lat},${p.lng}` : encodeURIComponent(p.buscar)}`;

export const pointsOf = (slug) => (data[slug]?.puntos ?? []).map((p, i) => ({ ...p, n: i + 1 })).filter((p) => p.lat);

// Enlace a Google Maps al final de «Acceso»: el lugar mismo o, si no se conoce su punto, el pueblo de salida.
export function withAccess(html, slug) {
  if (!html.includes('<dt>Acceso</dt>')) return html;
  const { salida, puntos } = data[slug] ?? {};
  const p = salida ?? puntos?.[0];
  if (!p) throw new Error(`lugares.json: falta el punto de ${slug}`);
  const text = salida ? `Ver ${esc(p.nombre)}, punto de partida, en Google Maps` : 'Ver en Google Maps';
  return html.replace(/(<dt>Acceso<\/dt><dd>.*?)<\/dd>/, `$1<br><a href="${gmaps(p)}" rel="noopener">${text}</a></dd>`);
}

export function map(slug) {
  const points = data[slug]?.puntos;
  if (!points?.length) throw new Error(`lugares.json: faltan los puntos de ${slug}`);
  for (const p of points) if (!(p.lat && p.lng) && !p.buscar) throw new Error(`lugares.json: ${slug}, "${p.nombre}" sin coordenadas`);
  const located = pointsOf(slug).map(({ n, nombre, lat, lng }) => ({ n, nombre, lat, lng }));
  const canvas = located.length ? `<div class="mapa" data-puntos="${esc(JSON.stringify(located))}" role="region" aria-label="Mapa"></div>\n` : '';
  return `${canvas}<ol class="puntos">
${points.map((p) => `<li><a href="${gmaps(p)}" rel="noopener">${esc(p.nombre)}</a>${p.lat ? ` <span class="meta">${p.lat}, ${p.lng}</span>` : ''}${p.nota ? `<br><span class="meta">${esc(p.nota)}</span>` : ''}</li>`).join('\n')}
</ol>`;
}

export function links(slug) {
  const items = data[slug]?.enlaces;
  if (!items?.length) throw new Error(`lugares.json: faltan los enlaces de ${slug}`);
  return `<ul class="enlaces">
${items.map((l) => `<li><strong>${esc(l.tipo)}:</strong> ${l.url ? `<a href="${esc(l.url)}" rel="noopener">${esc(l.nombre)}</a>` : esc(l.nombre)}</li>`).join('\n')}
</ul>`;
}
