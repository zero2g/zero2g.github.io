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
role: "Investigadora en prácticas"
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
- **Textos de las páginas**: en español, `index.md` (inicio), `proyecto.md`, `resultados.md`, `sobre-nosotros.md`, `contacto.html`; en inglés, los equivalentes dentro de `en/`

## Diseño

Colores, tipografías y tamaños están en `_sass/_variables.scss`. El resto de estilos, en `assets/css/main.scss`.
