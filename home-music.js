// The web copy has a 2.4s fade-in and is already attenuated by 20 dB.
// This keeps the level low even on phones with hardware-only volume control.
let pausedByListener = false;

export function bindHomeMusic(hero) {
  const page = hero.ownerDocument;
  const song = hero.querySelector('audio');
  const button = hero.querySelector('.hero-music');
  const action = button.querySelector('.music-action');
  const events = new AbortController();
  const options = {signal: events.signal};
  let attempt = 0;
  let blocked = false;

  function display(label) {
    action.textContent = label;
    button.setAttribute('aria-label', 'god 〈길〉 ' + label);
    button.classList.toggle('is-playing', !song.paused);
  }

  async function play() {
    if (page.hidden || pausedByListener || !song.paused) return;
    const token = ++attempt;
    blocked = false;
    try {
      await song.play();
    } catch (error) {
      if (token !== attempt) return;
      blocked = error.name === 'NotAllowedError';
      display(blocked ? '재생' : '다시 시도');
    }
  }

  function pause() {
    ++attempt;
    song.pause();
    display('재생');
  }

  song.addEventListener('play', () => display('일시정지'), options);
  song.addEventListener('pause', () => display('재생'), options);
  button.addEventListener('click', () => {
    pausedByListener = !song.paused;
    if (pausedByListener) pause();
    else play();
  }, options);
  // Browsers may require a gesture before allowing audible autoplay.
  hero.addEventListener('click', event => {
    if (blocked && !event.target.closest('button, a')) play();
  }, options);
  page.addEventListener('visibilitychange', () => {
    if (page.hidden) pause();
    else if (!blocked) play();
  }, options);
  page.defaultView.addEventListener('pagehide', pause, options);
  page.defaultView.addEventListener('pageshow', event => {
    if (event.persisted && !blocked) play();
  }, options);
  play();

  return () => {
    events.abort();
    pause();
    song.removeAttribute('src');
    song.load();
  };
}
