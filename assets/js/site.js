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
