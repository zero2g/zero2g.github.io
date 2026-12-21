/* ==================================================================
   Visor de capas de cada ciudad (zero2g) · MapLibre GL
   - Se abre desde el mapa de España (assets/js/mapa.js): ZERO2G_VISOR.abrir(ciudad)
   - Lee las capas convertidas del geopackage (assets/capas/<id>/capas.json).
   - La capa principal (la de polígonos con más entidades) se colorea según el
     tema elegido. Los temas y sus clases están en assets/js/visor-temas.js.
   - Leyenda que resalta clases, opacidad, vista 3D, búsqueda por referencia
     catastral, mapa de fondo y ficha del edificio al pincharlo.
   ================================================================== */
(function () {
  'use strict';
  var D = window.ZERO2G_MAPA, CFG = window.ZERO2G_TEMAS;
  if (!D || !CFG || !window.maplibregl) return;
  var T = D.t, LANG = D.lang === 'en' ? 'en' : 'es', base = D.base || '';
  var LOC = LANG === 'en' ? 'en-GB' : 'es-ES';
  var NA = '#b9bcc2', DIM = '#dcdee2', ACENTO = '#ff7502';
  var $ = function (id) { return document.getElementById(id); };
  var tr = function (o) { return o == null ? '' : (typeof o === 'string' ? o : (o[LANG] || o.es)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var nf = function (v, d) {
    if (v == null || v === '' || isNaN(v)) return '—';
    return Number(v).toLocaleString(LOC, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  };
  var pct = function (v, d) { return v == null ? '—' : nf(v * 100, d == null ? 1 : d) + ' %'; };
  var VACIO = { type: 'FeatureCollection', features: [] };

  /* ---------------- Estado ---------------- */
  var S = { tema: null, suelo: 'd', intensidad: '8', resaltar: {} };
  var mapa = null, listo = false, ciudad = null;
  var FC = VACIO, feats = [], temas = [], tema = null, extras = [], refCampo = null;

  /* ---------------- Temas disponibles para la capa ---------------- */
  var tieneCampo = function (props, campo) {
    if (campo.indexOf('{') < 0) return campo in props;
    return ['c', 'd'].some(function (s) {
      return ['7', '8'].some(function (i) { return campo.replace('{s}', s).replace('{i}', i) in props; });
    });
  };

  function temasDeLaCapa() {
    var props = {};
    feats.slice(0, 50).forEach(function (f) { Object.keys(f.properties || {}).forEach(function (k) { props[k] = 1; }); });
    var lista = CFG.temas.filter(function (t) { return tieneCampo(props, t.campo); }).map(function (t) {
      return t.auto ? temaAuto(t.campo, t) : t;
    });
    // Un tema por modificador (valores numéricos), en su propio grupo
    CFG.modificadores.forEach(function (m) { if (m[0] in props) { var t = temaMod(m[0], m[1]); if (t) lista.push(t); } });
    if (lista.length) return lista;
    // Capa sin los campos del método: un tema por cada campo útil, generado solo
    return Object.keys(props).filter(function (k) { return k.charAt(0) !== '_' && k !== 'fid'; })
      .map(function (k) { return temaAuto(k); }).filter(Boolean);
  }

  // Tema generado a partir de los valores de un campo (categorías o cuantiles)
  function temaAuto(campo, plantilla) {
    var vals = feats.map(function (f) { return f.properties[campo]; }).filter(function (v) { return v != null && v !== ''; });
    if (!vals.length) return null;
    var norm = plantilla && plantilla.norm;
    var numerico = vals.every(function (v) { return typeof v === 'number'; });
    if (!numerico || (plantilla && plantilla.tipo === 'cat')) {
      var cuenta = {};
      vals.forEach(function (v) { var k = norm ? norm(v) : String(v); cuenta[k] = (cuenta[k] || 0) + 1; });
      var claves = Object.keys(cuenta).sort(function (a, b) { return cuenta[b] - cuenta[a]; });
      if (!plantilla && claves.length > 16) return null;
      var pal = CFG.paleta;
      return { id: 'auto-' + campo, grupo: plantilla ? plantilla.grupo : 'otros', campo: campo, tipo: 'cat', norm: norm,
        t: plantilla ? plantilla.t : campo, nota: plantilla ? plantilla.nota : '',
        clases: claves.map(function (k, j) { return [k, k, j < pal.length ? pal[j] : NA]; }) };
    }
    var orden = vals.slice().sort(function (a, b) { return a - b; });
    var cortes = [];
    [0.2, 0.4, 0.6, 0.8].forEach(function (q) {
      var c = orden[Math.floor(q * (orden.length - 1))];
      if (cortes.indexOf(c) < 0 && c < orden[orden.length - 1]) cortes.push(c);
    });
    var rampa = ['#fde68a', '#fcbf49', '#f77f00', '#d03b2e', '#7a0c1e'];
    var clases = cortes.map(function (c, j) {
      return [c, (j ? '> ' + nf(cortes[j - 1], 2) + ' · ' : '') + '≤ ' + nf(c, 2), rampa[j]];
    });
    clases.push([Infinity, '> ' + nf(cortes[cortes.length - 1] != null ? cortes[cortes.length - 1] : orden[0], 2), rampa[4]]);
    return { id: 'auto-' + campo, grupo: 'otros', campo: campo, tipo: 'num', t: campo, nota: '', clases: clases };
  }

  // Tema de un modificador: una clase por valor, verde si baja el índice, gris si es 0, rojo si lo sube
  function temaMod(campo, nombre) {
    var vals = {};
    feats.forEach(function (f) { var v = f.properties[campo]; if (typeof v === 'number') vals[v] = 1; });
    var lista = Object.keys(vals).map(Number).sort(function (a, b) { return a - b; });
    if (!lista.length) return null;
    var max = Math.max.apply(null, lista.map(Math.abs)) || 1;
    var verde = function (k) { return ['#a8d5ba', '#5fae84', '#2e7d55'][Math.min(2, Math.round(k * 2))]; };
    var rojo = function (k) { return ['#f6b08f', '#e2673f', '#b5121b'][Math.min(2, Math.round(k * 2))]; };
    return { id: 'mod-' + campo, grupo: 'modificadores', campo: campo, tipo: 'cat',
      norm: function (v) { return String(Number(v)); },
      t: { es: tr(nombre) + ' (' + campo + ')', en: tr(nombre) + ' (' + campo + ')' },
      nota: { es: T.mod_tema_nota, en: T.mod_tema_nota },
      clases: lista.map(function (v) {
        var et = v === 0 ? '0,00' : (v > 0 ? '+' : '−') + nf(Math.abs(v), 2);
        return [String(v), et, v === 0 ? '#c9ccd1' : v < 0 ? verde(Math.abs(v) / max) : rojo(v / max)];
      }) };
  }

  var campoActual = function (t) { return t.campo.replace('{s}', S.suelo).replace('{i}', S.intensidad); };

  function claseDe(t, v) {
    if (v == null || v === '') return -1;
    if (t.tipo === 'cat') {
      var k = t.norm ? t.norm(v) : String(v);
      for (var j = 0; j < t.clases.length; j++) if (String(t.clases[j][0]) === k) return j;
      return -2; // valor que el tema no conoce: se agrupa en «Otros valores»
    }
    for (var m = 0; m < t.clases.length; m++) if (v <= t.clases[m][0]) return m;
    return -1;
  }

  /* ---------------- Interfaz del panel ---------------- */
  function pintarSelectorTemas() {
    var sel = $('v-tema'), html = '', grupos = {};
    temas.forEach(function (t, i) { (grupos[t.grupo] = grupos[t.grupo] || []).push(i); });
    var orden = Object.keys(CFG.grupos).concat(['otros']);
    Object.keys(grupos).sort(function (a, b) { return orden.indexOf(a) - orden.indexOf(b); }).forEach(function (g) {
      var nombre = CFG.grupos[g] ? tr(CFG.grupos[g]) : T.otros_campos;
      html += '<optgroup label="' + esc(nombre) + '">' + grupos[g].map(function (i) {
        return '<option value="' + i + '">' + esc(tr(temas[i].t)) + '</option>';
      }).join('') + '</optgroup>';
    });
    sel.innerHTML = html;
    var porDefecto = temas.findIndex(function (t) { return t.id === 'dano'; });
    S.tema = porDefecto >= 0 ? porDefecto : 0;
    sel.value = String(S.tema);
  }

  function pintar() {
    if (!temas.length) return;
    tema = temas[S.tema];
    var campo = campoActual(tema);
    $('v-suelo-caja').hidden = !tema.suelo;
    $('v-intensidad-caja').hidden = !tema.intensidad;
    $('v-nota').textContent = tr(tema.nota);
    // Clase de cada entidad
    var cuenta = tema.clases.map(function () { return 0; }), sinDato = 0, otros = 0;
    feats.forEach(function (f) {
      var j = claseDe(tema, f.properties[campo]);
      f.properties._k = j;
      if (j === -1) sinDato++; else if (j === -2) otros++; else cuenta[j]++;
    });
    // Leyenda
    var n = feats.length || 1, hay = Object.keys(S.resaltar).length > 0;
    var fila = function (j, etiqueta, color, k) {
      var p = k / n * 100, on = !!S.resaltar[j];
      return '<button type="button" class="v-fila' + (hay && !on ? ' apagada' : '') + '" data-j="' + j + '" aria-pressed="' + on + '">' +
        '<span class="v-muestra" style="background:' + color + '"></span><span class="v-etq">' + esc(etiqueta) + '</span>' +
        '<span class="v-cnt">' + nf(k) + ' · ' + nf(p, 1) + ' %</span><span class="v-barra"><i style="width:' + p + '%;background:' + color + '"></i></span></button>';
    };
    var html = tema.clases.map(function (c, j) { return cuenta[j] || tema.tipo === 'num' ? fila(j, tr(c[1]), c[2], cuenta[j]) : ''; }).join('');
    if (otros) html += fila(-2, T.otros_valores, '#7d838c', otros);
    if (sinDato) html += fila(-1, T.sin_dato, NA, sinDato);
    $('v-leyenda').innerHTML = html;
    var titulo = tr(tema.t);
    if (tema.suelo) titulo += ' · ' + T.suelo + ' ' + S.suelo.toUpperCase() + (tema.intensidad ? ' · I = ' + (S.intensidad === '7' ? 'VII' : 'VIII') : '');
    $('v-leyenda-t').textContent = titulo;
    $('v-quitar').hidden = !hay;
    if (!listo) return;
    mapa.getSource('edificios').setData(FC);
    var color = colorExpr();
    mapa.setPaintProperty('ed-2d', 'fill-color', color);
    mapa.setPaintProperty('ed-3d', 'fill-extrusion-color', color);
  }

  function colorExpr() {
    if ($('v-mono').checked) return $('v-mono-color').value;
    var hay = Object.keys(S.resaltar).length > 0;
    var c = function (j, col) { return hay && !S.resaltar[j] ? DIM : col; };
    var e = ['match', ['get', '_k']];
    tema.clases.forEach(function (k, j) { e.push(j, c(j, k[2])); });
    e.push(-2, c(-2, '#7d838c'));
    e.push(c(-1, NA));
    return e;
  }

  /* ---------------- Capa de edificios: visibilidad, opacidad, 3D ---------------- */
  var opacidad = function () { return +$('v-opacidad').value / 100; };
  function aplicarCapa() {
    $('v-opacidad-txt').textContent = $('v-opacidad').value + ' %';
    if (!listo) return;
    var on = $('v-mostrar').checked, tres = $('v-3d').checked;
    mapa.setLayoutProperty('ed-2d', 'visibility', on && !tres ? 'visible' : 'none');
    mapa.setLayoutProperty('ed-linea', 'visibility', on && !tres ? 'visible' : 'none');
    mapa.setLayoutProperty('ed-3d', 'visibility', on && tres ? 'visible' : 'none');
    mapa.setPaintProperty('ed-2d', 'fill-opacity', opacidad());
    mapa.setPaintProperty('ed-linea', 'line-opacity', Math.min(0.9, opacidad()));
    mapa.setPaintProperty('ed-3d', 'fill-extrusion-opacity', Math.max(0.05, opacidad()));
  }

  /* ---------------- Ficha del edificio ---------------- */
  var fila = function (et, v) { return '<tr><th>' + esc(et) + '</th><td>' + v + '</td></tr>'; };
  function etiquetaDe(campo, v) {
    if (v == null || v === '') return '—';
    var val = CFG.valores[campo];
    if (val) { var e = val[String(v).trim().toUpperCase()]; return e ? esc(tr(e)) : esc(v); }
    var t = CFG.temas.find(function (x) { return x.campo === campo; });
    if (!t) return esc(v);
    var k = t.norm ? t.norm(v) : String(v);
    var c = t.clases.find(function (x) { return String(x[0]) === k; });
    return c ? '<span class="v-tag" style="background:' + c[2] + '"></span>' + esc(tr(c[1]).split(' · ')[0]) : esc(v);
  }

  // Valor numérico de un modificador, con color: rojo si sube el índice, verde si lo baja
  function valorMod(v) {
    if (v == null || v === '') return '<span class="v-mod">—</span>';
    if (v === 0) return '<span class="v-mod v-mod-cero">0,00</span>';
    return '<span class="v-mod ' + (v > 0 ? 'v-sube' : 'v-baja') + '">' + (v > 0 ? '+' : '−') + nf(Math.abs(v), 2) + '</span>';
  }

  // Grados de daño de la EMS-98 (barra apilada de la ficha)
  var GRADOS = [['D0', '#2e9e6a'], ['D1', '#a7c957'], ['D2', '#f2c14e'], ['D3', '#f08c3a'], ['D4', '#d03b2e'], ['D5', '#7a0c1e']];
  function barraDano(p, esc4) {
    var cel = GRADOS.map(function (g, k) {
      var v = p['prob_d' + k + '_' + esc4];
      return v == null ? '' : '<i style="width:' + (v * 100) + '%;background:' + g[1] + '" title="' + g[0] + ' · ' + pct(v, 1) + '"></i>';
    }).join('');
    if (!cel) return '';
    return '<div class="v-dano-barra" role="img" aria-label="' + esc(T.prob_grados) + '">' + cel + '</div><div class="v-dano-ley">' +
      GRADOS.map(function (g, k) { var v = p['prob_d' + k + '_' + esc4]; return v == null ? '' : '<span><b style="background:' + g[1] + '"></b>' + g[0] + ' ' + pct(v, 0) + '</span>'; }).join('') + '</div>';
  }

  function ficha(f) {
    var p = f.properties, ref = refCampo ? p[refCampo] : null, h = '';
    var hay = function (k) { return p[k] != null && p[k] !== ''; };
    var filaSi = function (k, et, v) { return k in p ? fila(et, v) : ''; };
    // Campo descriptivo con el valor de su modificador al lado
    var conMod = function (mod, v) { return mod in p ? v + ' ' + valorMod(p[mod]) : v; };
    h += '<div class="v-ficha-cab"><h3>' + esc(ref ? T.edificio + ' ' + ref : T.ficha) + '</h3>' +
      '<button type="button" class="v-ficha-x" aria-label="' + esc(T.cerrar) + '">×</button></div>';
    var esRiskUE = 'iv_base' in p || 'dano_medio_d8' in p || 'tipologia_estructural' in p;
    if (esRiskUE) {
      if (hay('barriada')) h += '<p class="v-ficha-sub">' + esc(T.barriada) + ': ' + esc(p.barriada) + '</p>';
      if (ref && /^[0-9A-Z]{14}/.test(ref)) {
        h += '<a class="v-ficha-cat" href="https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?rc1=' +
          encodeURIComponent(ref.slice(0, 7)) + '&rc2=' + encodeURIComponent(ref.slice(7, 14)) + '" target="_blank" rel="noopener">' + esc(T.ver_catastro) + ' ↗</a>' +
          '<img class="v-ficha-foto" alt="' + esc(T.foto_fachada) + '" loading="lazy" onerror="this.remove()" src="https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=' + encodeURIComponent(ref.slice(0, 14)) + '">';
      }
      // Campos descriptivos
      h += '<h4>' + esc(T.caracteristicas) + '</h4><table>' +
        filaSi('tipologia_estructural', T.f_tipologia, etiquetaDe('tipologia_estructural', p.tipologia_estructural) +
          (hay('fuente_tipologia') ? ' <span class="v-suave">(' + etiquetaDe('fuente_tipologia', p.fuente_tipologia) + ')</span>' : '')) +
        filaSi('plantas', T.f_plantas, nf(p.plantas) + (hay('clase_altura') ? ' <span class="v-suave">(' + T.f_clase_altura + ' ' + etiquetaDe('clase_altura', p.clase_altura).toLowerCase() + ')</span>' : '')) +
        filaSi('altura_m', T.f_altura, hay('altura_m') ? nf(p.altura_m, 1) + ' m' : '—') +
        filaSi('viviendas', T.f_viviendas, nf(p.viviendas)) +
        filaSi('superficie_planta_m2', T.f_superficie, hay('superficie_planta_m2') ? nf(p.superficie_planta_m2) + ' m²' : '—') +
        filaSi('superficie_construida_m2', T.f_superficie_construida, hay('superficie_construida_m2') ? nf(p.superficie_construida_m2) + ' m²' : '—') +
        filaSi('anio_construccion', T.f_anio, p.anio_construccion || '—') +
        filaSi('anio_proyecto', T.f_anio_proy, (p.anio_proyecto || '—') + (hay('fuente_anio_proyecto') ? ' <span class="v-suave">(' + etiquetaDe('fuente_anio_proyecto', p.fuente_anio_proyecto) + ')</span>' : '')) +
        filaSi('normativa_sismica', T.f_normativa, conMod('mod_normativa', etiquetaDe('normativa_sismica', p.normativa_sismica))) +
        filaSi('estado_conservacion', T.f_estado, etiquetaDe('estado_conservacion', p.estado_conservacion)) +
        '</table><h4>' + esc(T.forma_agregado) + '</h4><table>' +
        filaSi('tipo_huella', T.f_forma, etiquetaDe('tipo_huella', p.tipo_huella)) +
        filaSi('posicion_agregado', T.f_posicion, conMod('mod_posicion_agregado', etiquetaDe('posicion_agregado', p.posicion_agregado))) +
        filaSi('zonas_altura', T.f_zonas, conMod('mod_zonas_altura', nf(p.zonas_altura))) +
        filaSi('compacidad_planta', T.f_compacidad, conMod('mod_irregularidad_planta', nf(p.compacidad_planta, 2))) +
        filaSi('planta_blanda', T.f_blanda, conMod('mod_planta_blanda', etiquetaDe('planta_blanda', p.planta_blanda))) +
        filaSi('pilar_corto', T.f_pilar, conMod('mod_pilar_corto', etiquetaDe('pilar_corto', p.pilar_corto))) +
        filaSi('pendiente_terreno', T.f_pendiente, conMod('mod_pendiente', etiquetaDe('pendiente_terreno', p.pendiente_terreno))) +
        filaSi('forjados_desfasados', T.f_forjados, conMod('mod_forjados_desfasados', etiquetaDe('forjados_desfasados', p.forjados_desfasados))) +
        '</table>';
      // Resultados del algoritmo
      h += '<h4>' + esc(T.vulnerabilidad) + '</h4><table>' +
        filaSi('iv_base', T.iv_base, nf(p.iv_base, 3)) +
        filaSi('iv_suelo_c', T.iv_suelo + ' C', nf(p.iv_suelo_c, 3)) +
        filaSi('iv_suelo_d', T.iv_suelo + ' D', nf(p.iv_suelo_d, 3)) + '</table>';
      // Modificadores numéricos: sección propia, a la vista, separada de los campos descriptivos
      var mods = CFG.modificadores.filter(function (m) { return m[0] in p; });
      if (mods.length) {
        h += '<div class="v-mods"><h4>' + esc(T.modificadores) + '</h4><p class="v-nota">' + esc(T.modificadores_nota) + '</p><table>' + mods.map(function (m) {
          return fila(tr(m[1]), valorMod(p[m[0]]) + ' <span class="v-campo">' + esc(m[0]) + '</span>');
        }).join('') + '</table></div>';
      }
      var esc4 = [['c', '7'], ['c', '8'], ['d', '7'], ['d', '8']].filter(function (e) { return ('dano_medio_' + e[0] + e[1]) in p; });
      if (esc4.length) {
        var nombreEsc = function (e) { return T.suelo + ' ' + e[0].toUpperCase() + ' · ' + (e[1] === '7' ? 'VII' : 'VIII'); };
        h += '<h4>' + esc(T.escenarios) + '</h4><table class="v-esc"><tr><th></th><th>μD</th><th>' + esc(T.p_colapso) + '</th><th>' + esc(T.inhabitables) + '</th></tr>' +
          esc4.map(function (e) {
            var s = e[0] + e[1], act = e[0] === S.suelo && e[1] === S.intensidad;
            return '<tr' + (act ? ' class="activa"' : '') + '><th>' + nombreEsc(e) + '</th>' +
              '<td>' + nf(p['dano_medio_' + s], 2) + '</td><td>' + pct(p['prob_d5_' + s], 2) + '</td><td>' + nf(p['viv_inhabitables_' + s], 1) + '</td></tr>';
          }).join('') + '</table>';
        var sel = S.suelo + S.intensidad;
        h += '<p class="v-lbl">' + esc(T.prob_grados) + ' · ' + nombreEsc([S.suelo, S.intensidad]) + '</p>' + barraDano(p, sel);
        if (('viv_utilizables_' + sel) in p) {
          h += '<p class="v-suave v-viv">' + esc(T.viv_esperadas) + ': ' + nf(p['viv_utilizables_' + sel], 1) + ' ' + esc(T.utilizables) + ' · ' +
            nf(p['viv_inhabitables_' + sel], 1) + ' ' + esc(T.inhabitables_l) + ' · ' + nf(p['viv_colapso_' + sel], 2) + ' ' + esc(T.en_colapso) + '</p>';
        }
      }
    }
    // Todos los atributos
    var claves = Object.keys(p).filter(function (k) { return k.charAt(0) !== '_'; });
    h += '<details' + (esRiskUE ? '' : ' open') + '><summary>' + esc(T.todos_atributos) + ' (' + claves.length + ')</summary><table class="v-todos">' +
      claves.map(function (k) { return fila(k, esc(p[k] == null ? '—' : p[k])); }).join('') + '</table></details>';
    var caja = $('visor-ficha');
    caja.innerHTML = h; caja.hidden = false; caja.scrollTop = 0;
    caja.querySelector('.v-ficha-x').onclick = cerrarFicha;
    fichaAbierta = f;
    if (listo) mapa.getSource('seleccion').setData({ type: 'FeatureCollection', features: [f] });
  }
  var fichaAbierta = null;
  function cerrarFicha() {
    fichaAbierta = null;
    $('visor-ficha').hidden = true;
    if (listo && mapa.getSource('seleccion')) mapa.getSource('seleccion').setData(VACIO);
  }

  /* ---------------- Mapas de fondo ---------------- */
  var OFM = 'https://tiles.openfreemap.org/styles/';
  var raster = function (url, max, attr) {
    return { version: 8, sources: { r: { type: 'raster', tiles: [url], tileSize: 256, maxzoom: max, attribution: attr } },
      layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': '#eef0f3' } }, { id: 'r', type: 'raster', source: 'r' }] };
  };
  var FONDOS = {
    // Gris claro de Esri, el mismo del mapa de España (sin clave de API)
    gris: function () {
      return { version: 8, sources: {
          base: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 16, attribution: 'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap' },
          ref: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 16 } },
        layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': '#eef0f3' } }, { id: 'base', type: 'raster', source: 'base' }, { id: 'ref', type: 'raster', source: 'ref' }] };
    },
    claro: function () { return estiloVectorial('positron'); },
    osm: function () { return raster('https://tile.openstreetmap.org/{z}/{x}/{y}.png', 19, '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'); },
    ign: function () { return raster('https://www.ign.es/wmts/ign-base?request=GetTile&service=WMTS&version=1.0.0&layer=IGNBaseTodo&style=default&format=image/jpeg&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}', 20, '© <a href="https://www.ign.es">IGN</a>'); },
    pnoa: function () { return raster('https://www.ign.es/wmts/pnoa-ma?request=GetTile&service=WMTS&version=1.0.0&layer=OI.OrthoimageCoverage&style=default&format=image/jpeg&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}', 20, 'PNOA © <a href="https://www.ign.es">IGN</a>'); },
    ninguno: function () { return { version: 8, sources: {}, layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': '#eef0f3' } }] }; }
  };
  var cacheEstilos = {};
  function estiloVectorial(nombre) {
    if (cacheEstilos[nombre]) return Promise.resolve(cacheEstilos[nombre]);
    return fetch(OFM + nombre).then(function (r) { return r.json(); }).then(function (st) {
      // Sin los edificios del fondo: los nuestros van encima y no deben mezclarse
      st.layers = st.layers.filter(function (l) { return l.type !== 'fill-extrusion' && !/building/.test(l.id); });
      return (cacheEstilos[nombre] = st);
    }).catch(function () { return FONDOS.osm(); });
  }
  function ponerFondo(clave) {
    return Promise.resolve(FONDOS[clave]()).then(function (st) {
      listo = false;
      mapa.setStyle(st, { diff: false });
    });
  }

  /* ---------------- Capas en el mapa ---------------- */
  function anadirCapas() {
    if (mapa.getSource('edificios')) return;
    extras.forEach(function (x, i) {
      var id = 'extra-' + i, tipo = x.geometria;
      mapa.addSource(id, { type: 'geojson', data: x.datos });
      if (/Point/i.test(tipo)) {
        mapa.addLayer({ id: id, type: 'circle', source: id, layout: { visibility: x.on ? 'visible' : 'none' },
          paint: { 'circle-radius': 5, 'circle-color': x.color, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } });
      } else if (/Line/i.test(tipo)) {
        mapa.addLayer({ id: id, type: 'line', source: id, layout: { visibility: x.on ? 'visible' : 'none' }, paint: { 'line-color': x.color, 'line-width': 2 } });
      } else {
        mapa.addLayer({ id: id, type: 'line', source: id, layout: { visibility: x.on ? 'visible' : 'none' }, paint: { 'line-color': x.color, 'line-width': 2, 'line-dasharray': [3, 2] } });
      }
    });
    mapa.addSource('edificios', { type: 'geojson', data: FC });
    mapa.addSource('seleccion', { type: 'geojson', data: VACIO });
    var altura = ['coalesce', ['get', 'altura_m'], ['get', 'lidar_height_m'], ['*', ['coalesce', ['get', 'plantas'], ['get', 'storeys'], 1], 3], 3];
    mapa.addLayer({ id: 'ed-2d', type: 'fill', source: 'edificios', paint: { 'fill-color': NA, 'fill-opacity': opacidad() } });
    mapa.addLayer({ id: 'ed-linea', type: 'line', source: 'edificios',
      paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.2, 18, 1.2] } });
    mapa.addLayer({ id: 'ed-3d', type: 'fill-extrusion', source: 'edificios', layout: { visibility: 'none' },
      paint: { 'fill-extrusion-color': NA, 'fill-extrusion-height': altura, 'fill-extrusion-opacity': opacidad(), 'fill-extrusion-vertical-gradient': true } });
    mapa.addLayer({ id: 'sel-linea', type: 'line', source: 'seleccion', paint: { 'line-color': ACENTO, 'line-width': 3.5 } });
  }

  function capaBajoCursor(pt) {
    var capa = $('v-3d').checked ? 'ed-3d' : 'ed-2d';
    if (!$('v-mostrar').checked || !mapa.getLayer(capa)) return null;
    var r = mapa.queryRenderedFeatures([[pt.x - 3, pt.y - 3], [pt.x + 3, pt.y + 3]], { layers: [capa] });
    if (!r.length) return null;
    var fid = r[0].properties._i;
    return feats[fid];
  }

  function crearMapa() {
    mapa = new maplibregl.Map({ container: 'visor-mapa-lienzo', style: FONDOS.ninguno(), center: [-6, 37.4], zoom: 6,
      maxZoom: 20, maxPitch: 70, attributionControl: { compact: true } });
    mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');
    mapa.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    mapa.on('style.load', function () { anadirCapas(); listo = true; pintar(); aplicarCapa(); });
    mapa.on('click', function (e) { var f = capaBajoCursor(e.point); if (f) ficha(f); });
    mapa.on('mousemove', function (e) {
      mapa.getCanvas().style.cursor = capaBajoCursor(e.point) ? 'pointer' : '';
      $('visor-estado').textContent = 'Lat ' + e.lngLat.lat.toFixed(5) + '  ·  Lon ' + e.lngLat.lng.toFixed(5) + '  ·  Zoom ' + mapa.getZoom().toFixed(1);
    });
  }

  function limites(fc) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    var rec = function (c) {
      if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); }
      else c.forEach(rec);
    };
    (fc.features || [fc]).forEach(function (f) { if (f.geometry) rec(f.geometry.coordinates); });
    return isFinite(b[0]) ? [[b[0], b[1]], [b[2], b[3]]] : null;
  }

  /* ---------------- Datos ---------------- */
  function cargarCapas(c) {
    var ruta = base + '/assets/capas/' + c.id + '/';
    return fetch(ruta + 'capas.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('sin geopackage'); return r.json(); })
      .then(function (man) {
        return Promise.all(man.capas.map(function (def) {
          return fetch(ruta + def.archivo).then(function (r) { return r.json(); }).then(function (g) { def.datos = g; return def; });
        }));
      });
  }

  function prepararDatos(capas) {
    // Capa principal: la de polígonos con más entidades; el resto, capas de apoyo
    var poligonos = capas.filter(function (d) { return /Polygon/i.test(d.geometria || '') || ((d.datos.features[0] || {}).geometry || {}).type === 'Polygon' || ((d.datos.features[0] || {}).geometry || {}).type === 'MultiPolygon'; });
    var principal = (poligonos.length ? poligonos : capas).slice().sort(function (a, b) { return b.datos.features.length - a.datos.features.length; })[0];
    FC = principal.datos; feats = FC.features;
    feats.forEach(function (f, i) { f.properties = f.properties || {}; f.properties._i = i; });
    var colores = ['#1900ab', '#e6007e', '#0096c7', '#2a9d8f', '#7b2cbf'];
    extras = capas.filter(function (d) { return d !== principal; }).map(function (d, i) {
      return { nombre: d.nombre, geometria: d.geometria || '', datos: d.datos, color: colores[i % colores.length], on: true };
    });
    var muestra = feats[0] ? feats[0].properties : {};
    refCampo = ['ref_catastral', 'cadastral_reference', 'cat_reference', 'refcat', 'REFCAT', 'reference', 'ref'].find(function (k) { return k in muestra; }) || null;
    temas = temasDeLaCapa();
    $('v-sub').textContent = nf(feats.length) + ' ' + T.edificios + ' · ' + T.pulsa_edificio;
    $('v-buscar-caja').hidden = !refCampo;
    pintarSelectorTemas();
    pintarExtras();
  }

  function pintarExtras() {
    var caja = $('v-extras-caja'), lista = $('v-extras');
    caja.hidden = !extras.length;
    lista.innerHTML = extras.map(function (x, i) {
      return '<label class="v-chk"><input type="checkbox" data-extra="' + i + '"' + (x.on ? ' checked' : '') + '>' +
        '<span>' + esc(x.nombre) + ' <span class="v-suave">(' + nf(x.datos.features.length) + ')</span></span>' +
        '<span class="v-punto" style="background:' + x.color + '"></span></label>';
    }).join('');
  }

  /* ---------------- Abrir y cerrar ---------------- */
  var visor = $('visor'), ultimoFoco = null;

  function abrir(c, demo) {
    if (!c) return;
    ciudad = c; ultimoFoco = document.activeElement;
    visor.hidden = false;
    document.documentElement.classList.add('con-visor');
    $('visor-titulo').textContent = c.nombre;
    $('v-aviso').hidden = true; cerrarFicha();
    var descargar = $('visor-descargar');
    descargar.removeAttribute('href'); descargar.classList.add('desactivado'); descargar.textContent = T.gpkg_pendiente;
    $('v-sub').textContent = T.cargando;
    $('visor-cerrar').focus();
    if (!mapa) crearMapa(); else setTimeout(function () { mapa.resize(); }, 50);

    cargarCapas(c).then(function (capas) {
      descargar.href = base + '/assets/gpkg/' + c.id + '.gpkg';
      descargar.classList.remove('desactivado'); descargar.textContent = T.descargar;
      return capas;
    }).catch(function () {
      $('v-aviso').textContent = T.demo_aviso; $('v-aviso').hidden = false;
      return [{ nombre: T.demo_capa, geometria: 'Polygon', datos: demo(c) }];
    }).then(function (capas) {
      if (ciudad !== c) return;
      S.resaltar = {};
      prepararDatos(capas);
      var lim = limites(FC);
      ponerFondo($('visor-fondo').value).then(function () {
        if (lim) mapa.fitBounds(lim, { padding: 40, duration: 0 }); else mapa.jumpTo({ center: [c.lon, c.lat], zoom: c.zoom || 14 });
      });
    });
  }

  function cerrar() {
    visor.hidden = true;
    document.documentElement.classList.remove('con-visor');
    if (ultimoFoco) ultimoFoco.focus();
  }

  /* ---------------- Eventos del panel ---------------- */
  $('v-tema').addEventListener('change', function () { S.tema = +this.value; S.resaltar = {}; pintar(); });
  ['v-suelo', 'v-intensidad'].forEach(function (id) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      S[id === 'v-suelo' ? 'suelo' : 'intensidad'] = b.getAttribute('data-v');
      this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      pintar();
      if (fichaAbierta) { var top = $('visor-ficha').scrollTop; ficha(fichaAbierta); $('visor-ficha').scrollTop = top; }
    });
  });
  $('v-leyenda').addEventListener('click', function (e) {
    var b = e.target.closest('.v-fila'); if (!b) return;
    var j = b.getAttribute('data-j');
    if (S.resaltar[j]) delete S.resaltar[j]; else S.resaltar[j] = true;
    pintar();
  });
  $('v-quitar').addEventListener('click', function () { S.resaltar = {}; pintar(); });
  $('v-mostrar').addEventListener('change', aplicarCapa);
  $('v-opacidad').addEventListener('input', aplicarCapa);
  $('v-3d').addEventListener('change', function () {
    aplicarCapa();
    if (listo) mapa.easeTo({ pitch: this.checked ? 55 : 0, bearing: this.checked ? -20 : 0, duration: 800 });
  });
  var aplicarMono = function () {
    $('v-mono-caja').hidden = !$('v-mono').checked;
    $('v-leyenda').classList.toggle('mono', $('v-mono').checked);
    pintar();
  };
  $('v-mono').addEventListener('change', aplicarMono);
  $('v-mono-color').addEventListener('input', aplicarMono);
  $('v-extras').addEventListener('change', function (e) {
    var i = e.target.getAttribute('data-extra'); if (i == null) return;
    extras[i].on = e.target.checked;
    if (listo && mapa.getLayer('extra-' + i)) mapa.setLayoutProperty('extra-' + i, 'visibility', e.target.checked ? 'visible' : 'none');
  });
  $('v-buscar').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('v-q').value.trim().toUpperCase().replace(/\s/g, '');
    if (!q || !refCampo) return;
    var f = feats.find(function (x) { return String(x.properties[refCampo] || '').toUpperCase() === q; }) ||
      feats.find(function (x) { return String(x.properties[refCampo] || '').toUpperCase().indexOf(q) === 0; });
    if (!f) { $('v-q-msg').textContent = T.no_encontrado; return; }
    $('v-q-msg').textContent = '';
    var lim = limites(f);
    if (lim && listo) mapa.fitBounds(lim, { maxZoom: 18.5, padding: 80 });
    ficha(f);
  });
  $('visor-fondo').addEventListener('change', function () { if (mapa) ponerFondo(this.value); });
  $('visor-cerrar').addEventListener('click', cerrar);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || visor.hidden) return;
    if (!$('visor-ficha').hidden) cerrarFicha(); else cerrar();
  });

  window.ZERO2G_VISOR = { abrir: abrir };
})();
