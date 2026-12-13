import './affirmation.css';
import {closeClip,openClip} from './clip-player.js';
import {makeAIPraise,makePraise,preparePraiseVoice,speakPraise,stopPraise} from './affirmation-voice.js';
import {isWarmVoiceCached,playWarmVoice} from './warm-voice.js';
import {bindReflection, renderReflection} from './respect.js';

const duration = 180;
const examples = [
  '약속 장소에 10분 일찍 도착해요',
  '친구의 이야기를 끊지 않고 들어요',
  '처음 가는 동네에서도 길을 잘 찾아요',
  '비 오는 날에도 집에서 스트레칭해요',
  '사진 찍을 때 좋은 빛을 잘 찾아요',
];
// Transcript for the bundled example recording.
const demoPraise = `김치볶음밥을 정말 맛있게 만들 수 있는 걸 보면, 익숙한 재료의 맛을 살려 한 끼를 완성하는 솜씨가 근사해요.

친구 이야기를 끊지 않고 끝까지 듣는 데서 상대가 자기 속도로 이야기할 수 있게 여유를 주는 다정함이 느껴져요.

김치볶음밥을 정말 맛있게 만들 수 있는 당신을 존경합니다.`;
const writingTip = `<div class="affirmation-example">
  <strong>구체적으로 쓸수록 좋아요.</strong>
  <p>“요리를 잘한다” <span aria-hidden="true">→</span> <span class="affirmation-sr">예를 들면 </span>“김치볶음밥을 정말 맛있게 만들 수 있다.”</p>
</div>`;
const source = {
  videoId: 'kLizfh-5vuE',
  startSeconds: 4833,
  endSeconds: 4881,
  lectureTitle: '김주환 교수의 존중 강의 · 강점 발견 인터뷰',
};

function playExample({signal,onStart}) {
  const audio = new Audio(import.meta.env.BASE_URL+'audio/affirmation-example.mp3');
  let abort;
  return new Promise((resolve,reject)=>{
    abort = ()=>reject(signal.reason);
    signal.addEventListener('abort',abort,{once:true});
    audio.onplaying = onStart;
    audio.onended = resolve;
    audio.onerror = ()=>reject(Error('예시 음성을 불러오지 못했어요.'));
    audio.play().catch(reject);
  }).finally(()=>{
    signal.removeEventListener('abort',abort);
    audio.pause();
    audio.onplaying = audio.onended = audio.onerror = null;
  });
}

