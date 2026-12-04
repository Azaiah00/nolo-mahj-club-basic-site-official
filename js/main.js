/* The Nolo Mahj Club (basic site) — interactions, inquiry form & scroll motion */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var motion = hasGsap && !reduce;
  if (!motion) document.documentElement.classList.add('no-motion');

  /* ---------- Events ---------- */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function parse(d) { var p = d.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var BADGE = { free: ['badge badge--free', 'Free'], tickets: ['badge', 'Tickets'], soon: ['badge badge--soon', 'Coming soon'] };
  function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var list = $('#event-list'), pastList = $('#past-list');
  if (list && window.NOLO_EVENTS) {
    var upcoming = [], past = (window.NOLO_PAST || []).slice();
    window.NOLO_EVENTS.forEach(function (ev) {
      if (ev.date && ev.weekly) {
        var d = parse(ev.date), end = ev.until ? parse(ev.until) : null;
        while (d < today) d.setDate(d.getDate() + 7);
        if (end && d > end) return;
        ev = Object.assign({}, ev, { date: iso(d) });
      }
      if (ev.date && parse(ev.date) < today) past.unshift({ date: ev.date, title: ev.title, place: ev.venue });
      else upcoming.push(ev);
    });
    if (!upcoming.length) upcoming.push({ date: '', dateTop: 'Date', dateLabel: 'Soon', title: 'New dates coming soon', venue: 'Nolensville', time: 'Lessons & events', price: 'Ask us', badge: 'soon', blurb: 'Send an inquiry and you will be the first to hear about the next lesson or event.', cta: { type: 'contact', label: 'Get notified', pkg: 'Upcoming Event' } });
    list.innerHTML = upcoming.map(function (ev) {
      var dateBlock;
      if (ev.date) {
        var d = parse(ev.date);
        dateBlock = '<div class="event-date"><small>' + MONTHS[d.getMonth()] + '</small><b>' + d.getDate() + '</b><em>' + DAYS[d.getDay()] + '</em></div>';
      } else {
        dateBlock = '<div class="event-date is-tbd"><small>' + esc(ev.dateTop || '') + '</small><b>' + esc(ev.dateLabel || 'Soon') + '</b></div>';
      }
      var b = BADGE[ev.badge] || BADGE.tickets;
      var cta = ev.cta.type === 'link'
        ? '<a class="btn btn--sm btn--ghost" href="' + esc(ev.cta.href) + '" target="_blank" rel="noopener">' + esc(ev.cta.label) + '</a>'
        : '<a class="btn btn--sm" href="#contact" data-pkg="' + esc(ev.cta.pkg || 'Upcoming Event') + '" data-note="' + esc(ev.title) + '">' + esc(ev.cta.label) + '</a>';
      return '<article class="event" data-reveal>' + dateBlock +
        '<div><span class="' + b[0] + '">' + b[1] + '</span><h3>' + esc(ev.title) + '</h3>' +
        '<div class="event-info"><span>' + icon('i-pin') + esc(ev.venue) + '</span><span>' + icon('i-clock') + esc(ev.time) + '</span><span>' + icon('i-sparkle') + esc(ev.price) + '</span>' +
        (ev.recurring ? '<span>' + icon('i-calendar') + esc(ev.recurring) + '</span>' : '') + '</div>' +
        '<p>' + esc(ev.blurb) + '</p></div>' + cta + '</article>';
    }).join('');
    if (pastList) pastList.innerHTML = past.slice(0, 5).map(function (p) {
      var d = parse(p.date);
      return '<li><time datetime="' + p.date + '">' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + '</time><b>' + esc(p.title) + '</b><span>' + esc(p.place) + '</span></li>';
    }).join('');
  }

  /* ---------- Tiles ---------- */
  window.NoloTiles.renderAll();

  /* ---------- Prefill the form from event buttons ---------- */
  var select = $('#f-exp'), msg = $('#f-msg');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-pkg]'); if (!a || !select) return;
    var v = a.getAttribute('data-pkg');
    Array.prototype.forEach.call(select.options, function (o) { if (o.value === v || o.text === v) select.value = o.value; });
    var note = a.getAttribute('data-note');
    if (note && msg && !msg.value) msg.value = 'I\'m interested in: ' + note;
  });

  /* ---------- Inquiry form: Netlify Forms (+ optional Google Sheet) ---------- */
  var form = $('#contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return; // old browsers: normal form post to Netlify
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]'), status = $('#form-status');
      btn.disabled = true; btn.firstChild.textContent = 'Sending... ';
      status.textContent = '';
      var body = new URLSearchParams(new FormData(form)).toString();
      var jobs = [fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })];
      if (window.NOLO_SHEET_URL) {
        jobs.push(fetch(window.NOLO_SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body }).catch(function () {}));
      }
      Promise.all(jobs).then(function (r) {
        if (!r[0].ok) throw new Error('netlify');
        window.location.href = '/thanks.html';
      }).catch(function () {
        btn.disabled = false; btn.firstChild.textContent = 'Send inquiry ';
        status.textContent = 'Sorry, that didn\'t go through. Please try again, or text Kendria at (718) 440-7414.';
      });
    });
  }

  /* ---------- Header & mobile menu ---------- */
  var header = $('.site-header'), toggle = $('.menu-toggle'), mobileBar = $('#mobile-bar');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 30);
    if (mobileBar) {
      var c = $('#contact').getBoundingClientRect();
      mobileBar.classList.toggle('is-visible', y > window.innerHeight * 0.6 && !(c.top < window.innerHeight && c.bottom > 0));
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toggle.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggle.click(); });

  var links = $$('.nav-links a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id === 'home' ? 'top' : en.target.id;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'about', 'learn', 'events', 'faq'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  if (!motion) return;

  /* ---------- Scroll motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.from('.hero h1 .line > span', { yPercent: 110, duration: 1, stagger: .12 })
    .from('[data-hero]', { y: 24, opacity: 0, duration: .8, stagger: .1 }, '-=.6')
    .from('.hero-mat', { scale: .85, rotation: -12, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.1)
    .from('.hero-badge', { scale: .6, rotation: -40, opacity: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.35)
    .from('.rack-tiles .tile', { y: -260, rotation: function () { return gsap.utils.random(-50, 50); }, opacity: 0, duration: .9, stagger: .05, ease: 'bounce.out' }, 0.55)
    .from('.rack-base, .rack-lip', { y: 30, opacity: 0, duration: .6, stagger: .08 }, 0.5)
    .from('.scatter', { scale: 0, rotation: function () { return gsap.utils.random(-90, 90); }, duration: .8, stagger: .08, ease: 'back.out(2)' }, 0.9)
    .from('.hero-note', { y: 20, opacity: 0, duration: .6 }, 1.4);

  $$('.scatter').forEach(function (el) {
    var f = +el.dataset.float || 6;
    gsap.to(el, { yPercent: f * 14, rotation: f * 2.5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  gsap.to('.hero-badge', { rotation: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .9, stagger: .1, ease: 'power3.out', overwrite: true }); }
  });
  gsap.from('.offers li', { x: 24, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.offers', start: 'top 85%', once: true } });
  gsap.from('.legend .tile', { y: -70, rotation: function () { return gsap.utils.random(-30, 30); }, opacity: 0, stagger: .07, duration: .9, ease: 'bounce.out', scrollTrigger: { trigger: '.legend', start: 'top 80%', once: true } });
  gsap.from('.steps4 .tile', { rotationY: 90, stagger: .1, duration: .7, ease: 'back.out(2)', scrollTrigger: { trigger: '.steps4', start: 'top 85%', once: true } });
  gsap.to('.about-float--a', { y: -40, rotation: 22, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.about-float--b', { y: 40, rotation: -24, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
