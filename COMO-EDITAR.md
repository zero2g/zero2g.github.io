# Cómo editar la web

Todo se edita desde GitHub, sin instalar nada. Cada cambio que se guarda en la rama `main` se publica solo en 1–2 minutos en https://zero2g.github.io

Para editar un archivo: ábrelo en GitHub → icono del lápiz (✏️) → cambia el texto → **Commit changes**.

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
---
Resumen breve del artículo en un párrafo.
```

## Añadir o cambiar una persona

En `_personas/` hay un archivo por persona. Para una nueva:

```
---
name: "Nombre Apellido"
group: equipo        # equipo = página Team · colaborador = página Collaborators
team: support        # solo para el equipo: lead (Research team) o support (Support team)
role: "Research Intern"
affiliation: ""      # solo colaboradores: universidad o institución
photo: "/assets/img/personas/nombre-apellido.jpg"
order: 240
---
Biografía en uno o dos párrafos.
```

Las fotos se suben a `assets/img/personas/` (cuadradas, unos 400 × 400 px).

## Datos generales

- **Contacto, financiación y logos**: `_data/proyecto.yml`
- **Menú**: `_data/menu.yml`
- **Textos de las páginas**: `index.md` (inicio), `project.md`, `results.md`, `about-us.md`, `contact.html`

## Diseño

Colores, tipografías y tamaños están en `_sass/_variables.scss`. El resto de estilos, en `assets/css/main.scss`.
