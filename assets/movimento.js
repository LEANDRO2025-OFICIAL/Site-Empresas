/* O tempo da montagem vem da posição dos quatro passos, inclusive na volta.
   Web Animations permite pausar e buscar cada quadro sem escrever CSS no HTML. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const short = matchMedia('(max-height: 519px)');
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const cover = document.querySelector('.ilustracao');
  const stage = document.querySelector('.palco');
  const steps = [...document.querySelectorAll('.step')];
  const scene = stage.querySelector('.conjunto');
  const tracks = [];
  const intro = [];
  let active, pending = false;

  function track(el, frames, start, end, easing = 'ease-in-out') {
    const animation = el.animate(frames, {duration: 1000, fill: 'both', easing});
    animation.pause();
    tracks.push({animation, start, end});
  }

  function openProposal() {
    const enter = (selector, frames, duration, delay = 0) => {
      intro.push(cover.querySelector(selector).animate(frames, {
        duration, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.18,1)'
      }));
    };
    enter('.conjunto', [{transform:'translateY(65px) rotate(12deg)'}, {transform:'none'}], 1100);
    enter('.documento', [{transform:'translateY(232px)'}, {transform:'translateY(-12px)'}, {transform:'none'}], 1200, 100);
    enter('.total', [{transform:'scale(.6)',opacity:0}, {transform:'scale(1.09)',opacity:1}, {transform:'none'}], 480, 850);
    track(cover.querySelector('.proposta'), [
      {transform:'rotate(-9deg)'}, {transform:'translateY(14%) rotate(5deg)'}
    ], -1, 0);
  }

  function assemble() {
    const layer = id => {
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#' + id);
      use.classList.add(id);
      scene.append(use);
      return use;
    };
    const flap = layer('tampa');
    const seal = layer('lacre');
    track(scene, [
      {transform:'rotate(8deg) scale(.86)', offset:0},
      {transform:'rotate(-3deg) scale(1.04)', offset:.42},
      {transform:'rotate(0deg) scale(1)', offset:.62},
      {transform:'translateY(-110px) scale(1)', offset:.84},
      {transform:'translateY(-110px) scale(1.08)', offset:.94},
      {transform:'translateY(-110px) scale(1.02)', offset:1}
    ], 0, .96, 'linear');
    scene.querySelectorAll('.linhas g').forEach((row, i) => {
      track(row, [{transform:'translateX(-20px)',opacity:0}, {transform:'none',opacity:1}],
        .04 + i * .076, .13 + i * .076);
    });
    track(scene.querySelector('.total'), [
      {transform:'scaleX(.05)', opacity:0}, {transform:'scaleX(1.12)', opacity:1}, {transform:'none',opacity:1}
    ], .34, .47);
    track(scene.querySelector('.documento'), [
      {transform:'translateY(-22px)'}, {transform:'translateY(272px)'}
    ], .52, .73);
    track(scene.querySelector('.verso'), [{transform:'scaleY(1)'}, {transform:'scaleY(0)'}], .73, .79);
    track(flap, [{transform:'scaleY(0)'}, {transform:'scaleY(-1)'}], .79, .875);
    track(seal, [
      {transform:'scale(1.9)',opacity:0}, {transform:'scale(.92)',opacity:1}, {transform:'none',opacity:1}
    ], .87, .96);
  }

  function position() {
    const height = window.innerHeight;
    const marker = height * .35;
    const index = sections.findIndex(section => {
      const rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    if (active !== index) {
      links.forEach((a, i) => {
        if (i === index) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      active = index;
    }
    if (!tracks.length) return;
    const first = steps[0].getBoundingClientRect();
    const last = steps[steps.length - 1].getBoundingClientRect();
    const line = height * (compact.matches ? .72 : .55);
    const distance = line - first.top;
    // O lacre já assentou quando o último passo chega ao centro de leitura.
    const progress = distance / (last.bottom - first.top - last.height / 2);
    const currentStep = Math.floor(distance / (last.bottom - first.top) * steps.length);
    const opening = Math.min(1, window.scrollY / cover.closest('.cover').offsetHeight);
    for (const {animation, start, end} of tracks) {
      const time = start < 0 ? opening : (progress - start) / (end - start);
      const frame = Math.round(Math.max(0, Math.min(1, time)) * 1000);
      if (animation.currentTime !== frame) animation.currentTime = frame;
    }
    steps.forEach((step, i) => step.classList.toggle('passando', currentStep === i));
  }

  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      position();
    });
  }

  function setup() {
    intro.splice(0).forEach(animation => animation.cancel());
    tracks.splice(0).forEach(({animation}) => animation.cancel());
    scene.querySelectorAll('.tampa,.lacre').forEach(el => el.remove());
    steps.forEach(step => step.classList.remove('passando'));
    const enabled = !reduced.matches && typeof scene.animate === 'function';
    root.classList.toggle('mov', enabled);
    if (enabled) {
      openProposal();
      if (!short.matches) assemble();
    }
    position();
  }

  window.addEventListener('scroll', refresh, {passive:true});
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  reduced.addEventListener('change', setup);
  short.addEventListener('change', setup);
  document.fonts.ready.then(refresh);
  setup();
})();
