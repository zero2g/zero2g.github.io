// Carrusel de tarjetas (página Proyecto): se desliza con el dedo, la rueda horizontal,
// las flechas de pantalla o las flechas del teclado.
(function () {
  document.querySelectorAll('[data-carrusel]').forEach(function (c) {
    var pista = c.querySelector('.carrusel-pista');
    var diapos = Array.prototype.slice.call(pista.querySelectorAll('.diapo'));
    var ant = c.querySelector('[data-anterior]'), sig = c.querySelector('[data-siguiente]');
    var contador = c.querySelector('.carrusel-contador'), puntos = c.querySelector('.carrusel-puntos');
    var actual = 0;

    diapos.forEach(function (d, i) {
      var p = document.createElement('button');
      p.type = 'button';
      var t = d.querySelector('h2');
      p.setAttribute('aria-label', (i + 1) + ' · ' + (t ? t.textContent : ''));
      p.title = t ? t.textContent : '';
      p.addEventListener('click', function () { ir(i); });
      puntos.appendChild(p);
    });

    function ir(i) {
      i = Math.max(0, Math.min(diapos.length - 1, i));
      actual = i; pintar();   // se actualiza ya, aunque el desplazamiento siga en marcha
      pista.scrollTo({ left: diapos[i].offsetLeft - pista.offsetLeft, behavior: 'smooth' });
    }
    function pintar() {
      contador.textContent = (actual + 1) + ' / ' + diapos.length;
      ant.disabled = actual === 0;
      sig.disabled = actual === diapos.length - 1;
      Array.prototype.forEach.call(puntos.children, function (p, i) { p.classList.toggle('activo', i === actual); });
      diapos.forEach(function (d, i) { d.classList.toggle('activa', i === actual); });
    }
    function marcar() {
      // la diapositiva activa es la que está más cerca del borde izquierdo de la pista
      var x = pista.scrollLeft, mejor = 0, dist = Infinity;
      diapos.forEach(function (d, i) {
        var dd = Math.abs(d.offsetLeft - pista.offsetLeft - x);
        if (dd < dist) { dist = dd; mejor = i; }
      });
      if (pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4) mejor = diapos.length - 1;
      actual = mejor;
      pintar();
    }
    ant.addEventListener('click', function () { ir(actual - 1); });
    sig.addEventListener('click', function () { ir(actual + 1); });
    pista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1); }
    });
    var t;
    pista.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(marcar, 150); }, { passive: true });
    window.addEventListener('resize', marcar);
    marcar();
  });
})();
