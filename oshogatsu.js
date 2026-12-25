/* New Year themes: three main meals trigger a skippable celebration. */
(function () {
  'use strict';
  const themes = {
    'newyear-a': {image:'./oshogatsu_A_shukuhana.gif', title:'三食達成！ 福来る', subtitle:'今日も3食記録できました', petals:['#b52e27','#b38a42','#e4b66b']},
    'newyear-b': {image:'./oshogatsu_B_mochifua.gif', title:'3食達成！ もちふわ福ごこち', subtitle:'今日も3食記録できました', petals:['#d66f87','#a8cdb5','#e8a7b8']}
  };
  const images = {};
  Object.keys(themes).forEach(function (id) {
    const image = new Image();
    image.src = themes[id].image;
    images[id] = image;
  });
  const normalCelebration = showMealCelebration;
  const shown = new Set();
  const storageKey = 'foodlog-newyear-celebrated-v1';
  let active = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) saved.forEach(function (date) { if (typeof date === 'string') shown.add(date); });
  } catch (_) {}
  function markShown(date) {
    shown.add(date);
    try { localStorage.setItem(storageKey, JSON.stringify(Array.from(shown).sort().slice(-120))); } catch (_) {}
  }
  function showNewYear(id, date) {
    if (shown.has(date)) return;
    markShown(date);
    if (active) active();
    document.querySelector('.celebration-layer')?.remove();
    const config = themes[id];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previousFocus = document.activeElement;
    const layer = document.createElement('div');
    layer.className = 'ny-celebration' + (id === 'newyear-b' ? ' is-b' : '');
    layer.setAttribute('role','dialog');
    layer.setAttribute('aria-modal','true');
    layer.setAttribute('aria-labelledby','ny-celebration-title');
    const art = document.createElement('div');
    art.className = 'ny-sheep';
    art.setAttribute('aria-hidden','true');
    const image = images[id];
    function displayArt() {
      if (reduced) {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        if (context) { context.drawImage(image,0,0); art.replaceChildren(canvas); return; }
      } else {
        const gif = document.createElement('img');
        gif.src = config.image;
        gif.alt = '';
        art.replaceChildren(gif);
        return;
      }
      art.textContent = '🐑';
    }
    if (image.complete && image.naturalWidth) displayArt();
    else {
      art.textContent = '🐑';
      image.addEventListener('load',displayArt,{once:true});
    }
    const message = document.createElement('div');
    message.className = 'ny-message';
    const title = document.createElement('strong');
    title.id = 'ny-celebration-title';
    title.textContent = config.title;
    const subtitle = document.createElement('small');
    subtitle.textContent = config.subtitle;
    message.append(title,subtitle);
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'ny-skip';
    skip.textContent = 'スキップ »';
    layer.append(art,message,skip);
    if (!reduced) {
      for (let i=0;i<22;i++) {
        const petal = document.createElement('span');
        petal.className = 'ny-petal';
        petal.setAttribute('aria-hidden','true');
        petal.textContent = i%3 ? '✿' : '✦';
        petal.style.setProperty('--x',Math.random()*100+'%');
        petal.style.setProperty('--size',12+Math.random()*14+'px');
        petal.style.setProperty('--petal',config.petals[i%config.petals.length]);
        petal.style.setProperty('--duration',3+Math.random()*2+'s');
        petal.style.setProperty('--delay',-Math.random()*3+'s');
        petal.style.setProperty('--drift',Math.random()*100-50+'px');
        layer.appendChild(petal);
      }
    }
    let timer, removal, ending = false;
    function cleanup() {
      clearTimeout(timer); clearTimeout(removal);
      layer.remove();
      document.removeEventListener('keydown',onKey);
      if (active === cleanup) active = null;
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({preventScroll:true});
    }
    function finish() {
      if (ending) return;
      ending = true;
      clearTimeout(timer);
      layer.classList.add('is-leaving');
      skip.disabled = true;
      removal = setTimeout(cleanup,reduced ? 0 : 350);
    }
    function onKey(event) {
      if (event.key === 'Escape') { event.preventDefault(); finish(); }
      if (event.key === 'Tab') { event.preventDefault(); if (!skip.disabled) skip.focus(); }
    }
    active = cleanup;
    skip.addEventListener('click',finish);
    document.addEventListener('keydown',onKey);
    document.body.appendChild(layer);
    skip.focus({preventScroll:true});
    timer = setTimeout(finish,5000);
  }
  showMealCelebration = function (date) {
    const id = document.documentElement.dataset.theme;
    if (!themes[id]) { normalCelebration(); return; }
    showNewYear(id,typeof date === 'string' ? date : toDateKey(state.today));
  };
})();
