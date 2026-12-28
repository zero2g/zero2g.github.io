/* ==================================================================
   Mapa interactivo de España (zero2g)
   - Puntos de las ciudades con base de datos y bocadillo con foto y descripción.
   - Lista de ciudades a la izquierda.
   - Al abrir una ciudad se lanza el visor de capas (assets/js/visor.js).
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
        maxZoom: 16, maxNativeZoom: 16, attribution: 'Powered by <a href="https://www.esri.com">Esri</a> | Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, and the GIS user community' }),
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

  /* ---------------- Visor de capas (assets/js/visor.js) ---------------- */
  // Capa de demostración (datos ficticios) mientras la ciudad no tenga geopackage
  function capaDemo(c) {
    var dLat = 0.0022, dLon = 0.0028, filas = 5, cols = 6, feats = [];
    var niveles = ['Baja', 'Media', 'Alta', 'Muy alta'];
    var lat0 = c.lat - dLat * filas / 2, lon0 = c.lon - dLon * cols / 2;
    for (var f = 0; f < filas; f++) for (var k = 0; k < cols; k++) {
      var la = lat0 + f * dLat, lo = lon0 + k * dLon, m = 0.00025;
      feats.push({ type: 'Feature', properties: { manzana: 'M-' + (f * cols + k + 1), vulnerabilidad: niveles[(f * 7 + k * 3 + c.id.length) % 4], datos: 'ficticios' },
        geometry: { type: 'Polygon', coordinates: [[[lo + m, la + m], [lo + dLon - m, la + m], [lo + dLon - m, la + dLat - m], [lo + m, la + dLat - m], [lo + m, la + m]]] } });
    }
    return { type: 'FeatureCollection', features: feats };
  }
  function abrirVisor(c) { if (window.ZERO2G_VISOR) window.ZERO2G_VISOR.abrir(c, capaDemo); }
})();
