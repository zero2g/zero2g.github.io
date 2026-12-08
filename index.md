---
lang: es
ref: inicio
permalink: /
layout: default
title: Inicio
---
<section class="hero">
  <div class="envoltura">
    <p class="etiqueta">Proyecto {{ site.data.proyecto.codigo }} · {{ site.data.proyecto.institucion.es }}</p>
    <h1>{{ site.data.proyecto.titulo_largo.es }}</h1>
    <p class="entradilla">Investigación científica para la evaluación y mitigación del riesgo sísmico en el parque de vivienda social de Andalucía.</p>
    <p><a class="boton" href="{{ '/proyecto/' | relative_url }}">Ver el proyecto</a></p>
  </div>
</section>

<div class="envoltura texto" markdown="1">

## ¿De qué trata el proyecto?

El proyecto EMERGIA evalúa la vulnerabilidad sísmica de las barriadas de vivienda social construidas en Andalucía entre 1950 y 1975. Levantados antes de la normativa sismorresistente moderna, estos edificios sufren hoy una importante obsolescencia estructural, funcional y social. El objetivo central de la investigación es analizar su comportamiento ante acciones sísmicas y proponer estrategias de rehabilitación integral que combinen la seguridad estructural con la mejora de la eficiencia energética.

## Alcance

La investigación abarca una amplia escala regional, con análisis arquitectónicos y estructurales detallados en ciudades andaluzas clave como Huelva, Sevilla, Málaga, Cádiz, Granada y Ayamonte. La metodología combina la recuperación en archivo y la digitalización de los proyectos originales, el desarrollo de sistemas de información geográfica (SIG) para crear bases de datos de exposición a escala urbana y la modelización numérica 3D avanzada de tipologías edificatorias representativas. Este enfoque integral proporciona herramientas macrosísmicas y analíticas fiables para apoyar la regeneración urbana sostenible y la mitigación del riesgo.

</div>

<section class="envoltura bloque-enlaces">
  <a href="{{ '/proyecto/' | relative_url }}"><strong>Proyecto</strong><span>Antecedentes, objetivos, metodología y fases</span></a>
  <a href="{{ '/publicaciones/' | relative_url }}"><strong>Publicaciones</strong><span>Artículos, TFG/TFM y otros trabajos</span></a>
  <a href="{{ '/resultados/' | relative_url }}"><strong>Resultados</strong><span>Principales hallazgos, herramientas y estrategias de rehabilitación</span></a>
  <a href="{{ '/sobre-nosotros/' | relative_url }}"><strong>Quiénes somos</strong><span>El equipo y nuestros colaboradores</span></a>
</section>
