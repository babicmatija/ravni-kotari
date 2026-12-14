/* ============================================================
   Ravni Kotari — skripta
   ============================================================ */

// kad se stranica učita, pokreni sve funkcije
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initDestFilter();
  initDestExpand();
  initLightbox();
  initFormValidation();
  initScrollReveal();
  initBackToTop();
});


/* ---------- 1. Mobilni meni (hamburger) ---------- */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (!toggle || !nav) return;   // ako nema elemenata, prekini

  // klik na hamburger otvara/zatvara meni
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  // zatvori meni kad se klikne na link (bitno na mobilnom)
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
      // samo jedan filter je aktivan
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // filter dolazi iz data-filter atributa dugmeta
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        // kategorije destinacije dolaze iz data-category (može ih biti više)
        const categories = card.dataset.category || '';
        const match = filter === 'sve' || categories.includes(filter);
        card.classList.toggle('hidden', !match);   // sakrij ako ne odgovara
      });
    });
  });
}


/* ---------- 3. "Saznaj više" — otvaranje detalja destinacije ---------- */
function initDestExpand() {
  const items = document.querySelectorAll('.dest-item');
  if (!items.length) return;

  items.forEach(item => {
    const toggle = item.querySelector('.dest-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const open = item.classList.toggle('open');   // dodaj/skloni .open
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

  // skupi sve slike iz galerije u niz (src + alt)
  const images = Array.from(items).map(item => {
    const img = item.querySelector('img');
    return { src: img.src, alt: img.alt };
  });

  let current = 0;   // indeks trenutno prikazane slike

  // otvori lightbox sa slikom na datom indeksu
  function open(index) {
    current = index;
    update();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';   // blokiraj skrol pozadine
  }

  function close() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // prikaži trenutnu sliku i brojač
  function update() {
    imgEl.src = images[current].src;
    imgEl.alt = images[current].alt;
    counter.textContent = `${current + 1} / ${images.length}`;
  }

  // sledeća / prethodna (kružno — sa kraja na početak)
  function next() {
    current = (current + 1) % images.length;
    update();
  }
  function prev() {
    current = (current - 1 + images.length) % images.length;
    update();
  }

  // klik na sliku u galeriji otvara lightbox
  items.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.querySelector('.lightbox-next').addEventListener('click', next);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', prev);

  // klik na tamnu pozadinu (ne na sliku) takođe zatvara
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });

  // tastatura: Esc zatvara, strelice listaju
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

  // pravila za svako polje — funkcija vraća true ili poruku greške
  const rules = {
    name:    v => v.trim().length >= 2                  || 'Unesite ime (najmanje 2 karaktera).',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)  || 'Unesite ispravan email.',
    subject: v => v.trim().length > 0                    || 'Odaberite temu.',
    message: v => v.trim().length >= 10                   || 'Poruka mora imati najmanje 10 karaktera.'
  };

  // proveri jedno polje i prikaži/sakrij grešku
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

  // validacija kad polje izgubi fokus
  form.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));

    // ako je već bila greška, validiraj ponovo na svaki unos
    field.addEventListener('input', () => {
      if (field.closest('.form-row').classList.contains('error')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();   // ne dozvoli pravo slanje forme (demo)

    // validiraj sva polja
    let valid = true;
    form.querySelectorAll('input, textarea, select').forEach(field => {
      if (rules[field.name] && !validateField(field)) valid = false;
    });

    if (valid) {
      // prikaži poruku uspeha, resetuj formu, sakrij poruku posle 5s
      success.classList.add('show');
      form.reset();
      setTimeout(() => success.classList.remove('show'), 5000);
    }
  });
}


/* ---------- 6. Scroll reveal (animacija pojavljivanja) ---------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;   // nema .reveal elemenata — ništa ne radi

  // fallback za starije browsere bez IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  // kad element uđe u vidno polje, dodaj mu klasu .visible
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);   // animiraj samo jednom
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
}


/* ---------- 7. "Nazad na vrh" dugme ---------- */
function initBackToTop() {
  const btn = document.querySelector('.to-top');
  if (!btn) return;

  // prikaži dugme kad se skroluje više od 400px
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  // klik — glatko skroluj na vrh
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
