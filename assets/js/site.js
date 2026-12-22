/* TOMMY — portfolio behaviour.
   Poster list lives in index.html; this file only adds filtering, the viewer,
   the theme switch and the scroll motion. */

/* ------------------------------------------------------------------ *
 * Video links
 * Add real edits here and the section fills in by itself:
 *   { id: 'youtube-id', title: 'Brand reel' }
 * An empty list keeps the "coming soon" panel that is in index.html.
 * ------------------------------------------------------------------ */
const VIDEOS = [];

(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- theme ---------------- */
  const themeBtn = $('#theme');
  const root = document.documentElement;

  function paintTheme(t) {
    root.setAttribute('data-theme', t);
    const dark = t === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }
  paintTheme((function () {
    var saved = null;
    try { saved = localStorage.getItem('tommy-theme'); } catch (e) {}
    if (saved === 'light' || saved === 'dark') return saved;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  })());

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      paintTheme(next);
      try { localStorage.setItem('tommy-theme', next); } catch (e) {}
    });
  }
  // Follow the system when the visitor has never chosen.
  try {
    if (!localStorage.getItem('tommy-theme')) {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        paintTheme(e.matches ? 'dark' : 'light');
      });
    }
  } catch (e) {}

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $('#menu');
  const sheet = $('#sheet');

  function closeSheet() {
    if (!sheet || !menuBtn) return;
    sheet.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      sheet.hidden = open;
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeSheet();
    });
    document.addEventListener('click', function (e) {
      if (sheet.hidden) return;
      if (e.target.closest('#sheet') || e.target.closest('#menu')) return;
      closeSheet();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sheet.hidden) {
        closeSheet();
        menuBtn.focus();
      }
    });
  }

  /* ---------------- current section in the nav ---------------- */
  const navLinks = $$('.nav-links a, .sheet a');
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- gallery ---------------- */
  const grid = $('#grid');
  const count = $('#count');
  const filterBtns = $$('.filters button');
  const cards = $$('.card', grid);
  const CAT = {
    fashion: 'Fashion', food: 'Food', jewelry: 'Jewelry',
    products: 'Products', realestate: 'Real Estate', social: 'Social Media'
  };

  function visibleCards() {
    return cards.filter(function (c) { return !c.closest('li').hidden; });
  }

  function setFilter(key) {
    cards.forEach(function (c) {
      c.closest('li').hidden = key !== 'all' && c.dataset.cat !== key;
    });
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.k === key ? 'true' : 'false');
    });
    const n = visibleCards().length;
    if (count) count.textContent = n + (n === 1 ? ' poster' : ' posters');
    if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 250);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { setFilter(b.dataset.k); });
  });

  /* ---------------- viewer ---------------- */
  const view = $('#view');
  const img = $('#lb-img');
  const cap = $('#lb-cap');
  const lbCount = $('#lb-count');
  const btnClose = $('#lb-close');
  const btnPrev = $('#lb-prev');
  const btnNext = $('#lb-next');
  let list = [];
  let at = 0;
  let opener = null;

  function fullSrc(card) { return card.dataset.full; }

  function preload(i) {
    const c = list[(i + list.length) % list.length];
    if (!c) return;
    const im = new Image();
    im.src = fullSrc(c);
  }

  function render() {
    const card = list[at];
    if (!card) return;
    const poster = card.querySelector('img');
    img.src = fullSrc(card);
    img.alt = poster ? poster.alt : '';
    img.width = card.dataset.w || 800;
    img.height = card.dataset.h || 1000;
    if (cap) cap.textContent = CAT[card.dataset.cat] || 'Poster';
    if (lbCount) lbCount.textContent = (at + 1) + ' / ' + list.length;
    const many = list.length > 1;
    btnPrev.disabled = !many;
    btnNext.disabled = !many;
    btnPrev.style.opacity = many ? '' : '.35';
    btnNext.style.opacity = many ? '' : '.35';
    preload(at + 1);
    preload(at - 1);
  }

  function open(card) {
    list = visibleCards();
    at = list.indexOf(card);
    if (at < 0) at = 0;
    opener = card;
    view.hidden = false;
    root.classList.add('lb-open');
    render();
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    view.hidden = true;
    root.classList.remove('lb-open');
    img.removeAttribute('src');
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }

  function step(d) {
    if (list.length < 2) return;
    at = (at + d + list.length) % list.length;
    render();
  }

  cards.forEach(function (c) {
    c.addEventListener('click', function () { open(c); });
  });

  if (view) {
    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });
    view.addEventListener('click', function (e) {
      if (e.target === view) close();
    });

    document.addEventListener('keydown', function (e) {
      if (view.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); at = 0; render(); }
      else if (e.key === 'End') { e.preventDefault(); at = list.length - 1; render(); }
      else if (e.key === 'Tab') {
        const f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.disabled; });
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 ? 0 : i + 1);
        f[next].focus();
      }
    });

    let x0 = null, y0 = null;
    view.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      x0 = null; y0 = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------------- video section ---------------- */
  const vids = $('#vids');
  if (vids && VIDEOS.length) {
    vids.innerHTML = VIDEOS.map(function (v, i) {
      return '<button class="vid" type="button" data-i="' + i + '" aria-label="Play ' +
        v.title.replace(/"/g, '&quot;') + '">' +
        '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">' +
        '<span class="play">Play · ' + v.title + '</span></button>';
    }).join('');
    vids.addEventListener('click', function (e) {
      const b = e.target.closest('.vid');
      if (!b) return;
      const v = VIDEOS[+b.dataset.i];
      const frame = document.createElement('iframe');
      frame.className = 'vid';
      frame.width = '960'; frame.height = '540';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0';
      frame.title = v.title;
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      frame.setAttribute('loading', 'lazy');
      b.replaceWith(frame);
    });
  }

  /* ---------------- footer year ---------------- */
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- scroll motion ---------------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const stage = $('#stage');
    const fans = $$('.fan');
    const wide = () => innerWidth > 760;

    const go = function (side, rot, scale, fan, op) {
      if (op === undefined) op = 1;
      if (stage) {
        gsap.to(stage, {
          x: wide() ? side * innerWidth * 0.22 : 0,
          rotation: rot,
          scale: wide() ? scale : scale * 0.9,
          autoAlpha: op,
          duration: still.matches ? 0 : 1,
          ease: 'power3.inOut',
          overwrite: 'auto'
        });
      }
      fans.forEach(function (f, i) {
        const p = i - 1.5;
        gsap.to(f, {
          x: fan * p * (wide() ? 90 : 46),
          y: fan * Math.abs(p) * 24,
          rotation: fan * p * 12,
          duration: still.matches ? 0 : 1,
          ease: 'back.out(1.4)'
        });
      });
      gsap.to('.chip', { autoAlpha: fan < 1 ? 1 : 0, duration: 0.3 });
    };

    const S = {
      home: [1, 0, 1, 0.5],
      design: [-1, -5, 0.9, 1],
      gallery: [0, 0, 0.6, 0, 0],
      video: [1, 8, 0.6, 0, 0],
      about: [-1, -4, 0.9, 0],
      contact: [1, 6, 0.85, 1]
    };
    go.apply(null, S.home);
    Object.keys(S).forEach(function (k) {
      ScrollTrigger.create({
        trigger: '#' + k, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (t) { if (t.isActive) go.apply(null, S[k]); }
      });
    });

    const head = $('#head');
    if (head) {
      gsap.to(head, {
        left: '100%', ease: 'none',
        scrollTrigger: { trigger: '#video', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
    $$('.big').forEach(function (b) {
      gsap.fromTo(b, { xPercent: 10 }, {
        xPercent: -10, ease: 'none',
        scrollTrigger: { trigger: b.parentNode, scrub: true }
      });
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();

/* ---------------- scroll-driven poster stage ---------------- */
(function () {
  var data = window.REEL;
  var track = document.getElementById('reel-track');
  var stage = document.getElementById('reel-stage');
  if (!data || !data.length || !track || !stage) return;

  var scenes = [].slice.call(stage.querySelectorAll('.scene'));
  if (scenes.length < 2) return;
  var miniEl = document.getElementById('mini');
  var indexEl = document.getElementById('reel-index');
  var bar = document.getElementById('reel-bar');
  var prevBtn = document.getElementById('reel-prev');
  var nextBtn = document.getElementById('reel-next');
  var N = data.length;

  var slots = scenes.map(function (el) {
    return {
      el: el, idx: -1,
      cat: el.querySelector('.scene-pill.cat'),
      title: el.querySelector('.scene-pill.title'),
      word: el.querySelector('.scene-word'),
      img: el.querySelector('.scene-poster')
    };
  });

  function fill(slot, i) {
    var d = data[i];
    if (!d || slot.idx === i) return;
    slot.idx = i;
    slot.cat.textContent = d.catName;
    slot.title.textContent = d.title;
    slot.word.textContent = d.word;
    slot.img.setAttribute('sizes', d.sizes);
    slot.img.setAttribute('srcset', d.srcset);
    slot.img.setAttribute('src', d.src);
    slot.img.setAttribute('width', d.w);
    slot.img.setAttribute('height', d.h);
  }

  /* ---- the three small cards ---- */
  var minis = [];
  if (miniEl) {
    for (var m = 0; m < 3; m++) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      var im = document.createElement('img');
      im.alt = '';
      im.decoding = 'async';
      var cap = document.createElement('span');
      cap.className = 'mini-cap';
      btn.appendChild(im); btn.appendChild(cap);
      li.appendChild(btn); miniEl.appendChild(li);
      minis.push({ li: li, btn: btn, img: im, cap: cap, idx: -1 });
    }
    miniEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var k = minis.findIndex(function (x) { return x.btn === b; });
      if (k < 0) return;
      jump((minis[k].idx + N) % N);
    });
  }
  function paintMinis(centre) {
    var order = [(centre - 1 + N) % N, centre, (centre + 1) % N];
    minis.forEach(function (sl, k) {
      var d = data[order[k]];
      if (sl.idx !== order[k]) {
        sl.idx = order[k];
        sl.img.src = d.src;
        sl.cap.textContent = d.word;
        sl.btn.setAttribute('aria-label', d.title + ' poster, ' + d.catName);
      }
      if (k === 1) sl.btn.setAttribute('aria-current', 'true');
      else sl.btn.removeAttribute('aria-current');
    });
  }

  /* ---- the numbered index ---- */
  var idxBtns = [];
  if (indexEl) {
    for (var q = 0; q < 3; q++) {
      var b2 = document.createElement('button');
      b2.type = 'button';
      var l2 = document.createElement('li');
      l2.appendChild(b2);
      indexEl.appendChild(l2);
      idxBtns.push({ btn: b2, idx: -1, li: l2 });
    }
    indexEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var k = idxBtns.findIndex(function (x) { return x.btn === b; });
      if (k < 0) return;
      jump(idxBtns[k].idx);
    });
  }
  function paintIndex(centre) {
    idxBtns.forEach(function (sl, k) {
      var n = (centre + k) % N;
      if (sl.idx !== n) {
        sl.idx = n;
        sl.btn.textContent = data[n].n;
        sl.btn.setAttribute('aria-label', 'Go to poster ' + data[n].n + ', ' + data[n].title);
      }
      if (k === 0) sl.btn.className = 'on'; else sl.btn.className = '';
    });
  }

  /* ---- geometry ---- */
  var start = 0, span = 1;
  function measure() {
    var bar = document.querySelector('.bar');
    var shell = document.querySelector('.shell');
    if (bar) {
      document.documentElement.style.setProperty('--nav-h', bar.offsetHeight + 'px');
      if (shell) document.documentElement.style.setProperty('--shell-top', (shell.offsetTop + bar.offsetTop) + 'px');
    }
    var stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    var r = track.getBoundingClientRect();
    var top = r.top + (window.pageYOffset || document.documentElement.scrollTop);
    start = top - stickyTop;
    span = Math.max(1, track.offsetHeight - stage.offsetHeight);
  }

  function progress() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var p = (y - start) / span;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  var curSlot = 0, shownIdx = -1, incoming = -1, lastMini = -1;
  var queued = false;

  function frame() {
    queued = false;
    var p = progress();
    var x = p * N;
    var i = Math.floor(x);
    if (i > N - 1) i = N - 1;
    if (i < 0) i = 0;
    var local = x - i;

    if (i !== shownIdx) {
      fill(slots[curSlot], i);
      if (i < N - 1) {
        fill(slots[1 - curSlot], i + 1);
        incoming = 1 - curSlot;
      } else {
        incoming = -1;
        slots[1 - curSlot].idx = -1;
        slots[1 - curSlot].el.style.transform = 'translate3d(0,100%,0)';
      }
      shownIdx = i;
    }

    /* one continuous ramp for the whole step: the scene lifts away and the
       next one comes up from below, always tied to scroll, never a cut. */
    var t = (local - 0.16) / 0.68;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var u = t * t * (3 - 2 * t);

    var out = slots[curSlot], inc = incoming >= 0 ? slots[incoming] : null;
    if (inc) {
      out.el.style.transform = 'translate3d(0,' + (-u * 100).toFixed(3) + '%,0)';
      inc.el.style.transform = 'translate3d(0,' + ((1 - u) * 100).toFixed(3) + '%,0)';
      out.word.style.transform = 'none';
      var ws = 1 + 0.9 * (1 - u);
      inc.word.style.transform = 'scale(' + ws.toFixed(4) + ')';
      if (u >= 1) {
        curSlot = incoming; incoming = -1;
        out.el.style.transform = 'translate3d(0,-100%,0)';
        inc.el.style.transform = 'none';
        inc.word.style.transform = 'none';
      }
    } else {
      out.el.style.transform = 'none';
      out.word.style.transform = 'none';
    }

    var centre = inc && u > 0.5 ? (i + 1) % N : i;
    if (centre !== lastMini) { lastMini = centre; paintMinis(centre); paintIndex(centre); }

    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

    /* keep the next few posters warm so a fast flick never shows a blank */
    for (var k = 0; k <= 3; k++) {
      var nx = data[(i + k) % N];
      if (nx && !nx.warm) { nx.warm = 1; (new Image()).src = nx.src; }
    }
  }

  function onScroll() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }

  function jump(target) {
    if (target < 0) target = 0;
    if (target > N - 1) target = N - 1;
    var y = start + ((target + 0.06) / N) * span;
    window.scrollTo({ top: Math.round(y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function step(dir) {
    var p = progress();
    var i = Math.floor(p * N + 0.0001);
    jump(i + dir);
  }

  /* ---- first paint ---- */
  fill(slots[0], 0);
  slots[0].el.style.transform = 'none';
  slots[1].el.style.transform = 'translate3d(0,100%,0)';
  paintMinis(0);
  paintIndex(0);
  measure();
  frame();

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  var still = matchMedia('(prefers-reduced-motion: reduce)');
  if (still.matches) {
    track.style.height = 'auto';
    stage.style.position = 'static';
    stage.style.height = 'auto';
    return;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', function () { measure(); frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); frame(); });
})();
