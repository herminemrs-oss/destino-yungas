// Conversión simple del HTML de las páginas a Markdown, para llms-full.txt.
const inline = (s, base) => s
  .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, (_, href, text) => {
    if (href.startsWith('#')) return text;
    return `[${text}](${href.startsWith('/') ? base + href : href})`;
  })
  .replace(/<\/?strong>/g, '**').replace(/<\/?em>/g, '_').replace(/<br>/g, ' · ')
  .replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').trim();

export function toMarkdown(html, base) {
  const row = (tr) => `| ${[...tr.matchAll(/<t[hd]>(.*?)<\/t[hd]>/g)].map((c) => inline(c[1], base)).join(' | ')} |`;
  return html
    .replace(/<foto [^>]*>\n?/g, '')
    .replace(/<figure[\s\S]*?<\/figure>\n?/g, '')
    .replace(/<table>([\s\S]*?)<\/table>/g, (_, t) => {
      const rows = [...t.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => row(m[1]));
      return `\n${rows[0]}\n|${' --- |'.repeat(rows[0].split(' | ').length)}\n${rows.slice(1).join('\n')}\n`;
    })
    .replace(/<ol>([\s\S]*?)<\/ol>/g, (_, l) => { let n = 0; return l.replace(/<li>/g, () => `<li>${++n}. `); })
    .replace(/<li>(?!\d+\. )/g, '- ').replace(/<li>/g, '').replace(/<\/li>/g, '\n')
    .replace(/<h([1-3])[^>]*>/g, (_, n) => `\n${'#'.repeat(n)} `).replace(/<\/h[1-3]>/g, '\n\n')
    .replace(/<dt>(.*?)<\/dt><dd>/g, '- **$1:** ').replace(/<\/dd>/g, '')
    .replace(/<summary>(.*?)<\/summary>/g, '\n### $1\n\n').replace(/<\/p>/g, '\n\n')
    .split('\n').map((l) => inline(l, base)).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}
