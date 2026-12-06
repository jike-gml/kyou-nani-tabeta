/* Christmas-only celebration for three completed meals. Local transparent WebP. */
(function () {
  'use strict';
  const animationId = 'christmas-celebration-style-v1';
  const contextType = window.AudioContext || window.webkitAudioContext;
  let bellContext = null;
  let bellArmed = false;
  let activeCelebration = null;
  const bellNodes = new Set();
  let soundGeneration = 0;
  const treeImage = new Image();
  treeImage.src = './christmas-tree.webp';
  function stopBell() {
    soundGeneration++;
    bellArmed = false;
    bellNodes.forEach(function (node) { try { node.stop(); node.disconnect(); } catch (_) {} });
    bellNodes.clear();
  }
  const normalCelebration = showMealCelebration;

  function isChristmas() {
    return document.documentElement.dataset.theme === 'christmas';
  }
  function shouldPrepareBell(meal) {
    if (!isChristmas() || !['breakfast','lunch','dinner'].includes(meal)) return false;
    return mainMealCount(toDateKey(state.today)) === 2;
  }
  function armBell(meal) {
    if (!shouldPrepareBell(meal) || !contextType) return;
    try {
      if (!bellContext || bellContext.state === 'closed') bellContext = new contextType();
      bellArmed = true;
      if (bellContext.state === 'suspended') bellContext.resume().catch(() => {});
    } catch (e) {
      bellArmed = false;
    }
  }
  // Prepare the sound engine on an actual user interaction before image conversion.
  document.addEventListener('click', function (event) {
    const mealButton = event.target.closest('[data-home-meal]');
    if (mealButton) armBell(mealButton.dataset.homeMeal);
  }, true);
  document.addEventListener('change', function (event) {
    if (event.target && event.target.id === 'photoInput') {
      armBell(state.captureContext && state.captureContext.meal);
    }
  }, true);

  function playBell() {
    if (!bellArmed || !bellContext) return;
    bellArmed = false;
    const generation = soundGeneration;
    function schedule() {
      if (generation !== soundGeneration) return;
      try {
        const now = bellContext.currentTime + 0.025;
        // A soft, original three-note chime with decaying bell harmonics.
        [[659.25,0],[783.99,0.28],[987.77,0.56]].forEach(function (note) {
          const frequency = note[0], offset = note[1];
          [1,2.01,3.95].forEach(function (harmonic, i) {
            const oscillator = bellContext.createOscillator();
            const gain = bellContext.createGain();
            oscillator.type = 'sine';
            oscillator.frequency.value = frequency * harmonic;
            const start = now + offset;
            const peak = [0.072,0.018,0.006][i];
            gain.gain.setValueAtTime(0.0001,start);
            gain.gain.exponentialRampToValueAtTime(peak,start + 0.014);
            gain.gain.exponentialRampToValueAtTime(0.0001,start + 1.45);
            oscillator.connect(gain);
            gain.connect(bellContext.destination);
            bellNodes.add(oscillator);
            oscillator.onended = function () { bellNodes.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
            oscillator.start(start);
            oscillator.stop(start + 1.48);
          });
        });
      } catch (_) { /* Sound must never block saving a meal. */ }
    }
    if (bellContext.state === 'running') schedule();
    else bellContext.resume().then(schedule).catch(() => {});
  }

  function ensureStyle() {
    if (document.getElementById(animationId)) return;
    const style = document.createElement('style');
    style.id = animationId;
    style.textContent = [
      '.xmas-complete{position:fixed;inset:0;z-index:3100;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:none;color:#fff;isolation:isolate;background:radial-gradient(ellipse at 50% 52%,#20544e 0%,#0d2b38 48%,#07151e 100%);animation:xmas-appear .55s ease-out both}',
      '.xmas-complete::before{content:"";position:absolute;inset:-20%;background:radial-gradient(circle at 50% 55%,rgba(251,211,133,.18),transparent 38%);animation:xmas-aura 3s ease-in-out infinite alternate}',
      '.xmas-tree{position:absolute;width:min(78vw,370px);height:min(67dvh,570px);bottom:13%;left:50%;transform:translateX(-50%);filter:drop-shadow(0 0 24px rgba(255,206,102,.32));animation:xmas-tree-in 1.15s cubic-bezier(.19,.83,.31,1) both}',
      '.xmas-tree svg{display:block;width:100%;height:100%}',
      '.xmas-top-star{transform-origin:180px 32px;animation:xmas-star 1.3s ease-in-out .9s infinite alternate}',
      '.xmas-light{animation:xmas-twinkle 1.1s ease-in-out infinite alternate;transform-origin:center}',
      '.xmas-light:nth-child(2n){animation-delay:.42s}.xmas-light:nth-child(3n){animation-delay:.8s}',
      '.xmas-garland{position:absolute;top:0;left:0;right:0;height:19%;background:radial-gradient(circle at 3% 16%,#ffe39e 0 3px,transparent 7px),radial-gradient(circle at 15% 31%,#ffc6a8 0 3px,transparent 8px),radial-gradient(circle at 28% 17%,#ffe9b4 0 3px,transparent 8px),radial-gradient(circle at 42% 36%,#e2ffe9 0 3px,transparent 8px),radial-gradient(circle at 57% 20%,#ffe39e 0 4px,transparent 9px),radial-gradient(circle at 70% 34%,#ffb4b5 0 3px,transparent 8px),radial-gradient(circle at 84% 20%,#ffe9b4 0 4px,transparent 9px),radial-gradient(circle at 98% 36%,#e2ffe9 0 3px,transparent 8px);filter:drop-shadow(0 0 9px #ffe5a5);animation:xmas-twinkle 1.7s ease-in-out infinite alternate}',
      '.xmas-flake{position:absolute;left:var(--x);top:-12vh;font-size:var(--sz);color:#ecfaff;opacity:0;text-shadow:0 0 10px #fff;animation:xmas-fall var(--dur) linear var(--delay) both}',
      '.xmas-message{position:absolute;z-index:4;bottom:max(7%,env(safe-area-inset-bottom));left:6%;right:6%;text-align:center;text-shadow:0 3px 15px #071a20,0 0 25px #153638;animation:xmas-message-in .9s ease .9s both}',
      '.xmas-message strong{display:block;font-size:clamp(1.2rem,5.6vw,2rem);font-weight:850;letter-spacing:.025em;line-height:1.4}',
      '.xmas-message small{display:block;margin-top:7px;color:#ffe6ac;font-size:clamp(.93rem,4.6vw,1.52rem);font-weight:750;letter-spacing:.08em}',
      '.xmas-complete.xmas-exiting{animation:xmas-out .7s ease-in forwards}',
      '.xmas-complete.xmas-skipped{animation:xmas-out .3s ease-in forwards}',
      '.xmas-complete.xmas-exiting *{animation-play-state:paused!important}',
      '.xmas-skip{position:absolute;z-index:10;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));pointer-events:auto;min-height:44px;padding:8px 15px;border:1px solid rgba(255,255,255,.55);border-radius:24px;background:rgba(6,22,30,.62);color:#fff;font:inherit;font-size:.85rem;cursor:pointer}',
      '.xmas-skip:focus-visible{outline:2px solid #ffe6ac;outline-offset:3px}',
      '.xmas-exiting .xmas-skip{pointer-events:none}',
      '.xmas-photo-frame{position:relative;height:100%;aspect-ratio:660/770;max-width:100%;margin:auto}',
      '.xmas-photo-frame img{display:block;width:100%;height:100%;object-fit:contain}',
      '.xmas-photo-tree{width:min(84vw,420px,57dvh);height:auto;aspect-ratio:660/770;bottom:17%}',
      '.xmas-spark{position:absolute;left:var(--px);top:var(--py);width:18px;height:18px;transform:translate(-50%,-50%);background:radial-gradient(circle,#fff 0%,#ffe7a0 16%,rgba(255,196,65,.55) 30%,transparent 70%);animation:xmas-spark 1.35s ease-in-out var(--pd) infinite alternate;mix-blend-mode:screen}',
      '.xmas-photo-star{position:absolute;left:50%;top:7%;width:32%;aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,246,201,.9),rgba(255,191,61,.28) 28%,transparent 70%);mix-blend-mode:screen;animation:xmas-spark 1.4s ease-in-out .9s infinite alternate}',
      '.xmas-ribbon{position:absolute;inset:0;pointer-events:none;overflow:visible}',
      '.xmas-ribbon path{stroke-dasharray:18 820;stroke-dashoffset:0;animation:xmas-ribbon-rise 2.1s ease-out .65s both;filter:drop-shadow(0 0 5px #ffcc67)}',
      '.xmas-gold{position:absolute;left:var(--px);top:var(--py);width:5px;height:5px;border-radius:50%;background:#ffe7a0;box-shadow:0 0 9px 2px #ffbd52;animation:xmas-gold-drift 2.8s ease-in-out var(--pd) infinite both}',
      '@keyframes xmas-spark{from{opacity:.08}to{opacity:1}}',
      '@keyframes xmas-ribbon-rise{0%{stroke-dashoffset:0;opacity:0}15%{opacity:1}85%{opacity:1}100%{stroke-dashoffset:-780;opacity:0}}',
      '@keyframes xmas-gold-drift{0%{opacity:0;transform:translate(0,16px)}45%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),-42px)}}',
      '@keyframes xmas-appear{from{opacity:0}to{opacity:1}}',
      '@keyframes xmas-out{to{opacity:0}}',
      '@keyframes xmas-tree-in{from{opacity:0;transform:translate(-50%,24px) scale(.88)}to{opacity:1;transform:translate(-50%,0) scale(1)}}',
      '@keyframes xmas-aura{from{opacity:.4}to{opacity:1}}',
      '@keyframes xmas-star{from{opacity:.65;transform:scale(.92)}to{opacity:1;transform:scale(1.16)}}',
      '@keyframes xmas-twinkle{from{opacity:.5;filter:brightness(.8)}to{opacity:1;filter:brightness(1.38)}}',
      '@keyframes xmas-fall{0%{opacity:0;transform:translate3d(0,0,0) rotate(0deg)}12%{opacity:.85}85%{opacity:.8}100%{opacity:0;transform:translate3d(var(--drift),118vh,0) rotate(110deg)}}',
      '@keyframes xmas-message-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}',
      '@media(max-height:620px){.xmas-tree{height:65dvh;bottom:17%}.xmas-photo-tree{height:auto;width:min(80vw,52dvh);bottom:19%}.xmas-message{bottom:3%}}',
      '@media(prefers-reduced-motion:reduce){.xmas-complete,.xmas-complete::before,.xmas-tree,.xmas-garland,.xmas-top-star,.xmas-light,.xmas-message{animation:none!important}.xmas-flake,.xmas-spark,.xmas-photo-star,.xmas-ribbon,.xmas-gold{display:none}.xmas-complete.xmas-exiting{opacity:0;transition:none}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function treeArtwork() {
    // Procedural gradients and clustered branches create a textured evergreen silhouette.
    let boughs = '';
    for (let i = 0; i < 10; i++) {
      const y = 105 + i*29, half = 40 + i*14;
      boughs += '<path d="M180 '+(y-64)+' L'+(180-half)+' '+(y+33)+' Q180 '+(y+20)+' '+(180+half)+' '+(y+33)+' Z" fill="url(#needles)" stroke="#4b947e" stroke-width="1.2" opacity="'+(0.83+i*.015)+'"/>';
      boughs += '<path d="M'+(180-half+12)+' '+(y+25)+' Q180 '+(y-12)+' '+(180+half-12)+' '+(y+25)+'" fill="none" stroke="#79a58d" stroke-width="2" opacity=".35"/>';
    }
    const lamps = [
      [170,125,'#ffe8a2'],[154,174,'#fff8de'],[201,191,'#f9c69e'],[130,230,'#f8e2a8'],
      [188,244,'#ffc2a8'],[229,267,'#f9f4cf'],[110,294,'#fff2b9'],[157,306,'#ffd5aa'],
      [212,332,'#e6fbdd'],[256,350,'#ffe4a8'],[94,364,'#ffeac4'],[147,385,'#ffd5b3'],
      [195,403,'#fff1bf'],[271,415,'#ffcba8'],[72,423,'#fff6e0'],[121,447,'#e8f6dd'],
      [233,464,'#ffdfaa'],[188,481,'#fff3ce'],[300,477,'#ffc1a1']
    ];
    let lights='';
    lamps.forEach(function (p,i) {
      lights += '<circle class="xmas-light" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(3.2+i%3)+'" fill="'+p[2]+'" filter="url(#glow)"/>';
    });
    return '<svg viewBox="0 0 360 560" role="img" aria-label="光り輝くクリスマスツリー" xmlns="http://www.w3.org/2000/svg">'+
      '<defs><linearGradient id="needles" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d685a"/><stop offset=".5" stop-color="#153f39"/><stop offset="1" stop-color="#082921"/></linearGradient>'+
      '<radialGradient id="star-glow"><stop stop-color="#fff9dc"/><stop offset=".4" stop-color="#ffe3a0"/><stop offset="1" stop-color="#c78e43"/></radialGradient>'+
      '<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.35" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
      '<ellipse cx="180" cy="518" rx="150" ry="18" fill="#d4eee5" opacity=".16"/>'+
      '<path d="M164 477 H196 V525 H164Z" fill="#78513c"/>'+boughs+
      '<path d="M123 230 Q185 253 239 226 M94 318 Q177 350 267 311 M65 409 Q170 450 289 409" fill="none" stroke="#d9b672" stroke-width="2.2" opacity=".75"/>'+
      lights+
      '<g class="xmas-top-star"><path d="M180 13 L185 27 L201 27 L188 37 L194 53 L180 44 L166 53 L172 37 L159 27 L175 27 Z" fill="url(#star-glow)" stroke="#fff2b8" stroke-width="1.5" filter="url(#glow)"/></g>'+
      '</svg>';
  }

  function showChristmasCelebration() {
    ensureStyle();
    document.querySelector('.celebration-layer')?.remove();
    if (activeCelebration) activeCelebration.finish(true, true);
    const layer = document.createElement('div');
    layer.className = 'xmas-complete';
    layer.setAttribute('role','status');
    layer.setAttribute('aria-live','polite');
    const lights = document.createElement('div');
    lights.className = 'xmas-garland';
    const tree = document.createElement('div');
    tree.className = 'xmas-tree';
    tree.setAttribute('aria-hidden','true');
    tree.innerHTML = treeArtwork(); // SVG remains an offline/error fallback.
    if (treeImage.complete && treeImage.naturalWidth) {
      tree.classList.add('xmas-photo-tree');
      const frame = document.createElement('div');
      frame.className = 'xmas-photo-frame';
      const img = treeImage.cloneNode();
      img.alt = '';
      frame.appendChild(img);
      const star = document.createElement('span');
      star.className = 'xmas-photo-star';
      frame.appendChild(star);
      [[44,18],[53,20],[42,33],[57,39],[64,47],[43,47],[39,56],[66,60],[33,72],[53,70],[74,75],[49,84],[29,82],[69,88]].forEach(function(p,i) {
        const spark = document.createElement('span');
        spark.className = 'xmas-spark';
        spark.style.setProperty('--px',p[0]+'%');
        spark.style.setProperty('--py',p[1]+'%');
        spark.style.setProperty('--pd',(i%5*.23)+'s');
        frame.appendChild(spark);
      });
      frame.insertAdjacentHTML('beforeend','<svg class="xmas-ribbon" viewBox="0 0 360 420" aria-hidden="true"><path d="M50 365 Q290 380 310 300 Q315 267 78 272 Q45 230 278 205 Q300 170 115 172 Q90 138 232 108 Q250 78 180 28" fill="none" stroke="#ffe39e" stroke-width="3" stroke-linecap="round" pathLength="780"/></svg>');
      tree.replaceChildren(frame);
    }
    const message = document.createElement('div');
    message.className = 'xmas-message';
    message.innerHTML = '<strong>今日も3食記録できました</strong><small>Merry Christmas</small>';
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'xmas-skip';
    skip.textContent = 'スキップ »';
    skip.setAttribute('aria-label','クリスマス演出をスキップ');
    layer.append(lights,tree,skip);
    for (let i=0;i<14;i++) {
      const gold = document.createElement('span');
      gold.className = 'xmas-gold';
      gold.setAttribute('aria-hidden','true');
      gold.style.setProperty('--px',(12+Math.random()*76)+'%');
      gold.style.setProperty('--py',(20+Math.random()*65)+'%');
      gold.style.setProperty('--pd',(-Math.random()*2.8)+'s');
      gold.style.setProperty('--dx',(Math.random()*70-35)+'px');
      layer.appendChild(gold);
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i=0;i<46;i++) {
        const flake = document.createElement('span');
        flake.className = 'xmas-flake';
        flake.setAttribute('aria-hidden','true');
        flake.textContent = i % 4 ? '•' : '❄';
        flake.style.setProperty('--x',(Math.random()*100).toFixed(2)+'%');
        flake.style.setProperty('--sz',(5+Math.random()*12).toFixed(1)+'px');
        flake.style.setProperty('--dur',(3.2+Math.random()*2.0).toFixed(2)+'s');
        flake.style.setProperty('--delay',(-Math.random()*2.4).toFixed(2)+'s');
        flake.style.setProperty('--drift',(-70+Math.random()*140).toFixed(1)+'px');
        layer.appendChild(flake);
      }
    }
    layer.appendChild(message);
    document.body.appendChild(layer);
    playBell();
    let autoTimer = null, removeTimer = null, ending = false;
    const session = { finish: function (skipped, immediate) {
      if (immediate) {
        clearTimeout(autoTimer); clearTimeout(removeTimer); stopBell();
        layer.remove(); if (activeCelebration === session) activeCelebration = null;
        return;
      }
      if (ending) return;
      ending = true;
      clearTimeout(autoTimer);
      stopBell();
      skip.disabled = true;
      layer.classList.add('xmas-exiting');
      if (skipped) layer.classList.add('xmas-skipped');
      const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (skipped ? 300 : 700);
      removeTimer = window.setTimeout(function () {
        layer.remove();
        if (activeCelebration === session) activeCelebration = null;
      },delay);
    }};
    activeCelebration = session;
    skip.addEventListener('click',function (event) { event.preventDefault(); event.stopPropagation(); session.finish(true,false); });
    autoTimer = window.setTimeout(function () { session.finish(false,false); },5300);
  }
  showMealCelebration = function () {
    if (isChristmas()) showChristmasCelebration();
    else { if (activeCelebration) activeCelebration.finish(true,true); bellArmed=false; normalCelebration(); }
  };
})();