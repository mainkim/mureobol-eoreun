import './affirmation.css';
import {closeClip,openClip} from './clip-player.js';
import {makeAIPraise,makePraise,preparePraiseVoice,speakPraise,stopPraise} from './affirmation-voice.js';
import {isWarmVoiceCached,playWarmVoice} from './warm-voice.js';
import {bindReflection, renderReflection} from './respect.js';

import {excerpts} from './strength-guide.js';
import {clipTime} from './clip-policy.js';
import {createInterview,prompts} from './interview.js';
import hostURL from './interview-teacher.webp';
import listenerURL from './interview-listener.webp';
import nodURL from './interview-nod.mp4';

// Transcript for the bundled example recording.
const demoPraise = `김치볶음밥을 정말 맛있게 만들 수 있는 걸 보면, 익숙한 재료의 맛을 살려 한 끼를 완성하는 솜씨가 근사해요.

친구 이야기를 끊지 않고 끝까지 듣는 데서 상대가 자기 속도로 이야기할 수 있게 여유를 주는 다정함이 느껴져요.

김치볶음밥을 정말 맛있게 만들 수 있는 당신을 존경합니다.`;
const writingTip = `<div class="affirmation-example">
  <strong>구체적으로 쓸수록 좋아요.</strong>
  <p>“요리를 잘한다” <span aria-hidden="true">→</span> <span class="affirmation-sr">예를 들면 </span>“김치볶음밥을 정말 맛있게 만들 수 있다.”</p>
</div>`;
const source = excerpts.task;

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
    <figure class="interviewer">
      <img src="${hostURL}" width="864" height="1152" fetchpriority="high"
        alt="수첩과 펜을 앞에 두고 눈을 맞추는 인터뷰 진행자">
      <video muted playsinline disablepictureinpicture disableremoteplayback aria-hidden="true" preload="none" src="${nodURL}"></video>
      <figcaption>
        <span>자기긍정 훈련</span>
        <h1>강점 발견 인터뷰</h1>
      </figcaption>
    </figure>
    <figure class="affirmation-listener" hidden>
      <img src="${listenerURL}" loading="lazy" width="864" height="1152"
        alt="아이보리색 재킷을 입고 정면을 바라보며 미소 짓는 존중 고백 진행자">
    </figure>
    <div class="affirmation-work">
      <a class="affirmation-skip" href="#ask">건너뛰고 고민 살펴보기 →</a>
      <p id="affirmation-status" class="hint" role="status"></p>
      <section id="affirmation-ready">
        <div class="interview-meta"><span class="time-icon" aria-hidden="true"></span>3분 <span>·</span> 질문 5개</div>
        <h2>${prompts[0][0]}</h2>
        <p>늘 하던 일이라 대수롭지 않게 넘긴 일도 좋아요. 그때 내가 뭘 잘했는지 다섯 가지 적어 보세요. 적은 이야기를 목소리로 다시 들려드릴게요.</p>
        <a id="interview-why" href="#prepare/why">왜 강점을 떠올릴까요? 책과 강의로 보기 →</a>
        ${writingTip}
        <button type="button" id="affirmation-start">3분 시작하기 →</button>
        <a class="together-direct" href="#together">주변 사람의 강점 찾기 →</a>
      </section>
      <form id="affirmation-form" hidden autocomplete="off">
        <div id="interview-turn">
          <div class="interview-meter">
            <span id="interview-step"></span>
            <div class="interview-steps" aria-hidden="true">${prompts.map(()=>'<i></i>').join('')}</div>
            <span class="interview-meta"><span class="time-icon" aria-hidden="true"></span><time role="timer" aria-label="남은 시간" id="affirmation-clock">03:00</time></span>
          </div>
          <div id="interview-previous" hidden>
            <p dir="auto"></p>
            <button type="button" class="interview-text" aria-label="이전 답 수정하기">수정</button>
          </div>
          <h2 id="interview-question" aria-live="polite" aria-atomic="true"></h2>
          <p class="hint" id="interview-tip"></p>
          <textarea id="interview-answer" rows="2" maxlength="100" aria-labelledby="interview-question"
            aria-describedby="interview-tip" enterkeyhint="next" dir="auto"></textarea>
          <div class="interview-controls">
            <button id="interview-cancel" type="button" class="interview-text" hidden>수정 취소</button>
            <button type="submit" id="interview-next" disabled>답하기 →</button>
          </div>
        </div>
        <div id="interview-review" hidden>
          <div class="eyebrow" id="interview-overline"></div>
          <h2 id="interview-title" tabindex="-1"></h2>
          <ol id="interview-notes"></ol>
        </div>
        <div id="interview-finish">
          <p id="affirmation-empty-tip" class="hint">비워 두고 누르면 예시 음성을 바로 들을 수 있어요.</p>
          <button id="affirmation-finish" type="button">존중 고백 훈련하기</button>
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
      <p>김주환 교수의 존중 강의에서는 두 사람이 짝을 이뤄 서로의 강점을 받아 적고 소개해요. 물어볼어른에서는 혼자서도 해 볼 수 있게 3분 동안 답을 적고 연습용 음성으로 다시 듣도록 구성했어요.</p>
      <div class="actions">
        <button type="button" class="quiet" id="affirmation-source-play">강의에서 듣기 · ${clipTime(source.startSeconds)}–${clipTime(source.endSeconds)}</button>
        <a href="https://www.youtube.com/watch?v=${source.videoId}&amp;t=${source.startSeconds}s" target="_blank" rel="noreferrer">원본 영상 ↗</a>
      </div>
      <div id="affirmation-source-player"></div>
    </div>
  </section>`;
}

export function bindAffirmation(view, openGuide = false) {
  const element = id=>view.querySelector('#'+id);
  const form = element('affirmation-form');
  const ready = element('affirmation-ready');
  const interviewer = view.querySelector('.interviewer');
  const video = interviewer.querySelector('video');
  const turn = element('interview-turn');
  const summary = element('interview-review');
  const previous = element('interview-previous');
  const steps = Array.from(turn.querySelectorAll('.interview-steps i'));
  const answer = element('interview-answer');
  const next = element('interview-next');
  const cancel = element('interview-cancel');
  const finishArea = element('interview-finish');
  const finish = element('affirmation-finish');
  const reset = element('affirmation-reset');
  const clock = element('affirmation-clock');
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
  const work = section.querySelector('.affirmation-work');
  const skip = section.querySelector('.affirmation-skip');
  const portrait = section.querySelector('.affirmation-listener');
  const refine = new AbortController();
  let playback;
  let exampleMode = false;
  let session;
  let timer;
  let reviewed = false;
  const reflection = bindReflection(view, () => {
    endPlayback();
    status.textContent = '';
  });

  preparePraiseVoice();

  // Play once on entry and after an answer. Never restart mid-gesture while typing.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function still() {
    video.pause();
    video.classList.remove('is-nodding');
  }
  function nod() {
    if (reduceMotion.matches || document.hidden || !video.paused) return;
    video.muted = true;
    video.currentTime = 0;
    video.play().catch(still);
  }
  video.onplaying = () => video.classList.add('is-nodding');
  video.onended = video.onerror = still;
  reduceMotion.addEventListener('change',still);

  const viewport = window.visualViewport;
  function fitInterview() {
    const compact = Boolean(session && !session.reviewing && viewport &&
      viewport.scale === 1 && window.innerHeight - viewport.height > 130);
    section.classList.toggle('with-keyboard',compact);
    if (compact && document.activeElement === answer) section.scrollIntoView({block:'start'});
  }
  viewport?.addEventListener('resize',fitInterview);
  function frameTurn() {
    fitInterview();
    if (section.getBoundingClientRect().top < 0) section.scrollIntoView({block:'start'});
  }

  function controls() {
    next.disabled = !answer.value.trim();
    const demo = !session.answers.length && !answer.value.trim();
    finishArea.hidden = !demo;
    finishArea.classList.toggle('is-example',demo);
    emptyTip.hidden = !demo;
  }

  function edit(index) {
    if (session.edit(index,Date.now())) ask();
    else if (session.expired) review();
  }

  function ask() {
    const {index,answers,editing,value} = session;
    const [question,example] = prompts[index];
    turn.hidden = false;
    summary.hidden = true;
    clock.parentElement.hidden = !session.timed;
    element('interview-step').textContent = (editing?'수정 ':'질문 ') + (index+1) + ' / ' + prompts.length;
    steps.forEach((step,i)=>step.className = i===index?'current':i<answers.length?'filled':'');
    previous.hidden = !index || editing;
    previous.querySelector('p').textContent = answers[index-1] || '';
    element('interview-question').textContent = question;
    element('interview-tip').textContent = !index
      ? '작은 일도 좋아요. 한 장면이 떠오르도록 말해 주세요.'
      : '다른 장점이 먼저 떠오르면 그걸 적어도 좋아요.';
    answer.value = value;
    answer.placeholder = '예) ' + example;
    answer.enterKeyHint = editing || index===prompts.length-1 ? 'done' : 'next';
    cancel.hidden = !editing;
    next.textContent = editing ? '수정 완료' : index===prompts.length-1 ? '마지막 답 건네기 →' : '답하기 →';
    controls();
    answer.focus({preventScroll:true});
    frameTurn();
  }

  function review() {
    clearInterval(timer);
    const {answers,expired} = session;
    turn.hidden = true;
    summary.hidden = false;
    element('interview-overline').textContent = expired ? '3분이 지났어요' : '다섯 가지 이야기를 들었어요';
    const title = element('interview-title');
    title.textContent = !answers.length ? '예시로 먼저 들어볼까요?' :
      expired ? '여기까지 들려주신 이야기예요.' : '제가 잘 받아 적었나요?';
    const notes = element('interview-notes');
    notes.replaceChildren();
    answers.forEach((reply,index)=>{
      const item = document.createElement('li');
      const line = document.createElement('span');
      line.dir = 'auto';
      line.textContent = reply;
      item.append(line);
      if (!expired) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'interview-text';
        button.textContent = '수정';
        button.setAttribute('aria-label',(index+1)+'번째 답 수정하기');
        button.onclick = ()=>edit(index);
        item.append(button);
      }
      notes.append(item);
    });
    finishArea.classList.remove('is-example');
    finishArea.hidden = false;
    emptyTip.hidden = Boolean(answers.length);
    reset.hidden = !expired;
    title.focus({preventScroll:true});
    frameTurn();
  }

  function tick() {
    if (!session?.timed) return;
    const left = session.tick(Date.now());
    clock.textContent = String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
    if (session.expired) review();
  }

  function showResult(show) {
    section.classList.toggle('is-listening',show);
    section.classList.toggle('is-interviewing',!show);
    interviewer.hidden = skip.hidden = show;
    portrait.hidden = result.hidden = !show;
    form.hidden = show;
    if (show) element('affirmation-audio-status').append(status);
    else ready.before(status);
  }

  function start() {
    endPlayback();
    closeClip();
    reflection.reset();
    if (work.hidden) {
      work.hidden = false;
      history.replaceState(history.state, '', '#prepare');
    }
    reviewed = false;
    ready.hidden = true;
    showResult(false);
    reset.hidden = true;
    status.textContent = '';
    clearInterval(timer);
    session = createInterview(Date.now());
    tick();
    timer = setInterval(tick,250);
    ask();
    nod();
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
  element('reflection-start').onclick = start;
  if (openGuide) {
    // Direct links start at the lecture, without relying on scroll restoration.
    interviewer.hidden = work.hidden = true;
    reflection.show();
  } else {
    nod();
  }
  element('affirmation-reflect').onclick = () => {
    endPlayback();
    closeClip();
    status.textContent = '';
    reviewed = true;
    reflection.focus();
  };
  reset.onclick = start;
  exampleWrite.onclick = start;
  previous.querySelector('button').onclick = ()=>edit(session.index-1);
  cancel.onclick = ()=>{
    tick();
    if (session.expired) return;
    session.cancelEdit();
    if (session.reviewing) review();
    else ask();
  };
  answer.oninput = ()=>{
    session.type(answer.value,Date.now());
    if (session.expired) review();
    else controls();
  };
  answer.onkeydown = event=>{
    if (event.key!=='Enter' || event.shiftKey || event.isComposing || event.keyCode===229) return;
    event.preventDefault();
    if (!event.repeat && !next.disabled) form.requestSubmit(next);
  };
  form.onsubmit = event=>{
    event.preventDefault();
    if (turn.hidden || form.hidden) return;
    if (!session.accept(Date.now())) {
      if (session.expired) review();
      return;
    }
    nod();
    if (session.reviewing) review();
    else ask();
  };
  finish.onclick = async ()=>{
    if (form.hidden || finishArea.hidden) return;
    tick();
    if (!session.reviewing && (session.answers.length || session.value.trim())) return;
    const entered = session.answers;
    clearInterval(timer);
    session = null;
    fitInterview();
    still();
    exampleMode = entered.length===0;
    closeClip();
    reflection.show(entered);
    exampleWrite.hidden = !exampleMode;
    downloadNote.hidden = exampleMode;
    transcript.open = false;
    playLabel.textContent = '눌러주세요';
    resultKind.textContent = exampleMode ? '존중 고백 훈련 · 예시' : '존중 고백 훈련';
    resultTitle.textContent = exampleMode ? '예시로 들어보는 존중 고백' : '내 장점을 다시 듣는 시간';
    guidance.textContent = exampleMode ? '예시 장점을 바탕으로 만든 존중 고백이에요.' : '내가 적은 답을 바탕으로 만든 연습용 음성이에요. 듣다가 ‘그래, 이건 내가 잘해’ 싶은 말이 있는지 살펴보세요.';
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
    still();
    viewport?.removeEventListener('resize',fitInterview);
    reduceMotion.removeEventListener('change',still);
    endPlayback();
    document.removeEventListener('visibilitychange',tick);
  };
}
