(function () {
  'use strict';

  /* ---------- Press start ---------- */
  var start = document.getElementById('start');
  var startBtn = document.getElementById('startBtn');
  function begin() {
    start.classList.add('is-gone');
    sessionStorage.setItem('bea-started', '1');
    unlock('inicio');
  }
  if (sessionStorage.getItem('bea-started')) start.classList.add('is-gone');
  else startBtn.focus();
  startBtn.addEventListener('click', begin);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !start.classList.contains('is-gone')) { e.preventDefault(); begin(); }
  });

  /* ---------- Logros ---------- */
  var ACH = [
    { id: 'inicio',    text: 'Pulsar start' },
    { id: 'sobremi',   text: 'Has conocido a Bea' },
    { id: 'portfolio', text: 'Has sacado una cinta de la videoteca' },
    { id: 'beavision', text: 'Has sintonizado Beavisión' },
    { id: 'aprender',  text: 'Has entrado a clase' },
    { id: 'colabora',  text: 'Has elegido modo de juego' },
    { id: 'antonia',   text: 'Has visitado Antonia Estudio' }
  ];
  var got = {};
  try { got = JSON.parse(localStorage.getItem('bea-logros') || '{}'); } catch (e) { got = {}; }
  var list = document.getElementById('achList');
  var count = document.getElementById('achCount');
  var reward = document.getElementById('reward');
  var toast = document.getElementById('toast');
  var toastTimer;

  function renderAch() {
    list.innerHTML = '';
    var n = 0;
    ACH.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = got[a.id] ? a.text : '???';
      if (got[a.id]) { li.classList.add('is-on'); n++; }
      list.appendChild(li);
      var icon = document.querySelector('.icon[data-open="' + a.id + '"]');
      if (icon) icon.classList.toggle('is-done', !!got[a.id]);
    });
    count.textContent = n + '/' + ACH.length;
    reward.hidden = n < ACH.length;
  }
  function unlock(id) {
    var a = ACH.filter(function (x) { return x.id === id; })[0];
    if (!a || got[id]) return;
    got[id] = true;
    localStorage.setItem('bea-logros', JSON.stringify(got));
    renderAch();
    toast.innerHTML = '';
    var b = document.createElement('b'); b.textContent = '¡Logro desbloqueado!';
    toast.appendChild(b);
    toast.appendChild(document.createTextNode(a.text));
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2600);
  }
  renderAch();

  /* ---------- Ventanas ---------- */
  var z = 20;
  var tabs = document.getElementById('tabs');
  var mobile = window.matchMedia('(max-width: 760px)');
  var opened = 0;

  // barra de título y botón de cerrar en cada ventana
  document.querySelectorAll('.win').forEach(function (w) {
    var bar = document.createElement('div');
    bar.className = 'win__bar';
    var t = document.createElement('span'); t.textContent = w.dataset.title;
    var x = document.createElement('button'); x.className = 'win__close'; x.setAttribute('aria-label', 'Cerrar'); x.textContent = '×';
    x.addEventListener('click', function () { closeWin(w); });
    bar.appendChild(t); bar.appendChild(x);
    w.insertBefore(bar, w.firstChild);
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', w.dataset.title);
    w.addEventListener('pointerdown', function () { focusWin(w); });
    drag(w, bar);
  });

  function focusWin(w) {
    w.style.zIndex = ++z;
    tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-top', b.dataset.win === w.id); });
  }
  function openWin(id) {
    var w = document.getElementById('w-' + id);
    if (!w) return;
    if (w.hidden) {
      w.hidden = false;
      if (!mobile.matches) {
        var vw = window.innerWidth, vh = window.innerHeight;
        var left = Math.max(130, Math.min(vw - w.offsetWidth - 30, vw * 0.2 + (opened % 5) * 90));
        var top = Math.max(20, Math.min(vh - w.offsetHeight - 70, 40 + (opened % 5) * 40));
        w.style.left = left + 'px'; w.style.top = top + 'px';
      }
      opened++;
      var tab = document.createElement('button');
      tab.textContent = w.dataset.title; tab.dataset.win = w.id;
      tab.addEventListener('click', function () { focusWin(w); });
      tabs.appendChild(tab);
    }
    focusWin(w);
    var c = w.querySelector('.win__close'); if (c) c.focus({ preventScroll: true });
    unlock(id);
  }
  function closeWin(w) {
    w.hidden = true;
    var tab = tabs.querySelector('[data-win="' + w.id + '"]');
    if (tab) tab.remove();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open]');
    if (!t) return;
    openWin(t.dataset.open);
    classic.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var top = null, best = -1;
    document.querySelectorAll('.win:not([hidden])').forEach(function (w) {
      var zi = +w.style.zIndex || 0; if (zi > best) { best = zi; top = w; }
    });
    if (top) closeWin(top);
  });

  // arrastrar ventanas (solo en pantallas grandes)
  function drag(w, handle) {
    var sx, sy, ox, oy, on = false;
    handle.addEventListener('pointerdown', function (e) {
      if (mobile.matches || e.target.closest('button')) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', function (e) {
      if (!on) return;
      var nx = Math.max(-w.offsetWidth + 80, Math.min(window.innerWidth - 80, ox + e.clientX - sx));
      var ny = Math.max(0, Math.min(window.innerHeight - 90, oy + e.clientY - sy));
      w.style.left = nx + 'px'; w.style.top = ny + 'px';
    });
    handle.addEventListener('pointerup', function () { on = false; });
  }

  /* ---------- Menú clásico ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var classic = document.getElementById('classic');
  menuBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    classic.hidden = !classic.hidden;
    menuBtn.setAttribute('aria-expanded', String(!classic.hidden));
  });

  /* ---------- Reloj ---------- */
  var clock = document.getElementById('clock');
  function tick() {
    var d = new Date();
    clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick(); setInterval(tick, 30000);
})();
