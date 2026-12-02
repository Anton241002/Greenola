(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
if (!reduce) document.documentElement.classList.add('motion');
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eo = t => 1 - Math.pow(1 - t, 3);
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* Vormerken: E-Mail und Menge landen in einer privaten Google-Tabelle (siehe Anleitung) */
const VORMERKEN_URL = 'https://script.google.com/macros/s/AKfycbyjITTVTb3hOHyf2y40PBF46OXEm9SwcdrAiFF9r6aFfxCn1wmDS9E86DpIWtg0lKtf/exec';
function mailForm(form, input, out){
  const f = $(form), msg = $(out), btn = f.querySelector('button[type=submit]');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const v = $(input).value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (!ok) {
      msg.className = 'pre-msg err';
      msg.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.ch.';
      return;
    }
    btn.disabled = true;
    msg.className = 'pre-msg';
    msg.textContent = 'Einen Moment …';
    try {
      if (!/^https:\/\//.test(VORMERKEN_URL)) throw new Error('not configured');
      const body = new URLSearchParams({email: v, menge: String(qty), website: f.elements.website ? f.elements.website.value : ''});
      const r = await fetch(VORMERKEN_URL, {method: 'POST', body});
      const j = await r.json();
      if (!j.ok) throw new Error('save failed');
      msg.className = 'pre-msg ok';
      msg.textContent = 'Danke! Wir haben dich vorgemerkt und melden uns per E-Mail.';
      $(input).value = '';
    } catch (err) {
      msg.className = 'pre-msg err';
      msg.textContent = 'Das hat leider nicht geklappt. Bitte versuch es später nochmals oder schreib uns an greenolaksz@gmail.com.';
    } finally {
      btn.disabled = false;
    }
  });
}
mailForm('#checkout', '#shopMail', '#shopMsg');

