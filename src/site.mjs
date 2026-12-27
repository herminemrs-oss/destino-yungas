// Configuración general del sitio. El orden de `sections` y de sus páginas es el del menú.
export const site = {
  url: 'https://destinoyungas.com',
  name: 'Destino Yungas',
  tagline: 'Guía de las Yungas de Jujuy',
  lang: 'es-AR',
  sections: [
    { id: 'descubrir', label: 'Descubrir', pages: ['que-son-las-yungas', 'comunidades', 'artesania', 'gastronomia', 'fiestas', 'fauna'] },
    { id: 'lugares', label: 'Lugares', pages: ['parque-nacional-calilegua', 'san-francisco', 'termas-rio-jordan', 'fuente-del-jaguar', 'santa-ana', 'qhapaq-nan', 'caspala', 'el-fuerte', 'las-lancitas', 'ecoportal-de-piedra', 'finca-la-fe'] },
    { id: 'viajar', label: 'Qué hacer', pages: ['actividades', 'itinerarios'] },
    { id: 'organizar', label: 'Organizar', pages: ['mejor-epoca', 'como-llegar', 'alojamiento', 'presupuesto', 'precauciones', 'directorio'] },
  ],
  // Direcciones viejas → nuevas (301)
  moved: { 'artisanat': 'artesania' },
};
