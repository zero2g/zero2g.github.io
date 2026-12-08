---
lang: es
ref: resultados
permalink: /resultados/
title: Resultados
etiqueta: Resultados y principales hallazgos
entradilla: El proyecto EMERGIA ha aportado conocimientos relevantes sobre el comportamiento sísmico de la vivienda social de mediados del siglo XX. Nuestros resultados no solo ponen de relieve vulnerabilidades estructurales críticas, sino que también ofrecen metodologías, herramientas de código abierto y estrategias sostenibles para mitigar estos riesgos y apoyar la regeneración urbana.
---

## Exposición urbana y bases de datos SIG

El proyecto ha construido bases de datos SIG completas y georreferenciadas para varias ciudades andaluzas, con Huelva como ciudad piloto. Estos modelos de exposición a escala urbana integran datos abiertos del Catastro y del Instituto Nacional de Estadística (INE) con información geométrica y estructural muy detallada extraída de los planos originales digitalizados. Incorporan además datos locales de microzonación y perfiles geotécnicos para tener en cuenta las condiciones específicas de cada emplazamiento.

Para abarcar el enorme volumen del parque residencial en grandes áreas metropolitanas como Sevilla y Málaga, el equipo desarrolló scripts automatizados en Python. Esta automatización permite generar de forma sistemática bases de datos de exposición a partir de fuentes abiertas, creando una metodología muy replicable para el análisis de vulnerabilidad urbana a gran escala en toda la región.

## Vulnerabilidad estructural y evaluación del riesgo sísmico

La modelización numérica avanzada de más de 15 edificios representativos —entre ellos bloques lineales, plantas en H y estructuras de fábrica sin armar— ha revelado niveles alarmantes de vulnerabilidad sísmica. Los análisis modales espectrales y dinámicos demuestran que, ante los terremotos de proyecto de la normativa, las tipologías de hormigón armado de esta época tienen una capacidad lateral extremadamente baja, con una probabilidad superior al 60 % de alcanzar el estado límite de «seguridad de vida» y del 10 % de colapso total. De forma similar, las estructuras de fábrica sin armar presentan una probabilidad superior al 50 % de colapso o daño grave.

Los modelos identificaron defectos arquitectónicos recurrentes, como la presencia sistemática de pilares cortos (asociados a forjados sanitarios y escaleras), irregularidades verticales graves que provocan mecanismos de planta débil y la ausencia de juntas estructurales eficaces entre edificios contiguos. Además, los modelos que incorporan la interacción suelo-estructura mediante Plaxis demostraron que los suelos blandos locales amplifican de forma significativa el movimiento sísmico, superando los factores de amplificación que prevén actualmente las normas.

## Avances metodológicos y herramientas de código abierto

Uno de los principales hitos científicos de EMERGIA es la adaptación del método macrosísmico europeo Risk-UE a la realidad constructiva específica de la vivienda social española de 1950 a 1970. Desarrollado en colaboración con la Universidad de Génova, este índice mejorado introduce nuevos modificadores para evaluar características que no cumplen la normativa, como el choque entre edificios y los pilares cortos, lo que permite un cribado rápido y fiable de la vulnerabilidad a escala de barriada.

A escala micro, el proyecto ha desarrollado una herramienta de cálculo de código abierto basada en Python y OpenSees. Esta herramienta automatiza la compleja programación que requiere el análisis dinámico incremental (IDA) en 3D, incorporando rótulas de plasticidad concentrada, efectos de segundo orden y disipación de energía histerética ante registros sísmicos reales. Gracias a su interfaz simplificada, pone simulaciones estructurales no lineales muy avanzadas al alcance de investigadores noveles y profesionales.

## Estrategias de rehabilitación integrada

Ante los enormes costes ambientales y económicos de la demolición, el proyecto puso el foco en la conservación y elaboró un catálogo técnico de soluciones de rehabilitación integral. Este enfoque integra el refuerzo estructural con la mejora de la eficiencia energética para reducir duplicidades en obra y maximizar el beneficio social.

Las estrategias propuestas priorizan intervenciones estructurales poco invasivas —como el confinamiento localizado de pilares críticos, el refuerzo de los nudos viga-pilar y la incorporación de nuevos diafragmas rígidos—, combinadas de forma coordinada con mejoras ambientales pasivas, como la instalación de sistemas de aislamiento térmico por el exterior (SATE), la sustitución de carpinterías y medidas de protección solar. El resultado es una hoja de ruta sostenible para actualizar el parque de viviendas existente.

## Impacto real y proyectos derivados

Las metodologías y los resultados del proyecto EMERGIA han pasado de la investigación académica a la aplicación municipal directa. Las herramientas de diagnóstico urbano del proyecto despertaron un gran interés en las administraciones locales, lo que dio lugar a un proyecto derivado financiado en el municipio de Isla Cristina (programa FECYT I+P 2024).

Este proyecto derivado aplica el enfoque de regeneración integral de EMERGIA a la actualización del Plan de Actuación Municipal. Amplía el marco de análisis original para evaluar no solo la vulnerabilidad sísmica y la obsolescencia de los edificios, sino también el riesgo de inundación por tsunami, la ineficiencia energética y las barreras de accesibilidad. Mediante un proceso de diseño participativo con responsables municipales, protección civil y colegios profesionales, el proyecto contribuye activamente a definir políticas públicas y un planeamiento urbano más resilientes.

<aside class="llamada" markdown="1">
### ¿Quieres saber más?

Si eres investigador, urbanista o profesional interesado en la vulnerabilidad sísmica y la regeneración urbana sostenible, nos encantará ponernos en contacto contigo. Si quieres conocer mejor nuestras metodologías, acceder a nuestras herramientas o explorar posibles colaboraciones académicas o institucionales, no dudes en escribirnos.

<a class="boton" href="{{ '/contacto/' | relative_url }}">Contacta con nosotros</a>
</aside>