/* ---------- Einstieg: Granola wird Bier ---------- */
const hero = $('#start'), stage = $('#stage'), cv = $('#morph'), cx = cv.getContext('2d');
const heroSub = $('#heroSub'), pa = document.querySelector('.pa'), pb = document.querySelector('.pb'), cue = $('#cue'), header = $('#top');
const load = src => new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const V = {w: 0, h: 0, dpr: 1};
let foam, gran, ready = false;
const fc = document.createElement('canvas'), fcx = fc.getContext('2d');
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let bubbles = [];
function makeBubbles(){
  const rnd = mulberry(7), n = V.w < 600 ? 70 : 130;
  bubbles = [];
  for (let i = 0; i < n; i++){ const x = rnd(), y = rnd(); bubbles.push({x, y, t: .14 + rnd() * .34 + (1 - y) * .04, r: .05 + Math.pow(rnd(), 2) * .18}); }
}
function layout(){
  V.dpr = Math.min(devicePixelRatio || 1, 1.5);
  V.w = stage.clientWidth; V.h = stage.clientHeight;
  cv.width = fc.width = Math.round(V.w * V.dpr); cv.height = fc.height = Math.round(V.h * V.dpr);
  makeBubbles();
}
function cover(ctx, img, w, h, z){
  const ay = img === foam ? .12 : .5;   // Bier: Schaumkrone oben sichtbar halten
  const s = Math.max(w / img.width, h / img.height) * z, dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) * ay, dw, dh);
}
function draw(p){
  if (!ready) return;
  const {w, h, dpr} = V, D = Math.hypot(w, h);
  const z = 1.12 - eo(p) * .12, f = clamp((p - .12) / .52);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (f <= 0){ cover(cx, gran, w, h, z * 1.02); return; }
  if (f >= 1){ cover(cx, foam, w, h, z); return; }
  fcx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fcx.globalCompositeOperation = 'source-over'; fcx.globalAlpha = 1;
  cover(fcx, gran, w, h, z * 1.02);
  fcx.globalCompositeOperation = 'destination-out';
  for (const b of bubbles){
    const k = clamp((p - b.t) / .16); if (!k) continue;
    const r = eo(k) * b.r * D, X = b.x * w, Y = b.y * h;
    const g = fcx.createRadialGradient(X, Y, r * .55, X, Y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    fcx.fillStyle = g; fcx.beginPath(); fcx.arc(X, Y, r, 0, 7); fcx.fill();
  }
  fcx.globalCompositeOperation = 'source-atop'; fcx.lineWidth = 1.2;
  for (const b of bubbles){
    const k = clamp((p - b.t) / .16); if (!k || k === 1) continue;
    fcx.strokeStyle = `rgba(255,250,238,${.55 * (1 - k)})`;
    fcx.beginPath(); fcx.arc(b.x * w, b.y * h, eo(k) * b.r * D * .62, 0, 7); fcx.stroke();
  }
  const fade = clamp((f - .82) / .18);
  if (fade){ fcx.globalCompositeOperation = 'destination-out'; fcx.globalAlpha = fade; fcx.fillRect(0, 0, w, h); fcx.globalAlpha = 1; }
  cover(cx, foam, w, h, z);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(fc, 0, 0);
}
function copy(p){
  const a = eio(clamp((p - .22) / .16)), b = eio(clamp((p - .32) / .2));
  pa.style.transform = `translateY(${-a * 60}%)`; pa.style.opacity = 1 - a;
  pb.style.transform = `translateY(${(1 - b) * 60}%)`; pb.style.opacity = b;
  heroSub.style.opacity = b; heroSub.style.transform = `translateY(${(1 - b) * 12}px)`;
  cue.style.opacity = 1 - clamp(p / .1); cue.style.pointerEvents = p > .08 ? 'none' : '';
}

/* Weiche Nachfuehrung: das Bild folgt dem Scroll wie ein langsamer Zoom */
let target = 0, cur = 0, last = performance.now(), raf = 0;
/* Die Position wird in jedem Bild neu gelesen: so laeuft die Animation auch auf Handys,
   die Scroll-Ereignisse nur verzoegert oder gar nicht melden (iOS, eingebettete Ansichten). */
let hr = hero.getBoundingClientRect();
const readTarget = () => { hr = hero.getBoundingClientRect(); target = clamp(-hr.top / Math.max(1, hr.height - stage.clientHeight)); };
let drawn = -1;
function tick(now){
  const dt = Math.min(64, now - last), k = reduce ? 1 : 1 - Math.exp(-dt / 150); last = now;   // ohne Animationen: kein Nachlaufen
  readTarget(); chevs();
  header.classList.toggle('solid', hr.top < -30);
  header.classList.toggle('scrolled', scrollY > 24);
  updInk(false);
  cur += (target - cur) * k;
  if (Math.abs(target - cur) < .0003) cur = target;
  if (cur !== drawn || needDraw){ draw(cur); copy(cur); drawn = cur; needDraw = !ready; }
  raf = requestAnimationFrame(tick);
}
let needDraw = true;
const kick = () => { if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
function onScroll(){ readTarget(); kick(); }
let lw = innerWidth, lh = innerHeight;
addEventListener('resize', () => {
  // Handy-Adressleiste blendet sich beim Scrollen ein und aus: nur bei echter Groessenaenderung neu aufbauen
  if (innerWidth !== lw || Math.abs(innerHeight - lh) > 140){ lw = innerWidth; lh = innerHeight; layout(); needDraw = true; }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

/* Pfeilbilder gleiten beim Scrollen herein */
const chev = $('#chevrons');
let lastC = -1;
function chevs(){
  const vh = innerHeight, r = chev.getBoundingClientRect(), c = clamp((vh - r.top) / (vh + r.height));
  if (Math.abs(c - lastC) < .0005) return; lastC = c;
  chev.style.transform = `translateX(${(1 - eo(c)) * 30 - 4}%)`;
  [...chev.children].forEach((ch, i) => {
    const k = clamp(c * 2.2 - i * .2);
    ch.style.opacity = .25 + k * .75;
    ch.firstElementChild.style.transform = `scale(${1.15 - k * .1}) translateX(${(1 - k) * 12}%)`;
  });
}
chevs();

layout(); copy(0); onScroll(); kick();
/* Unterseiten (Biertreber, Shop) als Ansichten in derselben Datei.
   Interne Links wechseln nur die Ansicht und scrollen, ohne die Adresse zu aendern:
   so meldet keine Vorschau "externe Seite", und alles bleibt in einer HTML. */
const views = {biertreber: $('#biertreber'), shop: $('#shop'), impressum: $('#impressum'), datenschutz: $('#datenschutz'), agb: $('#agb')};
let view = null;
function showView(name){
  view = name;
  Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
  document.body.classList.toggle('on-sub', !!name);
  if (name) views[name].querySelectorAll('.fade, .split, .wipe, .reveal').forEach(reveal);
  lastC = -1; needDraw = true; updInk(true);
}
function swap(id, smooth){
  if (views[id]){ showView(id); scrollTo(0, 0); return; }
  const was = view; showView(null);
  if (id === 'rezept') setRecipe(true, false);
  const el = id && id !== 'start' ? document.getElementById(id) : null;
  const top = el ? el.getBoundingClientRect().top + scrollY - 80 : 0;
  scrollTo({top, behavior: smooth && !was && !reduce ? 'smooth' : 'auto'});
}
/* Wechsel zwischen Startseite und Unterseiten: ein Vorhang schiebt sich darüber, dann wieder weg */
const curtain = $('#curtain');
let busy = false;
function go(id, smooth){
  const next = views[id] ? id : null;
  if (!smooth || reduce || next === view){ swap(id, smooth); return; }   // innerhalb derselben Seite: nur scrollen
  if (busy) return; busy = true;
  curtain.className = 'curtain cover';
  setTimeout(() => {
    swap(id, false);
    const root = next ? views[next] : $('main');
    root.classList.remove('page-in'); void root.offsetWidth; root.classList.add('page-in');
    curtain.classList.add('off');
    setTimeout(() => { curtain.className = 'curtain'; busy = false; }, 600);
  }, 430);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault();
  go(a.getAttribute('href').slice(1), true);
});

/* ---------- Weiches Einblenden beim Scrollen ---------- */
const io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); if (e.target._onIn) e.target._onIn(); }
}), {rootMargin: '0px 0px -8% 0px', threshold: .08}) : null;
function reveal(el){ if (!io){ el.classList.add('in'); return; } el.classList.remove('in'); io.observe(el); }
if (io){
  document.querySelectorAll('.explain-head, .idea-foot, #produkt .shot, #produkt .buy-box, .team-head, .person, .yes-card').forEach(el => { el.classList.add('reveal'); reveal(el); });
  document.querySelectorAll('.person').forEach((el, i) => el.style.setProperty('--d', (i % 3) * 90 + 'ms'));
  $('#produkt .buy-box').style.setProperty('--d', '120ms');

  /* Überschriften Wort für Wort: Wörter (samt angehängten Zeichen und Bildern) in Hüllen legen */
  document.querySelectorAll('.explain-head h2, #produkt .buy-box h2, .recipe-sec h2, .team-head h2, .yes-card h2, .bt h1, .bt h2.h-lg, .shop-buy h1').forEach(el => {
    let i = 0, word = [];
    const nodes = [...el.childNodes]; el.textContent = '';
    const flush = () => {
      if (!word.length) return;
      const w = document.createElement('span'), inner = document.createElement('span');
      w.className = 'w'; inner.style.setProperty('--i', i++); inner.append(...word); w.append(inner); el.append(w); word = [];
    };
    nodes.forEach(n => {
      if (n.nodeType !== 3){ word.push(n); return; }
      n.textContent.split(/([ \t\n]+)/).forEach(part => {
        if (!part) return;
        if (/^[ \t\n]+$/.test(part)){ flush(); el.append(' '); } else word.push(document.createTextNode(part));
      });
    });
    flush();
    el.classList.add('split');
    if (!el.closest('[hidden]')) reveal(el);
  });

  /* Bilder von unten aufdecken, Merkmale nacheinander */
  document.querySelectorAll('#produkt .shot, .bt .photo, .shop-shot').forEach(el => el.classList.add('wipe'));
  document.querySelectorAll('.chips').forEach(ul => [...ul.children].forEach((li, n) => li.style.setProperty('--n', n)));
  document.querySelectorAll('.shop-buy .chips').forEach(ul => ul.parentElement.classList.add('reveal'));
  document.querySelectorAll('.mix').forEach(reveal);

  /* Zahlen zählen hoch, sobald sie sichtbar werden (Screenreader lesen nur den Endwert) */
  document.querySelectorAll('.bt .fact b').forEach(b => {
    const final = b.textContent, nums = final.match(/\d+/g); if (!nums) return;
    const sr = document.createElement('span'), vis = document.createElement('span');
    sr.className = 'sr'; sr.textContent = final; vis.setAttribute('aria-hidden', 'true'); vis.textContent = final;
    b.textContent = ''; b.append(sr, vis);
    b.closest('.fact')._onIn = () => {
      const t0 = performance.now(), dur = 1400;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        let k = 0; vis.textContent = final.replace(/\d+/g, () => String(Math.round(+nums[k++] * e)));
        if (p < 1) requestAnimationFrame(step); else vis.textContent = final;
      };
      requestAnimationFrame(step);
    };
  });
}

