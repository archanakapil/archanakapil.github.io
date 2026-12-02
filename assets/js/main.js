(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // Flow tabs
  var tabs = document.querySelectorAll('[role="tab"]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var list = sibs(tab), i = list.indexOf(tab);
      if (e.key === 'ArrowRight') { e.preventDefault(); select(list[(i + 1) % list.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(list[(i - 1 + list.length) % list.length], true); }
    });
  });
  function sibs(tab) { return Array.prototype.slice.call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')); }
  function select(tab, focus) {
    sibs(tab).forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }

  // Lightbox
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Screen preview');
  lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">✕</button><button class="lb-btn lb-prev" aria-label="Previous screen">‹</button><img alt=""><button class="lb-btn lb-next" aria-label="Next screen">›</button><p class="lb-cap"></p>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
  var group = [], idx = 0, lastFocus = null;
  function show(i) {
    idx = (i + group.length) % group.length;
    var im = group[idx];
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    lbCap.textContent = im.alt + '  ·  ' + (idx + 1) + ' / ' + group.length;
  }
  document.addEventListener('click', function (e) {
    var im = e.target.closest('img.phone, .zoom');
    if (!im || lb.contains(im)) return;
    var scope = im.closest('[data-gallery]') || document.body;
    group = Array.prototype.slice.call(scope.querySelectorAll('img.phone, img.zoom')).filter(function (g) { return !g.closest('[hidden]'); });
    lastFocus = document.activeElement;
    show(group.indexOf(im));
    lb.classList.add('open');
    lb.querySelector('.lb-close').focus();
  });
  function close() { lb.classList.remove('open'); if (lastFocus) lastFocus.focus(); }
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
  // keyboard access to screens
  document.querySelectorAll('img.phone, img.zoom').forEach(function (im) {
    im.tabIndex = 0;
    im.setAttribute('role', 'button');
    im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); im.click(); } });
  });
})();
