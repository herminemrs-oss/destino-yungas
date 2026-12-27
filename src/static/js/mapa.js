// Carga Leaflet solo cuando el mapa está por aparecer en pantalla. Si falla, quedan los enlaces a Google Maps.
const load = (tag, attrs) => new Promise((ok, ko) => {
  document.head.append(Object.assign(document.createElement(tag), attrs, { onload: ok, onerror: ko }));
});
const draw = async (el) => {
  try {
    await Promise.all([
      load('link', { rel: 'stylesheet', href: '/vendor/leaflet/leaflet.css' }),
      load('script', { src: '/vendor/leaflet/leaflet.js' }),
    ]);
    const map = L.map(el, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const pins = JSON.parse(el.dataset.puntos).map((p) => L.marker([p.lat, p.lng], {
      title: p.nombre, alt: p.nombre,
      icon: L.divIcon({ className: 'pin', html: `<span>${p.n}</span>`, iconSize: [30, 30] }),
    }).bindPopup(p.nombre).addTo(map));
    map.fitBounds(L.featureGroup(pins).getBounds().pad(0.2), { maxZoom: 14 });
  } catch { el.remove(); }
};
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { seen.unobserve(e.target); draw(e.target); }
}), { rootMargin: '300px' });
document.querySelectorAll('.mapa').forEach((el) => seen.observe(el));
