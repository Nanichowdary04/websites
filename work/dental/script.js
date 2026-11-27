/* Clearview Dental Studio — concept site by Navaneeth Bethini. Vanilla JS, no libraries. */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header: subtle shadow once the page scrolls ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const toggleLabel = $('.visually-hidden', toggle);
  const outside = [$('main'), $('.site-footer'), $('.credit-pill'), $('.whatsapp-fab')];

  const setMenu = (open, returnFocus = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Close menu' : 'Menu';
    doc.classList.toggle('nav-open', open);
    outside.forEach(el => { if (el) el.inert = open; });
    if (open) {
      const first = $('a', nav);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && doc.classList.contains('nav-open')) setMenu(false, true);
  });
  window.matchMedia('(min-width: 1080px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Highlight the current section in the desktop nav ---------- */
  const navLinks = $$('.nav-list a');
  if ('IntersectionObserver' in window) {
    const bySection = new Map();
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) bySection.set(s, a); });
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        const link = bySection.get(entry.target);
        if (link) {
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    // Watch every section so the highlight clears over sections without a nav link.
    $$('main > section').forEach(section => spy.observe(section));
  }

  /* ---------- Demo toast (call + WhatsApp never dial or open anything) ---------- */
  const toast = $('#toast');
  const toastMsg = $('#toast-msg');
  let toastTimer;
  const DEMO = {
    call: 'Demo site: on a real site this button calls the practice.',
    whatsapp: 'Demo site: on a real site this button opens a WhatsApp chat with the practice.'
  };
  const showToast = msg => {
    clearTimeout(toastTimer);
    toastMsg.textContent = '';
    // Re-set the text on the next tick so screen readers announce repeat messages.
    setTimeout(() => {
      toastMsg.textContent = msg;
      toast.classList.add('is-visible');
    }, 40);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4600);
  };
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-demo]');
    if (!trigger) return;
    e.preventDefault();
    showToast(DEMO[trigger.dataset.demo] || DEMO.call);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toast.classList.remove('is-visible');
  });

  /* ---------- Scroll reveals (skipped entirely for reduced motion) ---------- */
  const revealEls = $$('[data-reveal]');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- Opening hours: highlight today + live open/closed status (New York time) ---------- */
  const HOURS = { 0: null, 1: [8, 18], 2: [8, 18], 3: [10, 20], 4: [8, 18], 5: [8, 16], 6: [9, 14] };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmtHour = h => `${h % 12 || 12}:00 ${h >= 12 ? 'pm' : 'am'}`;

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type).value;
    const day = DAYS.indexOf(part('weekday'));
    const now = (Number(part('hour')) % 24) + Number(part('minute')) / 60;

    const row = $(`.hours tr[data-day="${day}"]`);
    if (row) {
      row.classList.add('is-today');
      const badge = document.createElement('span');
      badge.className = 'today-badge';
      badge.textContent = 'Today';
      $('th', row).append(' ', badge);
    }

    const status = $('#open-status');
    const today = HOURS[day];
    let text = '';
    let open = false;
    if (today && now >= today[0] && now < today[1]) {
      open = true;
      text = `Open now · until ${fmtHour(today[1])}`;
    } else {
      for (let i = 0; i < 8; i++) {
        const d = (day + i) % 7;
        const h = HOURS[d];
        if (!h || (i === 0 && now >= h[0])) continue;
        const when = i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d];
        text = `Closed now · opens ${when} ${fmtHour(h[0])}`;
        break;
      }
    }
    if (status && text) {
      status.textContent = text;
      status.classList.toggle('is-closed', !open);
      status.hidden = false;
    }
  } catch (_) { /* Intl time zones unavailable: the static table still works. */ }

  /* ---------- Booking form (demo: never submits anywhere) ---------- */
  const form = $('#book-form');
  const success = $('#form-success');
  const select = $('#f-treatment');
  const dateInput = $('#f-date');
  const phone = $('#f-phone');

  const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date();
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 6);
  dateInput.min = toISO(today);
  dateInput.max = toISO(maxDate);

  // "Book" links on treatment cards preselect the matching treatment.
  $$('[data-treatment]').forEach(link => {
    link.addEventListener('click', () => {
      select.value = link.dataset.treatment;
      validate(select, true);
    });
  });

  const fields = $$('input:not([type="radio"]), select', form);

  function validate(el, silentFail = false) {
    if (el === phone) {
      const digits = el.value.replace(/\D/g, '');
      el.setCustomValidity(el.value && digits.length < 7 ? 'Please enter a valid phone number.' : '');
    }
    const ok = el.checkValidity();
    const field = el.closest('.field');
    if (silentFail && !ok) return ok;
    field.classList.toggle('has-error', !ok);
    if (ok) {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    } else {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', `${el.id}-err`);
    }
    return ok;
  }

  fields.forEach(el => {
    el.addEventListener('blur', () => { if (el.value) validate(el); });
    const recheck = () => { if (el.closest('.field').classList.contains('has-error')) validate(el); };
    el.addEventListener('input', recheck);
    el.addEventListener('change', recheck);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = fields.map(el => validate(el));
    const firstInvalid = fields[results.indexOf(false)];
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    const data = new FormData(form);
    const firstName = String(data.get('name')).trim().split(/\s+/)[0];
    const treatment = select.options[select.selectedIndex].text;
    const date = new Date(`${data.get('date')}T12:00:00`).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric'
    });
    const patient = data.get('patient') === 'existing' ? 'Existing patient' : 'New patient';

    $('#success-title').textContent = `Thanks, ${firstName}! Your request is in.`;
    $('#success-detail').textContent = `${treatment} · ${date} · ${patient}`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  $('#form-reset').addEventListener('click', () => {
    form.reset();
    fields.forEach(el => {
      el.closest('.field').classList.remove('has-error');
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
    success.hidden = true;
    form.hidden = false;
    $('#f-name').focus();
  });
})();
