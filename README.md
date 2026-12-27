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
