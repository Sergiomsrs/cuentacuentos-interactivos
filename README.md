# El farolillo de los copos cantores

Cuento infantil interactivo desarrollado con React y Vite. La historia sigue a Brisa, Pompón y Pippa en cinco escenas ilustradas sobre la amistad, la colaboración y la celebración.

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

```bash
npm install
npm run dev
```

## Comandos

- `npm run dev`: inicia el servidor de desarrollo.
- `npm run build`: genera la versión estática en `dist/`.
- `npm run preview`: muestra localmente la versión de producción.

Vite está configurado con `base: './'`, por lo que `dist/` puede desplegarse en una carpeta o subcarpeta de un hosting estático.

## Estructura

- `src/data/story.js`: guion, interacciones, duración e imágenes de las cinco escenas.
- `src/components/`: escena, navegación y tarjeta del baile.
- `src/hooks/`: navegación por teclado/hash y pantalla completa.
- `src/App.jsx`: composición principal.
- `src/App.css`: estilos y responsive.
- `public/images/`: ilustraciones locales WebP (`01.webp` a `05.webp`).

Para modificar una escena, edite `src/data/story.js` y conserve el nombre de imagen WebP correspondiente en `public/images/`.
