/* Site v2 PREVIEW guard: nothing leaves this page. Loaded first in <head>.
   Blocks every non-GET request to another host (GHL webhooks, Zapier, Calendly API), sendBeacon, external form posts,
   and replaces Meta Pixel / GA4 with no-ops. Shows a small toast so the reviewer knows the form "worked" but sent nothing. */
(function () {
  var same = function (u) { try { return new URL(u, location.href).host === location.host; } catch (e) { return true; } };
  var toast = function () {
    var t = document.getElementById('v2-toast');
    if (!t) {
      t = document.createElement('div'); t.id = 'v2-toast'; t.setAttribute('role', 'status');
      t.textContent = 'Preview only: this form is switched off, nothing was sent.';
      (document.body || document.documentElement).appendChild(t);
    }
    t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 4200);
  };
  var nofn = function () {}; nofn.callMethod = nofn; nofn.queue = []; nofn.push = nofn; nofn.loaded = true;
  try { Object.defineProperty(window, 'fbq', { get: function () { return nofn; }, set: function () {} }); } catch (e) {}
  try { Object.defineProperty(window, 'gtag', { get: function () { return nofn; }, set: function () {} }); } catch (e) {}
  window.dataLayer = []; window.dataLayer.push = function () { return 0; };
  var of = window.fetch;
  window.fetch = function (u, o) {
    var url = typeof u === 'string' ? u : (u && u.url) || '';
    var m = ((o && o.method) || (u && u.method) || 'GET').toUpperCase();
    if (m !== 'GET' && !same(url)) { toast(); return Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } })); }
    return of.apply(this, arguments);
  };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { toast(); return true; };
  var xo = XMLHttpRequest.prototype.open, xs = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this._v2block = String(m).toUpperCase() !== 'GET' && !same(u); return xo.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function () {
    if (!this._v2block) return xs.apply(this, arguments);
    toast(); var x = this;
    Object.defineProperty(x, 'readyState', { value: 4 }); Object.defineProperty(x, 'status', { value: 200 });
    Object.defineProperty(x, 'responseText', { value: '{}' });
    setTimeout(function () { x.onreadystatechange && x.onreadystatechange(); x.onload && x.onload(); }, 50);
  };
  document.addEventListener('submit', function (ev) {
    var f = ev.target, a = f.getAttribute('action');
    if (a && !same(a)) { ev.preventDefault(); toast(); }
  }, true);
})();
