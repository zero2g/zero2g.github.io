// Logotipo zero2g (cabecera y salvapantallas): las dos tintas se separan en la dirección del ratón,
// como el logo de Pulp. Desplazamiento base: hasta 3 px en horizontal y 2 px en vertical
// (el salvapantallas lo multiplica con --k en el CSS).
(function () {
  var logos = document.querySelectorAll('.logo');
  if (!logos.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return; // en táctil se queda el desajuste fijo
  var MAX_X = 3, MAX_Y = 2, pendiente = null;
  window.addEventListener('pointermove', function (e) {
    pendiente = e;
    requestAnimationFrame(function () {
      if (!pendiente) return;
      var x = (pendiente.clientX / window.innerWidth - 0.5) * 2;   // -1 … 1
      var y = (pendiente.clientY / window.innerHeight - 0.5) * 2;  // -1 … 1
      logos.forEach(function (l) {
        l.style.setProperty('--dx', (x * MAX_X).toFixed(2) + 'px');
        l.style.setProperty('--dy', (y * MAX_Y).toFixed(2) + 'px');
      });
      pendiente = null;
    });
  }, { passive: true });
})();
