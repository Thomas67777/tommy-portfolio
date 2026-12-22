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

  var still = matchMedia('(prefers-reduced-motion: reduce)');
  if (still.matches) return;

  var scenes = [].slice.call(stage.querySelectorAll('.scene'));
  var bgs = [].slice.call(stage.querySelectorAll('.reel-bg'));
  var bar = document.getElementById('reel-bar');
  var prevBtn = document.getElementById('reel-prev');
  var nextBtn = document.getElementById('reel-next');
  var N = data.length;
  var TRANS = 0.36;            /* share of one step spent changing scene */
  var DRIFT = 26;              /* percent the backdrop word travels */

  var slots = scenes.map(function (el) {
    return {
      el: el, idx: -1,
      n: el.querySelector('.scene-n'),
      cat: el.querySelector('.scene-cat'),
      word: el.querySelector('.scene-word'),
      cap: el.querySelector('.scene-cap'),
      copy: el.querySelector('.scene-copy'),
      fig: el.querySelector('.scene-fig'),
      img: el.querySelector('img')
    };
  });

  function fill(slot, i) {
    var d = data[i];
    if (slot.idx === i) return;
    slot.idx = i;
    slot.n.textContent = d.n;
    slot.cat.textContent = d.catName;
    slot.word.textContent = d.word;
    slot.cap.textContent = d.title;
    slot.img.setAttribute('src', d.src);
    slot.img.setAttribute('srcset', d.srcset);
    slot.img.setAttribute('sizes', d.sizes);
    slot.img.setAttribute('width', d.w);
    slot.img.setAttribute('height', d.h);
  }

  /* colours live in CSS so the theme switch keeps working */
  var tones = {}, toneKey = '';
  function hex(v) {
    v = (v || '').trim().replace('#', '');
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    var n = parseInt(v, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function readTones() {
    var cs = getComputedStyle(document.documentElement);
    ['cream', 'sand', 'rust', 'choc'].forEach(function (k) {
      tones[k] = { bg: hex(cs.getPropertyValue('--tone-' + k)), ink: hex(cs.getPropertyValue('--tone-' + k + '-ink')) };
    });
    toneKey = '';
  }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }

  var curSlot = 0, shownIdx = -1, incoming = -1;
  var bgCur = 0, bgShownCat = '', bgIncoming = -1;

  function setBackdrop(cat, t) {
    if (cat === bgShownCat) return;
    var other = 1 - bgCur;
    bgs[other].textContent = cat;
    bgIncoming = other;
    bgShownCat = cat;
  }

  var trackTop = 0, span = 1;
  function measure() {
    var r = track.getBoundingClientRect();
    trackTop = r.top + (window.pageYOffset || document.documentElement.scrollTop);
    span = Math.max(1, r.height - window.innerHeight);
  }

  function progress() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var p = (y - trackTop) / span;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  var lastY = -1, queued = false;

  function frame() {
    queued = false;
    var p = progress();
    var x = p * N;
    var i = Math.floor(x);
    if (i > N - 1) i = N - 1;
    if (i < 0) i = 0;
    var local = x - i;

    if (i !== shownIdx) {
      fill(slots[1 - curSlot], i);
      incoming = 1 - curSlot;
      shownIdx = i;
    }

    var t = local / TRANS;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var e = 1 - Math.pow(1 - t, 3);

    var out = slots[curSlot], inc = incoming >= 0 ? slots[incoming] : null;
    if (inc) {
      /* the new poster rides up over the old one; the words cut over while it travels,
         so the stage is never empty in between */
      var fIn = Math.max(0, (t - 0.05) / 0.90);
      var cut = t >= 0.5;
      var cp = cut ? Math.min(1, (t - 0.5) / 0.45) : 0;
      inc.el.style.zIndex = 2; out.el.style.zIndex = 1;
      inc.el.style.opacity = 1; out.el.style.opacity = 1;
      inc.fig.style.opacity = 1;
      inc.fig.style.transform = 'translate3d(0,' + ((1 - fIn) * 100).toFixed(2) + '%,0) scale(' + (1.02 - 0.02 * fIn).toFixed(3) + ')';
      out.fig.style.opacity = t < 0.85 ? 1 : Math.max(0, 1 - (t - 0.85) / 0.15);
      out.fig.style.transform = 'scale(' + (1 - 0.05 * Math.min(1, t / 0.85)).toFixed(3) + ')';
      if (cut) {
        inc.copy.style.visibility = 'visible';
        out.copy.style.visibility = 'hidden';
        inc.copy.style.opacity = 1;
        out.copy.style.opacity = 1;
        inc.copy.style.transform = 'translate3d(0,' + ((1 - cp) * 3).toFixed(2) + '%,0)';
        out.copy.style.transform = 'none';
      } else {
        inc.copy.style.visibility = 'hidden';
        out.copy.style.visibility = 'visible';
        out.copy.style.opacity = 1;
        out.copy.style.transform = 'none';
      }
      if (t >= 1) {
        curSlot = incoming; incoming = -1;
        out.el.style.opacity = 0;
        out.copy.style.visibility = 'hidden';
        inc.copy.style.visibility = 'visible';
        inc.copy.style.opacity = 1; inc.copy.style.transform = 'none';
        inc.fig.style.opacity = 1; inc.fig.style.transform = 'none';
      }
    } else {
      out.el.style.opacity = 1;
      out.copy.style.visibility = 'visible';
      out.copy.style.opacity = 1; out.copy.style.transform = 'none';
      out.fig.style.opacity = 1; out.fig.style.transform = 'none';
    }

    /* tone: eases from the previous poster's tone to this one */
    var from = tones[data[i > 0 ? i - 1 : 0].tone], to = tones[data[i].tone];
    var f = i === 0 ? 1 : (t < 0.5 ? 0 : (t - 0.5) / 0.5);
    f = f * f * (3 - 2 * f);
    var c = [from.bg[0] + (to.bg[0] - from.bg[0]) * f,
             from.bg[1] + (to.bg[1] - from.bg[1]) * f,
             from.bg[2] + (to.bg[2] - from.bg[2]) * f];
    var bg = rgb(c);
    var ink = rgb(f < 0.62 ? from.ink : to.ink);
    if (bg !== toneKey) {
      toneKey = bg;
      stage.style.backgroundColor = bg;
      track.parentNode.style.backgroundColor = bg;
    }
    if (stage.style.color !== ink) stage.style.color = ink;

    /* drifting backdrop word */
    setBackdrop(data[i].catName, t);
    var dx = (4 - p * DRIFT);
    bgs.forEach(function (b, k) {
      b.style.transform = 'translate3d(' + dx.toFixed(2) + '%,0,0)';
      if (bgIncoming >= 0) {
        b.style.opacity = (k === bgIncoming ? e : 1 - e) * 0.085;
      } else {
        b.style.opacity = k === bgCur ? 0.085 : 0;
      }
    });
    if (bgIncoming >= 0 && t >= 1) { bgCur = bgIncoming; bgIncoming = -1; }

    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

    /* warm the next posters so a fast scroll never shows an empty card */
    for (var k = -1; k <= 4; k++) {
      var nx = data[i + k];
      if (nx && !nx.warm) { nx.warm = 1; (new Image()).src = nx.src; }
    }
    lastY = p;
  }

  function onScroll() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }

  function jump(dir) {
    var p = progress();
    var i = Math.floor(p * N + 0.0001);
    var target = i + dir;
    if (target < 0) target = 0;
    if (target > N - 1) target = N - 1;
    var y = trackTop + ((target + 0.5) / N) * span;
    window.scrollTo({ top: Math.round(y), behavior: still.matches ? 'auto' : 'smooth' });
  }

  fill(slots[0], 0);
  slots[0].el.style.opacity = 1;
  slots[1].el.style.opacity = 0;
  slots[1].copy.style.visibility = 'hidden';
  slots[1].fig.style.opacity = 0;
  bgs[0].textContent = data[0].catName;
  bgs[0].style.opacity = 0.085;
  bgs[1].style.opacity = 0;
  bgShownCat = data[0].catName;
  readTones();
  measure();
  frame();

  if (prevBtn) prevBtn.addEventListener('click', function () { jump(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { jump(1); });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', function () { measure(); frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); frame(); });

  var obs = new MutationObserver(function () { readTones(); frame(); });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