export function renderAffirmation() {
  return `<section class="affirmation">
    <div class="affirmation-intro lecture-scene">
      <span class="eyebrow">김주환 교수의 강점 발견 인터뷰에서</span>
      <h1>자기긍정 훈련</h1>
      <p>고민을 꺼내기 전에,<br>내가 가진 좋은 점부터 살펴봐요.</p>
    </div>
    <figure class="affirmation-listener" hidden>
      <img src="${import.meta.env.BASE_URL}art/affirmation-listener.webp" loading="lazy" width="960" height="1200"
        alt="눈을 맞추며 부드럽게 미소 짓는 사람의 삽화">
    </figure>
    <div class="affirmation-work">
      <a class="affirmation-skip" href="#ask">건너뛰고 고민 살펴보기 →</a>
      <p id="affirmation-status" class="hint" role="status"></p>
      <section id="affirmation-ready">
        <div class="affirmation-time" aria-hidden="true">03<span>:</span>00</div>
        <h2>당신은 무엇을 잘하나요?</h2>
        <p>3분 동안 내가 잘하는 일을 다섯 가지 적어 보세요. 내가 쓴 장점을 다른 목소리로 다시 들어볼 수 있어요.</p>
        ${writingTip}
        <button type="button" id="affirmation-start">3분 시작하기 →</button>
        <a class="together-direct" href="#together">주변 사람의 강점 찾기 →</a>
      </section>
      <form id="affirmation-form" hidden autocomplete="off">
        <h2>당신은 무엇을 잘하나요?</h2>
        <div class="affirmation-clock">
          <span>남은 시간</span>
          <time role="timer" id="affirmation-clock">03:00</time>
        </div>
        <progress id="affirmation-progress" max="${duration}" value="${duration}" aria-label="남은 시간"></progress>
        ${writingTip}
        <div class="affirmation-fields">
          ${examples.map((example,index)=>`<div class="affirmation-field">
            <label for="strength-${index}"><span class="affirmation-sr">장점 </span>${index+1}</label>
            <input id="strength-${index}" type="text" maxlength="100" placeholder="예: ${example}" enterkeyhint="${index===examples.length-1?'done':'next'}">
          </div>`).join('')}
        </div>
        <p id="affirmation-count" class="hint">0 / 5가지</p>
        <p id="affirmation-empty-tip" class="hint">비워 두고 누르면 예시 음성을 바로 들을 수 있어요.</p>
        <div class="actions">
          <button id="affirmation-finish" type="submit">존중 고백 훈련하기</button>
          <button id="affirmation-reset" type="button" class="quiet" hidden>다시 시작하기</button>
        </div>
      </form>
      <section id="affirmation-result" hidden aria-labelledby="affirmation-result-title">
        <div class="eyebrow" id="affirmation-result-kind">존중 고백 훈련</div>
        <h2 id="affirmation-result-title" tabindex="-1">내 장점을 다시 듣는 시간</h2>
        <p id="affirmation-guidance">편하게 마주 보고, 내가 적은 좋은 점을 천천히 들어보세요.</p>
        <div class="actions affirmation-audio">
          <button type="button" id="affirmation-play" aria-describedby="affirmation-guidance">
            <span class="affirmation-play-icon" aria-hidden="true">▶</span>
            <span id="affirmation-play-label">눌러주세요</span>
          </button>
          <button type="button" id="affirmation-stop" class="quiet" hidden>그만 듣기</button>
          <button type="button" id="affirmation-device-voice" class="quiet" hidden>기기 음성으로 듣기</button>
        </div>
        <div id="affirmation-audio-status"></div>
        <p id="affirmation-download-note" class="hint">첫 재생 때 음성 파일 약 160MB를 내려받아요.</p>
        <details id="affirmation-transcript">
          <summary>존중 고백을 글로 보기</summary>
          <p id="affirmation-praise"></p>
        </details>
        <button type="button" id="affirmation-example-write" class="quiet affirmation-next" hidden>내 장점 적기</button>
        <button id="affirmation-reflect" type="button" class="affirmation-next">훈련 돌아보기 ↓</button>
        <a class="together-direct" href="#ask">바로 고민 살펴보기 →</a>
      </section>
      <p class="hint affirmation-privacy">적은 장점은 이 화면에서만 사용돼요.</p>
    </div>
    ${renderReflection()}
    <div class="affirmation-source">
      <p>김주환 교수의 존중 강의에서 소개한 ‘강점 발견 인터뷰’를 물어볼어른의 3분 연습으로 만들었어요.</p>
      <div class="actions">
        <button type="button" class="quiet" id="affirmation-source-play">강의에서 듣기 · 1:20:33</button>
        <a href="https://www.youtube.com/watch?v=${source.videoId}&amp;t=${source.startSeconds}s" target="_blank" rel="noreferrer">원본 영상 ↗</a>
      </div>
      <div id="affirmation-source-player"></div>
    </div>
  </section>`;
}

