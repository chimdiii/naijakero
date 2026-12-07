(() => {
  'use strict';
  const root = document.documentElement;
  const started = performance.now();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let complete = false, dismissTimer = null, removeTimer = null;
  root.dataset.boot = 'loading';
  function release() {
    const loader = document.getElementById('site-preloader');
    if (loader) {loader.hidden = true;loader.setAttribute('aria-hidden','true');}
    root.dataset.boot = 'ready';
    document.getElementById('main')?.removeAttribute('aria-busy');
  }
  function dismiss(immediate = false) {
    if (complete) return;
    complete = true;
    clearTimeout(hardTimeout);
    dismissTimer = setTimeout(() => {
      root.dataset.boot = 'ready';
      document.getElementById('main')?.removeAttribute('aria-busy');
      removeTimer = setTimeout(release, reduceMotion || immediate ? 0 : 280);
    }, immediate || reduceMotion ? 0 : Math.max(0, 850 - (performance.now() - started)));
  }
  // Always release the screen even if an asset never finishes loading.
  const hardTimeout = setTimeout(() => dismiss(true), 3500);
  document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('site-preloader');
    if (loader && !complete) {loader.hidden = false;loader.setAttribute('aria-hidden','false');}
    if (!complete) document.getElementById('main')?.setAttribute('aria-busy','true');
    const hero = document.querySelector('.hero-image');
    if (!hero || hero.complete) dismiss();
    else {
      hero.addEventListener('load', () => dismiss(), {once:true});
      hero.addEventListener('error', () => dismiss(), {once:true});
    }
  }, {once:true});
  window.addEventListener('load', () => dismiss(), {once:true});
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    complete = true;clearTimeout(hardTimeout);clearTimeout(dismissTimer);clearTimeout(removeTimer);release();
  });
})();
