/* ============================================================
   Ravni Kotari — glavna skripta

   Sadrži:
   1. Mobilni meni (hamburger)
   2. Filter destinacija
   3. Expand "Saznaj više" kod destinacija
   4. Lightbox galerije
   5. Validacija kontakt forme
   6. Scroll reveal (opciono — aktivira se samo ako elementi
      imaju klasu .reveal)
   7. "Nazad na vrh" dugme
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initDestFilter();
  initDestExpand();
  initLightbox();
  initFormValidation();
  initScrollReveal();
  initBackToTop();
});


/* ---------- 1. Mobilni meni ---------- */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  // Zatvori meni nakon klika na link (bitno na mobilnom)
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}


/* ---------- 2. Filter destinacija ---------- */
function initDestFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.dest-item');
  if (!buttons.length || !cards.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter; // "sve", "more", "priroda", "istorija", "gastronomija"

      cards.forEach(card => {
        const categories = card.dataset.category || '';
        const match = filter === 'sve' || categories.includes(filter);
        card.classList.toggle('hidden', !match);
      });
    });
  });
}


/* ---------- 3. Expand "Saznaj više" kod destinacija ---------- */
function initDestExpand() {
  const items = document.querySelectorAll('.dest-item');
  if (!items.length) return;

  items.forEach(item => {
    const toggle = item.querySelector('.dest-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  });
}


/* ---------- 4. Lightbox galerije ---------- */
function initLightbox() {
  const items = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  if (!items.length || !lightbox) return;

  const imgEl = lightbox.querySelector('.lightbox-img');
  const counter = lightbox.querySelector('.lightbox-counter');

  // Skupi sve slike iz galerije u niz
  const images = Array.from(items).map(item => {
    const img = item.querySelector('img');
    return { src: img.src, alt: img.alt };
  });

  let current = 0;

  function open(index) {
    current = index;
    update();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function update() {
    imgEl.src = images[current].src;
    imgEl.alt = images[current].alt;
    counter.textContent = `${current + 1} / ${images.length}`;
  }

  function next() {
    current = (current + 1) % images.length;
    update();
  }

  function prev() {
    current = (current - 1 + images.length) % images.length;
    update();
  }

  items.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.querySelector('.lightbox-next').addEventListener('click', next);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', prev);

  // Klik na pozadinu (ne na sliku) zatvara lightbox
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });

  // Tastatura: Esc, strelice levo/desno
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft')  prev();
  });
}


/* ---------- 5. Validacija kontakt forme ---------- */
function initFormValidation() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const success = form.querySelector('.form-success');

  // Pravila: vraćaju true ako je polje ispravno, ili string sa porukom greške
  const rules = {
    name:    v => v.trim().length >= 2                  || 'Unesite ime (najmanje 2 karaktera).',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)  || 'Unesite ispravan email.',
    subject: v => v.trim().length > 0                    || 'Odaberite temu.',
    message: v => v.trim().length >= 10                   || 'Poruka mora imati najmanje 10 karaktera.'
  };

  function validateField(field) {
    const row = field.closest('.form-row');
    const rule = rules[field.name];
    if (!rule) return true;

    const result = rule(field.value);

    if (result === true) {
      row.classList.remove('error');
      return true;
    }
    row.classList.add('error');
    row.querySelector('.field-error').textContent = result;
    return false;
  }

  // Validacija na "blur", a nakon prve greške i na svaki unos
  form.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.closest('.form-row').classList.contains('error')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault(); // demo — ne šaljemo stvarno

    let valid = true;
    form.querySelectorAll('input, textarea, select').forEach(field => {
      if (rules[field.name] && !validateField(field)) valid = false;
    });

    if (valid) {
      // U pravom projektu ovde bi išao fetch() ka serveru
      success.classList.add('show');
      form.reset();
      setTimeout(() => success.classList.remove('show'), 5000);
    }
  });
}


/* ---------- 6. Scroll reveal (opciono) ---------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return; // nema .reveal elemenata — ništa ne radi

  // Fallback za starije browsere — samo prikaži sve
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animiraj samo jednom
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
}


/* ---------- 7. "Nazad na vrh" dugme ---------- */
function initBackToTop() {
  const btn = document.querySelector('.to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
