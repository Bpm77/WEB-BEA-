// Menú móvil compartido
(function () {
  var t = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  if (!t || !nav) return;
  t.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    t.setAttribute('aria-expanded', String(open));
  });
})();
