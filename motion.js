(() => {
  'use strict';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.getElementById('motion-toggle');
  const progress = document.querySelector('.scroll-progress');
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');
  const photo = document.querySelector('.hero-image');
  const home = document.getElementById('home-view');
  const seen = new WeakSet();
  const running = new Set();
  let enabled = !preference.matches, observer = null, frame = null;
  try { if (sessionStorage.getItem('naijakero-motion') === 'off') enabled = false; } catch {}
  const items = [...document.querySelectorAll('.section-heading, .product-card, .delivery-photo, .delivery-copy, .about-section > div, .teaser-grid > div, .faq-section > div, .closing')];
  items.forEach((element,index) => {element.dataset.reveal = '';element.dataset.revealDelay = String(element.classList.contains('product-card') ? index % 2 * 100 : 0);});
  function animate(element, keyframes, options) {
    if (!enabled || typeof element.animate !== 'function') return;
    const animation = element.animate(keyframes, options);
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
  }
  function reveal(entries) {
    for (const entry of entries) {
      if (!entry.isIntersecting || !enabled || document.hidden) continue;
      const element = entry.target;
      if (!seen.has(element)) {
        seen.add(element);
        animate(element, [{opacity:0,transform:'translate3d(0,24px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}], {duration:620,delay:Number(element.dataset.revealDelay)||0,easing:'cubic-bezier(.2,.75,.25,1)'});
      }
      observer?.unobserve(element);
    }
  }
  function paint() {
    frame = null;
    if (document.hidden) return;
    const y = window.scrollY;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const heroHeight = hero?.offsetHeight || 0;
    const visibleHome = home && !home.hidden;
    header?.classList.toggle('has-scrolled', y > 24);
    if (progress) progress.style.transform = `scaleX(${visibleHome && range > 0 ? Math.min(1,Math.max(0,y / range)) : 0})`;
    if (photo) photo.style.transform = enabled && visibleHome && window.innerWidth >= 768 && y < heroHeight ? `translate3d(0,${Math.min(55,y*.12)}px,0) scale(1.045)` : '';
  }
  function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(paint); }
  function apply() {
    enabled = enabled && !preference.matches;
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    if (button) {
      button.textContent = enabled ? 'Motion: on' : 'Motion: off';
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', enabled ? 'Turn off scroll effects' : 'Turn on scroll effects');
      button.disabled = preference.matches;
      button.title = preference.matches ? 'Reduced motion is enabled in your device settings.' : '';
    }
    observer?.disconnect();
    for (const animation of running) animation.cancel();
    running.clear();
    if (enabled && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(reveal,{threshold:0.12,rootMargin:'0px 0px -25px 0px'});
      items.filter(element=>!seen.has(element)).forEach(element=>observer.observe(element));
    }
    schedule();
  }
  button?.addEventListener('click',()=>{enabled=!enabled;try{sessionStorage.setItem('naijakero-motion',enabled?'on':'off');}catch{}apply();});
  preference.addEventListener('change',()=>{enabled=!preference.matches;try{if(sessionStorage.getItem('naijakero-motion')==='off')enabled=false;}catch{}apply();});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('hashchange',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=null;for(const animation of running)animation.finish();}else schedule();});
  apply();
})();
