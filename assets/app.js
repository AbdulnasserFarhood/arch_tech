/* app.js — arch - tech / Esraa Saleh portfolio. The page is readable without it. */
(function () {
  'use strict';

  const KEY = 'arch-tech-prefs';
  const root = document.documentElement;
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { prefs = {}; }
  const savePrefs = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // bilingual text: shows the one matching the current language (CSS does the switch)
  const bi = o => o ? `<span class="en">${esc(o.en)}</span><span class="ar">${esc(o.ar)}</span>` : '';

  // ---------- Language (remembered) ----------
  const langBtn = document.getElementById('lang');
  function setLang(l) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    root.dataset.lang = l;
    langBtn.textContent = l === 'ar' ? 'English' : 'عربي';
    prefs.lang = l; savePrefs();
  }
  setLang(prefs.lang === 'ar' ? 'ar' : 'en');
  langBtn.addEventListener('click', () => setLang(root.dataset.lang === 'ar' ? 'en' : 'ar'));

  // ---------- Data ----------
  let DATA = null;
  const groupsEl = document.getElementById('groups');
  const status = document.getElementById('status');
  const catOf = key => DATA.categories.find(c => c.key === key);

  function renderFilters() {
    const bar = document.getElementById('filters');
    const cats = [{ key: 'all', en: 'All Projects', ar: 'كل المشاريع' }].concat(DATA.categories);
    bar.innerHTML = cats.map(c => `<button type="button" data-filter="${esc(c.key)}" aria-pressed="false">${bi(c)}</button>`).join('');
    bar.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) applyFilter(b.dataset.filter);
    });
  }

  function cardHTML(p) {
    const metaParts = [];
    if (p.location) metaParts.push(bi(p.location));
    if (p.year) metaParts.push(`<span>${esc(p.year)}</span>`);
    return `
    <article class="card reveal">
      <button class="card-img" type="button" data-open="${esc(p.id)}" aria-label="${esc(p.title.en)}">
        <img src="${esc(p.cover)}" alt="${esc(p.title.en)}" loading="lazy">
      </button>
      <div class="card-body">
        <h3>${bi(p.title)}</h3>
        ${metaParts.length ? `<p class="meta">${metaParts.join(' · ')}</p>` : ''}
        <p class="desc">${bi(p.description)}</p>
        <button class="view-btn" type="button" data-open="${esc(p.id)}">${bi({ en: 'View Project', ar: 'عرض المشروع' })}</button>
      </div>
    </article>`;
  }

  // three category cards; each opens a dialog listing its projects
  function categoryCardHTML(c) {
    const items = DATA.projects.filter(p => p.category === c.key);
    const n = items.length;
    const cover = c.cover || (items[0] ? items[0].cover : '');
    const count = { en: n === 1 ? '1 project' : n + ' projects', ar: n === 1 ? 'مشروع واحد' : n + ' مشاريع' };
    return `
    <article class="card cat-card reveal" data-cat="${esc(c.key)}">
      <button class="card-img" type="button" data-cat-open="${esc(c.key)}" aria-label="${esc(c.en)}">
        <img src="${esc(cover)}" alt="${esc(c.en)}" loading="lazy">
      </button>
      <div class="card-body">
        <h3>${bi(c)}</h3>
        <p class="meta">${bi(count)}</p>
        <p class="desc">${bi(c.description)}</p>
        <button class="view-btn" type="button" data-cat-open="${esc(c.key)}">${bi({ en: 'View Projects', ar: 'عرض المشاريع' })}</button>
      </div>
    </article>`;
  }
  function renderCards() {
    groupsEl.innerHTML = `<div class="grid">${DATA.categories.map(categoryCardHTML).join('')}</div>`;
    groupsEl.querySelectorAll('[data-cat-open]').forEach(b => b.addEventListener('click', () => openCategory(b.dataset.catOpen)));
    groupsEl.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
  }
  function openCategory(key) {
    const c = catOf(key);
    if (!c) return;
    document.getElementById('cm-title').innerHTML = bi(c);
    document.getElementById('cm-desc').innerHTML = bi(c.description);
    const box = document.getElementById('cm-grid');
    box.innerHTML = DATA.projects.filter(p => p.category === key).map(cardHTML).join('');
    box.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { cm.close(); openProject(b.dataset.open); }));
    box.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
    if (!cm.open) cm.showModal();
    cm.scrollTop = 0;
  }

  function showCategoryInfo(f) {
    const box = document.getElementById('cat-info');
    if (!DATA || f === 'all') { box.hidden = true; box.innerHTML = ''; return; }
    const c = catOf(f);
    box.hidden = false;
    box.innerHTML = `<h3>${bi(c)}</h3><p>${bi(c.description)}</p>`;
  }

  function applyFilter(f) {
    document.querySelectorAll('#filters button').forEach(b => {
      const on = b.dataset.filter === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('#groups .cat-card').forEach(c => {
      c.hidden = !(f === 'all' || c.dataset.cat === f);
    });
    prefs.filter = f; savePrefs();
  }

  // ---------- Reveal on scroll ----------
  const revealObs = ('IntersectionObserver' in window)
    ? new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' })
    : { observe: el => el.classList.add('in') };

  // ---------- Project details dialog ----------
  const pm = document.getElementById('pm');
  const pmVideo = document.getElementById('pm-video');
  const lb = document.getElementById('lb');
  const lbimg = document.getElementById('lbimg');
  const lbcap = document.getElementById('lbcap');
  let list = [], idx = 0;

  let curPid = null;
  function openProject(id) {
    const p = DATA.projects.find(x => x.id === id);
    if (!p) return;
    curPid = id;
    document.getElementById('pm-meta').innerHTML = [bi(catOf(p.category)), p.location ? bi(p.location) : '', p.year ? esc(p.year) : '']
      .filter(Boolean).join(' · ');
    document.getElementById('pm-title').innerHTML = bi(p.title);
    document.getElementById('pm-desc').innerHTML = bi(p.description);

    const gal = document.getElementById('pm-gallery');
    gal.innerHTML = p.images.map(im => {
      const alt = im.caption ? im.caption.en : p.title.en;
      return `<figure><img src="${esc(im.src)}" alt="${esc(alt)}" loading="lazy" data-full="${esc(im.src)}">` +
             (im.caption ? `<figcaption>${bi(im.caption)}</figcaption>` : '') + `</figure>`;
    }).join('');
    const imgs = Array.from(gal.querySelectorAll('img'));
    imgs.forEach((img, i) => img.addEventListener('click', () => { list = imgs; show(i); lb.showModal(); }));

    // video: only fetched once the visitor opens a project that has it
    if (p.video) {
      pmVideo.hidden = false;
      if (pmVideo.getAttribute('src') !== p.video) { pmVideo.src = p.video; pmVideo.preload = 'metadata'; }
    } else {
      pmVideo.pause(); pmVideo.removeAttribute('src'); pmVideo.hidden = true; pmVideo.load();
    }
    if (!pm.open) pm.showModal();
    pm.scrollTop = 0;
  }
  pm.querySelector('.pm-close').addEventListener('click', () => pm.close());
  function stepProject(step) {
    const arr = DATA.projects;
    const i = arr.findIndex(x => x.id === curPid);
    openProject(arr[(i + step + arr.length) % arr.length].id);
  }
  document.getElementById('pm-prev').addEventListener('click', () => stepProject(-1));
  document.getElementById('pm-next').addEventListener('click', () => stepProject(1));
  pm.addEventListener('click', e => { if (e.target === pm) pm.close(); });
  pm.addEventListener('close', () => pmVideo.pause());

  const cm = document.getElementById('cm');
  cm.querySelector('.pm-close').addEventListener('click', () => cm.close());
  cm.addEventListener('click', e => { if (e.target === cm) cm.close(); });

  // ---------- Lightbox: arrows, swipe, Esc, counter ----------
  function show(i) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    const img = list[idx];
    lbimg.src = img.dataset.full;
    lbimg.alt = img.alt;
    const fc = img.closest('figure');
    const cap = fc && fc.querySelector('figcaption') ? fc.querySelector('figcaption').innerHTML : '';
    lbcap.innerHTML = cap + `<span class="lb-count">${idx + 1} / ${list.length}</span>`;
  }
  lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(idx + 1); });
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'Escape') lb.close();
  });
  let touchX = null;
  lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
  });

  // ---------- Scroll spy for the top menu ----------
  const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(s => spy.observe(s));
  }

  // ---------- Experience numbers: count up from 0 once, when visible ----------
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    const target = Number(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const dur = 1600, t0 = performance.now();
    const step = now => {
      const t = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  }
  const nums = Array.from(document.querySelectorAll('.num[data-count]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    nums.forEach(n => { n.textContent = '0' + (n.dataset.suffix || ''); });
    const no = new IntersectionObserver((es, o) => es.forEach(en => {
      if (en.isIntersecting) { countUp(en.target); o.unobserve(en.target); }
    }), { threshold: 0.6 });
    nums.forEach(n => no.observe(n));
  }

  // ---------- Floating "Projects" button: shows after the hero ----------
  const floatBtn = document.getElementById('float-projects');
  const heroEl = document.getElementById('top');
  if (floatBtn && heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(en => floatBtn.classList.toggle('show', !en.isIntersecting)),
      { threshold: 0.2 }).observe(heroEl);
  }

  // ---------- Orange dot that travels around each "View Project" button ----------
  (function () {
    if (reduceMotion) return;
    var LAP = 3600;                       // ms per lap
    var accent = (getComputedStyle(root).getPropertyValue('--gold') || '').trim() || '#E77218';
    var t0 = performance.now();

    // length of the rounded-rectangle outline
    function perimLen(w, h) { var R = h / 2, L = Math.max(0, w - 2 * R); return 2 * L + 2 * Math.PI * R; }
    // point on the outline, measured from the top-left of the button
    function outlinePoint(w, h, s) {
      var R = h / 2, L = Math.max(0, w - 2 * R), P = perimLen(w, h);
      s = ((s % P) + P) % P;
      var px, py;
      if (s < L) { px = R + s; py = 0; }
      else {
        s -= L;
        if (s < Math.PI * R) { var a = -Math.PI / 2 + s / R; px = R + L + R * Math.cos(a); py = R + R * Math.sin(a); }
        else {
          s -= Math.PI * R;
          if (s < L) { px = R + L - s; py = h; }
          else { s -= L; var c = Math.PI / 2 + s / R; px = R + R * Math.cos(c); py = R + R * Math.sin(c); }
        }
      }
      return [px, py];
    }
    function makeDot(btn) {
      var d = document.createElement('span');
      d.className = 'orbit-dot';
      d.setAttribute('aria-hidden', 'true');
      btn.appendChild(d);
      return d;
    }
    function frame(now) {
      var btns = document.querySelectorAll('.view-btn');
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        if (!btn.offsetParent) continue;           // hidden (filtered or inside a closed dialog)
        var w = btn.offsetWidth, h = btn.offsetHeight;
        if (!w || !h) continue;
        var d = btn.__orbit || (btn.__orbit = makeDot(btn));
        var phase = ((now - t0) / LAP + i * 0.15) % 1;   // buttons are slightly out of step
        var p = outlinePoint(w, h, phase * perimLen(w, h));
        d.style.transform = 'translate(' + (p[0] - 5).toFixed(1) + 'px,' + (p[1] - 5).toFixed(1) + 'px)';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  // ---------- Load projects ----------
  fetch('assets/data/projects.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      DATA = d;
      renderFilters();
      renderCards();
      applyFilter(prefs.filter || 'all');
    })
    .catch(() => {
      status.innerHTML = bi({
        en: 'Projects could not be loaded. Please open the site through a web server or GitHub Pages.',
        ar: 'تعذّر تحميل المشاريع. افتحي الموقع عبر الإنترنت أو خادم محلي.'
      });
    });
})();
