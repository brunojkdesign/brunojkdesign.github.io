// Filtro dos projetos e galeria ampliada
(function () {
  var grid = document.querySelector('.grid');
  var fb = document.querySelectorAll('.filters button');
  function fixOrphan() {
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    cards.forEach(function (c) { c.classList.remove('wide'); });
    var vis = cards.filter(function (c) { return !c.hidden; });
    var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    if (cols > 1 && vis.length % cols === 1) vis[vis.length - 1].classList.add('wide');
  }
  if (fb.length) {
    fb.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f;
        fb.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        grid.querySelectorAll('.card').forEach(function (c) {
          c.hidden = !(f === 'todos' || (c.dataset.cat || '').split(' ').indexOf(f) > -1);
        });
        fixOrphan();
      });
    });
    fixOrphan();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fixOrphan, 120); });
  }

  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  if (!shots.length) return;
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Imagem ampliada');
  lb.innerHTML = '<img alt=""><p></p><button class="x" aria-label="Fechar">×</button><button class="pv" aria-label="Imagem anterior">‹</button><button class="nx" aria-label="Próxima imagem">›</button>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('p'), i = 0, last = null;
  var btns = Array.prototype.slice.call(lb.querySelectorAll('button'));
  if (shots.length < 2) { lb.querySelector('.pv').hidden = true; lb.querySelector('.nx').hidden = true; btns = [btns[0]]; }
  function show(k) {
    i = (k + shots.length) % shots.length;
    var s = shots[i].querySelector('img');
    img.src = s.getAttribute('src'); img.alt = s.alt;
    cap.textContent = (shots[i].querySelector('figcaption') || {}).textContent || '';
  }
  function open(k) { last = document.activeElement; show(k); lb.classList.add('on'); document.body.classList.add('lb-open'); btns[0].focus(); }
  function close() { lb.classList.remove('on'); document.body.classList.remove('lb-open'); if (last) last.focus(); }
  shots.forEach(function (s, k) {
    var c = s.querySelector('figcaption');
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.setAttribute('aria-label', 'Ampliar imagem' + (c ? ': ' + c.textContent : ''));
    s.addEventListener('click', function () { open(k); });
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(k); } });
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  lb.querySelector('.x').addEventListener('click', close);
  lb.querySelector('.pv').addEventListener('click', function () { show(i - 1); });
  lb.querySelector('.nx').addEventListener('click', function () { show(i + 1); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && shots.length > 1) show(i - 1);
    if (e.key === 'ArrowRight' && shots.length > 1) show(i + 1);
    if (e.key === 'Tab') {
      var k = btns.indexOf(document.activeElement);
      e.preventDefault();
      btns[(k + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
    }
  });
})();