/* ---------- Strich unter dem aktiven Menüpunkt ---------- */
const nav = header.querySelector('nav'), navLinks = [...nav.querySelectorAll('a')];
const ink = document.createElement('span'); ink.className = 'ink'; ink.setAttribute('aria-hidden', 'true'); nav.append(ink);
const progress = document.createElement('span'); progress.className = 'progress'; progress.setAttribute('aria-hidden', 'true'); header.append(progress);
let inkOn = null, inkHover = null, inkY = -1;
function placeInk(a){
  if (!a){ nav.style.setProperty('--o', 0); return; }
  nav.style.setProperty('--x', a.offsetLeft + 'px'); nav.style.setProperty('--w', a.offsetWidth + 'px'); nav.style.setProperty('--o', 1);
}
function updInk(force){
  if (!force && scrollY === inkY) return; inkY = scrollY;
  const room = document.documentElement.scrollHeight - innerHeight;
  header.style.setProperty('--p', room > 0 ? Math.min(1, scrollY / room).toFixed(4) : 0);
  let hit = null;
  if (!view){
    const mid = innerHeight * .45;
    for (const a of navLinks){
      const s = document.getElementById(a.getAttribute('href').slice(1)); if (!s) continue;
      const r = s.getBoundingClientRect(); if (r.height > 40 && r.top <= mid && r.bottom > mid) hit = a;
    }
  }
  if (hit !== inkOn){ inkOn = hit; navLinks.forEach(l => l === hit ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')); }
  placeInk(inkHover || inkOn);
}
nav.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a){ inkHover = a; placeInk(a); } });
nav.addEventListener('pointerleave', () => { inkHover = null; placeInk(inkOn); });
addEventListener('resize', () => updInk(true));

