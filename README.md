# Web del proyecto EMERGIA (EMC21_00255)

Web del proyecto de investigación EMERGIA sobre la vulnerabilidad sísmica de las barriadas de vivienda social de Andalucía (1950–1975), Universidad de Sevilla.

Publicada en **https://zero2g.github.io** con GitHub Pages. Sustituye a la web anterior en WordPress (`institucional.us.es/emc2100255`).

## Cómo está hecha

Web estática generada con [Jekyll](https://jekyllrb.com). El contenido está en archivos de texto (Markdown) y las plantillas se escriben una sola vez.

| Carpeta / archivo | Qué contiene |
|---|---|
| `index.md`, `project.md`, `results.md`, `about-us.md`, `contact.html` | Textos de cada página |
| `_publicaciones/` | Un archivo por publicación (artículos, TFG/TFM y otros) |
| `_personas/` | Un archivo por miembro del equipo o colaborador |
| `_data/proyecto.yml` | Contacto, financiación y logos |
| `_data/menu.yml` | Menú principal |
| `_layouts/`, `_includes/` | Plantillas: cabecera, menú, pie, fichas |
| `_sass/_variables.scss` | Colores, tipografías y tamaños |
| `assets/` | CSS e imágenes |
| `.github/workflows/pages.yml` | Publicación automática |

Para editar contenido, ver **[COMO-EDITAR.md](COMO-EDITAR.md)**.

## Publicación

Al guardar cambios en la rama `main`, GitHub construye y publica la web automáticamente (pestaña **Actions**). En los *pull requests* solo se comprueba que la web se construye sin errores, sin publicarla.

Ajuste necesario una sola vez: **Settings → Pages → Source: GitHub Actions**.

## Probar en local (opcional)

```
gem install bundler jekyll github-pages
jekyll serve --livereload
```

y abrir http://localhost:4000
