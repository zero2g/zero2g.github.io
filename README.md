# Web del proyecto EMERGIA (EMC21_00255)

Web del proyecto de investigación EMERGIA sobre la vulnerabilidad sísmica de las barriadas de vivienda social de Andalucía (1950–1975), Universidad de Sevilla.

Publicada en **https://zero2g.github.io** con GitHub Pages. Sustituye a la web anterior en WordPress (`institucional.us.es/emc2100255`).

## Cómo está hecha

Web estática generada con [Jekyll](https://jekyllrb.com). El contenido está en archivos de texto (Markdown) y las plantillas se escriben una sola vez.

| Carpeta / archivo | Qué contiene |
|---|---|
| `index.md`, `proyecto.md`, `resultados.md`, `sobre-nosotros.md`, `contacto.html`… | Páginas en español (versión principal) |
| `en/` | Las mismas páginas en inglés |
| `_data/textos.yml` | Textos fijos de las plantillas en los dos idiomas |
| `_publicaciones/` | Un archivo por publicación (artículos, TFG/TFM y otros), con resumen en los dos idiomas |
| `_personas/` | Un archivo por miembro del equipo o colaborador, con biografía en los dos idiomas |
| `_data/proyecto.yml` | Contacto, financiación y logos |
| `_data/menu.yml` | Menú principal (español e inglés) |
| `_data/ciudades.yml` | Ciudades del mapa interactivo |
| `assets/gpkg/` | Geopackages de cada ciudad (se convierten a GeoJSON al publicar con `.github/scripts/gpkg_a_geojson.py`) |
| `_layouts/`, `_includes/` | Plantillas: cabecera, menú, pie, fichas |
| `_sass/_variables.scss` | Paleta, tipografías y tamaños (guía de estilo de zero2g en Figma) |
| `assets/` | CSS e imágenes |
| `.github/workflows/pages.yml` | Publicación automática |

Para editar contenido, ver **[COMO-EDITAR.md](COMO-EDITAR.md)**.

## Guía de estilo

Paleta y tipografías tomadas de la guía de estilo de zero2g en Figma:

- **Colores**: naranja `#ff7502`, azul `#1900ab`, azul claro `#6cb0ff` y fondo `#f8f8f8`.
- **Tipografías**: Tiny5 (logotipo), Space Grotesk Bold (títulos) y Montserrat (texto).

Las tipografías no se guardan en el repositorio: se descargan de Fontsource al publicar (ver `.github/workflows/pages.yml`) y se sirven desde la propia web.

## Publicación

Al guardar cambios en la rama `main`, GitHub construye y publica la web automáticamente (pestaña **Actions**). En los *pull requests* solo se comprueba que la web se construye sin errores, sin publicarla.

Ajuste necesario una sola vez: **Settings → Pages → Source: GitHub Actions**.

## Probar en local (opcional)

```
gem install bundler jekyll github-pages
jekyll serve --livereload
```

y abrir http://localhost:4000
