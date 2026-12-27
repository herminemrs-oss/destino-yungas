import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(new URL('./data/directorio.json', import.meta.url), 'utf8'));
const GROUPS = { hospedajes: 'Hospedajes', bordado: 'Talleres de bordado', guias: 'Guías' };

// 5493886578465 → +54 9 3886 57-8465
const phone = (n) => n.replace(/^54(9)(\d{4})(\d{2})(\d{4})$/, '+54 $1 $2 $3-$4');

const item = (c) => `<li><strong>${c.nombre}</strong>${[
  c.detalle,
  c.whatsapp && phone(c.whatsapp),
  c.instagram && `@${c.instagram}`,
].filter(Boolean).map((x) => ` · ${x}`).join('')}</li>`;

const list = (items) => `<ul class="contactos">\n${items.map(item).join('\n')}\n</ul>`;

export function directory(place, type) {
  const d = data[place];
  if (!d || (type && !d[type])) throw new Error(`directorio.json: falta ${place} ${type ?? ''}`);
  if (type) return list(d[type]);
  const parts = [`<h2 id="${place}">${d.nombre}</h2>`];
  if (d.fuente) parts.push(`<p class="meta">${d.fuente}</p>`);
  if (d.turismo) parts.push(`<h3>Información turística</h3>\n${list([d.turismo])}`);
  for (const [key, label] of Object.entries(GROUPS)) if (d[key]) parts.push(`<h3>${label}</h3>\n${list(d[key])}`);
  return parts.join('\n');
}

const SITES = ['finca-lafe.com', 'ecoportaldepiedra.com', 'terra-altiplano.com', 'leerdelviaje.com', 'centraldepasajes.com'];
const URLS = {
  'leerdelviaje.com': 'https://leerdelviaje.com/2024/07/11/yungas-jujuy-guia/',
  'centraldepasajes.com': 'https://www.centraldepasajes.com.ar/',
};
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;

// Convierte teléfonos, @usuarios y sitios en enlaces, solo en el texto que no está ya dentro de uno.
export function linkContacts(html) {
  let inLink = 0;
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (/^<a[\s>]/.test(part)) inLink++;
      else if (part === '</a>') inLink--;
      return part;
    }
    if (inLink) return part;
    return part
      .replace(/\+54 (?:9 )?\d{4} \d{2}-\d{4}/g, (m) => a(`https://wa.me/${m.replace(/\D/g, '')}`, m))
      .replace(/(^|[\s(])@([\w.]*\w)/g, (_, pre, u) => pre + a(`https://www.instagram.com/${u}/`, `@${u}`))
      .replace(/Transporte Nahuel/g, (m) => a('https://www.facebook.com/p/Transporte-Nahuel-100077907655209/', m))
      .replace(new RegExp(`(?<![\\w./])(${SITES.map((s) => s.replace('.', '\\.')).join('|')})`, 'g'), (m) => a(URLS[m] ?? `https://${m}`, m));
  }).join('');
}
