// Carruseles de tarjetas (página Proyecto). Admite un carrusel dentro de otro
// (las fases van dentro de una tarjeta): cada carrusel solo controla sus tarjetas
// directas, sus flechas y sus puntos.
// Se desliza con el dedo, la rueda horizontal, las flechas de pantalla o las del teclado.
(function () {
  function hijo(el, clase) {
    return Array.prototype.filter.call(el.children, function (h) { return h.classList.contains(clase); })[0] || null;
  }
  document.querySelectorAll('[data-carrusel]').forEach(function (c) {
    var pista = hijo(c, 'carrusel-pista');
    if (!pista) return;
    var diapos = Array.prototype.filter.call(pista.children, function (h) { return h.classList.contains('diapo'); });
    var controles = hijo(c, 'carrusel-controles');
    var ant = controles && controles.querySelector('[data-anterior]');
    var sig = controles && controles.querySelector('[data-siguiente]');
    var contador = controles && controles.querySelector('.carrusel-contador');
    var puntos = hijo(c, 'carrusel-puntos');
    var actual = 0;

    if (puntos) diapos.forEach(function (d, i) {
      var p = document.createElement('button');
      p.type = 'button';
      var t = d.querySelector('h2, h3');
      p.setAttribute('aria-label', (i + 1) + ' · ' + (t ? t.textContent : ''));
      p.title = t ? t.textContent : '';
      p.addEventListener('click', function () { ir(i); });
      puntos.appendChild(p);
    });

    function pintar() {
      if (contador) contador.textContent = (actual + 1) + ' / ' + diapos.length;
      if (ant) ant.disabled = actual === 0;
      if (sig) sig.disabled = actual === diapos.length - 1;
      if (puntos) Array.prototype.forEach.call(puntos.children, function (p, i) { p.classList.toggle('activo', i === actual); });
      diapos.forEach(function (d, i) { d.classList.toggle('activa', i === actual); });
    }
    function ir(i) {
      i = Math.max(0, Math.min(diapos.length - 1, i));
      actual = i; pintar();   // se actualiza ya, aunque el desplazamiento siga en marcha
      pista.scrollTo({ left: diapos[i].offsetLeft - pista.offsetLeft, behavior: 'smooth' });
    }
    function marcar() {
      // la tarjeta activa es la más cercana al borde izquierdo de la pista
      var x = pista.scrollLeft, mejor = 0, dist = Infinity;
      diapos.forEach(function (d, i) {
        var dd = Math.abs(d.offsetLeft - pista.offsetLeft - x);
        if (dd < dist) { dist = dd; mejor = i; }
      });
      if (pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4) mejor = diapos.length - 1;
      actual = mejor; pintar();
    }
    if (ant) ant.addEventListener('click', function () { ir(actual - 1); });
    if (sig) sig.addEventListener('click', function () { ir(actual + 1); });
    pista.addEventListener('keydown', function (e) {
      if (e.target !== pista) return;   // las flechas del teclado mueven solo el carrusel enfocado
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1); }
    });
    var t;
    pista.addEventListener('scroll', function (e) {
      if (e.target !== pista) return;
      clearTimeout(t); t = setTimeout(marcar, 150);
    }, { passive: true });
    window.addEventListener('resize', marcar);
    marcar();
  });
})();