/* ---------- Produktbild neigt sich leicht zur Maus ---------- */
if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches){
  document.querySelectorAll('.product .shot, .shop-shot').forEach(card => {
    let tx = 0, ty = 0, ax = 0, ay = 0, running = false;
    const frame = () => {
      ax += (tx - ax) * .12; ay += (ty - ay) * .12;
      card.style.transform = `perspective(1100px) rotateX(${ay.toFixed(2)}deg) rotateY(${ax.toFixed(2)}deg)`;
      if (Math.abs(tx - ax) + Math.abs(ty - ay) > .01) requestAnimationFrame(frame);
      else { running = false; if (!tx && !ty) card.style.transform = ''; }
    };
    const start = () => { if (!running){ running = true; requestAnimationFrame(frame); } };
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 7; ty = -((e.clientY - r.top) / r.height - .5) * 7; start();
    });
    card.addEventListener('pointerleave', () => { tx = ty = 0; start(); });
  });
}

/* Rezept klappt unter dem Produkt auf */
const recipe = $('#rezept'), recipeBtn = $('#recipeBtn');
function setRecipe(open, scroll){
  recipe.classList.toggle('open', open);
  recipeBtn.setAttribute('aria-expanded', open);
  recipeBtn.firstChild.nodeValue = open ? 'Rezept schliessen ' : 'Rezept ansehen ';
  if (open && scroll) setTimeout(() => recipe.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}), 120);
}
recipeBtn.addEventListener('click', () => setRecipe(!recipe.classList.contains('open'), true));
/* Direkt-Link wie ...#shop oder ...#biertreber beim Oeffnen */
try { const h = location.hash.slice(1); if (h) go(h, false); } catch (err) {}

