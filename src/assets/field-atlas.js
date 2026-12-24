(() => {
  'use strict';
  const atlas = document.querySelector('.field-atlas');
  if (!atlas) return;
  const orbit = atlas.querySelector('.atlas-orbit');
  const hub = orbit.querySelector('.atlas-core');
  const preview = hub.querySelector('.atlas-preview');
  const links = [...orbit.querySelectorAll('.atlas-field')];
  const spokes = orbit.querySelectorAll('.atlas-lines path');
  let active = null;

  function highlight(field) {
    if (field === active) return;
    active = field;
    links.forEach((link,i) => {
      link.classList.toggle('selected', link === field);
      spokes[i].classList.toggle('selected', link === field);
    });
    hub.classList.toggle('previewing', !!field);
    preview.textContent = field ? field.querySelector('.atlas-task').textContent : '';
  }

  // Each photograph links to a featured task or its field in the directory.
  links.forEach(link => {
    link.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') highlight(link); });
    link.addEventListener('focus', () => highlight(link));
    link.addEventListener('pointerleave', () => highlight(links.find(a=>a.matches(':focus-visible'))));
    link.addEventListener('blur', () => highlight(null));
  });
})();
