// Hollowpine Studios: language menu, cookies and snow.
const LANGS = { en: 'English', ar: 'Arabic', fr: 'French', de: 'German', id: 'Indonesian', it: 'Italian', ja: 'Japanese', pl: 'Polish', pt: 'Portuguese', ru: 'Russian', es: 'Spanish', tr: 'Turkish' };
const $ = id => document.getElementById(id), ask = new URLSearchParams(location.search);
const HOME = location.pathname.startsWith('/hollowpine-studios/') ? '/hollowpine-studios/' : location.pathname.replace(/[^/]*$/, ''); // the page for lost visitors can open at any address
const cookie = k => document.cookie.split('; ').find(c => c.startsWith(k + '='))?.slice(k.length + 1);
const keep = (k, v) => { document.cookie = `${k}=${v}; Max-Age=${v ? 31536000 : 0}; Path=${HOME}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };

// a friend's link used to open the first page
const room = (ask.get('room') || '').toUpperCase(), isRoom = /^[A-Z0-9]{5,6}$/.test(room);
if (isRoom && !$('invite')) location.replace('cabin-chaos.html' + location.search);
if (isRoom && $('invite')) { $('code').textContent = room; $('invite').hidden = false; }

// ---------- language ----------
let lang = [ask.get('lang'), cookie('hp_lang')].find(l => Object.hasOwn(LANGS, l || '')) || 'en';
function speak() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; $('lang-now').textContent = LANGS[lang];
  for (const e of document.querySelectorAll('[data-t]')) { e.textContent = WORDS[lang][e.dataset.t]; e.removeAttribute('aria-label'); }
  for (const a of document.querySelectorAll('a[href]')) { const h = a.getAttribute('href'); if (/^(\.\/|\/hollowpine-studios\/|[a-z-]+\.html)/.test(h)) { const [p, hash] = h.split('#'); a.href = p.split('?')[0] + (lang !== 'en' && cookie('hp_lang') !== lang ? '?lang=' + lang : '') + (hash ? '#' + hash : ''); } } // without the cookie the link carries the language
}
const list = $('lang-list'), all = Object.keys(LANGS); let at = 0;
list.append(...all.map((k, i) => { const d = document.createElement('div'); d.id = 'l' + i; d.setAttribute('role', 'option'); d.textContent = LANGS[k]; d.onclick = () => take(i); d.onpointermove = () => go(i, true); return d; }));
const go = (i, still) => { at = (i + all.length) % all.length; [...list.children].forEach((d, k) => { d.classList.toggle('at', k === at); d.setAttribute('aria-selected', all[k] === lang); }); list.setAttribute('aria-activedescendant', 'l' + at); if (!still) list.children[at].scrollIntoView({ block: 'nearest' }); };
const show = on => { list.hidden = !on; $('lang').setAttribute('aria-expanded', on); if (on) { go(all.indexOf(lang)); list.focus(); } };
function take(i) {
  lang = all[i]; if (cookie('hp_cookies') === 'all') keep('hp_lang', lang);
  const u = new URL(location); u.searchParams.delete('lang'); if (cookie('hp_lang') !== lang && lang !== 'en') u.searchParams.set('lang', lang); history.replaceState(null, '', u); speak(); show(false); $('lang').focus();
}
$('lang').onclick = () => show(list.hidden); list.onblur = () => setTimeout(() => show(false), 150);
list.onkeydown = e => {
  const k = e.key, step = { ArrowDown: 1, ArrowUp: -1 }[k];
  if (k === 'Escape' || k === 'Tab') { show(false); $('lang').focus(); } else if (step) { if (all[at + step]) go(at + step); } else if (k === 'Home') go(0); else if (k === 'End') go(all.length - 1); else if (k === 'Enter' || k === ' ') take(at);
  else if (/^[a-z]$/i.test(k)) { const hit = i => LANGS[all[i]][0].toLowerCase() === k.toLowerCase(), order = all.map((_, i) => (at + 1 + i) % all.length), f = order.find(hit); if (f !== undefined) go(f); } else return;
  e.preventDefault();
};

// ---------- cookies: nothing is set before an answer ----------
const answer = yes => { keep('hp_cookies', yes ? 'all' : 'needed'); keep('hp_lang', yes ? lang : ''); $('ck').hidden = true; if ($('ck-box').open) $('ck-box').close(); speak(); };
const settings = () => { $('ck-lang').checked = cookie('hp_cookies') === 'all'; $('ck-box').showModal(); };
$('ck').hidden = !!cookie('hp_cookies'); $('ck-yes').onclick = () => answer(true); $('ck-no').onclick = () => answer(false); $('ck-set').onclick = $('ck-open').onclick = settings; $('ck-save').onclick = () => answer($('ck-lang').checked);
$('ck-box').onclick = e => { if (e.target === $('ck-box')) $('ck-box').close(); };
speak();

// ---------- moving in ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if ($('xmas')) $('xmas').hidden = new Date().getMonth() !== 11;
if ($('big') && !calm.matches) { const h = $('big'), words = h.textContent.split(' '); h.setAttribute('aria-label', h.textContent); h.replaceChildren(...words.flatMap((w, n) => { const a = document.createElement('span'), b = document.createElement('i'); a.className = 'w'; a.ariaHidden = 'true'; b.textContent = w; b.style.setProperty('--n', n); a.append(b); return n ? [' ', a] : [a]; })); }
if (!calm.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('move'); const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.show').forEach(e => see.observe(e));
}

// ---------- snow ----------
const hand = { x: -999, y: -999, vx: 0, vy: 0 }; addEventListener('pointermove', e => { hand.vx += (e.clientX - hand.x) * (hand.x > -900); hand.vy += (e.clientY - hand.y) * (hand.x > -900); hand.x = e.clientX; hand.y = e.clientY; }, { passive: true });
const jobs = [];
{
  const c = $('snow'), g = c.getContext('2d'); let W, H, flakes = [], px = scrollY;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); const n = Math.min(150, Math.round(W * H / 8500)); while (flakes.length < n) { const z = Math.random(); flakes.push({ x: Math.random() * W, y: Math.random() * H, z, r: .8 + z * z * 2.8, v: 16 + z * 46, s: Math.random() * 6.3, w: .3 + Math.random() * .7, a: 0, b: 0 }); } flakes.length = n; draw(0); };
  function draw(dt) {
    g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; const moved = scrollY - px; px = scrollY;
    for (const f of flakes) {
      const dx = f.x - hand.x, dy = f.y - hand.y, near = 1 - Math.hypot(dx, dy) / 110; if (near > 0) { f.a += hand.vx * near * 1.6; f.b += hand.vy * near * 1.6; } // the pointer stirs the air
      f.a *= Math.exp(-dt * 2.4); f.b *= Math.exp(-dt * 2.4); f.s += dt * f.w; f.y += (f.v + f.b) * dt - moved * f.z * .35; f.x += (Math.sin(f.s) * 12 * (1 + f.z) + f.a) * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } else if (f.y < -40) f.y = H; if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
      g.globalAlpha = .28 + f.z * .5; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
  }
  size(); addEventListener('resize', size); jobs.push(draw);
}
// Snow settles on the upper edge of a picture. The pointer brushes it off and it comes back.
function pile(host, paint, wait) {
  const M = 40, c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'pile'; host.append(c); let W = 0, H = 0, top = [], most = [], h = [], bits = [], from = performance.now() + wait;
  const size = () => {
    const w = Math.round(host.clientWidth), t = Math.round(host.clientHeight); if (!w || !t || w === W && t === H) return; W = w; H = t; const d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = (H + M) * d; c.style.width = W + 'px'; c.style.height = H + M + 'px'; g.setTransform(d, 0, 0, d, 0, 0);
    const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d', { willReadFrequently: true }); paint(q, W, H); const a = q.getImageData(0, 0, W, H).data;
    top = Array.from({ length: W }, (_, x) => { for (let y = 0; y < H; y++) if (a[(y * W + x) * 4 + 3] > 140) return y; return -1; });
    const flat = top.map((y, x) => { if (y < 0) return 0; let s = 0; for (const k of [-7, -3, 3, 7]) { const n = top[x + k]; if (n === undefined || n < 0) return 0; s = Math.max(s, Math.abs(n - y) / Math.abs(k)); } return Math.max(0, 1 - s / 1.25); });
    most = flat.map((_, x) => { let s = 0; for (let k = -6; k <= 6; k++) s += flat[x + k] || 0; return s / 13 * W * .026 * (1 + .22 * Math.sin(x * .05) + .12 * Math.sin(x * .13 + 2)); }); h = most.map(m => calm.matches ? m : 0);
  };
  const draw = dt => {
    size(); if (!W) return; const now = performance.now(), b = host.getBoundingClientRect(), x = hand.x - b.left, y = hand.y - b.top; g.clearRect(0, 0, W, H + M);
    if (now > from) for (let i = 0; i < W; i++) h[i] += (most[i] - h[i]) * Math.min(1, dt * .42);
    if (now > from && Math.abs(hand.vx) + Math.abs(hand.vy) > 1) for (let i = Math.max(0, x - 22 | 0); i < Math.min(W, x + 22); i++) if (h[i] > 1 && Math.abs(top[i] - h[i] / 2 - y) < 32) { if (bits.length < 160 && Math.random() < .35) bits.push({ x: i, y: top[i] - h[i] / 2, a: hand.vx * 5 + (Math.random() - .5) * 70, b: -30 - Math.random() * 70, r: 1 + Math.random() * 2.6 }); h[i] *= .12; }
    for (const [down, color] of [[2.5, '#b9cbc5'], [0, '#f4f7f5']]) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < W; i++) { if (h[i] < .4) continue; let e = i; while (e < W && h[e] >= .4) e++; g.moveTo(i, top[i] + M + down); for (let k = i; k < e; k++) g.lineTo(k, top[k] - h[k] + M + down * .4); for (let k = e - 1; k >= i; k--) g.lineTo(k, top[k] + M + Math.min(3, h[k] * .3) + down); i = e; } g.fill(); }
    for (const p of bits) { p.b += 420 * dt; p.x += p.a * dt; p.y += p.b * dt; g.beginPath(); g.arc(p.x, p.y + M, p.r, 0, 7); g.fill(); } bits = bits.filter(p => p.y < H + 10);
  };
  jobs.push(draw); draw(0);
}
if ($('sign')) { const i = $('sign').querySelector('img'); i.decode().then(() => pile($('sign'), (q, w, h) => q.drawImage(i, 0, 0, w, h), calm.matches ? 0 : 900)).catch(() => {}); }
if ($('digits')) document.fonts.load('800 100px Onest').then(() => {
  const text = (q, w, h) => { q.font = `800 ${w * .52}px Onest, "Segoe UI", sans-serif`; q.textAlign = 'center'; q.fillStyle = '#c5352b'; q.fillText('404', w / 2, h * .97); }, c = document.createElement('canvas'), box = $('digits'); box.append(c);
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = box.clientWidth, h = box.clientHeight; c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; const q = c.getContext('2d'); q.scale(d, d); text(q, w, h); }; size(); addEventListener('resize', size); pile(box, text, calm.matches ? 0 : 900);
});
{
  let last = 0, on = false;
  const tick = t => { if (calm.matches || document.hidden) { on = false; last = 0; return; } const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; for (const j of jobs) j(dt); hand.vx *= .6; hand.vy *= .6; requestAnimationFrame(tick); };
  const start = () => { if (!on && !document.hidden && !calm.matches) { on = true; requestAnimationFrame(tick); } }; start(); document.addEventListener('visibilitychange', start); calm.addEventListener('change', start);
}
