const viewer = document.getElementById('viewer');
const caption = document.getElementById('viewer-label');
const container = viewer.querySelector('.viewer-image');
const zoom = document.getElementById('zoom');

function setNatural(natural) {
  container.classList.toggle('natural', natural);
  zoom.textContent = natural ? 'Вписать слайд' : 'Масштаб 100%';
  container.scrollTo(0, 0);
}

if (typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('.slide-open')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = new Image();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      caption.textContent = link.dataset.title;
      container.replaceChildren(image);
      setNatural(false);
      viewer.showModal();
    });
  }
  document.getElementById('close').addEventListener('click', () => viewer.close());
  zoom.addEventListener('click', () => setNatural(!container.classList.contains('natural')));
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => container.replaceChildren());
}

for (const deck of document.querySelectorAll('.slide-grid')) {
  const slides = [...deck.querySelectorAll('figure')];
  if (!slides.length) continue;
  const stage = document.createElement('div');
  stage.className = 'slide-stage';
  stage.append(...slides);
  const controls = document.createElement('div');
  controls.className = 'slide-controls';
  controls.innerHTML = '<button type="button" aria-label="Предыдущий слайд">‹</button><button type="button" aria-label="Следующий слайд">›</button>';
  const [prev, next] = controls.children;
  const status = document.createElement('p');
  status.className = 'slide-count';
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  stage.append(controls);
  deck.append(stage, status);
  deck.classList.add('player');
  let current = 0;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      let offset = (i - current + slides.length) % slides.length;
      if (offset > slides.length / 2) offset -= slides.length;
      slide.dataset.offset = String(Math.max(-2, Math.min(2, offset)));
      slide.inert = offset !== 0;
      slide.setAttribute('aria-hidden', String(offset !== 0));
      if (Math.abs(offset) <= 1) slide.querySelector('img').loading = 'eager';
    });
    status.textContent = 'Слайд ' + (current + 1) + ' из ' + slides.length;
  }

  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  deck.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const button = event.key === 'ArrowLeft' ? prev : next;
    button.focus({preventScroll: true});
    button.click();
  });

  let startTouch;
  let suppressClickUntil = 0;
  stage.addEventListener('touchstart', event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!startTouch) return;
    const dx = event.changedTouches[0].clientX - startTouch.clientX;
    const dy = event.changedTouches[0].clientY - startTouch.clientY;
    startTouch = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    suppressClickUntil = performance.now() + 400;
    show(current + (dx < 0 ? 1 : -1));
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { startTouch = null; });
  stage.addEventListener('click', event => {
    if (event.detail && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  show(0);
}
