// Keep the contents in sync on long chapters, including a short last section.
const chapterLinks = [...document.querySelectorAll('.research-article .blog-contents a')];
const headings = chapterLinks.map(link => document.querySelector(link.hash));
let activeChapter, pendingFrame;
function highlightChapter() {
  pendingFrame = null;
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? headings.length - 1 :
    Math.max(0, headings.findLastIndex(heading => heading.getBoundingClientRect().top <= innerHeight * .28));
  if (index === activeChapter) return;
  chapterLinks[activeChapter]?.removeAttribute('aria-current');
  chapterLinks[index].setAttribute('aria-current','location');
  activeChapter = index;
}
function scheduleHighlight() {
  pendingFrame ??= requestAnimationFrame(highlightChapter);
}
const compactNote = matchMedia('(max-width:54rem)');
compactNote.addEventListener('change', event => {
  document.querySelector('.research-article .blog-contents details').open = !event.matches;
  scheduleHighlight();
});
addEventListener('scroll', scheduleHighlight, {passive:true});
addEventListener('resize', scheduleHighlight);
highlightChapter();
