// Plays the film while it is on the screen, with a button to stop it. A phone gets the upright copy.
for (const v of document.querySelectorAll('.film video')) {
  const b = v.parentNode.querySelector('button');
  const ar = document.documentElement.lang === 'ar';
  let held = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (matchMedia('(max-width: 640px)').matches) { v.poster = `${v.dataset.phone}.jpg`; v.src = `${v.dataset.phone}.mp4`; v.width = 720; v.height = 960; }
  const say = () => { b.classList.toggle('on', !v.paused); b.setAttribute('aria-label', v.paused ? (ar ? 'شغل الفيلم' : 'Play the film') : (ar ? 'أوقف الفيلم' : 'Pause the film')); };
  const play = () => v.play().catch(say);
  b.hidden = false;
  b.addEventListener('click', () => { held = !v.paused; if (held) v.pause(); else play(); });
  v.addEventListener('play', say); v.addEventListener('pause', say);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!held) play(); }, { threshold: 0.35 }).observe(v);
  say();
}
