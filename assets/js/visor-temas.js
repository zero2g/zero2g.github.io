/* ==================================================================
   Temas del visor de capas (zero2g)
   Qué se puede colorear en el visor y con qué clases, con los nombres de
   campo del geopackage público (.github/scripts/gpkg_publico.py), que
   salen de las capas de trabajo del grupo (método RISK-UE LM1, guías de QGIS).

   Cada tema:
     id      identificador corto
     t       título { es, en }
     nota    explicación que aparece bajo el selector { es, en }
     campo   nombre del campo en el geopackage. Si contiene {s} o {i}, se
             sustituyen por el suelo (c / d) y la intensidad (7 / 8) elegidos.
     tipo    'cat' (categorías) o 'num' (intervalos)
     clases  cat: [valor, { es, en }, color]   num: [máximo incluido, { es, en }, color]
     norm    (opcional) función que limpia el valor antes de clasificarlo
             (mayúsculas, sinónimos como LIN / LINEAL…)

   Un tema solo aparece si su campo existe en la capa. Para añadir un tema,
   copia uno parecido y cambia el campo y las clases.
   ================================================================== */
(function () {
  'use strict';
  var INF = Infinity;
  var up = function (v) { return v == null || v === '' ? null : String(v).trim().toUpperCase(); };
  var x = function (es, en) { return { es: es, en: en || es }; };

  // Rampas de color
  var VULN = ['#fde68a', '#fcbf49', '#f77f00', '#e04e1b', '#b5121b', '#6a040f'];
  var DANO = ['#2e9e6a', '#a7c957', '#f2c14e', '#f08c3a', '#d03b2e', '#7a0c1e'];
  var SEQ = ['#ffe28a', '#fdb863', '#f98e52', '#e8603c', '#c9373c', '#a3245a', '#5b2d91'];

  var TEMAS = [
    { id: 'tipologia', grupo: 'edificio', campo: 'tipologia_estructural', tipo: 'cat', norm: up,
      t: x('Tipología estructural', 'Structural type'),
      nota: x('Sistema estructural del edificio (campo ESTRUCTURA). Fija el índice de vulnerabilidad base.',
              'Structural system of the building (ESTRUCTURA field). It sets the base vulnerability index.'),
      clases: [
        ['RC', x('Hormigón armado (RC)', 'Reinforced concrete (RC)'), '#3a7fd4'],
        ['URM', x('Fábrica no reforzada (URM)', 'Unreinforced masonry (URM)'), '#e8833a'],
        ['MIXTA', x('Mixta', 'Mixed'), '#8a5cc2'],
        ['ACERO', x('Acero', 'Steel'), '#2e9e6a'],
        ['DESCONOCIDO', x('Desconocido', 'Unknown'), '#a3a7ad']] },

    { id: 'iv', grupo: 'riesgo', campo: 'iv_suelo_{s}', tipo: 'num', suelo: true,
      t: x('Índice de vulnerabilidad (IV)', 'Vulnerability index (VI)'),
      nota: x('IV = IV base + modificadores (combinación SRSS). Varía entre 0 y 1: cuanto más alto, más vulnerable. Depende del tipo de suelo.',
              'VI = base VI + modifiers (SRSS combination). It ranges from 0 to 1: the higher, the more vulnerable. It depends on the soil type.'),
      clases: [
        [0.60, x('Hasta 0,60', 'Up to 0.60'), VULN[0]],
        [0.65, x('0,60–0,65', '0.60–0.65'), VULN[1]],
        [0.70, x('0,65–0,70', '0.65–0.70'), VULN[2]],
        [0.75, x('0,70–0,75', '0.70–0.75'), VULN[3]],
        [0.80, x('0,75–0,80', '0.75–0.80'), VULN[4]],
        [INF, x('Más de 0,80', 'Over 0.80'), VULN[5]]] },

    { id: 'dano', grupo: 'riesgo', campo: 'dano_medio_{s}{i}', tipo: 'num', suelo: true, intensidad: true,
      t: x('Daño medio esperado (μD)', 'Expected mean damage (μD)'),
      nota: x('μD = 2,5 + tanh[(I + 6,25·IV − 13,1) / 2,3]. Va de 0 (sin daño) a 5 (destrucción); las clases siguen los grados de daño de la EMS-98.',
              'μD = 2.5 + tanh[(I + 6.25·VI − 13.1) / 2.3]. It goes from 0 (no damage) to 5 (destruction); classes follow the EMS-98 damage grades.'),
      clases: [
        [0.5, x('Menos de 0,5 · sin daño', 'Below 0.5 · no damage'), DANO[0]],
        [1.5, x('0,5–1,5 · leve (D1)', '0.5–1.5 · slight (D1)'), DANO[1]],
        [2.5, x('1,5–2,5 · moderado (D2)', '1.5–2.5 · moderate (D2)'), DANO[2]],
        [3.5, x('2,5–3,5 · grave (D3)', '2.5–3.5 · heavy (D3)'), DANO[3]],
        [4.5, x('3,5–4,5 · muy grave (D4)', '3.5–4.5 · very heavy (D4)'), DANO[4]],
        [INF, x('Más de 4,5 · destrucción (D5)', 'Over 4.5 · destruction (D5)'), DANO[5]]] },

    { id: 'colapso', grupo: 'riesgo', campo: 'prob_d5_{s}{i}', tipo: 'num', suelo: true, intensidad: true,
      t: x('Probabilidad de colapso (D5)', 'Probability of collapse (D5)'),
      nota: x('Probabilidad de alcanzar el grado de daño 5 de la EMS-98, obtenida de μD con la distribución binomial.',
              'Probability of reaching EMS-98 damage grade 5, obtained from μD with the binomial distribution.'),
      clases: [
        [0.001, x('Menos del 0,1 %', 'Below 0.1 %'), VULN[0]],
        [0.005, x('0,1–0,5 %', '0.1–0.5 %'), VULN[1]],
        [0.01, x('0,5–1 %', '0.5–1 %'), VULN[2]],
        [0.02, x('1–2 %', '1–2 %'), VULN[3]],
        [0.05, x('2–5 %', '2–5 %'), VULN[4]],
        [INF, x('Más del 5 %', 'Over 5 %'), VULN[5]]] },

    { id: 'inhabitables', grupo: 'riesgo', campo: 'viv_inhabitables_{s}{i}', tipo: 'num', suelo: true, intensidad: true,
      t: x('Viviendas inhabitables esperadas', 'Expected unusable dwellings'),
      nota: x('Número esperado de viviendas del edificio que quedarían inhabitables (categoría operativa del método, a partir de las probabilidades de daño).',
              'Expected number of dwellings in the building that would become unusable (operational category of the method, from the damage probabilities).'),
      clases: [
        [1, x('Menos de 1', 'Below 1'), VULN[0]],
        [2, x('1–2', '1–2'), VULN[1]],
        [5, x('2–5', '2–5'), VULN[2]],
        [10, x('5–10', '5–10'), VULN[3]],
        [20, x('10–20', '10–20'), VULN[4]],
        [INF, x('Más de 20', 'Over 20'), VULN[5]]] },

    { id: 'plantas', grupo: 'edificio', campo: 'plantas', tipo: 'num',
      t: x('Número de plantas', 'Number of storeys'),
      nota: x('Plantas sobre rasante (campo PISOS). Si hay distintas alturas, la máxima.',
              'Storeys above ground (PISOS field). If heights differ, the highest.'),
      clases: [
        [1, x('1 planta', '1 storey'), SEQ[0]], [2, x('2 plantas', '2 storeys'), SEQ[1]],
        [3, x('3 plantas', '3 storeys'), SEQ[2]], [4, x('4 plantas', '4 storeys'), SEQ[3]],
        [5, x('5 plantas', '5 storeys'), SEQ[4]], [10, x('6–10 plantas', '6–10 storeys'), SEQ[5]],
        [INF, x('11 o más plantas', '11 or more storeys'), SEQ[6]]] },

    { id: 'anio', grupo: 'edificio', campo: 'anio_construccion', tipo: 'num',
      t: x('Año de construcción', 'Year of construction'),
      nota: x('Año de construcción (campo AÑO CONST, del Catastro). Los cortes siguen las normas sísmicas españolas: MV-101 (1962), PGS-1 (1968), PDS-1 (1974), NCSE-94 y NCSE-02.',
              'Year of construction (AÑO CONST field, from the Cadastre). Breaks follow the Spanish seismic codes: MV-101 (1962), PGS-1 (1968), PDS-1 (1974), NCSE-94 and NCSE-02.'),
      clases: [
        [1950, x('Hasta 1950', 'Up to 1950'), '#59305c'],
        [1962, x('1951–1962', '1951–1962'), '#5a3f86'],
        [1968, x('1963–1968', '1963–1968'), '#55639e'],
        [1974, x('1969–1974', '1969–1974'), '#4f8f9a'],
        [1994, x('1975–1994', '1975–1994'), '#6fb07c'],
        [2002, x('1995–2002', '1995–2002'), '#b0c95c'],
        [INF, x('2003 o posterior', '2003 or later'), '#f0c93a']] },

    { id: 'normativa', grupo: 'edificio', campo: 'normativa_sismica', tipo: 'cat',
      norm: function (v) { v = up(v); if (!v) return null; return v.indexOf('URM') === 0 ? 'URM' : v; },
      t: x('Normativa sísmica de diseño', 'Seismic design code'),
      nota: x('Norma vigente cuando se proyectó el edificio, según el año de proyecto (AÑO PROY). Los edificios de fábrica no se reasignan.',
              'Code in force when the building was designed, according to the design year (AÑO PROY). Masonry buildings are not reassigned.'),
      clases: [
        ['MV-101', x('MV-101 (1962)', 'MV-101 (1962)'), '#c0392b'],
        ['PGS-1', x('PGS-1 (1968)', 'PGS-1 (1968)'), '#e2793f'],
        ['PDS-74', x('PDS-1 (1974)', 'PDS-1 (1974)'), '#e2c23f'],
        ['NCSE-94', x('NCSE-94', 'NCSE-94'), '#4fbf8f'],
        ['NCSE-02', x('NCSE-02', 'NCSE-02'), '#3987e5'],
        ['URM', x('Sin normativa sísmica (fábrica)', 'No seismic code (masonry)'), '#a08f7d']] },

    { id: 'estado', grupo: 'edificio', campo: 'estado_conservacion', tipo: 'cat', norm: up,
      t: x('Estado de conservación', 'State of repair'),
      nota: x('Estado observado en la inspección visual.', 'Condition observed in the visual inspection.'),
      clases: [
        ['BUENO', x('Bueno', 'Good'), '#2e9e6a'],
        ['REGULAR', x('Regular', 'Fair'), '#f2c14e'],
        ['MALO', x('Malo', 'Poor'), '#d03b2e']] },

    { id: 'posicion', grupo: 'agregado', campo: 'posicion_agregado', tipo: 'cat', norm: up,
      t: x('Posición en el agregado', 'Position in the aggregate'),
      nota: x('Posición del edificio en su hilera o manzana (campo REL PLAN). Las cabeceras y esquinas sufren más el efecto de expulsión lateral.',
              'Position of the building in its row or block (REL PLAN field). End and corner buildings suffer more from the lateral push-out effect.'),
      clases: [
        ['M', x('Medianero (M) · −0,04', 'Middle (M) · −0.04'), '#4299e1'],
        ['C', x('Esquina (C) · +0,04', 'Corner (C) · +0.04'), '#e2a33f'],
        ['H', x('Cabecera (H) · +0,06', 'Header (H) · +0.06'), '#d03b2e'],
        ['0', x('Aislado o sin agregado', 'Isolated or not in an aggregate'), '#8fb8a0']] },

    { id: 'forma', grupo: 'agregado', campo: 'tipo_huella', tipo: 'cat',
      norm: function (v) { v = up(v); return v === 'LINEAL' ? 'LIN' : v; },
      t: x('Tipo de huella (forma en planta)', 'Footprint type (plan shape)'),
      nota: x('Forma en planta del bloque (campo UNIT TYPE, tabla A3 del anexo).', 'Plan shape of the block (UNIT TYPE field, table A3 of the annex).'),
      clases: [
        ['LIN', x('Lineal', 'Linear'), '#3a86d4'],
        ['SQR', x('Cuadrado', 'Square'), '#2a9d8f'],
        ['H', x('H', 'H'), '#e76f51'],
        ['I', x('I', 'I'), '#8ecae6'],
        ['L', x('L', 'L'), '#f4a261'],
        ['T', x('T', 'T'), '#9c6644'],
        ['U', x('U', 'U'), '#6a994e'],
        ['Z', x('Z', 'Z'), '#7b2cbf'],
        ['E', x('Estrella', 'Star'), '#e6007e'],
        ['C', x('Cruz', 'Cross'), '#b5838d'],
        ['IRREG', x('Irregular', 'Irregular'), '#5d6168']] },

    { id: 'blanda', grupo: 'agregado', campo: 'planta_blanda', tipo: 'cat',
      norm: function (v) { v = up(v); if (v === '0' || v === 'N') return 'NO'; if (v === 'S' || v === 'SÍ') return 'SI'; if (v === 'M') return 'MOD'; return v; },
      t: x('Planta baja blanda', 'Soft storey'),
      nota: x('Planta baja más flexible que las de encima, por ejemplo diáfana o con locales (campo SOFT).',
              'Ground floor more flexible than the ones above, for instance open or with shops (SOFT field).'),
      clases: [
        ['NO', x('No', 'No'), '#9fb4a6'],
        ['POTENCIAL', x('Potencial', 'Potential'), '#f2c14e'],
        ['MOD', x('Moderada', 'Moderate'), '#f08c3a'],
        ['SI', x('Sí', 'Yes'), '#d03b2e']] },

    { id: 'pilar', grupo: 'agregado', campo: 'pilar_corto', tipo: 'cat', norm: up,
      t: x('Pilar corto', 'Short column'),
      nota: x('Pilares acortados por un forjado sanitario o por el descansillo de la escalera (campo SHORT, solo hormigón).',
              'Columns shortened by a raised ground slab or by the stair landing (SHORT field, concrete only).'),
      clases: [
        ['NO', x('No', 'No'), '#9fb4a6'],
        ['NO (NO SÉ ESCALERA)', x('No (escalera sin comprobar)', 'No (stairs not checked)'), '#c9d6cc'],
        ['FORJADO SANITARIO', x('Forjado sanitario', 'Raised ground slab'), '#f08c3a'],
        ['DESCANSILLO', x('Descansillo de escalera', 'Stair landing'), '#e2c23f'],
        ['DESCANSILLO Y FORJADO SANITARIO', x('Descansillo y forjado sanitario', 'Landing and raised slab'), '#d03b2e']] },

    { id: 'barriada', grupo: 'edificio', campo: 'barriada', tipo: 'cat', auto: true,
      norm: up,
      t: x('Barriada', 'Neighbourhood'),
      nota: x('Barriada o promoción a la que pertenece el edificio (campo BARRIADA).', 'Housing development the building belongs to (BARRIADA field).'),
      clases: [] }
  ];

  var GRUPOS = {
    riesgo: x('Vulnerabilidad y daño', 'Vulnerability and damage'),
    edificio: x('Edificio', 'Building'),
    agregado: x('Forma y agregado', 'Shape and aggregate'),
    modificadores: x('Modificadores del índice (valores numéricos)', 'Index modifiers (numerical values)')
  };

  // Etiquetas de valores de campos que solo salen en la ficha
  var VALORES = {
    clase_altura: { LOW: x('Baja', 'Low'), MID: x('Media', 'Mid'), HIGH: x('Alta', 'High') },
    fuente_tipologia: { DOCUMENTACION: x('Documentación de proyecto', 'Project documents'), CRITERIO_EXPERTO: x('Criterio experto', 'Expert judgement') },
    fuente_anio_proyecto: { ESTIMADO_NO_VISADO: x('Estimado', 'Estimated'), DOC_ASIGNADO_VISADO_PENDIENTE: x('Documentación (visado pendiente)', 'Documents (approval pending)') },
    pendiente_terreno: { NO: x('Llano', 'Flat'), PLANO: x('Llano', 'Flat'), MENOS: x('Menos de una planta', 'Less than one storey'), 'MÁS': x('Una planta o más', 'One storey or more'), MAS: x('Una planta o más', 'One storey or more') },
    forjados_desfasados: { NO: x('No', 'No'), AGREG: x('Sí, con el agregado', 'Yes, with the aggregate'), SI: x('Sí', 'Yes') }
  };

  // Modificadores del índice de vulnerabilidad que se muestran en la ficha
  var MODIFICADORES = [
    ['mod_normativa', x('Normativa (CODE MOD)', 'Code (CODE MOD)')],
    ['mod_pilar_corto', x('Pilar corto', 'Short column')],
    ['mod_planta_blanda', x('Planta baja blanda', 'Soft storey')],
    ['mod_irregularidad_planta', x('Irregularidad en planta', 'Plan irregularity')],
    ['mod_zonas_altura', x('Zonas de distinta altura', 'Height zones')],
    ['mod_pendiente', x('Pendiente del terreno', 'Ground slope')],
    ['mod_posicion_agregado', x('Posición en el agregado', 'Position in the aggregate')],
    ['mod_altura_vecinos', x('Altura de los vecinos', 'Neighbour height')],
    ['mod_forjados_desfasados', x('Forjados desfasados', 'Staggered floors')],
    ['mod_suelo_c', x('Suelo C', 'Soil C')],
    ['mod_suelo_d', x('Suelo D', 'Soil D')]
  ];

  // Paleta para categorías que se generan solas (p. ej. barriadas)
  var PALETA = ['#3a86d4', '#e76f51', '#2a9d8f', '#f4a261', '#7b2cbf', '#6a994e', '#e6007e', '#9c6644',
    '#0096c7', '#c1121f', '#b5838d', '#457b9d', '#ffb703', '#588157', '#8338ec', '#d4a373'];

  window.ZERO2G_TEMAS = { temas: TEMAS, grupos: GRUPOS, valores: VALORES, modificadores: MODIFICADORES, paleta: PALETA };
})();
