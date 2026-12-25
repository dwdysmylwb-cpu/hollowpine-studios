// Hollowpine Studios: language menu, cookies and snow.
const LANGS = { en: 'English', ar: 'Arabic', fr: 'French', de: 'German', id: 'Indonesian', it: 'Italian', ja: 'Japanese', pl: 'Polish', pt: 'Portuguese', ru: 'Russian', es: 'Spanish', tr: 'Turkish' };
const $ = id => document.getElementById(id), ask = new URLSearchParams(location.search);
const cookie = k => document.cookie.split('; ').find(c => c.startsWith(k + '='))?.slice(k.length + 1);
const keep = (k, v) => { document.cookie = `${k}=${v}; Max-Age=${v ? 31536000 : 0}; Path=${location.pathname.replace(/[^/]*$/, '')}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };

// a friend's link used to open the first page
const room = (ask.get('room') || '').toUpperCase(), isRoom = /^[A-Z0-9]{5,6}$/.test(room);
if (isRoom && !$('invite')) location.replace('cabin-chaos.html' + location.search);
if (isRoom && $('invite')) { $('code').textContent = room; $('invite').hidden = false; }

// ---------- language ----------
let lang = [ask.get('lang'), cookie('hp_lang')].find(l => Object.hasOwn(LANGS, l || '')) || 'en';
function speak() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; $('lang-now').textContent = LANGS[lang];
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = WORDS[lang][e.dataset.t];
  for (const a of document.querySelectorAll('a[href]')) { const h = a.getAttribute('href'); if (/^(\.\/|[a-z-]+\.html)/.test(h)) { const [p, hash] = h.split('#'); a.href = p.split('?')[0] + (lang !== 'en' && cookie('hp_lang') !== lang ? '?lang=' + lang : '') + (hash ? '#' + hash : ''); } } // without the cookie the link carries the language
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

// ---------- snow ----------
{
  const c = $('snow'), g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'); let W, H, flakes = [], last = 0, px = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); const n = Math.min(130, Math.round(W * H / 9000)); while (flakes.length < n) { const z = Math.random(); flakes.push({ x: Math.random() * W, y: Math.random() * H, z, r: .8 + z * z * 2.6, v: 16 + z * 44, s: Math.random() * 6.3, w: .3 + Math.random() * .7 }); } flakes.length = n; draw(0); };
  function draw(dt) {
    g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; const moved = scrollY - px; px = scrollY;
    for (const f of flakes) { f.s += dt * f.w; f.y += f.v * dt - moved * f.z * .35; f.x += Math.sin(f.s) * 12 * dt * (1 + f.z); if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } else if (f.y < -40) f.y = H; if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5; g.globalAlpha = .28 + f.z * .5; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
  }
  const tick = t => { if (still.matches || document.hidden) { last = 0; return; } draw(last ? Math.min(.05, (t - last) / 1000) : 0); last = t; requestAnimationFrame(tick); };
  size(); addEventListener('resize', size); requestAnimationFrame(tick); document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(tick); }); still.addEventListener('change', () => requestAnimationFrame(tick));
}
