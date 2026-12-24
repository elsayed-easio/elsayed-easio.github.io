{
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGsap = typeof window.gsap !== 'undefined';

  /* ---------- language ---------- */
  let saved = null; try { saved = localStorage.getItem('eas-lang'); } catch (e) {}
  const setLang = l => { root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; try { localStorage.setItem('eas-lang', l); } catch (e) {} if (window.ScrollTrigger) ScrollTrigger.refresh(); splitStatement(); };
  setLang(saved || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'));
  $('#langBtn').addEventListener('click', () => setLang(root.lang === 'ar' ? 'en' : 'ar'));

  /* ---------- nav letter roll ---------- */
  $$('.nav-links a > span').forEach(s => {
    const t = s.textContent; s.textContent = '';
    const r = document.createElement('span'); r.className = 'roll';
    const inner = document.createElement('span');
    inner.innerHTML = '<span></span><span></span>';
    inner.children[0].textContent = t; inner.children[1].textContent = t;
    r.appendChild(inner); s.appendChild(r);
  });

  /* ---------- loader ---------- */
  const ld = $('#loader'), bar = $('#ldBar'), num = $('#ldNum');
  let prog = 0, loaded = false;
  const tick = () => {
    const target = loaded ? 100 : 88;
    prog += (target - prog) * (loaded ? .25 : .06);
    if (prog > 99.5) prog = 100;
    bar.style.width = prog + '%'; num.textContent = Math.round(prog);
    if (prog < 100) requestAnimationFrame(tick); else finish();
  };
  const finish = () => { ld.classList.add('done'); document.body.classList.remove('loading'); intro(); };
  addEventListener('load', () => { loaded = true; });
  setTimeout(() => { loaded = true; }, 4000);
  requestAnimationFrame(tick);

  /* ---------- intro ---------- */
  function intro() {
    if (!hasGsap || reduce) return;
    gsap.from('.hero-name .line > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .12 });
    gsap.from(['.hello', '.hero-role', '.hero-sub', '.hero-cta'], { y: 30, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .35 });
    gsap.from('.hero-photo picture', { y: 80, opacity: 0, scale: .94, duration: 1.4, ease: 'expo.out', delay: .1 });
    gsap.from('.chip', { scale: 0, opacity: 0, duration: .8, ease: 'back.out(2)', stagger: .1, delay: .8 });
    gsap.from('.orbit', { scale: .6, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: .15 });
  }

  /* ---------- typed roles ---------- */
  const words = ['n8n', 'AI automation', 'Chatbots', 'Laravel', 'Python', 'Next.js'];
  const typed = $('#typed');
  if (!reduce) {
    let w = 0, i = 0, del = false;
    const step = () => {
      const word = words[w]; typed.textContent = word.slice(0, i);
      if (!del && i < word.length) { i++; setTimeout(step, 80); }
      else if (!del) { del = true; setTimeout(step, 1600); }
      else if (i > 0) { i--; setTimeout(step, 35); }
      else { del = false; w = (w + 1) % words.length; setTimeout(step, 250); }
    };
    step();
  }

  /* ---------- cursor ---------- */
  const cur = $('#cursor');
  if (fine && !reduce) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    $$('a,button,.node,.proj').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('big'));
      el.addEventListener('pointerleave', () => cur.classList.remove('big'));
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    /* 3D tilt */
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(1000px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- nav: solid / hide on scroll, active link ---------- */
  const nav = $('#nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 400);
    lastY = y;
  }, { passive: true });
  const links = $$('.nav-links a');
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- statement: word-by-word light-up ---------- */
  function splitStatement() {
    $$('.statement > span').forEach(sp => {
      if (sp.dataset.split) return; sp.dataset.split = 1;
      const ws = sp.textContent.trim().split(/\s+/);
      sp.textContent = '';
      ws.forEach((w, i) => { const e = document.createElement('span'); e.className = 'w'; e.textContent = w + (i < ws.length - 1 ? ' ' : ''); sp.appendChild(e); });
    });
  }
  splitStatement();
  const lightWords = () => {
    const vis = $$('.statement > span').find(s => s.offsetParent !== null);
    if (!vis) return;
    const r = vis.getBoundingClientRect(), ws = $$('.w', vis);
    const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .4)));
    const n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('on', i < n || reduce));
  };
  addEventListener('scroll', lightWords, { passive: true }); lightWords();

  /* ---------- counts come from the lists on the page ---------- */
  const counts = {
    projects: $$('#track .proj').length + $$('#lab').length,          // project cards + the live Telegram bot demo
    courses: $$('#tl li:not(.big)').length,                           // certificates in the timeline (degree not counted)
    skills: new Set($$('.marquee span').map(s => s.textContent.trim())).size
  };
  $$('[data-stat]').forEach(b => { b.dataset.count = counts[b.dataset.stat]; });

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    $$('[data-count]', en.target).forEach(n => {
      const to = +n.dataset.count; let s = null;
      const f = t => { if (!s) s = t; const p = Math.min((t - s) / 1100, 1); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
    cio.unobserve(en.target);
  }), { threshold: .3 });
  $$('.stats').forEach(s => cio.observe(s));

  /* ---------- story chapter ---------- */
  const story = $('#story'), sws = $$('.sw'), sbar = $('#storyBar');
  const storyTick = () => {
    const r = story.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const idx = Math.min(sws.length - 1, Math.floor(p * sws.length));
    sws.forEach((w, i) => { w.classList.toggle('on', i === idx); w.classList.toggle('out', i < idx); });
    sbar.style.width = (p * 100) + '%';
  };
  addEventListener('scroll', storyTick, { passive: true }); storyTick();

  /* ---------- GSAP scroll animations ---------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    $$('.kicker, .title, .lead, .about-grid > *, .svc, .flow-shell, .now li, .tl li, .mega, .socials li, .contact .btn').forEach(el => {
      gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.to('.hero-photo', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-text', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    /* horizontal project scroll (desktop) */
    ScrollTrigger.matchMedia({
      '(min-width: 981px)': () => {
        const track = $('#track');
        const dist = () => track.scrollWidth - innerWidth + 40;
        const tw = gsap.to(track, { x: () => (root.dir === 'rtl' ? 1 : -1) * dist(), ease: 'none',
          scrollTrigger: { trigger: '#trackWrap', start: 'center center', end: () => '+=' + dist(), pin: '.work', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        return () => tw.kill();
      }
    });
    /* timeline progress line */
    ScrollTrigger.create({ trigger: '#tl', start: 'top 70%', end: 'bottom 60%', scrub: true,
      onUpdate: s => $('#tl').style.setProperty('--p', s.progress.toFixed(3)) });
  } else { $('#tl').style.setProperty('--p', 1); }

  /* ---------- n8n-style workflow demo ---------- */
  const flow = $('#flow'), svg = $('#wires'), term = $('#term'), runBtn = $('#runBtn');
  const edges = [['t', 's'], ['s', 'h'], ['s', 'n'], ['s', 'f'], ['h', 'r'], ['n', 'r'], ['f', 'r']];
  const node = id => $(`.node[data-id="${id}"]`, flow);
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '<defs><linearGradient id="wg" x1="0" x2="1"><stop offset="0" stop-color="#3fd6ff"/><stop offset="1" stop-color="#7b5cff"/></linearGradient></defs>';
  const paths = {};
  edges.forEach(([a, b]) => { const p = document.createElementNS(NS, 'path'); svg.appendChild(p); paths[a + b] = p; });
  const draw = () => {
    const fr = flow.getBoundingClientRect();
    edges.forEach(([a, b]) => {
      const A = node(a).getBoundingClientRect(), B = node(b).getBoundingClientRect();
      const x1 = A.right - fr.left, y1 = A.top + A.height / 2 - fr.top, x2 = B.left - fr.left, y2 = B.top + B.height / 2 - fr.top;
      const dx = Math.max(40, Math.abs(x2 - x1) * .5);
      paths[a + b].setAttribute('d', `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`);
    });
  };
  new ResizeObserver(draw).observe(flow); draw();
  /* drag nodes */
  $$('.node', flow).forEach(n => {
    let sx, sy, ox, oy, drag = false;
    n.addEventListener('pointerdown', e => { drag = true; n.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = n.offsetLeft; oy = n.offsetTop; n.style.zIndex = 5; });
    n.addEventListener('pointermove', e => {
      if (!drag) return;
      const fw = flow.clientWidth - n.offsetWidth, fh = flow.clientHeight - n.offsetHeight;
      n.style.left = Math.max(0, Math.min(fw, ox + e.clientX - sx)) / flow.clientWidth * 100 + '%';
      n.style.top = Math.max(0, Math.min(fh, oy + e.clientY - sy)) / flow.clientHeight * 100 + '%';
      draw();
    });
    const up = () => { drag = false; n.style.zIndex = ''; };
    n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
  });
  /* run */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const log = (html) => { const l = document.createElement('div'); l.innerHTML = html; term.appendChild(l); term.scrollTop = term.scrollHeight; };
  const pulse = (key) => new Promise(res => {
    const p = paths[key]; p.classList.add('hot');
    const len = p.getTotalLength(), c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 5); svg.appendChild(c);
    let s = null; const dur = 650;
    const f = t => { if (!s) s = t; const k = Math.min((t - s) / dur, 1); const pt = p.getPointAtLength(len * k); c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); if (k < 1) requestAnimationFrame(f); else { c.remove(); res(); } };
    requestAnimationFrame(f);
  });
  const lit = async (id, ms = 450) => { const n = node(id); n.classList.add('run-on'); await sleep(ms); n.classList.remove('run-on'); n.classList.add('done'); };
  let running = false;
  runBtn.addEventListener('click', async () => {
    if (running) return; running = true; runBtn.disabled = true;
    term.innerHTML = ''; $$('.node', flow).forEach(n => n.classList.remove('done')); Object.values(paths).forEach(p => p.classList.remove('hot'));
    log('<span class="muted">$ n8n execute "Telegram Bot - EAS"</span>');
    await lit('t'); log('<span class="k">▶ Telegram Trigger</span>  message received: "/news"');
    await pulse('ts'); await lit('s'); log('<span class="k">⇆ Switch</span>  command = /news → output 2');
    await pulse('sn'); await lit('n', 700); log('<span class="k">⟳ /news</span>  read AI news RSS → 5 latest headlines');
    await pulse('nr'); await lit('r'); log('<span class="k">✓ Send reply</span>  "أحدث 5 أخبار ذكاء اصطناعي 👇 …"');
    log('<span class="ok">✔ Workflow finished successfully in 1.2 s</span>');
    running = false; runBtn.disabled = false;
  });
  /* auto-run once when visible */
  const rio = new IntersectionObserver(es => { if (es[0].isIntersecting) { runBtn.click(); rio.disconnect(); } }, { threshold: .55 });
  rio.observe(flow);

  $('#yr').textContent = new Date().getFullYear();
}
