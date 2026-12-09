/* Site v2 behaviour layer (V3 visual). Never changes text: only classes, wrappers and motion. */
(function () {
  var d = document, h = d.getElementById('v2h');
  // header: shadow on scroll, dropdowns by click/tap, mobile drawer
  if (h) {
    var onS = function () { h.classList.toggle('scrolled', scrollY > 8); };
    addEventListener('scroll', onS, { passive: true }); onS();
    h.querySelectorAll('.v2h-dd>button').forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.parentNode, open = !li.classList.contains('open');
        h.querySelectorAll('.v2h-dd.open').forEach(function (x) { if (x !== li) { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); } });
        li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
      });
    });
    d.addEventListener('click', function (ev) { if (!h.contains(ev.target)) h.querySelectorAll('.v2h-dd.open').forEach(function (x) { x.classList.remove('open'); }); });
    var bg = h.querySelector('.v2h-burger');
    bg.addEventListener('click', function () { var o = !h.classList.contains('menu-open'); h.classList.toggle('menu-open', o); bg.setAttribute('aria-expanded', o); d.documentElement.style.overflow = o ? 'hidden' : ''; });
  }
  var main = d.getElementById('v2-main');
  if (!main || d.body.classList.contains('v2-home')) return;

  // ---- classify the page's own buttons by how they look on the live site, then restyle by role
  var rgb = function (c) { var m = (c || '').match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  var lum = function (a) { return (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255; };
  var solid = function (a) { return a.length < 4 || a[3] > 0.5; };
  var ctxDark = function (el) {
    for (var p = el.parentElement; p && p !== d.body; p = p.parentElement) {
      var b = rgb(getComputedStyle(p).backgroundColor);
      if (solid(b) && (b.length < 4 || b[3] > 0)) return lum(b) < 0.35;
    }
    return false;
  };
  var btnSel = 'a.btn, button.btn, a.elementor-button, .elementor-button-link, button[type=submit], input[type=submit], a[class*="-btn"], button[class*="-btn"], .mhtv-cta, #apply a, .apply a.go, .apply button';
  main.querySelectorAll(btnSel).forEach(function (b) {
    if (b.closest('.opts, .opt, .v2h, .v2f') || b.classList.contains('opt')) return;
    var cs = getComputedStyle(b), bg = rgb(cs.backgroundColor), fg = rgb(cs.color), dark = ctxDark(b);
    var role;
    if (solid(bg) && lum(bg) < 0.35) role = 'v2-b1';               // filled dark -> primary (blue)
    else if (solid(bg) && lum(bg) > 0.7 && dark) role = 'v2-b3';   // white on a dark block -> white
    else if (dark) role = 'v2-b4';                                 // outline on dark -> ghost
    else role = 'v2-b2';                                           // outline / white on light -> secondary
    b.classList.add('v2-b', role);
    var t = (b.textContent || '').trim();
    if ((role === 'v2-b1' || role === 'v2-b3') && !/[→›»>]$/.test(t) && !b.querySelector('svg') && t.length < 48) b.classList.add('v2-arrow');
  });
  // fields with a visible border get the rounded V3 field style (borderless inputs inside boxes are left alone)
  main.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=submit]):not([type=range]), select, textarea').forEach(function (i) {
    if (parseFloat(getComputedStyle(i).borderTopWidth) >= 1) i.classList.add('v2-field');
  });
  // boxes drawn with a heavy black border become soft rounded cards
  main.querySelectorAll('div, aside, section, form, fieldset').forEach(function (el) {
    if (/-rail$/.test(el.className) || el.closest('[class$="-rail"]')) return;
    var cs = getComputedStyle(el), bw = parseFloat(cs.borderTopWidth), bc = rgb(cs.borderTopColor);
    if (bw >= 2 && parseFloat(cs.borderBottomWidth) >= 2 && parseFloat(cs.borderLeftWidth) >= 2 && lum(bc) < 0.3) el.classList.add('v2-box');
  });
  // black blocks that are not full width become rounded cards
  main.querySelectorAll('div, aside, section, figure, form, nav, span, b, strong, p, em, i, small, label').forEach(function (el) {
    if (el.closest('.v2-b, .opt, .opts, button, a.btn')) return;
    var cs = getComputedStyle(el), bg = rgb(cs.backgroundColor);
    if (!solid(bg) || lum(bg) > 0.12) return;
    var r = el.getBoundingClientRect(), w = r.width, h = r.height, t = (el.textContent || '').trim();
    if (w > 0 && w <= 34 && h <= 34 && t.length <= 3) el.classList.add('v2-badge');          // numbered squares -> blue badges
    else if (w > 0 && h <= 46 && t.length <= 70 && el.children.length <= 2 && !/^(DIV|SECTION|FORM|NAV|ASIDE)$/.test(el.tagName)) el.classList.add('v2-pill'); // black tags -> pills
    else if (w > 0 && h > 46 && w < innerWidth - 40) el.classList.add('v2-darkcard');
  });

  // highlight the last word of each hero H1 (same text, wrapped in a span)
  main.querySelectorAll('h1').forEach(function (h1) {
    if (h1.querySelector('.v2-hl') || h1.children.length > 2) return;
    var walker = d.createTreeWalker(h1, NodeFilter.SHOW_TEXT), last = null, n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) last = n;
    if (!last) return;
    var m = last.nodeValue.match(/^([\s\S]*?)(\S+)(\s*)$/);
    if (!m) return;
    var span = d.createElement('span'); span.className = 'v2-hl'; span.textContent = m[2];
    var frag = d.createDocumentFragment();
    if (m[1]) frag.appendChild(d.createTextNode(m[1]));
    frag.appendChild(span); if (m[3]) frag.appendChild(d.createTextNode(m[3]));
    last.parentNode.replaceChild(frag, last);
  });

  // scroll reveal for sections and cards
  var sel = 'section, .sec, .row, .crit, .three>div, .card, .ev, .tier, .mpc-tier, .q, .fit, .lev, .chapter, article';
  var els = [].slice.call(main.querySelectorAll(sel)).filter(function (el) {
    return el.offsetParent !== null && el.getBoundingClientRect().top > innerHeight * 0.9 && !el.closest('form, .sheet, [class*="gate"], [class*="step"]');
  });
  els = els.filter(function (el) { return !els.some(function (o) { return o !== el && o.contains(el); }); });
  if (location.hash === '#shot' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('v2-in'); io.unobserve(x.target); } });
  }, { threshold: 0.12 });
  els.forEach(function (el) { el.classList.add('v2-rv'); io.observe(el); });
})();
