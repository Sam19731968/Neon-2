/* =========================================================
   NEON — Rendu + animations (vanilla JS, sans framework)
   Reproduit le comportement de neonrated.com :
   - intro du header, menu qui se déplie avec flou échelonné
   - hero plein écran : transition "volet" à double parallaxe,
     thème de couleur par film, autoplay 10 s + barre de progression
   - parallaxe verticale du hero au scroll
   - carrousels horizontaux draggables + parallaxe des grandes cartes
   - fenêtre du "O" du logo qui fait défiler des films toutes les 5 s
   - scroll fluide Lenis
   ========================================================= */
{
  const SITE = 'https://www.neonrated.com';          // préfixe des liens internes
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const url = href => href.startsWith('http') ? href : SITE + href;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Durées et courbes relevées sur le site
  const T = {
    slide: 1000,                                  // transition entre slides
    slideEase: 'cubic-bezier(0.76, 0, 0.24, 1)',  // ease-in-out (mesuré image par image)
    autoplay: 10000,                              // durée d'un slide
    oCycle: 5000,                                 // fenêtre du O
  };

  const iconBtn = (kind, label) => `
    <button type="button" class="icon-btn" aria-label="${label}">
      ${ICONS[kind]}<div class="icon-btn__label"><span>${label}</span></div>
    </button>`;

  /* ---------------- Header + menu ---------------- */
  function renderHeader() {
    $('#header').innerHTML = `
      <div class="header__bg" id="headerBg">
        <nav class="menu" aria-label="Menu principal">
          <div>${MENU.map(([t, h], i) => `<div class="menu__item" style="--i:${i}"><a class="menu__link" href="${url(h)}">${esc(t)}</a></div>`).join('')}</div>
          <div class="menu__social menu__item" style="--i:${MENU.length}">${SOCIALS.map(([n, h, svg]) => `<a href="${h}" aria-label="${n}" target="_blank" rel="noreferrer">${svg}</a>`).join('')}</div>
        </nav>
      </div>
      <div class="header__bar">
        <div class="header__left">
          <button class="header__burger" id="burger" aria-label="Open Menu" aria-expanded="false">${ICONS.burger}</button>
          <a class="header__logo" href="${SITE}/">${logo()}</a>
        </div>
        <div class="header__right">
          <button aria-label="Search">${ICONS.search}</button>
          <button aria-label="Open Wishlist">${ICONS.heart}</button>
          <a aria-label="My Account" href="${SITE}/account">${ICONS.user}</a>
          <button aria-label="Open Cart">${ICONS.cart}</button>
        </div>
      </div>`;

    const bg = $('#headerBg'), burger = $('#burger'), root = document.documentElement;
    const setMenu = open => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close Menu' : 'Open Menu');
      burger.innerHTML = open ? ICONS.close : ICONS.burger;
      bg.style.height = open ? bg.scrollHeight + 'px' : '5rem';
    };
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $('#overlay').addEventListener('click', () => setMenu(false));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    // Le header n'apparaît qu'une fois l'intro terminée
    const showHeader = () => $('#header').classList.add('is-ready');
    if (document.documentElement.classList.contains('is-intro')) addEventListener('intro:done', showHeader, { once: true });
    else requestAnimationFrame(showHeader);
  }

  /* ---------------- Vidéos HLS (Mux) ---------------- */
  function attachVideo(video) {
    if (!video || video.dataset.ready) return;
    const src = video.dataset.src;
    video.dataset.ready = '1';
    if (video.canPlayType('application/vnd.apple.mpegurl')) video.src = src;
    else if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.loadSource(src); h.attachMedia(video); }
    else return;
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
  }

  /* ---------------- Hero slider ---------------- */
  function renderHero() {
    const slider = $('#slider');
    slider.innerHTML = `
      ${SLIDES.map((s, i) => `
        <div class="slide" data-i="${i}" style="--slide-color:${s.color};z-index:${i === 0 ? 2 : 0}" aria-hidden="${i !== 0}">
          <div class="slide__mask"><div class="slide__inset">
            <a class="slide__media" href="${url(s.href)}" tabindex="-1">
              <img src="${s.img}" alt="${esc(s.title)}" style="object-position:${s.pos || '50% 50%'}" ${i > 1 ? 'loading="lazy"' : ''}>
              ${s.video ? `<video muted playsinline loop preload="none" data-src="${s.video}"></video>` : ''}
              <div class="slide__veil"></div>
            </a>
            <div class="slide__content">
              <div class="slide__col">
                <a class="slide__text hover-underline" href="${url(s.href)}">
                  <div>${s.logo ? `<h1 class="slide__logo-wrap"><img class="slide__logo" src="${s.logo}" alt="${esc(s.title)}" draggable="false"></h1>` : `<h1 class="type-2xl type-underline">${esc(s.title)}</h1>`}
                  <span class="type-label slide__year">${esc(s.label)}</span></div>
                </a>
                <div class="slide__actions-m">${iconBtn('play', 'Play Trailer')}${iconBtn('wish', 'Add to Wishlist')}</div>
              </div>
            </div>
            <div class="slide__actions slide__actions--d h-icon">${iconBtn('play', 'Play Trailer')}${iconBtn('wish', 'Add to Wishlist')}</div>
          </div></div>
        </div>`).join('')}
      <form class="hero-cta" onsubmit="return false">
        <div class="hero-cta__inner" id="heroCta"></div>
      </form>
      <div class="slider__dots">${SLIDES.map((s, i) => `<button class="slider__dot${i ? '' : ' is-active'}" data-i="${i}" aria-label="Slide ${i + 1}, ${esc(s.title)}"><i></i></button>`).join('')}</div>
      <div class="slider__progress" id="progress"></div>`;

    const slides = $$('.slide', slider), dots = $$('.slider__dot', slider), bar = $('#progress'), cta = $('#heroCta');
    let current = 0, busy = false, start = performance.now(), elapsed = 0, paused = false;

    const setTheme = s => {
      document.documentElement.style.setProperty('--theme-primary', s.color);
      document.documentElement.style.setProperty('--theme-secondary', 'black');
      cta.innerHTML = `
        <button type="button" class="hero-cta__btn">
          <span><span class="hero-cta__thumb"><img src="${s.img.replace(/w=\d+/, 'w=128')}" alt=""></span>
          <span class="type-label">${esc(s.cta)}</span></span>${ICONS.arrowRight}
        </button>
        ${s.cta2 ? `<button type="button" class="hero-cta__btn hero-cta__btn--center"><span class="type-label">${esc(s.cta2)}</span>${ICONS.arrowRight}</button>` : ''}`;
    };
    const playVideo = i => {
      $$('video', slider).forEach(v => v.pause());
      const v = $('video', slides[i]);
      if (v && !reduced) { attachVideo(v); v.play().catch(() => {}); }
    };

    // Transition "volet" : la slide entrante glisse de 100 % à 0
    // pendant que son contenu glisse de -50 % à 0 (effet de rideau),
    // la sortante part à -100 % avec son contenu à +50 %.
    function go(next, dir) {
      if (busy || next === current) return;
      dir = dir || (next > current ? 1 : -1);
      busy = true;
      const out = slides[current], inc = slides[next];
      const opts = { duration: reduced ? 1 : T.slide, easing: T.slideEase, fill: 'forwards' };
      slides.forEach(s => (s.style.zIndex = 0));
      out.style.zIndex = 1; inc.style.zIndex = 2;
      inc.setAttribute('aria-hidden', 'false');
      const a = [
        $('.slide__mask', inc).animate([{ transform: `translateX(${100 * dir}%)` }, { transform: 'none' }], opts),
        $('.slide__inset', inc).animate([{ transform: `translateX(${-50 * dir}%)` }, { transform: 'none' }], opts),
        $('.slide__mask', out).animate([{ transform: 'none' }, { transform: `translateX(${-100 * dir}%)` }], opts),
        $('.slide__inset', out).animate([{ transform: 'none' }, { transform: `translateX(${50 * dir}%)` }], opts),
      ];
      dots[current].classList.remove('is-active'); dots[next].classList.add('is-active');
      current = next; setTheme(SLIDES[next]); playVideo(next);
      start = performance.now(); elapsed = 0;
      a[0].finished.then(() => {
        a.forEach(x => x.cancel());
        out.setAttribute('aria-hidden', 'true');
        out.style.zIndex = 0; busy = false;
      });
    }
    const nextSlide = () => go((current + 1) % slides.length, 1);
    const prevSlide = () => go((current - 1 + slides.length) % slides.length, -1);

    // Autoplay + barre de progression (scaleX 0 → 1 en 10 s)
    (function tick(now) {
      const hold = paused || document.documentElement.classList.contains('is-intro');
      if (!hold) elapsed = now - start; else start = now - elapsed;
      const p = Math.min(elapsed / T.autoplay, 1);
      bar.style.transform = `scaleX(${p})`;
      if (p >= 1 && !busy) nextSlide();
      requestAnimationFrame(tick);
    })(performance.now());
    document.addEventListener('visibilitychange', () => (paused = document.hidden));

    dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.i)));
    slider.addEventListener('keydown', e => { if (e.key === 'ArrowRight') nextSlide(); if (e.key === 'ArrowLeft') prevSlide(); });
    // Swipe tactile / souris
    let x0 = null;
    slider.addEventListener('pointerdown', e => { if (!e.target.closest('button,form')) x0 = e.clientX; });
    slider.addEventListener('pointerup', e => {
      if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { e.preventDefault(); dx < 0 ? nextSlide() : prevSlide(); }
    });
    slider.addEventListener('click', e => { if (slider.dataset.swiped) { e.preventDefault(); delete slider.dataset.swiped; } });

    setTheme(SLIDES[0]); playVideo(0);
    return slider;
  }

  /* ---------------- Rangées (films / produits) ---------------- */
  const tags = (label, cls = 'fcard__tags') => label ? `<div class="${cls}"><span class="type-label tag">${esc(label)}</span></div>` : '';

  const filmCard = (f, variant) => `
    <div class="fcard fcard--${variant}">
      <div class="fcard__media">
        <img src="${f.img}" alt="${esc(f.title)}" loading="lazy" draggable="false">
        <div class="fcard__shade"></div>
        <a class="fcard__link" href="${url(f.href)}" aria-label="View ${esc(f.title)}" draggable="false">${tags(f.label)}</a>
        <div class="fcard__actions">${(f.actions || []).map(a => `<button type="button" aria-label="${a === 'play' ? 'Play Trailer' : 'Add to Wishlist'}">${ICONS[a]}</button>`).join('')}</div>
      </div>
      <a class="fcard__title" href="${url(f.href)}" draggable="false">
        <span class="fcard__arrow">${ICONS.arrowCorner}</span>
        <span class="fcard__name">${esc(f.title)}${(f.awards || []).length ? `<span class="award" title="${esc(f.awards.join(' · '))}">★</span>` : ''}</span>
      </a>
    </div>`;

  const largeCard = f => `
    <div class="lcard hover-underline">
      <div class="lcard__media">
        <a class="lcard__link" href="${url(f.href)}" draggable="false">
          <div class="lcard__parallax"><img src="${f.img}" alt="${esc(f.title)}" loading="lazy" draggable="false"></div>
          <div class="lcard__veil"></div>
          ${tags(f.label, 'lcard__tags')}
          <div class="lcard__title"><h1 class="type-2xl type-underline" style="display:inline">${esc(f.title)}</h1></div>
        </a>
        <div class="slide__actions h-icon">${iconBtn('play', 'Play Trailer')}</div>
      </div>
    </div>`;

  const productCard = p => `
    <div class="pcard">
      <div class="pcard__media">
        <a class="pcard__link" href="${url(p.href)}" aria-label="${esc(p.title)}" draggable="false">
          <div class="pcard__imgs">
            <img src="${p.img}" alt="${esc(p.title)}" loading="lazy" draggable="false" ${p.alt ? 'class="has-alt"' : ''}>
            ${p.alt ? `<img src="${p.alt}" alt="" loading="lazy" draggable="false">` : ''}
          </div>
          ${tags(p.tag, 'pcard__tags')}
        </a>
        <div class="pcard__wish"><button type="button" class="icon-btn" aria-label="Add to Wishlist">${ICONS.wish}</button></div>
      </div>
      <a class="pcard__info" href="${url(p.href)}"><span>${esc(p.title)}</span><p>${esc(p.price)}</p></a>
    </div>`;

  function renderSections() {
    $('#sections').innerHTML = SECTIONS.map((s, i) => `
      <section class="row" data-type="${s.type}" data-variant="${s.variant || 'snap'}">
        <div class="row__head">
          <h2 class="type-m">${esc(s.title)}</h2>
          ${s.nav ? `<div class="row__nav"><button data-dir="-1" aria-label="Previous Item">${ICONS.prev}</button><button data-dir="1" aria-label="Next Item">${ICONS.next}</button></div>` : ''}
        </div>
        <div class="track no-scrollbar ${s.type === 'product' ? 'track--snap' : ''}">
          ${s.items.map(it => s.type === 'product' ? productCard(it) : s.variant === 'large' ? largeCard(it) : filmCard(it, s.variant)).join('')}
        </div>
      </section>`).join('');
    $$('.row').forEach(initTrack);
  }

  // Drag à la souris avec inertie + boutons précédent / suivant
  function initTrack(row) {
    const track = $('.track', row);
    let down = false, sx = 0, sl = 0, v = 0, lx = 0, moved = 0, raf;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; sx = lx = e.clientX; sl = track.scrollLeft; v = 0; cancelAnimationFrame(raf);
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) track.classList.add('is-dragging');
      v = e.clientX - lx; lx = e.clientX; track.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      requestAnimationFrame(() => track.classList.remove('is-dragging'));
      (function glide() { if (Math.abs(v) < .5) return; track.scrollLeft -= v; v *= .94; raf = requestAnimationFrame(glide); })();
    });
    $$('.row__nav button', row).forEach(b => b.addEventListener('click', () => {
      const card = track.firstElementChild; const step = card.getBoundingClientRect().width + 4;
      track.scrollBy({ left: step * +b.dataset.dir, behavior: 'smooth' });
    }));
  }

  /* ---------------- Footer ---------------- */
  function renderFooter() {
    $('#footer').innerHTML = `
      <div class="footer__wrap">
        <div class="news">
          <img class="news__img" src="${NEWSLETTER.img}" alt="" loading="lazy">
          <video muted playsinline loop preload="none" data-src="${NEWSLETTER.video}"></video>
          <div class="news__body">
            <div class="news__title">${logo()}<span>Newsletter</span></div>
            <form class="news__form" id="newsForm" novalidate>
              <label class="sr-only" for="newsletter-email">Email</label>
              <div class="news__field"><input id="newsletter-email" type="email" autocomplete="email" placeholder="Enter your email address"></div>
              <button type="submit" class="news__submit" aria-label="Subscribe">${ICONS.arrowLg}${ICONS.arrowSm}</button>
            </form>
            <p class="news__msg" id="newsMsg" role="status"></p>
          </div>
        </div>
        <div class="links">
          ${FOOTER_LINKS.map(c => `<div class="links__box"><span>${esc(c.title)}</span><ul>${c.links.map(([t, h]) => `<li><a href="${url(h)}">${esc(t)}</a></li>`).join('')}</ul></div>`).join('')}
          <div class="socials">${SOCIALS.map(([n, h, svg]) => `<a href="${h}" aria-label="${n}" target="_blank" rel="noreferrer"><div>${svg}</div></a>`).join('')}</div>
        </div>
      </div>
      <div class="footer__wrap">
        <div class="biglogo">
          ${logo()}
          <div class="owin">${O_FILMS.map((f, i) => `
            <a class="owin__item${i === 0 ? ' is-current' : ''}" href="${url(f.href)}">
              <img src="${f.img}" alt="${esc(f.title)}" loading="lazy">
              <div class="owin__text"><div><b>${esc(f.title)}</b><span>${esc(f.sub)}</span></div></div>
            </a>`).join('')}</div>
        </div>
        <div class="legal">
          <p>Website by <a href="https://27-b.com" target="_blank" rel="noreferrer">27b</a></p>
          <p>NEON Rated, LLC © 2017 — ${new Date().getFullYear()}. All Rights Reserved.</p>
        </div>
      </div>`;

    $('#newsForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#newsletter-email'), msg = $('#newsMsg');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
      msg.style.color = ok ? 'inherit' : '';
      msg.textContent = ok ? 'Démo : aucun envoi, branche ici ton service d’emailing.' : 'Please enter a valid email address.';
    });

    // Fenêtre du "O" : l'actuel sort vers le haut, le suivant entre par le bas
    const items = $$('.owin__item'); let oi = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = items[oi], nxt = items[(oi + 1) % items.length];
      items.forEach(it => it !== cur && it !== nxt && it.classList.remove('is-out', 'is-current'));
      nxt.style.transition = 'none'; nxt.classList.remove('is-out'); nxt.offsetWidth; nxt.style.transition = '';
      cur.classList.replace('is-current', 'is-out'); nxt.classList.add('is-current');
      oi = (oi + 1) % items.length;
    }, T.oCycle);

    // Vidéo de la newsletter lancée quand elle entre dans l'écran
    const nv = $('.news video');
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && innerWidth >= 768 && !reduced) { attachVideo(nv); nv.play().catch(() => {}); } else nv.pause(); });
    io.observe(nv);
  }

  /* ---------------- Parallaxes liées au scroll ---------------- */
  function initParallax(slider) {
    const media = $$('.slide__media', slider);
    const larges = $$('.lcard');
    const update = () => {
      const y = scrollY, h = innerHeight;
      // Hero : l'image descend à la moitié de la vitesse du scroll
      if (y < h * 1.2) media.forEach(m => (m.style.transform = `translate3d(0, ${y * .5}px, 0)`));
      // Grandes cartes : l'image se décale selon la position horizontale
      larges.forEach(c => {
        const r = c.getBoundingClientRect();
        const off = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
        $('.lcard__parallax', c).style.transform = `translate3d(${off * -140}px, 0, 0)`;
      });
    };
    if (reduced) return;
    let ticking = false;
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } };
    addEventListener('scroll', onScroll, { passive: true });
    $$('.track').forEach(t => t.addEventListener('scroll', onScroll, { passive: true }));
    addEventListener('resize', onScroll);
    update();
  }

  /* ---------------- Scroll fluide (Lenis) ---------------- */
  function initLenis() {
    if (reduced || !window.Lenis) return;
    const lenis = new Lenis({ lerp: .1, smoothWheel: true });
    document.documentElement.classList.add('lenis');
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }

  renderHeader();
  const slider = renderHero();
  renderSections();
  renderFooter();
  initParallax(slider);
  initLenis();
}
