# Destino Yungas

Guía de las Yungas de Jujuy: https://destinoyungas.com

Sitio estático generado por `build.mjs` (Node, sin dependencias). No editar `dist/`: se regenera en cada publicación.

```
src/site.mjs        dominio, menú y direcciones viejas
src/layout.mjs      encabezado, pie, SEO (comunes a todas las páginas)
src/pages/          una página = un archivo
src/static/         CSS, JS, imágenes, fotos
src/data/directorio.json   contactos (hospedajes, guías, turismo)
build.mjs           genera dist/, sitemap, robots, llms.txt y redirecciones
```

## Ver en local

`npm start`, y abrir http://localhost:8080

## Agregar una página

1. Crear `src/pages/mi-pagina.html` con su encabezado (`title`, `description`, `nav`, `section`, `related`).
2. Sumarla al menú en `src/site.mjs`.

El build falla si hay un enlace roto o una página fuera del menú.

## Contactos

Se editan una sola vez en `src/data/directorio.json`. En una página, `<directorio lugar="santa-ana" tipo="guias">` inserta la lista. Sin `tipo`, el lugar completo.
Los teléfonos `+54 9 …`, los `@usuarios` y los sitios citados se convierten solos en enlaces.

El build también genera `llms.txt` y `llms-full.txt` (toda la guía en texto, para asistentes de IA).

## Agregar una foto

En la página: `<foto nombre="santa-ana-1" clase="foto wide" texto="Amanecer sobre las nubes" credito="Nombre">`.
Después, guardar la imagen como `src/static/fotos/santa-ana-1.webp` (o jpg). Mientras el archivo no exista, la foto no se muestra y el build la lista como pendiente.

## Publicar

Netlify ejecuta el build y publica `dist/` (ver `netlify.toml`).

## Modelo de página de lugar

Orden: foto de portada (`clase="foto portada"`), título, ubicación, submenú y cuatro secciones seguidas. Cada sección empieza con `<parte nombre="…">`, solo en su línea:

- **Resumen:** bajada, ficha (Temporada, Entrada, Tiempo total, Dificultad, Acceso, Base más cercana; sin contacto) y ¿Es para mí?
- **Cómo llegar:** mapa, ruta y transporte.
- **Detalles:** la visita, Dormir y comer, Consejos y Preguntas frecuentes.
- **Contactos:** contacto y enlaces, y guías. Los hospedajes van en la página del pueblo base.

Las partes sin contenido se omiten. El submenú queda fijo arriba y lleva directo a cada sección (`#resumen`, `#como-llegar`, `#detalles`, `#contactos`).

- `<mapa>` y `<enlaces>`, solos en su línea, toman los puntos GPS y los enlaces de `src/data/lugares.json`.
- Un punto lleva `lat` y `lng`; si todavía no se conocen, `buscar` genera un enlace de búsqueda en Google Maps y el punto no aparece en el mapa. El primer punto es el lugar mismo (se usa en los datos estructurados).
- La ficha agrega sola, en «Acceso», el enlace a Google Maps del primer punto. Si no se conoce el punto del lugar, `salida` indica el pueblo de partida.
- El mapa usa Leaflet (`src/static/vendor/leaflet`) y OpenStreetMap, sin clave. Coordenadas © colaboradores de OpenStreetMap.
- Una ficha de ocho datos o más muestra seis y el botón «Ver más» (orden en `src/layout.mjs`). Cada título de ficha necesita su icono en `src/data/iconos.json`.
- «En esta sección» se genera solo en las secciones con seis títulos o más.