/* ---------- Shop: Menge, Lieferung, Kasse ---------- */
const PRICE = 9.5;
let qty = 1;
const qVal = $('#qVal'), qMinus = $('#qMinus'), tSum = $('#tSum');
function updShop(){
  qVal.textContent = qty; qMinus.disabled = qty <= 1;
  tSum.textContent = 'CHF ' + (qty * PRICE).toFixed(2);
}
qMinus.addEventListener('click', () => { qty = Math.max(1, qty - 1); updShop(); });
$('#qPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); updShop(); });
$('#toCheckout').addEventListener('click', () => { const c = $('#checkout'); c.hidden = false; $('#shopMail').focus(); });
updShop();

const intro = $('#intro'), ibar = $('#introBar'), t0 = performance.now();
let got = 0; const step = i => (ibar.style.transform = `scaleX(${++got / 2})`, i);
const openPage = () => { if (!intro.isConnected || intro.classList.contains('done')) return; intro.classList.add('done'); setTimeout(() => intro.remove(), 1200); };
setTimeout(openPage, 5000);
Promise.all([(getComputedStyle(stage).backgroundImage.match(/url\(["']?(.*?)["']?\)$/) || [])[1] || '', 'images/bier.jpg'].map(u => load(u).then(step))).then(([a, b]) => {
  setTimeout(openPage, reduce ? 0 : Math.max(0, 1500 - (performance.now() - t0)));
  gran = a || b; foam = b || a; ready = !!(foam && gran);
  readTarget(); cur = target; needDraw = true;
});
})();

/* Treber-Zuordnung: sechs von acht Paaren, jedes Mal neu gemischt */
(() => {
const root = document.getElementById('treberGame');
if (!root) return;
const POOL = [
  {id:'malz', t:'Malz', d:'Getreide, das kurz keimt und dann getrocknet wird', f:'Malz ist angekeimtes und getrocknetes Getreide, meist Gerste. Es ist die Grundlage fürs Bier und damit auch für den Treber.'},
  {id:'wuerze', t:'Würze', d:'Süsse Flüssigkeit, aus der später Bier wird', f:'Beim Maischen löst sich der Zucker aus dem Malz im Wasser. Diese süsse Flüssigkeit heisst Würze, und erst aus ihr wird durch Gärung Bier.'},
  {id:'treber', t:'Treber', d:'Fester Rest, der beim Läutern übrig bleibt', f:'Beim Läutern wird die Würze vom festen Rest getrennt. Dieser Rest, vor allem Schalen und Reste des Korns, ist der Biertreber.'},
  {id:'ballast', t:'Ballaststoffe', d:'Rund 40 % des getrockneten Trebers', f:'Getrockneter Treber besteht zu rund 40 % aus Ballaststoffen, weil er vor allem aus den äusseren Schichten des Korns besteht.'},
  {id:'eiweiss', t:'Eiweiss', d:'Etwa 25 % des getrockneten Trebers', f:'Getrockneter Treber enthält grob 25 % pflanzliches Eiweiss. Das macht ihn auch für Lebensmittel interessant.'},
  {id:'alkohol', t:'Alkohol', d:'Steckt nicht im Treber, entsteht erst später in der Würze', f:'Der Treber wird abgetrennt, bevor die Würze vergoren wird. Der Alkohol entsteht erst danach, deshalb enthält Treber keinen.'},
  {id:'gluten', t:'Gluten', d:'Ist enthalten, weil Treber von Getreide stammt', f:'Treber stammt von glutenhaltigem Getreide und enthält deshalb Gluten. Für Menschen mit Zöliakie ist er nicht geeignet.'},
  {id:'upcycling', t:'Upcycling', d:'Aus einem Nebenprodukt wird ein neues Lebensmittel', f:'Statt im Tierfutter oder in der Biogasanlage zu landen, wird der Treber bei uns zu Granola. Das nennt man Upcycling.'}
];
const N = 6;
const $ = id => document.getElementById(id);
const elTerms = $('gTerms'), elDefs = $('gDefs'), elMsg = $('gMsg'), elFound = $('gFound'), elTries = $('gTries'), elBar = $('gBar'), elTrack = $('gTrack'), btnRestart = $('gRestart');
let round = [], found = 0, tries = 0, sel = null, locked = false;

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function card(p, side) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'gcard ' + (side === 't' ? 'term' : 'def');
  b.dataset.id = p.id; b.dataset.side = side;
  b.setAttribute('aria-pressed', 'false');
  const n = document.createElement('span'); n.className = 'pn'; n.setAttribute('aria-hidden', 'true');
  const t = document.createElement('span'); t.className = 'txt'; t.textContent = side === 't' ? p.t : p.d;
  b.append(n, t);
  b.addEventListener('click', () => pick(b));
  return b;
}
function say(html, win) { elMsg.className = 'game-msg' + (win ? ' win' : ''); elMsg.textContent = ''; elMsg.append(html); }
function bold(text, rest) { const f = document.createDocumentFragment(), b = document.createElement('b'); b.textContent = text; f.append(b, ' ' + rest); return f; }
function stats() {
  elFound.textContent = found; elTries.textContent = tries;
  elBar.style.width = (found / N * 100) + '%';
  elTrack.setAttribute('aria-valuenow', found);
}
function clearSel() { if (sel) { sel.el.setAttribute('aria-pressed', 'false'); sel = null; } }
function pick(el) {
  if (locked || el.classList.contains('done')) return;
  const side = el.dataset.side, id = el.dataset.id;
  if (!sel) { sel = {el, side, id}; el.setAttribute('aria-pressed', 'true'); return; }
  if (sel.el === el) { clearSel(); return; }
  if (sel.side === side) { clearSel(); sel = {el, side, id}; el.setAttribute('aria-pressed', 'true'); return; }
  const a = sel.el, b = el;
  if (sel.id === id) {
    clearSel();
    found++;
    [a, b].forEach(x => { x.classList.add('done'); x.disabled = true; x.querySelector('.pn').textContent = found; });
    stats();
    const p = round.find(r => r.id === id);
    if (found === N) finish(); else say(bold('Richtig!', p.f));
  } else {
    tries++; stats();
    locked = true;
    [a, b].forEach(x => x.classList.add('wrong'));
    say('Das passt nicht zusammen. Versuch es nochmals.');
    setTimeout(() => { [a, b].forEach(x => x.classList.remove('wrong')); clearSel(); locked = false; }, 550);
  }
}
function finish() {
  let txt;
  if (tries === 0) txt = 'Kein einziger Fehlversuch. Du bist ein echter Treber-Profi.';
  else if (tries <= 3) txt = 'Das war stark, nur ' + tries + (tries === 1 ? ' Fehlversuch.' : ' Fehlversuche.') + ' Mit «Neu mischen» bekommst du andere Begriffe.';
  else txt = 'Geschafft mit ' + tries + ' Fehlversuchen. Lies oben nochmals nach und versuch es mit weniger Fehlern.';
  say(bold('Alle sechs verbunden!', txt), true);
}
function start() {
  round = shuffle(POOL).slice(0, N);
  found = 0; tries = 0; sel = null; locked = false;
  elTerms.textContent = ''; elDefs.textContent = '';
  shuffle(round).forEach(p => elTerms.append(card(p, 't')));
  shuffle(round).forEach(p => elDefs.append(card(p, 'd')));
  $('gTotal').textContent = N; elTrack.setAttribute('aria-valuemax', N);
  stats();
  say('Los geht’s: Wähle einen Begriff.');
}
btnRestart.addEventListener('click', start);
start();
})();
