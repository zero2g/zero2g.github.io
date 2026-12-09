/* ==================================================================
   Mapa interactivo de España (zero2g)
   - Puntos de las ciudades con base de datos y bocadillo con foto y descripción.
   - Lista de ciudades a la izquierda.
   - Visor de capas al estilo QGIS: capas del geopackage de cada ciudad,
     convertidas a GeoJSON al publicar (assets/capas/<id>/capas.json).
   Mejoras respecto al mapa de referencia (KKAA):
   - Los grupos con número se recalculan en cada zoom y desaparecen al separarse.
   - Zona de clic de 44 px en cada punto, aunque el punto se vea pequeño.
   - Los nombres solo se muestran cuando hay espacio (a partir de cierto zoom).
   - El bocadillo queda siempre por encima, sigue abierto al hacer zoom y solo se cierra
     si su punto pasa a formar parte de un grupo.
   ================================================================== */
(function () {
  'use strict';
  var D = window.ZERO2G_MAPA;
  if (!D || !window.L) return;
  var T = D.t;
  var base = D.base || '';
  var COLORES = ['#ff7502', '#1900ab', '#6cb0ff', '#2a9d8f', '#c1121f', '#7b2cbf', '#6a994e'];
  var completas = D.ciudades.filter(function (c) { return c.estado === 'completa'; });
  var porId = {};
  D.ciudades.forEach(function (c) { porId[c.id] = c; });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ---------------- Mapa de España ---------------- */
  var ESPANA = L.latLngBounds([35.6, -9.6], [43.9, 3.5]);
  var mapa = L.map('mapa-espana', {
    zoomSnap: 0.5, minZoom: 5, maxZoom: 16,
    maxBounds: L.latLngBounds([26.5, -19.5], [45.5, 6]), maxBoundsViscosity: 0.8,
    scrollWheelZoom: false            // no secuestra el desplazamiento de la página
  });
  mapa.fitBounds(ESPANA);
  // La rueda solo hace zoom después de hacer clic en el mapa (evita saltos al desplazarse por la página)
  mapa.on('click focus', function () { mapa.scrollWheelZoom.enable(); });
  mapa.getContainer().addEventListener('mouseleave', function () { mapa.scrollWheelZoom.disable(); });

  // Mapa base gris claro (Esri Light Gray, sin clave de API), como el de referencia
  function fondoGris() {
    return L.layerGroup([
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, maxNativeZoom: 16, attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap' }),
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, maxNativeZoom: 16 })
    ]);
  }
  fondoGris().addTo(mapa);

  // Bocadillo (estilo KKAA: foto a la izquierda, texto a la derecha)
  function bocadillo(c) {
    var foto = c.foto
      ? '<span class="bocadillo-foto" style="background-image:url(\'' + esc(c.foto) + '\')"></span>'
      : '<span class="bocadillo-foto bocadillo-foto-vacia" aria-hidden="true">' + esc(c.nombre.slice(0, 2)) + '</span>';
    return '<button type="button" class="bocadillo" data-abrir="' + esc(c.id) + '">' + foto +
      '<span class="bocadillo-texto"><strong>' + esc(c.nombre) + '</strong>' +
      '<small>' + esc(c.provincia) + '</small>' +
      '<span class="bocadillo-desc">' + esc(c.descripcion) + '</span>' +
      '<span class="bocadillo-mas">' + esc(T.ver_capas) + ' →</span></span></button>';
  }
  var opcionesBocadillo = { className: 'mapa-bocadillo', maxWidth: 360, minWidth: 300, autoPanPaddingTopLeft: [40, 70], autoPanPaddingBottomRight: [40, 30], offset: [0, -6] };

  // Puntos: icono de 44 px (zona de clic) con el punto visible dentro
  var marcadores = {};
  completas.forEach(function (c) {
    var icono = L.divIcon({
      className: 'mapa-punto', iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -14],
      html: '<span class="mapa-punto-disco"></span><span class="mapa-punto-nombre">' + esc(c.nombre) + '</span>'
    });
    var m = L.marker([c.lat, c.lon], { icon: icono, title: c.nombre, keyboard: true, riseOnHover: true });
    m.bindPopup(bocadillo(c), opcionesBocadillo);
    m._ciudad = c;
    marcadores[c.id] = m;
  });

  // Agrupación propia: se recalcula entera en cada cambio de zoom/vista, así los números
  // nunca se quedan «colgados» al acercarse (fallo del mapa de referencia).
  var capaPuntos = L.layerGroup().addTo(mapa);   // puntos sueltos (se conservan entre zooms)
  var capaGrupos = L.layerGroup().addTo(mapa);   // círculos con número (se rehacen en cada zoom)
  var DIST_GRUPO = 40; // px
  function reagrupar() {
    capaGrupos.clearLayers();
    var restantes = completas.map(function (c) { return { c: c, p: mapa.latLngToLayerPoint([c.lat, c.lon]) }; });
    while (restantes.length) {
      var a = restantes.shift(), grupo = [a];
      restantes = restantes.filter(function (b) {
        if (a.p.distanceTo(b.p) < DIST_GRUPO) { grupo.push(b); return false; }
        return true;
      });
      if (grupo.length === 1) {
        if (!capaPuntos.hasLayer(marcadores[a.c.id])) capaPuntos.addLayer(marcadores[a.c.id]);
        continue;
      }
      // Los puntos agrupados se quitan (si tenían el bocadillo abierto, se cierra con ellos)
      grupo.forEach(function (g) { if (capaPuntos.hasLayer(marcadores[g.c.id])) capaPuntos.removeLayer(marcadores[g.c.id]); });
      var limites = L.latLngBounds(grupo.map(function (g) { return [g.c.lat, g.c.lon]; }));
      var nombres = grupo.map(function (g) { return g.c.nombre; }).join(', ');
      var grupoM = L.marker(limites.getCenter(), {
        keyboard: true, title: nombres + ' · ' + T.ampliar,
        icon: L.divIcon({ className: 'mapa-grupo', iconSize: [48, 48], iconAnchor: [24, 24],
          html: '<span>' + grupo.length + '</span>' })
      });
      grupoM.on('click', (function (lim) {
        return function () { mapa.flyToBounds(lim.pad(0.6), { maxZoom: 13, duration: 0.8 }); };
      })(limites));
      capaGrupos.addLayer(grupoM);
    }
    // Nombres visibles solo con zoom suficiente
    mapa.getContainer().classList.toggle('con-nombres', mapa.getZoom() >= 8);
    colocarNombres();
  }

  // Si el nombre de un punto chocaría con el punto o el nombre de su vecino de la derecha,
  // se coloca a la izquierda; si tampoco cabe, se oculta (el bocadillo lo muestra igualmente).
  function colocarNombres() {
    var sueltos = completas.filter(function (c) { return capaPuntos.hasLayer(marcadores[c.id]); })
      .map(function (c) { return { c: c, p: mapa.latLngToLayerPoint([c.lat, c.lon]) }; })
      .sort(function (a, b) { return a.p.x - b.p.x; });
    sueltos.forEach(function (a, i) {
      var el = marcadores[a.c.id].getElement(); if (!el) return;
      var choca = function (b) { return b !== a && Math.abs(b.p.y - a.p.y) < 22 && b.p.x - a.p.x > 0 && b.p.x - a.p.x < 30 + a.c.nombre.length * 7.5; };
      var chocaIzq = function (b) { return b !== a && Math.abs(b.p.y - a.p.y) < 22 && a.p.x - b.p.x > 0 && a.p.x - b.p.x < 30 + a.c.nombre.length * 7.5; };
      var derecha = sueltos.some(choca), izquierda = sueltos.some(chocaIzq);
      el.classList.toggle('nombre-izq', derecha && !izquierda);
      el.classList.toggle('nombre-oculto', derecha && izquierda);
    });
  }
  mapa.on('zoomend', reagrupar);
  reagrupar();

  mapa.on('popupopen', function (e) {
    var b = e.popup.getElement().querySelector('[data-abrir]');
    if (b) b.onclick = function () { abrirVisor(porId[b.getAttribute('data-abrir')]); };
  });

  // Lista de la izquierda
  document.querySelectorAll('.mapa-ciudad').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var c = porId[btn.getAttribute('data-id')];
      document.querySelectorAll('.mapa-ciudad.activa').forEach(function (o) { o.classList.remove('activa'); });
      btn.classList.add('activa');
      var destino = Math.max(mapa.getZoom(), 10);
      mapa.flyTo([c.lat, c.lon], destino, { duration: 0.8 });
      mapa.once('moveend', function () {
        if (c.estado === 'completa') {
          reagrupar();
          marcadores[c.id].openPopup();
        } else {
          L.popup({ className: 'mapa-bocadillo mapa-bocadillo-simple', offset: [0, -4] })
            .setLatLng([c.lat, c.lon])
            .setContent('<div class="bocadillo-simple"><strong>' + esc(c.nombre) + '</strong><small>' +
              esc(c.provincia) + '</small><span>' + esc(T.elaboracion_aviso) + '</span></div>')
            .openOn(mapa);
        }
      });
    });
  });

  /* ---------------- Visor de capas (estilo QGIS) ---------------- */
  var visor = document.getElementById('visor');
  var vMapa = null, vCapas = [], vFondo = null, ultimoFoco = null;
  var FONDOS = {
    gris: fondoGris,
    osm: function () {
      return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
    },
    ign: function () {
      return L.tileLayer('https://www.ign.es/wmts/ign-base?request=GetTile&service=WMTS&version=1.0.0&layer=IGNBaseTodo&style=default&format=image/jpeg&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}',
        { maxZoom: 20, attribution: '&copy; <a href="https://www.ign.es">Instituto Geográfico Nacional</a>' });
    },
    pnoa: function () {
      return L.tileLayer('https://www.ign.es/wmts/pnoa-ma?request=GetTile&service=WMTS&version=1.0.0&layer=OI.OrthoimageCoverage&style=default&format=image/jpeg&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}',
        { maxZoom: 20, attribution: 'PNOA &copy; <a href="https://www.ign.es">Instituto Geográfico Nacional</a>' });
    },
    ninguno: function () { return null; }
  };

  function ponerFondo(clave) {
    if (vFondo) { vMapa.removeLayer(vFondo); vFondo = null; }
    vFondo = FONDOS[clave]();
    if (vFondo) vFondo.addTo(vMapa); // los mosaicos van siempre debajo de las capas vectoriales
  }
  document.getElementById('visor-fondo').addEventListener('change', function () { ponerFondo(this.value); });

  function tablaAtributos(props) {
    var claves = Object.keys(props || {}).filter(function (k) { return k.charAt(0) !== '_'; });
    if (!claves.length) return '<em>' + esc(T.sin_atributos) + '</em>';
    return '<table class="visor-tabla">' + claves.map(function (k) {
      return '<tr><th>' + esc(k) + '</th><td>' + esc(props[k]) + '</td></tr>';
    }).join('') + '</table>';
  }

  // Estilo de una capa: color único, o por categorías si la capa trae «_estilo»
  function estiloCapa(def, i) {
    var color = def.color || COLORES[i % COLORES.length];
    return function (f) {
      var c = color;
      if (def.categorias && f.properties) {
        var v = f.properties[def.categorias.campo];
        c = def.categorias.colores[v] || color;
      }
      return { color: c, weight: def.contorno ? 2.5 : 1, fillColor: c, fillOpacity: def.contorno ? 0 : 0.55, opacity: 0.9,
        dashArray: def.contorno ? '6 4' : null };
    };
  }

  function anadirCapa(def, datos, i) {
    var estilo = estiloCapa(def, i);
    var capa = L.geoJSON(datos, {
      style: estilo,
      pointToLayer: function (f, ll) {
        var s = estilo(f);
        return L.circleMarker(ll, { radius: 6, color: '#fff', weight: 1.5, fillColor: s.fillColor, fillOpacity: 0.95 });
      },
      onEachFeature: function (f, l) { l.bindPopup(tablaAtributos(f.properties), { className: 'visor-identificar', maxWidth: 320 }); }
    }).addTo(vMapa);
    var n = (datos.features || []).length;
    vCapas.push({ def: def, capa: capa });
    pintarFilaCapa(def, capa, n, estilo, i);
    return capa;
  }

  function pintarFilaCapa(def, capa, n, estilo, i) {
    var lista = document.getElementById('visor-lista-capas');
    var li = document.createElement('li');
    var color = def.color || COLORES[i % COLORES.length];
    var leyenda = '';
    if (def.categorias) {
      leyenda = '<ul class="visor-leyenda">' + Object.keys(def.categorias.colores).map(function (k) {
        return '<li><span class="muestra" style="background:' + def.categorias.colores[k] + '"></span>' + esc(k) + '</li>';
      }).join('') + '</ul>';
    }
    var muestra = def.contorno
      ? '<span class="muestra muestra-contorno" style="border-color:' + color + '"></span>'
      : '<span class="muestra" style="background:' + (def.categorias ? 'linear-gradient(90deg,' + Object.values(def.categorias.colores).join(',') + ')' : color) + '"></span>';
    li.innerHTML = '<label><input type="checkbox" checked> ' + muestra + '<span class="capa-nombre">' + esc(def.nombre) + '</span>' +
      '<small>' + n + ' ' + esc(T.entidades) + '</small></label>' +
      '<button type="button" class="capa-zoom" title="' + esc(T.zoom_capa) + '" aria-label="' + esc(T.zoom_capa) + ': ' + esc(def.nombre) + '">⌖</button>' + leyenda;
    li.querySelector('input').addEventListener('change', function () {
      if (this.checked) capa.addTo(vMapa); else vMapa.removeLayer(capa);
    });
    li.querySelector('.capa-zoom').addEventListener('click', function () {
      var b = capa.getBounds(); if (b.isValid()) vMapa.flyToBounds(b, { padding: [30, 30], duration: 0.6 });
    });
    lista.insertBefore(li, lista.firstChild); // como en QGIS: la última capa añadida arriba
  }

  // Capas de demostración (datos ficticios) mientras no exista el geopackage
  function capasDemo(c) {
    var dLat = 0.0022, dLon = 0.0028, filas = 5, cols = 6, feats = [];
    var niveles = ['Baja', 'Media', 'Alta', 'Muy alta'];
    var lat0 = c.lat - dLat * filas / 2, lon0 = c.lon - dLon * cols / 2;
    for (var f = 0; f < filas; f++) for (var k = 0; k < cols; k++) {
      var la = lat0 + f * dLat, lo = lon0 + k * dLon, m = 0.00025;
      var nivel = niveles[(f * 7 + k * 3 + c.id.length) % 4];
      feats.push({ type: 'Feature', properties: { manzana: 'M-' + (f * cols + k + 1), vulnerabilidad: nivel, datos: 'ficticios' },
        geometry: { type: 'Polygon', coordinates: [[[lo + m, la + m], [lo + dLon - m, la + m], [lo + dLon - m, la + dLat - m], [lo + m, la + dLat - m], [lo + m, la + m]]] } });
    }
    var contorno = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { ambito: c.nombre, datos: 'ficticios' },
      geometry: { type: 'Polygon', coordinates: [[[lon0, lat0], [lon0 + cols * dLon, lat0], [lon0 + cols * dLon, lat0 + filas * dLat], [lon0, lat0 + filas * dLat], [lon0, lat0]]] } }] };
    anadirCapa({ nombre: T.demo_contorno, contorno: true, color: '#1900ab' }, contorno, 0);
    anadirCapa({ nombre: T.demo_capa, categorias: { campo: 'vulnerabilidad',
      colores: { 'Baja': '#6cb0ff', 'Media': '#ffd166', 'Alta': '#ff7502', 'Muy alta': '#c1121f' } } },
      { type: 'FeatureCollection', features: feats }, 1);
  }

  function abrirVisor(c) {
    if (!c) return;
    ultimoFoco = document.activeElement;
    visor.hidden = false;
    document.documentElement.classList.add('con-visor');
    document.getElementById('visor-titulo').textContent = c.nombre;
    var lista = document.getElementById('visor-lista-capas'); lista.innerHTML = '';
    var aviso = document.getElementById('visor-aviso'); aviso.hidden = true;
    var descargar = document.getElementById('visor-descargar');
    descargar.removeAttribute('href'); descargar.classList.add('desactivado');
    descargar.textContent = T.gpkg_pendiente;

    if (!vMapa) {
      vMapa = L.map('visor-mapa', { zoomControl: true, maxZoom: 20 });
      L.control.scale({ imperial: false }).addTo(vMapa);
      var estado = document.getElementById('visor-estado');
      vMapa.on('mousemove', function (e) {
        estado.textContent = 'Lat ' + e.latlng.lat.toFixed(5) + '  ·  Lon ' + e.latlng.lng.toFixed(5) + '  ·  Zoom ' + vMapa.getZoom();
      });
    }
    vCapas.forEach(function (x) { vMapa.removeLayer(x.capa); }); vCapas = [];
    vMapa.setView([c.lat, c.lon], c.zoom || 14);
    ponerFondo(document.getElementById('visor-fondo').value);
    setTimeout(function () { vMapa.invalidateSize(); }, 50);
    document.getElementById('visor-cerrar').focus();

    var ruta = base + '/assets/capas/' + c.id + '/';
    fetch(ruta + 'capas.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('sin geopackage'); return r.json(); })
      .then(function (manifiesto) {
        descargar.href = base + '/assets/gpkg/' + c.id + '.gpkg';
        descargar.classList.remove('desactivado');
        descargar.textContent = T.descargar;
        var todas = L.latLngBounds([]);
        return manifiesto.capas.reduce(function (p, def, i) {
          return p.then(function () {
            return fetch(ruta + def.archivo).then(function (r) { return r.json(); })
              .then(function (g) { var capa = anadirCapa(def, g, i); var b = capa.getBounds(); if (b.isValid()) todas.extend(b); });
          });
        }, Promise.resolve()).then(function () { if (todas.isValid()) vMapa.fitBounds(todas, { padding: [20, 20] }); });
      })
      .catch(function () {
        aviso.textContent = T.demo_aviso; aviso.hidden = false;
        capasDemo(c);
      });
  }

  function cerrarVisor() {
    visor.hidden = true;
    document.documentElement.classList.remove('con-visor');
    if (ultimoFoco) ultimoFoco.focus();
  }
  document.getElementById('visor-cerrar').addEventListener('click', cerrarVisor);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !visor.hidden) cerrarVisor(); });
})();
