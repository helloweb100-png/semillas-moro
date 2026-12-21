/* =========================================================
   SEMILLAS MORO · script.js
   Todo es mejora progresiva: sin JS la página se ve completa y estática.
   ========================================================= */

// Número de WhatsApp del negocio (12 dígitos: 52 + 10). Única fuente en todo el sitio.
const WHATSAPP_NUMBER = "522228040504";

(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;

  /* ---------- WhatsApp ---------- */
  const waOK = /^\d{12}$/.test(WHATSAPP_NUMBER);
  const waLink = text => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  if (!waOK) html.classList.add('no-wa');
  else {
    $$('[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.wa || 'Hola, Semillas Moro 👋');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Imágenes rotas: se ocultan y queda el fondo de reserva ---------- */
  $$('img').forEach(img => {
    const f = () => img.classList.add('img-fail');
    img.addEventListener('error', f);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) f();
  });

  /* ---------- Espiga SVG (viewBox 0 0 200 600) ---------- */
  function espigaSVG() {
    let grains = '', awns = '', n = 0;
    for (let k = 0; k < 7; k++) {
      const y = 170 + k * 40;
      [-1, 1].forEach(s => {
        const cx = 100 + s * 16;
        grains += `<g transform="rotate(${s * 32} ${cx} ${y})"><ellipse class="e-grain" style="--i:${n}" cx="${cx}" cy="${y}" rx="14" ry="34"/></g>`;
        if (k % 2 === 0) awns += `<path class="e-awn" pathLength="1" d="M${100 + s * 34} ${y - 29}l${s * 32} -51"/>`;
        n++;
      });
    }
    grains += `<ellipse class="e-grain" style="--i:${n}" cx="100" cy="126" rx="12" ry="30"/>`;
    awns += `<path class="e-awn" pathLength="1" d="M100 96V40"/>`;
    return `<svg viewBox="0 0 200 600" aria-hidden="true" focusable="false"><path class="e-stem" pathLength="1" d="M100 592V120"/>${awns}${grains}</svg>`;
  }
  $$('[data-espiga]').forEach(el => { el.innerHTML = espigaSVG(); });

  function drawEspiga(el, delay = 0) {
    if (!el) return;
    const lines = $$('.e-stem,.e-awn', el), gr = $$('.e-grain', el);
    if (window.anime && !reduce) {
      try {
        window.anime({ targets: lines, strokeDashoffset: [1, 0], duration: 1200, easing: 'easeInOutCubic', delay: window.anime.stagger(30, { start: delay }) });
        window.anime({ targets: gr, fillOpacity: [0, 1], strokeOpacity: [0, 1], duration: 500, easing: 'easeOutQuad', delay: window.anime.stagger(40, { start: delay + 900 }) });
      } catch (e) { /* respaldo abajo */ }
    }
    // Respaldo CSS: si anime no actuó, las clases dibujan igual
    setTimeout(() => el.classList.add('is-drawn'), (window.anime && !reduce) ? delay + 2600 : delay + 30);
  }

  /* ---------- Cargador + intro ---------- */
  function ready() {
    if (document.body.classList.contains('is-ready')) return;
    document.body.classList.add('is-ready');
    const he = $('[data-espiga="hero"]');
    drawEspiga(he, 300);
    if (he) setTimeout(() => he.classList.add('is-live'), 2600);
  }
  (function loader() {
    const L = $('#loader');
    if (!L) { ready(); return; }
    html.classList.add('is-locked');
    drawEspiga($('[data-espiga="loader"]'), 0);
    const num = $('#ldNum'), bar = $('#ldBar');
    const total = reduce ? 450 : 1800, t0 = performance.now();
    (function count(t) {
      const p = clamp((t - t0) / total);
      if (num) num.textContent = Math.round(p * 100);
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (p < 1) requestAnimationFrame(count);
    })(t0);
    setTimeout(() => {
      L.classList.add('is-open');
      html.classList.remove('is-locked');
      ready();
      setTimeout(() => L.classList.add('is-gone'), 800);
    }, reduce ? 600 : 1900);
  })();

  /* ---------- Titular letra por letra (H1) ---------- */
  (function splitH1() {
    const h = $('[data-split]');
    if (!h) return;
    h.setAttribute('aria-label', h.textContent.trim().replace(/\s+/g, ' '));
    let i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'wd';
            Array.from(tok).forEach(c => {
              const s = document.createElement('span'); s.className = 'ch';
              s.style.setProperty('--i', i++); s.textContent = c; s.setAttribute('aria-hidden', 'true');
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(h);
  })();

  /* ---------- Revelado al hacer scroll (IO + respaldo por geometría) ---------- */
  $$('[data-stagger]').forEach(p => Array.from(p.children).forEach((c, i) => c.style.setProperty('--d', (i * 80) + 'ms')));
  const pending = new Set($$('[data-reveal],[data-title],[data-veil]'));
  const show = el => { el.classList.add('is-in'); pending.delete(el); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }),
      { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    pending.forEach(el => io.observe(el));
  }
  function revealGeo(all) {
    const vh = window.innerHeight;
    pending.forEach(el => {
      const r = el.getBoundingClientRect();
      if (all || (r.top < vh * .92 && r.bottom > 0)) show(el);
    });
  }
  setTimeout(() => revealGeo(false), 2000);
  setTimeout(() => revealGeo(true), 5000);

  /* ---------- Encabezado y menú móvil ---------- */
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('menu-open', open);
    html.classList.toggle('is-locked', open);
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (innerWidth >= 1100) setMenu(false); });
  }

  /* ---------- Partículas: semillas en el viento ---------- */
  (function seeds() {
    const cv = $('#semillas'), hero = $('#inicio'), glow = $('#glow');
    if (!cv || !cv.getContext || !hero) return;
    const ctx = cv.getContext('2d');
    const PATHS = [
      new Path2D('M-8,-1C-8,-6-2,-8 3,-6C8,-4 9,1 6,5C3,8-3,8-5,5C-3,3-4,1-8,-1Z'),     // frijol con muesca
      new Path2D('M0,-10C6,-6 7,4 0,9C-7,4-6,-6 0,-10Z'),                              // pistache
      new Path2D('M0,-9C7,-1 6,8 0,8C-6,8-7,-1 0,-9Z'),                                // grano de trigo
      new Path2D('M0,-7A7,7 0 1,1 0,7A7,7 0 1,1 0,-7Z'),                               // nuez
      new Path2D('M0,-10L2,-2L10,0L2,2L0,10L-2,2L-10,0L-2,-2Z')                       // chispa de oro
    ];
    const COLS = ['#EADFBC', '#D9B64B', '#1F6B3A', '#EADFBC', '#D9B64B', '#1F6B3A', '#9C2F1B'];
    let W = 0, H = 0, dpr = 1, parts = [], running = false, raf = 0, last = 0, visible = true;
    const ptr = { x: -999, y: -999, nx: 0, ny: 0 };
    let gx = 0, gy = 0, glx = 0, gly = 0, wind = 1, count = 0;

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(init) {
      const z = .3 + Math.random() * .7;
      return { t: Math.random() * 5 | 0, z, x: init ? Math.random() * W : -30 - Math.random() * 80, y: Math.random() * H,
        ph: Math.random() * 6.28, r: Math.random() * 6.28, vr: (Math.random() - .5) * .9,
        c: COLS[Math.random() * COLS.length | 0], s: 6 + (z - .3) / .7 * 20 };
    }
    function build() {
      size();
      count = innerWidth < 768 ? 42 : 90;
      parts = Array.from({ length: count }, () => make(true));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        ctx.save();
        ctx.globalAlpha = .16 + .74 * Math.pow(p.z, 1.4);
        ctx.translate(p.x + gx * p.z, p.y + gy * p.z);
        ctx.rotate(p.r);
        const k = p.s / 20; ctx.scale(k, k);
        ctx.fillStyle = p.c; ctx.fill(PATHS[p.t]);
        if (p.t === 3) { ctx.strokeStyle = 'rgba(7,46,23,.55)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke(); }
        ctx.restore();
      }
    }
    function step(dt, t) {
      wind = 1 + 2.2 * Math.pow(Math.max(0, Math.sin(t / 6000 * Math.PI * 2)), 6);
      gx = lerp(gx, -ptr.nx * 36, .05); gy = lerp(gy, -ptr.ny * 24, .05);
      for (const p of parts) {
        const sp = 18 + p.z * 55;
        p.x += sp * wind * dt;
        p.y += (sp * .16 + Math.sin(t * .0012 + p.ph) * 22 * p.z) * dt;
        p.r += p.vr * dt * (.4 + wind * .6);
        if (fine) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy);
          if (d < 140 && d > .1) { const f = (1 - d / 140) * 220 * dt; p.x += dx / d * f; p.y += dy / d * f; }
        }
        if (p.x > W + 40) { p.x = -40; p.y = Math.random() * H; }
        if (p.y > H + 40) p.y = -40;
        if (p.y < -60) p.y = H + 40;
      }
      if (glow && fine) {
        glx = lerp(glx, ptr.x, .08); gly = lerp(gly, ptr.y, .08);
        glow.style.transform = `translate3d(${glx}px,${gly}px,0)`;
      }
    }
    function loop(t) {
      if (!running) return;
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      step(dt, t); draw();
      raf = requestAnimationFrame(loop);
    }
    function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    function sync() { (visible && !document.hidden) ? start() : stop(); }

    build(); draw();
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(hero);
    document.addEventListener('visibilitychange', sync);
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const n = innerWidth < 768 ? 42 : 90; size(); if (n !== count) build(); }, 150); });
    if (fine) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
        ptr.nx = ptr.x / r.width - .5; ptr.ny = ptr.y / r.height - .5;
        if (glow) glow.classList.add('on');
      });
      hero.addEventListener('pointerleave', () => { ptr.x = ptr.y = -999; ptr.nx = ptr.ny = 0; if (glow) glow.classList.remove('on'); });
    }
    sync();
  })();

  /* ---------- Botones magnéticos y tarjetas 3D ---------- */
  if (fine && !reduce) {
    $$('.btn--mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .32}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    $$('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
    const stackEl = $('#stack');
    if (stackEl) {
      stackEl.addEventListener('pointermove', e => {
        const r = stackEl.getBoundingClientRect();
        stackEl.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
        stackEl.style.setProperty('--my', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
      });
      stackEl.addEventListener('pointerleave', () => { stackEl.style.setProperty('--mx', 0); stackEl.style.setProperty('--my', 0); });
    }
  }

  /* ---------- Foco de luz en las tarjetas bento ---------- */
  $$('.bc').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  const manif = $('#manifiesto'), manifT = $('#manifT');
  let words = [], litLast = -1;
  if (manifT) {
    (function wrap(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = tok;
            words.push(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('pill')) wrap(n);
      });
    })(manifT);
    // La lista de palabras debe seguir el orden del DOM
    words = $$('.w', manifT);
    if (reduce) words.forEach(w => w.classList.add('on'));
  }

  /* ---------- Portal, catálogo y proceso: referencias ---------- */
  const portal = $('#campo');
  const cat = $('#catalogo'), catTrack = $('#catTrack'), catView = $('#catView'), catNum = $('#catNum'), catBar = $('#catBar');
  let catMax = 0;
  if (!reduce) {
    if (manif) manif.classList.add('is-pin');
    if (portal) {
      portal.classList.add('is-pin');
      portal.style.setProperty('--ix', '14vw'); portal.style.setProperty('--iy', '16vh');
      portal.style.setProperty('--r', '40px'); portal.style.setProperty('--s', '1.25'); portal.style.setProperty('--sub', '0');
    }
  }
  function layoutCat() {
    if (!cat || !catTrack) return;
    const on = innerWidth >= 900 && !reduce;
    cat.classList.toggle('is-pinned', on);
    if (on) {
      catMax = Math.max(0, catTrack.offsetWidth - catView.clientWidth);
      cat.style.height = (catMax + window.innerHeight) + 'px';
    } else { cat.style.height = ''; catTrack.style.transform = ''; catMax = 0; }
  }

  const stack = $('#stack');
  const proc = $('#proceso'), steps = $$('.step'), procLine = $('#procLine');
  const procEar = $('.espiga--prog');
  const earLines = procEar ? $$('.e-stem,.e-awn', procEar) : [];
  const earGrains = procEar ? $$('.e-grain', procEar) : [];
  const galCols = $$('.gal__col'), galWrap = $('.gal__cols');
  const prog = $('#progress'), totop = $('#totop');

  /* ---------- Motor de scroll: un único rAF global ---------- */
  let ticking = false;
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; tick(); }); } };

  function tick() {
    const vh = window.innerHeight, sy = window.scrollY || window.pageYOffset;
    const docH = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.setProperty('--sp', docH > 0 ? clamp(sy / docH).toFixed(4) : 0);
    if (hdr) hdr.classList.toggle('is-scrolled', sy > 80);
    revealGeo(false);

    // Manifiesto
    if (manif && words.length && !reduce) {
      const r = manif.getBoundingClientRect();
      if (r.bottom > -vh && r.top < vh * 2) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const lit = Math.round(clamp(p / .9) * words.length);
        if (lit !== litLast) { words.forEach((w, i) => w.classList.toggle('on', i < lit)); litLast = lit; }
      }
    }

    // Catálogo horizontal
    if (cat && catMax > 0) {
      const r = cat.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      catTrack.style.transform = `translate3d(${(-p * catMax).toFixed(1)}px,0,0)`;
      const idx = Math.min(4, Math.floor(p * 5));
      if (catNum) catNum.textContent = '0' + (idx + 1);
      if (catBar) catBar.style.transform = `scaleX(${p.toFixed(3)})`;
    }

    // Portal
    if (portal && !reduce) {
      const r = portal.getBoundingClientRect();
      if (r.bottom > -vh && r.top < vh * 2) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const e = ease(clamp(p / .55));
        portal.style.setProperty('--ix', (14 * (1 - e)).toFixed(2) + 'vw');
        portal.style.setProperty('--iy', (16 * (1 - e)).toFixed(2) + 'vh');
        portal.style.setProperty('--r', (40 * (1 - e)).toFixed(1) + 'px');
        portal.style.setProperty('--s', (1.25 - .25 * e).toFixed(3));
        portal.style.setProperty('--sep', clamp((p - .15) / .5).toFixed(3));
        portal.style.setProperty('--sub', clamp((p - .62) / .2).toFixed(3));
      }
    }

    // Navidad: la pila 3D se endereza
    if (stack) {
      const r = stack.getBoundingClientRect();
      if (r.bottom > -vh && r.top < vh * 2) stack.style.setProperty('--p', reduce ? 1 : clamp((vh - r.top) / (vh * .9)).toFixed(3));
    }

    // Proceso
    if (proc) {
      const r = proc.getBoundingClientRect();
      if (r.bottom > -vh && r.top < vh * 2) {
        const p = clamp(-(r.top - vh * .3) / Math.max(1, r.height - vh * .6));
        if (procLine) procLine.style.setProperty('--pl', p.toFixed(3));
        if (procEar && !reduce) {
          const d = clamp(p * 1.25).toFixed(3);
          earLines.forEach(l => { l.style.strokeDashoffset = 1 - d; });
          earGrains.forEach((g, i) => {
            const o = clamp((p - (.2 + .75 * i / earGrains.length)) / .08).toFixed(2);
            g.style.fillOpacity = o; g.style.strokeOpacity = o;
          });
        }
        let best = 0, bd = 1e9;
        steps.forEach((s, i) => {
          const sr = s.getBoundingClientRect();
          const dd = Math.abs(sr.top + sr.height / 2 - vh * .5);
          if (dd < bd) { bd = dd; best = i; }
        });
        steps.forEach((s, i) => s.classList.toggle('is-active', i === best));
      }
    }

    // Galería: paralaje por columnas
    if (galWrap && !reduce) {
      const r = galWrap.getBoundingClientRect();
      if (r.bottom > -vh && r.top < vh * 2) {
        const d = r.top + r.height / 2 - vh / 2;
        galCols.forEach(c => { c.style.transform = `translate3d(0,${(d * parseFloat(c.dataset.speed || 0)).toFixed(1)}px,0)`; });
      }
    }
  }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', () => { layoutCat(); revealGeo(false); req(); });
  window.addEventListener('load', () => { layoutCat(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutCat(); req(); });
  layoutCat(); req();
  setTimeout(() => { layoutCat(); req(); }, 600);

  /* ---------- Copos de semillas doradas (Navidad) ---------- */
  (function flakes() {
    const box = $('#flakes');
    if (!box || reduce) return;
    let out = '';
    for (let i = 0; i < 18; i++) {
      out += `<i style="--l:${(Math.random() * 100).toFixed(1)}%;--s:${(5 + Math.random() * 8).toFixed(1)}px;--t:${(16 + Math.random() * 14).toFixed(1)}s;--dl:-${(Math.random() * 30).toFixed(1)}s"></i>`;
    }
    box.innerHTML = out;
  })();

  /* ---------- Chat de WhatsApp que se escribe en bucle ---------- */
  (function chat() {
    const typed = $('#chatTyped'), reply = $('#chatReply'), box = $('.chat');
    if (!typed || !reply || !box || reduce) return;
    const txt = Array.from('Hola 👋 quiero pedir bacalao noruego y ayocote');
    let alive = false;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    box.classList.add('chat-live');
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { alive = es[0].isIntersecting; }).observe(box);
    else alive = true;
    (async function loop() {
      for (;;) {
        while (!alive) await sleep(400);
        typed.textContent = ''; reply.classList.remove('is-on');
        await sleep(600);
        for (const ch of txt) { typed.textContent += ch; await sleep(55); }
        await sleep(700);
        reply.classList.add('is-on');
        await sleep(3600);
      }
    })();
  })();

  /* ---------- Horario en vivo (America/Mexico_City) ---------- */
  (function horario() {
    const badge = $('#badge'), txt = $('#badgeTxt'), hand = $('#dialHand');
    if (!badge || !txt) return;
    function upd() {
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
        const h = (+parts.find(p => p.type === 'hour').value) % 24, m = +parts.find(p => p.type === 'minute').value;
        const open = h >= 9 && h < 21;
        badge.classList.toggle('is-closed', !open);
        txt.textContent = open ? 'Ahora mismo: dentro de nuestro horario' : 'Fuera de horario: déjanos tu pedido y te respondemos al abrir';
        if (hand) hand.setAttribute('transform', `rotate(${((h + m / 60) / 24 * 360).toFixed(1)} 100 100)`);
      } catch (e) { /* se queda el texto base */ }
    }
    upd(); setInterval(upd, 60000);
  })();

  /* ---------- FAQ animado con <details> ---------- */
  $$('.qa').forEach(d => {
    const s = $('summary', d);
    s.addEventListener('click', e => {
      e.preventDefault();
      if (d.classList.contains('open')) {
        d.classList.remove('open');
        setTimeout(() => { if (!d.classList.contains('open')) d.removeAttribute('open'); }, 640);
      } else {
        d.setAttribute('open', '');
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open')));
      }
    });
  });

  /* ---------- Chips, preselección y formulario ---------- */
  const chips = $$('.chip input');
  function preselect(list) {
    const arr = list.split(',').map(s => s.trim());
    chips.forEach(c => { c.checked = arr.includes(c.value); });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pre]');
    if (a) preselect(a.dataset.pre);
  });

  function confetti(x, y) {
    if (reduce) return;
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:120';
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const g = c.getContext('2d'), cols = ['#D9B64B', '#EADFBC', '#B08A1F', '#FBF7EC'];
    const ps = Array.from({ length: 70 }, () => ({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 10 - 3, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.random() * 4 | 0], s: 4 + Math.random() * 6 }));
    const t0 = performance.now();
    (function f(t) {
      const k = (t - t0) / 800;
      g.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => {
        p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.globalAlpha = clamp(1 - k); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        g.beginPath(); g.ellipse(0, 0, p.s * .5, p.s, 0, 0, 6.28); g.fill(); g.restore();
      });
      if (k < 1) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  const form = $('#form');
  if (form) {
    const nombre = $('#f-nombre'), zona = $('#f-zona'), com = $('#f-com');
    nombre.addEventListener('input', () => nombre.closest('.fld').classList.remove('is-bad'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!nombre.value.trim()) {
        nombre.closest('.fld').classList.add('is-bad');
        nombre.focus();
        return;
      }
      if (!waOK) return;
      const sel = chips.filter(c => c.checked).map(c => c.value);
      const lista = sel.length ? sel.join(', ') : 'conocer el catálogo';
      const msg = `Hola, Semillas Moro 👋 Soy ${nombre.value.trim()}. Me interesa: ${lista}. Zona de entrega: ${zona.value.trim() || 'por confirmar'}.${com.value.trim() ? ' ' + com.value.trim() : ''}`;
      const btn = $('.form__submit', form), r = btn.getBoundingClientRect();
      window.open(waLink(msg), '_blank', 'noopener');
      confetti(r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  /* ---------- Botón flotante: etiqueta y volver arriba ---------- */
  const lbl = $('#waLbl');
  if (lbl) {
    setTimeout(() => { lbl.classList.add('is-show'); setTimeout(() => lbl.classList.remove('is-show'), 7000); }, 4000);
  }
  if (totop) totop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();
