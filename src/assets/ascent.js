(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flags = [...document.querySelectorAll('.ascent-flag')];
  const reel = document.querySelector('.ascent-reel');

  // The flags have their own clock. Inspecting a peak never moves the strip.
  let current = 0;
  let flagTimer;
  function scheduleFlag() {
    clearTimeout(flagTimer);
    if (document.hidden || reduced.matches || flags.length < 2) return;
    flagTimer = setTimeout(() => {
      const inspecting = flags.some(flag => flag.matches(':focus-visible') ||
        (matchMedia('(hover:hover)').matches && flag.matches(':hover')));
      if (inspecting) scheduleFlag();
      else light((current + 1) % flags.length);
    }, 3400);
  }
  function light(index) {
    current = index;
    flags.forEach((flag, i) => flag.setAttribute('aria-pressed', String(i === index)));
    scheduleFlag();
  }
  flags.forEach((flag, i) => {
    flag.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') light(i);
    });
    flag.addEventListener('focus', () => light(i));
    flag.addEventListener('click', () => light(i));
  });
  scheduleFlag();
  document.addEventListener('visibilitychange', scheduleFlag);
  reduced.addEventListener('change', scheduleFlag);
  if (!reel) return;

  const track = reel.querySelector('.ascent-track');
  const slides = [...track.children];
  if (track.scrollWidth <= reel.clientWidth) return;
  reel.classList.add('is-looping');
  for (const slide of slides) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.tabIndex = -1;
    track.append(copy);
  }

  // One full set spans exactly half the doubled track, including the last gap.
  const pixelsPerSecond = 24;
  const scroll = track.animate([
    {transform: 'translateX(0)'}, {transform: 'translateX(-50%)'}
  ], {duration: 1, iterations: Infinity});
  scroll.pause();
  let duration = 0;
  let hovered = false;
  let focused = false;
  let visible = false;
  let drag = null;
  let moved = false;

  function updatePlayback() {
    const running = !reduced.matches && visible && !document.hidden && !hovered && !focused && !drag;
    if (running) scroll.play();
    else scroll.pause();
    reel.classList.toggle('is-running', running);
  }
  function seek(time) {
    scroll.currentTime = ((time % duration) + duration) % duration;
  }
  function measure() {
    const width = track.getBoundingClientRect().width / 2;
    if (!width) return;
    const progress = duration ? scroll.currentTime / duration : -reel.clientWidth * .047 / width;
    duration = width / pixelsPerSecond * 1000;
    scroll.effect.updateTiming({duration});
    seek(progress * duration);
  }
  measure();
  new ResizeObserver(measure).observe(reel);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(reel);
  document.addEventListener('visibilitychange', updatePlayback);
  reduced.addEventListener('change', updatePlayback);

  reel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      hovered = true;
      updatePlayback();
    }
  });
  reel.addEventListener('pointerleave', () => {
    hovered = false;
    updatePlayback();
  });
  reel.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    moved = false;
    drag = {id: event.pointerId, x: event.clientX, time: scroll.currentTime};
    // Capture on the link so a stationary press keeps native link activation.
    (event.target.closest('a') ?? reel).setPointerCapture(event.pointerId);
    updatePlayback();
  });
  reel.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = drag.x - event.clientX;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) reel.classList.add('is-dragging');
    moved = true;
    seek(drag.time + 1000 * dx / pixelsPerSecond);
  });
  reel.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    reel.classList.remove('is-dragging');
    updatePlayback();
  });
  reel.addEventListener('click', event => {
    if (event.detail && moved) event.preventDefault();
  }, true);
  // Keyboard users visit each task once, even while its visual copy is on screen.
  reel.addEventListener('focusin', event => {
    const index = slides.indexOf(event.target);
    if (index < 0 || !event.target.matches(':focus-visible')) return;
    focused = true;
    updatePlayback();
    const link = event.target.getBoundingClientRect();
    const frame = reel.getBoundingClientRect();
    if (link.left < frame.left || link.right > frame.right) {
      seek(Math.max(0, index - .5) * duration / slides.length);
    }
  });
  reel.addEventListener('focusout', () => {
    focused = false;
    updatePlayback();
  });
  reel.addEventListener('keydown', event => {
    if (event.altKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = [...track.children].indexOf(event.target) % slides.length;
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    slides[(index + direction + slides.length) % slides.length].focus({preventScroll:true});
  });
})();