export function bindAffirmation(view) {
  const element = id=>view.querySelector('#'+id);
  const form = element('affirmation-form');
  const ready = element('affirmation-ready');
  const fields = Array.from(form.querySelectorAll('input'));
  const finish = element('affirmation-finish');
  const reset = element('affirmation-reset');
  const clock = element('affirmation-clock');
  const progress = element('affirmation-progress');
  const count = element('affirmation-count');
  const emptyTip = element('affirmation-empty-tip');
  const status = element('affirmation-status');
  const play = element('affirmation-play');
  const playLabel = element('affirmation-play-label');
  const stop = element('affirmation-stop');
  const deviceVoice = element('affirmation-device-voice');
  const praiseText = element('affirmation-praise');
  const downloadNote = element('affirmation-download-note');
  const transcript = element('affirmation-transcript');
  const result = element('affirmation-result');
  const resultKind = element('affirmation-result-kind');
  const resultTitle = element('affirmation-result-title');
  const guidance = element('affirmation-guidance');
  const exampleWrite = element('affirmation-example-write');
  const sourcePlayer = element('affirmation-source-player');
  const section = view.querySelector('.affirmation');
  const intro = section.querySelector('.affirmation-intro');
  const skip = section.querySelector('.affirmation-skip');
  const portrait = section.querySelector('.affirmation-listener');
  const refine = new AbortController();
  let playback;
  let exampleMode = false;
  let deadline = 0;
  let timer;
  let draft = [];
  let reviewed = false;
  const reflection = bindReflection(view, () => {
    endPlayback();
    status.textContent = '';
  });

  preparePraiseVoice();

  const strengths = ()=>draft.map(value=>value.trim()).filter(Boolean);
  const updateCount = ()=>{
    const entered = strengths().length;
    count.textContent = entered+' / '+fields.length+'가지';
    emptyTip.hidden = entered>0;
    finish.disabled = Boolean(deadline)&&entered>0&&entered<fields.length;
  };

  function tick() {
    if (!deadline) return;
    const remaining = Math.max(0,Math.ceil((deadline-Date.now())/1000));
    clock.textContent = String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
    progress.value = remaining;
    if (remaining>0) return;
    deadline = 0;
    clearInterval(timer);
    fields.forEach((field,index)=>{
      field.value = draft[index];
      field.readOnly = true;
    });
    reset.hidden = false;
    updateCount();
    status.textContent = strengths().length
      ? '3분이 지났어요. 지금까지 적은 장점을 다시 들어 보세요.'
      : '3분이 지났어요. 예시 음성을 듣거나 다시 시작할 수 있어요.';
  }

  function showResult(show) {
    section.classList.toggle('is-listening',show);
    intro.hidden = skip.hidden = show;
    portrait.hidden = result.hidden = !show;
    form.hidden = show;
    if (show) element('affirmation-audio-status').append(status);
    else ready.before(status);
  }

  function start() {
    endPlayback();
    closeClip();
    reflection.reset();
    reviewed = false;
    ready.hidden = true;
    showResult(false);
    reset.hidden = true;
    status.textContent = '';
    form.reset();
    draft = fields.map(()=> '');
    fields.forEach(field=>field.readOnly=false);
    deadline = Date.now()+duration*1000;
    updateCount();
    tick();
    clearInterval(timer);
    timer = setInterval(tick,250);
    fields[0].focus();
  }

  function setPlaying(playing) {
    stop.hidden = !playing;
    play.disabled = playing;
    deviceVoice.disabled = playing;
    if (!playing) portrait.classList.remove('is-speaking');
  }

  function endPlayback() {
    playback?.abort();
    playback = undefined;
    stopPraise();
    setPlaying(false);
  }

  element('affirmation-start').onclick = start;
  element('affirmation-reflect').onclick = () => {
    endPlayback();
    closeClip();
    status.textContent = '';
    reviewed = true;
    reflection.focus();
  };
  reset.onclick = start;
  exampleWrite.onclick = start;
  form.oninput = ()=>{
    tick();
    if (!deadline) return;
    draft = fields.map(field=>field.value);
    updateCount();
  };
  form.onkeydown = event=>{
    const index = fields.indexOf(event.target);
    if (event.key!=='Enter'||event.isComposing||!deadline||index<0||index>=fields.length-1) return;
    event.preventDefault();
    fields[index+1].focus();
  };
  form.onsubmit = async event=>{
    event.preventDefault();
    tick();
    const entered = strengths();
    if (deadline&&entered.length>0&&entered.length<fields.length) return;
    clearInterval(timer);
    deadline = 0;
    exampleMode = entered.length===0;
    closeClip();
    reflection.show(exampleMode);
    exampleWrite.hidden = !exampleMode;
    downloadNote.hidden = exampleMode;
    transcript.open = false;
    playLabel.textContent = '눌러주세요';
    resultKind.textContent = exampleMode ? '존중 고백 훈련 · 예시' : '존중 고백 훈련';
    resultTitle.textContent = exampleMode ? '예시로 들어보는 존중 고백' : '내 장점을 다시 듣는 시간';
    guidance.textContent = exampleMode ? '예시 장점을 바탕으로 만든 존중 고백이에요.' : '내가 적은 장점을 바탕으로 만든 연습용 음성이에요. 편하게 눈을 맞추고 들어보세요.';
    status.textContent = '';
    praiseText.textContent = exampleMode ? demoPraise : makePraise(entered);
    showResult(true);
    window.scrollTo(0,0);
    resultTitle.focus({preventScroll:true});
    if (exampleMode) {
      void playPraise();
      return;
    }
    void isWarmVoiceCached().then(cached=>{
      if (cached) downloadNote.hidden = true;
    }).catch(()=>{});
    const aiPraise = await makeAIPraise(entered,{signal:refine.signal});
    if (aiPraise&&!refine.signal.aborted) praiseText.textContent = aiPraise;
  };
  function finishListening() {
    playLabel.textContent = '다시 눌러주세요';
    status.textContent = exampleMode ? '예시를 다 들었어요.' : '존중 고백을 다 들었어요.';
    // Keep the reader's place if they have already moved on to the text or the next activity.
    if (!reviewed && !transcript.open && !document.hidden && play.getBoundingClientRect().bottom > 0) {
      reflection.focus();
    }
    reviewed = true;
  }
  async function playPraise() {
    if (!exampleMode) refine.abort();
    closeClip();
    deviceVoice.hidden = true;
    setPlaying(true);
    status.textContent = exampleMode ? '예시 음성을 불러오고 있어요.' : '한국어 음성을 준비하고 있어요.';
    const current = new AbortController();
    playback = current;
    const update = message=>{
      if (playback===current) status.textContent = message;
    };
    const playOptions = {
      signal:current.signal,
      onStatus:update,
      onStart:()=>{
        if (playback!==current) return;
        portrait.classList.add('is-speaking');
        downloadNote.hidden = true;
        update(exampleMode ? '예시 음성을 들려드리고 있어요.' : '존중 고백을 들려드리고 있어요.');
      },
    };
    try {
      if (exampleMode) await playExample(playOptions);
      else await playWarmVoice(praiseText.textContent,playOptions);
      if (playback===current) finishListening();
    } catch {
      if (playback!==current) return;
      deviceVoice.hidden = false;
      transcript.open = true;
      update(exampleMode
        ? '예시 음성을 재생하지 못했어요. 다시 눌러 보거나 글로 볼 수 있어요.'
        : '따뜻한 음성을 불러오지 못했어요. 기기의 음성으로 듣거나 글로 볼 수 있어요.');
    } finally {
      if (playback===current) {
        playback = undefined;
        setPlaying(false);
      }
    }
  }
  play.onclick = playPraise;
  deviceVoice.onclick = ()=>{
    closeClip();
    const available = speakPraise(praiseText.textContent,{
      onStart:()=>{
        portrait.classList.add('is-speaking');
        status.textContent='기기의 한국어 음성으로 들려드리고 있어요.';
      },
      onEnd:()=>{setPlaying(false);finishListening();},
      onError:()=>{setPlaying(false);status.textContent='소리를 재생하지 못했어요. 다시 누르거나 화면에서 읽어 보세요.';},
    });
    setPlaying(available);
    status.textContent = available
      ? '한국어 음성을 준비하고 있어요.'
      : '이 브라우저에서 기기의 한국어 음성을 찾지 못했어요. 존중 고백을 글로 읽을 수 있어요.';
  };
  stop.onclick = ()=>{
    endPlayback();
    status.textContent = '음성을 멈췄어요.';
    play.focus();
  };
  element('affirmation-source-play').onclick = ()=>{
    endPlayback();
    status.textContent = '';
    openClip(source,sourcePlayer);
  };
  document.addEventListener('visibilitychange',tick);
  return ()=>{
    clearInterval(timer);
    refine.abort();
    endPlayback();
    document.removeEventListener('visibilitychange',tick);
  };
}
