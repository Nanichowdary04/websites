/* Maison Ivory | concept site interactions (vanilla JS, no dependencies) */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- Toast ---------------- */
  const toast = $('.toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.classList.remove('is-visible');
    toast.textContent = '';
    window.requestAnimationFrame(() => {
      toast.textContent = message;
      window.requestAnimationFrame(() => toast.classList.add('is-visible'));
    });
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4500);
  }

  /* Demo-only contact buttons. On a real site these would be
     <a href="tel:+442079460123"> and <a href="https://wa.me/447700900123">. */
  const DEMO_MESSAGES = {
    call: 'Demo site: on a real site this button calls the business.',
    whatsapp: 'Demo site: on a real site this button opens a WhatsApp chat with the business.',
    instagram: 'Demo site: on a real site this opens the studio’s Instagram.'
  };
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-demo]');
    if (!trigger) return;
    event.preventDefault();
    showToast(DEMO_MESSAGES[trigger.dataset.demo] || DEMO_MESSAGES.call);
  });

  /* ---------------- Sticky header state ---------------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- Mobile menu ---------------- */
  const toggle = $('.menu-toggle');
  const menu = $('#mobile-menu');
  const toggleLabel = toggle && $('.sr-only', toggle);
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setMenu(open, { restoreFocus = false } = {}) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    if (toggleLabel) toggleLabel.textContent = open ? 'Close menu' : 'Menu';
    header.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    if (open) {
      menu.style.setProperty('--menu-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
      menu.hidden = false;
    } else {
      menu.hidden = true;
      if (restoreFocus) toggle.focus();
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(!isOpen()));
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        setMenu(false, { restoreFocus: true });
        return;
      }
      if (event.key === 'Tab') {
        // Keep focus inside the header while the full-screen menu is open
        const focusables = $$('a[href], button:not([disabled])', header)
          .filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    window.matchMedia('(min-width: 1080px)').addEventListener('change', (e) => {
      if (e.matches && isOpen()) setMenu(false);
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = $$('[data-reveal]');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------- Active nav link ---------------- */
  const navLinks = $$('.nav-list a');
  if ('IntersectionObserver' in window && navLinks.length) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = byId.get(entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'true');
        } else if (link.getAttribute('aria-current')) {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ---------------- Service tabs (WAI-ARIA tabs pattern) ---------------- */
  const tablist = $('[role="tablist"]');
  if (tablist) {
    const tabs = $$('[role="tab"]', tablist);
    const panelFor = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

    const activate = (tab, { focus = false } = {}) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panel = panelFor(t);
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      });
      if (focus) tab.focus({ preventScroll: true });
      // keep the active tab visible in the horizontally scrolling tab row
      const left = tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2;
      tablist.scrollTo({ left: Math.max(0, left), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    };

    // initial state
    tabs.forEach((t) => { panelFor(t).hidden = t.getAttribute('aria-selected') !== 'true'; });

    tabs.forEach((tab) => tab.addEventListener('click', () => activate(tab)));
    tablist.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      let next = null;
      if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      else if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === 'Home') next = tabs[0];
      else if (event.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        activate(next, { focus: true });
      }
    });
  }

  /* ---------------- Opening hours & "open now" (Europe/London) ---------------- */
  // day index: 0 = Sunday ... 6 = Saturday; [open, close] in decimal hours
  const HOURS = { 0: [10, 16], 1: null, 2: [9.5, 19], 3: [9.5, 19], 4: [9.5, 20.5], 5: [9.5, 20.5], 6: [9, 18] };
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = (h) => {
    const hh = Math.floor(h);
    const mm = Math.round((h - hh) * 60);
    return `${hh}:${String(mm).padStart(2, '0')}`;
  };

  function londonNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      const get = (type) => (parts.find((p) => p.type === type) || {}).value;
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day, hour: Number(get('hour')) + Number(get('minute')) / 60 };
    } catch (e) {
      const d = new Date();
      return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  }

  function nextOpening(day, hour) {
    for (let i = 0; i < 8; i += 1) {
      const d = (day + i) % 7;
      const h = HOURS[d];
      if (!h) continue;
      if (i === 0 && hour >= h[0]) continue;
      const when = i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAY_NAMES[d];
      return { when, time: fmt(h[0]) };
    }
    return null;
  }

  (function updateHours() {
    const { day, hour } = londonNow();
    if (day < 0) return;
    const today = HOURS[day];
    const open = !!today && hour >= today[0] && hour < today[1];

    const row = $(`.hours tr[data-day="${day}"]`);
    if (row) row.classList.add('is-today');

    const status = $('[data-open-status]');
    const statusWrap = status && status.closest('.visit-status');
    const next = nextOpening(day, hour);
    if (status) {
      if (open) status.textContent = `Open now · until ${fmt(today[1])}`;
      else if (next) status.textContent = `Closed now · opens ${next.when} at ${next.time}`;
      statusWrap.classList.toggle('is-open', open);
      statusWrap.classList.toggle('is-closed', !open);
    }

    const cardLabel = $('[data-status-label]');
    const cardValue = $('[data-status-value]');
    if (cardLabel && cardValue) {
      if (today && hour < today[1]) {
        cardLabel.textContent = open ? 'Open today' : 'Opening today';
        cardValue.textContent = `${fmt(today[0])} – ${fmt(today[1])}`;
      } else if (next) {
        cardLabel.textContent = 'Next opening';
        cardValue.textContent = `${next.when.charAt(0).toUpperCase() + next.when.slice(1)}, ${next.time}`;
      }
    }
  })();

  /* ---------------- Booking form (demo: never submits) ---------------- */
  const form = $('#book-form');
  const success = $('#book-success');
  const dateInput = $('#f-date');
  const stylistSelect = $('#f-stylist');

  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (dateInput) dateInput.min = todayISO;

  // "Book with Clara" etc. pre-selects the stylist
  $$('[data-stylist]').forEach((link) => link.addEventListener('click', () => {
    if (stylistSelect) stylistSelect.value = link.dataset.stylist;
  }));

  const validators = {
    name: (v) => (v.length < 2 ? 'Please tell us your name.' : ''),
    phone: (v) => (v.replace(/\D/g, '').length < 10 ? 'Please enter a phone number we can reach you on.' : ''),
    service: (v) => (!v ? 'Please choose a service, or “Free consultation”.' : ''),
    date: (v) => {
      if (!v) return 'Please choose a preferred date.';
      if (v < todayISO) return 'Please choose a date from today onwards.';
      if (new Date(`${v}T12:00:00`).getDay() === 1) return 'We’re closed on Mondays. Please choose another day.';
      return '';
    },
    time: (v) => (!v ? 'Please choose a preferred time.' : '')
  };

  function check(input) {
    const rule = validators[input.name];
    if (!rule) return true;
    const message = rule(input.value.trim());
    const error = document.getElementById(`${input.id}-err`);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (error) error.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      if (error) error.textContent = '';
    }
    return !message;
  }

  if (form && success) {
    const required = $$('[required]', form);
    required.forEach((input) => {
      const evt = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'blur';
      input.addEventListener(evt, () => { if (input.hasAttribute('aria-invalid') || input.value) check(input); });
      input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) check(input); });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault(); // demo: nothing is sent anywhere
      let firstInvalid = null;
      required.forEach((input) => { if (!check(input) && !firstInvalid) firstInvalid = input; });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const firstName = String(data.get('name') || '').trim().split(/\s+/)[0];
      $('[data-success-name]', success).textContent = firstName ? `, ${firstName}` : '';

      const dateValue = String(data.get('date') || '');
      const prettyDate = dateValue
        ? new Date(`${dateValue}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
        : '';
      const rows = [
        ['Service', data.get('service')],
        ['Date', prettyDate],
        ['Time', data.get('time')],
        ['Stylist', data.get('stylist') || 'No preference']
      ];
      const summary = $('[data-success-summary]', success);
      summary.textContent = '';
      rows.forEach(([label, value]) => {
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = value;
        summary.append(dt, dd);
      });

      form.hidden = true;
      success.hidden = false;
      success.focus();
      showToast('Demo: in a real build this sends the booking to the business');
    });

    $('[data-book-again]', success).addEventListener('click', () => {
      form.reset();
      $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
      $$('.field-error', form).forEach((el) => { el.textContent = ''; });
      success.hidden = true;
      form.hidden = false;
      $('#f-name').focus();
    });
  }

  /* ---------------- Gallery lightbox ---------------- */
  const dialog = $('.lightbox');
  const galleryLinks = $$('.gallery-item');
  if (dialog && typeof dialog.showModal === 'function' && galleryLinks.length) {
    const img = $('.lightbox-img', dialog);
    const caption = $('.lightbox-caption', dialog);
    let current = 0;

    const show = (index) => {
      current = (index + galleryLinks.length) % galleryLinks.length;
      const link = galleryLinks[current];
      const thumb = $('img', link);
      img.width = Number(thumb.getAttribute('width')) || 900;
      img.height = Number(thumb.getAttribute('height')) || 1125;
      img.src = link.getAttribute('href');
      img.alt = thumb.alt;
      caption.textContent = `${current + 1} / ${galleryLinks.length}`;
    };

    galleryLinks.forEach((link, index) => link.addEventListener('click', (event) => {
      event.preventDefault();
      show(index);
      dialog.showModal();
    }));

    dialog.addEventListener('click', (event) => {
      const control = event.target.closest('[data-lb]');
      if (control) {
        const action = control.dataset.lb;
        if (action === 'close') dialog.close();
        else show(current + (action === 'next' ? 1 : -1));
        return;
      }
      if (event.target === dialog) dialog.close(); // backdrop click
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') show(current + 1);
      if (event.key === 'ArrowLeft') show(current - 1);
    });
    dialog.addEventListener('close', () => galleryLinks[current].focus());
  }

  /* ---------------- Footer year ---------------- */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
