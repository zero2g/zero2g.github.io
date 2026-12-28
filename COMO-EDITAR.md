# Cómo editar la web

Todo se edita desde GitHub, sin instalar nada. Cada cambio que se guarda en la rama `main` se publica solo en 1–2 minutos en https://zero2g.github.io

Para editar un archivo: ábrelo en GitHub → icono del lápiz (✏️) → cambia el texto → **Commit changes**.

## Dos idiomas

La web está en **español** (versión principal, en la raíz) y en **inglés** (carpeta `en/`). El botón **ES / EN** de la cabecera lleva a la misma página en el otro idioma.

- **Páginas**: cada una tiene dos archivos, uno en español en la raíz (`proyecto.md`) y otro en inglés dentro de `en/` (`en/project.md`). Los dos llevan el mismo `ref:` en la cabecera del archivo; así sabe la web que son la misma página. Si cambias un texto, cámbialo en los dos.
- **Personas y publicaciones**: un solo archivo con los dos idiomas dentro (`bio` / `bio_en`, `summary` / `summary_en`, `role` / `role_en`).
- **Menú**: `_data/menu.yml`, con una lista `es:` y otra `en:`.
- **Textos fijos** (botones, avisos): `_data/textos.yml`.

## Añadir una publicación

1. Entra en la carpeta `_publicaciones/` → **Add file → Create new file**.
2. Ponle un nombre como `16-titulo-corto.md` (el número no importa, solo ayuda a ordenarlos).
3. Pega esto y rellénalo:

```
---
title: "Título del artículo"
authors: "Nombre Apellido, Nombre Apellido"
type: paper        # paper = Research Papers · tfg-tfm = TFG/TFM · other = Others
year: 2026
doi: "https://doi.org/10.xxxx/xxxxx"
repositorio: ""    # si no hay DOI: enlace de idUS, p. ej. https://hdl.handle.net/11441/12345
cover: ""          # imagen de portada (opcional), p. ej. /assets/img/publicaciones/16.jpg
order: 160         # posición en la lista (menor = más arriba)
summary: >-
  Resumen en español.
summary_en: >-
  Summary in English.
---
```

## Añadir o cambiar una persona

En `_personas/` hay un archivo por persona. Para una nueva:

```
---
name: "Nombre Apellido"
group: equipo        # equipo = página Team · colaborador = página Collaborators
team: support        # solo para el equipo: lead (Research team) o support (Support team)
role: "Alumna interna"
role_en: "Research Intern"
affiliation: ""      # solo colaboradores: universidad o institución (español)
affiliation_en: ""   # ídem en inglés
photo: "/assets/img/personas/nombre-apellido.jpg"
order: 240
bio: >-
  Biografía en español.
bio_en: >-
  Biography in English.
---
```

Ojo: el texto de `bio`, `bio_en`, `summary` y `summary_en` va en la línea siguiente, con dos espacios delante.

Las fotos se suben a `assets/img/personas/` (cuadradas, unos 400 × 400 px).

## Datos generales

- **Contacto, financiación y logos**: `_data/proyecto.yml`
- **Menú**: `_data/menu.yml`
- **Quiénes somos**: textos de cada apartado e instituciones asociadas en `_data/quienes-somos.yml`; las personas, en `_personas/`.
- **Contacto**: correo, dirección y coordenadas del mapa en `_data/proyecto.yml` → `contacto`.
- **Proyecto**: cada tarjeta del carrusel es un bloque `<article class="diapo">` en `proyecto.md` (y `en/project.md`). Para añadir una, copia un bloque entero y cambia el número, el título y el texto.
- **Textos de las páginas**: en español, `index.md` (inicio), `proyecto.md`, `resultados.md`, `sobre-nosotros.md`, `contacto.html`; en inglés, los equivalentes dentro de `en/`

## Créditos y licencias

La página «Créditos y licencias» (enlace en el pie) sale de `_data/licencias.yml`. Si se añade a la web una librería, una tipografía, un mapa de fondo o una fuente de datos, hay que añadirla ahí; si es una librería o una tipografía, también se descarga el texto de su licencia en `.github/workflows/pages.yml`.

## Diseño

Colores, tipografías y tamaños están en `_sass/_variables.scss`. El resto de estilos, en `assets/css/main.scss`.

## Mapa interactivo (página Mapa / Map)

- **Ciudades**: `_data/ciudades.yml`. Cada ciudad tiene nombre, coordenadas, zoom del visor, foto, descripción (ES/EN) y estado:
  - `completa`: aparece como punto en el mapa, con bocadillo y visor de capas.
  - `parcial`: solo aparece en la lista de la izquierda, como «en elaboración».
- **Foto del bocadillo**: súbela a `assets/img/ciudades/` y pon la ruta en `foto:` (por ejemplo `/assets/img/ciudades/huelva.jpg`). Horizontal o cuadrada, unos 600 px.
- **Geopackage**: súbelo a `assets/gpkg/` con el mismo nombre que el `id` de la ciudad (por ejemplo `assets/gpkg/huelva.gpkg`). Al publicar, cada capa se convierte automáticamente para el visor (en coordenadas WGS84) y el botón «Descargar geopackage» se activa. Mientras no haya geopackage, el visor muestra una capa de demostración con datos ficticios.
- **Geopackage público**: no se sube el geopackage de trabajo del grupo, sino una versión con solo los campos que se publican y nombres en español (77 campos: edificio, índice de vulnerabilidad, modificadores `mod_*` y resultados de daño por escenario `_c7`, `_c8`, `_d7`, `_d8`). Se genera con `python3 .github/scripts/gpkg_publico.py "<gpkg de trabajo>" assets/gpkg/<id>.gpkg` (necesita GDAL). La lista de campos y sus nombres está al principio de ese script.
- **Visor de capas**: al abrir una ciudad, la capa de polígonos con más entidades del geopackage se pinta como capa de edificios y el resto aparecen en «Otras capas». Si la capa tiene los campos del geopackage público (`tipologia_estructural`, `plantas`, `iv_suelo_c`, `dano_medio_d8`…), el panel ofrece los temas del método RISK-UE (tipología, índice de vulnerabilidad, daño medio, probabilidad de colapso por suelo e intensidad, etc.) y la ficha de cada edificio; si no, ofrece un tema por cada campo. Los temas, sus clases y colores están en `assets/js/visor-temas.js`: para añadir uno, copia uno parecido y cambia el campo y las clases.
- Consejo: GitHub no acepta archivos de más de 100 MB, y en la web conviene que cada capa pese pocos MB. Si una capa es muy pesada, simplifica la geometría en QGIS antes de guardarla.
