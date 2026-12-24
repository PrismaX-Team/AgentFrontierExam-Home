// Reuse the full-resolution inline renders, including in the portable build.
// Without dialog support, each link opens the PNG directly.
const viewer = document.querySelector('.report-viewer');
if (viewer?.showModal) {
  const figures = [...document.querySelectorAll('[data-report-figure]')];
  const canvas = viewer.querySelector('.view-canvas');
  const caption = viewer.querySelector('#view-caption');
  const zoom = viewer.querySelector('[data-view="zoom"]');
  const previous = viewer.querySelector('[data-view="previous"]');
  const next = viewer.querySelector('[data-view="next"]');
  previous.hidden = next.hidden = figures.length < 2;
  let active = 0;

  function showFigure(index) {
    active = (index + figures.length) % figures.length;
    const link = figures[active];
    const image = link.querySelector('img').cloneNode();
    image.loading = 'eager';
    caption.textContent = link.dataset.reportFigure;
    canvas.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed','false');
    canvas.replaceChildren(image);
    canvas.scrollTo(0,0);
  }

  function toggleZoom(event) {
    const image = canvas.querySelector('img');
    if (!image.naturalWidth) return;
    const rect = image.getBoundingClientRect();
    // Centre the part the reader selected, accounting for object-fit: contain.
    const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const x = event ? .5 + (event.clientX - rect.left - rect.width/2)/(scale*image.naturalWidth) : .5;
    const y = event ? .5 + (event.clientY - rect.top - rect.height/2)/(scale*image.naturalHeight) : .5;
    const enlarged = canvas.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed',String(enlarged));
    if (enlarged) {
      canvas.scrollTo(image.offsetWidth*x - canvas.clientWidth/2, image.offsetHeight*y - canvas.clientHeight/2);
    }
  }

  figures.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showFigure(i);
    viewer.showModal();
  }));
  previous.onclick = () => showFigure(active - 1);
  next.onclick = () => showFigure(active + 1);
  viewer.querySelector('[data-view="close"]').onclick = () => viewer.close();
  zoom.onclick = () => toggleZoom();
  canvas.addEventListener('click', event => {
    if (event.target.matches('img')) toggleZoom(event);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (figures.length < 2 || canvas.classList.contains('is-zoomed')) return;
    if (event.key === 'ArrowLeft') showFigure(active - 1);
    if (event.key === 'ArrowRight') showFigure(active + 1);
  });
}
