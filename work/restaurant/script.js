/* Saffron Ember · concept site. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------
     Toast + demo-only buttons (call, WhatsApp, delivery)
     ------------------------------------------------------------------ */
  var toast = $('.toast');
  var toastMsg = $('[data-toast-msg]');
  var toastTimer;

  function showToast(message) {
    if (!toast) return;
    clearTimeout(toastTimer);
    // clear first so screen readers re-announce a repeated message
    toastMsg.textContent = '';
    window.requestAnimationFrame(function () {
      toastMsg.textContent = message;
      toast.classList.add('is-visible');
    });
    toastTimer = setTimeout(hideToast, 5200);
  }
  function hideToast() {
    if (toast) toast.classList.remove('is-visible');
  }
  if (toast) toast.addEventListener('click', hideToast);

  var DEMO_MESSAGES = {
    call: 'Demo site: on a real site this button calls the restaurant.',
    whatsapp: 'Demo site: on a real site this button opens a WhatsApp chat with the restaurant.',
    delivery: 'Demo site: on a real site this button opens the restaurant’s own delivery ordering.',
    pickup: 'Demo site: on a real site this button opens online ordering for pickup.'
  };

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-demo]');
    if (!trigger) return;
    e.preventDefault();
    showToast(DEMO_MESSAGES[trigger.getAttribute('data-demo')] || DEMO_MESSAGES.call);
    if (trigger.closest('#mobile-menu')) closeMenu(false);
  });

  /* ------------------------------------------------------------------
     Sticky header state
     ------------------------------------------------------------------ */
  var header = $('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var toggle = $('.menu-toggle');
  var menu = $('#mobile-menu');
  var toggleLabel = toggle ? $('.sr-only', toggle) : null;
  var closeTimer;

  function isOpen() { return toggle && toggle.getAttribute('aria-expanded') === 'true'; }

  function openMenu() {
    clearTimeout(closeTimer);
    menu.hidden = false;
    window.requestAnimationFrame(function () { menu.classList.add('is-open'); });
    toggle.setAttribute('aria-expanded', 'true');
    if (toggleLabel) toggleLabel.textContent = 'Close menu';
    header.classList.add('menu-open');
    document.body.classList.add('menu-locked');
  }

  function closeMenu(returnFocus) {
    if (!isOpen()) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (toggleLabel) toggleLabel.textContent = 'Open menu';
    header.classList.remove('menu-open');
    document.body.classList.remove('menu-locked');
    closeTimer = setTimeout(function () { if (!isOpen()) menu.hidden = true; }, reduceMotion.matches ? 0 : 320);
    if (returnFocus) toggle.focus();
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (isOpen()) closeMenu(false); else openMenu();
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        closeMenu(true);
        return;
      }
      // keep keyboard focus inside the open menu (toggle + menu items)
      if (e.key === 'Tab') {
        var items = [toggle].concat($$('a[href], button:not([disabled])', menu));
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (items.indexOf(document.activeElement) === -1) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    var desktop = window.matchMedia('(min-width: 1080px)');
    var onDesktop = function (mq) { if (mq.matches) closeMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /* ------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------ */
  var reveals = $$('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    // small stagger between siblings that reveal together
    var counts = new Map();
    reveals.forEach(function (el) {
      var parent = el.parentElement;
      var i = counts.get(parent) || 0;
      el.style.setProperty('--d', Math.min(i, 5) * 0.08 + 's');
      counts.set(parent, i + 1);
    });
    // below 1024px the signature cards sit in a horizontal scroller, so they reveal as one group
    // (otherwise the off-screen cards would only fade in mid-swipe)
    var sigScroller = window.matchMedia('(max-width: 1023.98px)');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var group = sigScroller.matches && entry.target.classList.contains('sig-card')
          ? $$('.sig-card.reveal')
          : [entry.target];
        group.forEach(function (el) {
          el.classList.add('is-in');
          io.unobserve(el);
        });
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     Hero embers (decorative, skipped for reduced motion)
     ------------------------------------------------------------------ */
  var embers = $('.hero__embers');
  if (embers && !reduceMotion.matches) {
    var frag = document.createDocumentFragment();
    for (var n = 0; n < 26; n++) {
      var s = document.createElement('span');
      s.className = 'ember';
      var size = 2 + Math.random() * 4;
      s.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
      s.style.setProperty('--s', size.toFixed(1) + 'px');
      s.style.setProperty('--dur', (7 + Math.random() * 9).toFixed(2) + 's');
      s.style.setProperty('--delay', (-Math.random() * 14).toFixed(2) + 's');
      s.style.setProperty('--drift', ((Math.random() - 0.5) * 160).toFixed(0) + 'px');
      s.style.setProperty('--o', (0.45 + Math.random() * 0.5).toFixed(2));
      frag.appendChild(s);
    }
    embers.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     Menu tabs (WAI-ARIA tabs pattern, automatic activation)
     ------------------------------------------------------------------ */
  var tablist = $('[role="tablist"]');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var scroller = tablist.parentElement;

    var selectTab = function (index, opts) {
      opts = opts || {};
      tabs.forEach(function (tab, k) {
        var on = k === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        if (on && opts.animate && !reduceMotion.matches) {
          panels[k].classList.remove('is-entering');
          void panels[k].offsetWidth;
          panels[k].classList.add('is-entering');
        }
      });
      if (opts.focus) tabs[index].focus();
      // keep the active tab visible when the tab strip scrolls on small screens
      if (scroller.scrollWidth > scroller.clientWidth) {
        var t = tabs[index];
        var left = t.offsetLeft - (scroller.clientWidth - t.offsetWidth) / 2;
        scroller.scrollTo({ left: left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(i, { animate: true }); });
    });

    tablist.addEventListener('keydown', function (e) {
      var current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      var next = null;
      if (e.key === 'ArrowRight') next = (current + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectTab(next, { focus: true, animate: true });
    });

    selectTab(0);
  }

  /* ------------------------------------------------------------------
     Opening hours: live open/closed status in Dubai time
     ------------------------------------------------------------------ */
  // minutes from midnight; a close time above 1440 runs past midnight
  var HOURS = {
    0: [720, 1440], 1: [720, 1440], 2: [720, 1440], 3: [720, 1440],
    4: [720, 1440], 5: [720, 1530], 6: [720, 1530]
  };
  var DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function fmt(mins) {
    mins = mins % 1440;
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var suffix = h >= 12 ? 'pm' : 'am';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + suffix;
  }

  function dubaiNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dubai', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (type) {
        for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
        return '';
      };
      return { day: DAY_INDEX[get('weekday')], mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
    } catch (err) {
      var d = new Date();
      return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  }

  (function updateHours() {
    var now = dubaiNow();
    if (typeof now.day !== 'number') return;
    var today = HOURS[now.day];
    var yesterday = HOURS[(now.day + 6) % 7];
    var open = false;
    var closesAt = null;

    if (now.mins >= today[0] && now.mins < today[1]) {
      open = true;
      closesAt = today[1];
    } else if (yesterday[1] > 1440 && now.mins < yesterday[1] - 1440) {
      open = true;
      closesAt = yesterday[1];
    }

    var status = $('[data-open-status]');
    var heroToday = $('[data-today-hours]');
    if (status) {
      var opensToday = now.mins < today[0];
      var nextOpen = opensToday ? today[0] : HOURS[(now.day + 1) % 7][0];
      status.textContent = open
        ? 'Open now · until ' + fmt(closesAt)
        : 'Closed · opens ' + (opensToday ? 'today' : 'tomorrow') + ' at ' + fmt(nextOpen);
      status.classList.toggle('is-closed', !open);
    }
    if (heroToday) {
      heroToday.textContent = open
        ? 'Open until ' + fmt(closesAt)
        : 'Today ' + fmt(today[0]) + ' – ' + fmt(today[1]);
      heroToday.parentElement.classList.toggle('is-closed', !open);
    }
    var row = $('.hours tr[data-day="' + now.day + '"]');
    if (row) row.classList.add('is-today');
  })();

  /* ------------------------------------------------------------------
     Active nav link while scrolling
     ------------------------------------------------------------------ */
  var navLinks = $$('.site-nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['story', 'signatures', 'menu', 'events', 'gallery', 'reviews', 'visit', 'reserve'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navIO.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Reservation form (demo: validates, never submits)
     ------------------------------------------------------------------ */
  var form = $('#reserve-form');
  var done = $('#reserve-done');

  function isoToday() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (err) {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  if (form && done) {
    var minDate = isoToday();
    var dateInput = $('#r-date', form);
    dateInput.min = minDate;

    var RULES = {
      'r-name': function (v) { return v.trim().length >= 2; },
      'r-phone': function (v) { return v.replace(/\D/g, '').length >= 7; },
      'r-date': function (v) { return !!v && v >= minDate; },
      'r-time': function (v) { return !!v; }
    };

    var check = function (id) {
      var input = document.getElementById(id);
      var field = input.closest('.field');
      var ok = RULES[id](input.value);
      field.classList.toggle('is-invalid', !ok);
      if (ok) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      } else {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', id + '-err');
      }
      return ok;
    };

    Object.keys(RULES).forEach(function (id) {
      var input = document.getElementById(id);
      var evt = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'input';
      input.addEventListener(evt, function () {
        if (input.closest('.field').classList.contains('is-invalid')) check(id);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(RULES).forEach(function (id) {
        if (!check(id) && !firstBad) firstBad = document.getElementById(id);
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }

      var data = new FormData(form);
      var name = String(data.get('name')).trim().split(/\s+/)[0];
      var guests = String(data.get('guests'));
      var guestText = guests === '13+' ? '13 or more guests' : guests + (guests === '1' ? ' guest' : ' guests');
      var dateText = data.get('date');
      try {
        var parts = String(data.get('date')).split('-');
        dateText = new Date(+parts[0], +parts[1] - 1, +parts[2]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      } catch (err) { /* keep ISO date */ }
      var occasion = String(data.get('occasion'));
      var occText = occasion && occasion !== 'Just dinner' ? ' Occasion: ' + occasion.toLowerCase() + '.' : '';

      $('[data-done-name]', done).textContent = name;
      $('[data-done-summary]', done).textContent =
        'A table for ' + guestText + ' on ' + dateText + ' at ' + data.get('time') + '.' + occText;

      form.hidden = true;
      done.hidden = false;
      done.focus();
      showToast('Demo: in a real build this sends the reservation to the restaurant.');
    });

    var again = $('[data-reserve-again]', done);
    again.addEventListener('click', function () {
      form.reset();
      $$('.field.is-invalid', form).forEach(function (f) { f.classList.remove('is-invalid'); });
      done.hidden = true;
      form.hidden = false;
      $('#r-name', form).focus();
    });
  }

  // "Plan an event" pre-selects the occasion
  $$('[data-occasion]').forEach(function (link) {
    link.addEventListener('click', function () {
      var select = $('#r-occasion');
      if (select) select.value = link.getAttribute('data-occasion');
    });
  });

  /* ------------------------------------------------------------------
     Misc
     ------------------------------------------------------------------ */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hideToast();
  });
})();
