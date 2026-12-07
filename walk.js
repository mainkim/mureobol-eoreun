let frame = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function paintWalk() {
  frame = 0;
  for (const chapter of document.querySelectorAll('.walk-chapter')) {
    const box = chapter.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    const progress = reduced.matches ? .33 : Math.max(.06, Math.min(.94, .28 - box.top / innerHeight * .68));
    chapter.style.setProperty('--travel', (progress * 56) + '%');
  }
}
export function refreshWalk() {
  if (!frame) frame = requestAnimationFrame(paintWalk);
}
window.addEventListener('scroll', refreshWalk, {passive:true});
window.addEventListener('resize', refreshWalk);
reduced.addEventListener('change', refreshWalk);
