// Mosaico del equipo.
// - Con ratón: la tarjeta gira al pasar el cursor (lo hace el CSS).
// - En pantallas táctiles: gira al tocarla; al tocar otra, la anterior vuelve.
// - Con teclado: Intro o espacio la giran.
(function () {
  var tactil = window.matchMedia('(hover: none)').matches;
  function girar(t) {
    var abierta = t.classList.contains('girada');
    document.querySelectorAll('.tarjeta.girada').forEach(function (o) { o.classList.remove('girada'); });
    if (!abierta) t.classList.add('girada');
  }
  document.querySelectorAll('.tarjeta').forEach(function (t) {
    if (tactil) t.addEventListener('click', function (e) {
      if (e.target.closest('a') && t.classList.contains('girada')) return; // deja abrir el enlace (DOI)
      if (e.target.closest('a')) e.preventDefault();
      girar(t);
    });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girar(t); }
    });
  });
})();
