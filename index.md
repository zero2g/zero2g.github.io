---
layout: default
title: Home
---
<section class="hero">
  <div class="envoltura">
    <p class="etiqueta">{{ site.data.proyecto.codigo }} project · {{ site.data.proyecto.institucion }}</p>
    <h1>{{ site.data.proyecto.titulo_largo }}</h1>
    <p class="entradilla">Scientific research for the assessment and mitigation of seismic risk in the social housing stock of Andalusia.</p>
    <p><a class="boton" href="{{ '/project/' | relative_url }}">Show project</a></p>
  </div>
</section>

<div class="envoltura texto" markdown="1">

## What is the project about?

The EMERGIA project evaluates the seismic vulnerability of social housing neighborhoods constructed in Andalusia between 1950 and 1975. Built prior to modern seismic design regulations, these structures currently face significant structural, functional, and social obsolescence. The core objective of this research is to analyze their behavior under seismic loads and propose holistic rehabilitation strategies that integrate structural safety with energy efficiency improvements.

## Scope

The research encompasses a broad regional scale, conducting detailed architectural and structural analyses across key Andalusian cities, including Huelva, Seville, Málaga, Cádiz, Granada, and Ayamonte. The methodology combines the archival recovery and digitization of original project documents, the development of Geographic Information Systems (GIS) to create urban-scale exposure databases, and advanced 3D numerical modeling of representative building typologies. This comprehensive approach delivers reliable macroseismic and analytical tools to support sustainable urban regeneration and risk mitigation.

</div>

<section class="envoltura bloque-enlaces">
  <a href="{{ '/project/' | relative_url }}"><strong>Project</strong><span>Background, goals, methodology and phases</span></a>
  <a href="{{ '/publications/' | relative_url }}"><strong>Publications</strong><span>Research papers, TFG/TFM and other outputs</span></a>
  <a href="{{ '/results/' | relative_url }}"><strong>Results</strong><span>Key findings, tools and rehabilitation strategies</span></a>
  <a href="{{ '/about-us/' | relative_url }}"><strong>About us</strong><span>The team and our collaborators</span></a>
</section>
