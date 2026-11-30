/* =========================================================
   Intro : écran de chargement + vidéo plein écran,
   puis le rideau monte et révèle la page d'accueil.
   ========================================================= */
(() => {
  const INTRO = {
    // ➜ Remplace par ta vidéo : place-la dans assets/ et indique son nom ici.
    src: 'assets/intro.mp4',
    // Vidéo provisoire (extrait NEON) utilisée tant que assets/intro.mp4 n'existe pas.
    demo: 'https://stream.mux.com/ZMww1KERfIlNdfExbOjrkUzsJQ1LHYk5.m3u8',
    demoMaxSeconds: 8,      // on coupe la démo au bout de 8 s
    minLoaderMs: 1200,      // le loader reste visible au moins 1,2 s
    failSafeMs: 10000,      // si rien ne se lance en 10 s, on passe à l'accueil
    oncePerSession: false,  // true = l'intro ne se joue qu'une fois par visite
  };

  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const intro = $('#intro'), video = $('#introVideo'), bar = $('#introBar');
  const count = $('#introCount'), logoBox = $('#introLogo');
  let done = false, maxSeconds = Infinity, shown = 0, target = 0;

  const seen = () => { try { return sessionStorage.getItem('neon-intro') === '1'; } catch { return false; } };
  const remember = () => { try { sessionStorage.setItem('neon-intro', '1'); } catch {} };

  function finish() {
    if (done) return; done = true; remember();
    video.pause();
    intro.classList.add('is-leaving');
    root.classList.remove('is-intro');
    dispatchEvent(new Event('intro:done'));
    setTimeout(() => intro.remove(), 1200);
  }

  if (!intro) return;
  if (INTRO.oncePerSession && seen()) { intro.remove(); root.classList.remove('is-intro'); return; }

  // Logo NEON en double : un fantôme + une copie qui se « remplit » de gauche à droite
  logoBox.innerHTML = logo() + logo();
  const fill = logoBox.lastElementChild;

  // Compteur 0 → 100 % (suit le chargement réel de la vidéo quand il est connu)
  const t0 = performance.now();
  (function counter() {
    if (done || intro.classList.contains('is-playing')) return;
    const elapsed = performance.now() - t0;
    target = Math.max(target, Math.min(90, elapsed / 40));      // progression douce jusqu'à 90 %
    shown += (target - shown) * .12;
    count.textContent = Math.round(shown) + '%';
    fill.style.setProperty('--p', shown + '%');
    requestAnimationFrame(counter);
  })();
  video.addEventListener('progress', () => {
    if (video.duration && video.buffered.length) target = Math.max(target, video.buffered.end(0) / video.duration * 100);
  });

  function start() {
    const wait = Math.max(0, INTRO.minLoaderMs - (performance.now() - t0));
    target = 100;
    setTimeout(() => {
      count.textContent = '100%'; fill.style.setProperty('--p', '100%');
      video.play().then(() => intro.classList.add('is-playing')).catch(finish);
    }, wait);
  }

  function load(src, isDemo) {
    if (isDemo) maxSeconds = INTRO.demoMaxSeconds;
    const isHls = /\.m3u8/.test(src);
    if (isHls && !video.canPlayType('application/vnd.apple.mpegurl')) {
      if (!(window.Hls && Hls.isSupported())) return finish();
      const h = new Hls(); h.loadSource(src); h.attachMedia(video);
      h.on(Hls.Events.ERROR, (_, d) => d.fatal && finish());
    } else video.src = src;
    video.addEventListener('canplay', start, { once: true });
  }

  // Essaie la vraie vidéo, sinon la démo
  video.addEventListener('error', () => { if (!video.dataset.demo) { video.dataset.demo = '1'; video.removeAttribute('src'); load(INTRO.demo, true); } else finish(); }, { once: false });
  load(INTRO.src, false);

  // Barre de progression + fin de vidéo → accueil
  video.addEventListener('timeupdate', () => {
    const d = Math.min(video.duration || maxSeconds, maxSeconds);
    bar.style.transform = `scaleX(${Math.min(video.currentTime / d, 1)})`;
    if (video.currentTime >= maxSeconds) finish();
  });
  video.addEventListener('ended', finish);

  // Contrôles
  $('#introSkip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !done) finish(); });
  const sound = $('#introSound');
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? 'Son off' : 'Son on';
    sound.setAttribute('aria-pressed', String(!video.muted));
  });

  setTimeout(() => { if (!intro.classList.contains('is-playing')) finish(); }, INTRO.failSafeMs);
})();
