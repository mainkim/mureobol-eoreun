import './respect.css';
import {closeClip, openClip} from './clip-player.js';
import {clipTime} from './clip-policy.js';

// The lecture excerpts are separate from the prompts written for this exercise.
const respectVideo = 'kLizfh-5vuE';
const excerpts = {
  brain: {videoId: respectVideo, startSeconds: 5106, endSeconds: 5119, lectureTitle: '존중 강의 · 자기긍정과 전전두피질'},
  respect: {videoId: respectVideo, startSeconds: 6124, endSeconds: 6147, lectureTitle: '존중 강의 · 마음속으로 건네는 존중 고백'},
  love: {videoId: 'vNqK0GhTP6s', startSeconds: 5756, endSeconds: 5783, lectureTitle: '사랑 강의 · 나와 주변 사람의 건강과 행복'},
  check: {videoId: respectVideo, startSeconds: 6481, endSeconds: 6504, lectureTitle: '존중 강의 · 내면소통의 변화 살피기'},
};

function lesson(key, label) {
  const clip = excerpts[key];
  return `<div class="respect-lesson">
    <button type="button" class="lesson-play" data-excerpt="${key}">
      <span aria-hidden="true">▶</span> ${label} · ${clipTime(clip.startSeconds)}
    </button>
    <a href="https://www.youtube.com/watch?v=${clip.videoId}&amp;t=${clip.startSeconds}s"
       aria-label="${clip.lectureTitle} 원본 영상" target="_blank" rel="noreferrer">원본 ↗</a>
    <div class="lesson-player lecture-page"></div>
  </div>`;
}

function bindLessons(container, stopVoice) {
  for (const button of container.querySelectorAll('[data-excerpt]')) {
    button.onclick = () => {
      stopVoice?.();
      const mount = button.closest('.respect-lesson').querySelector('.lesson-player');
      openClip(excerpts[button.dataset.excerpt], mount);
    };
  }
}

const responses = [
  ['조금 편해졌어요', '한결 편해진 지금, 내가 잘하는 일 하나를 내 목소리로도 말해 보세요.'],
  ['비슷해요', '처음과 비슷하군요. 오늘 적은 장점 중 내일도 기억하고 싶은 게 있나요?'],
  ['더 어색해요', '어떤 말이 특히 낯설었나요? 편하게 할 수 있는 말로 바꿔 봐도 좋아요.'],
  ['잘 모르겠어요', '지금은 잠시 그대로 두세요. 다음에 비슷한 일을 할 때 어떤 말이 떠오르는지 살펴보세요.'],
];

export function renderReflection() {
  return `<section class="reflection" id="reflection" aria-labelledby="reflection-heading" hidden>
    <div class="reflection-insight">
      <div class="eyebrow">김주환 교수의 존중 강의에서</div>
      <h2 id="reflection-heading" tabindex="-1">내 강점을 떠올릴 때</h2>
      <p>김주환 교수는 내가 잘하는 일을 떠올리는 것도 자기긍정의 한 방법이며, 이때 <strong>내측 전전두피질(mPFC)</strong>이 활성화된다고 설명해요.</p>
      <p class="hint">이 연습에서는 개인의 뇌 활동을 측정하지 않아요.</p>
      ${lesson('brain', '강의에서 듣기')}
      <fieldset id="reflection-feeling">
        <legend>시작할 때와 비교해 보세요. 지금은 내 장점을 말하기가 어떤가요?</legend>
        <div class="feeling-options">
          ${responses.map(([text], index) => `<label><input type="radio" name="feeling" value="${index}"><span>${text}</span></label>`).join('')}
        </div>
        <p role="status" id="reflection-reply"></p>
      </fieldset>
    </div>
    <div class="reflection-next">
      <div class="eyebrow">다음 연습 · 사랑과 존중</div>
      <h2>이번엔 내 곁의 <br>한 사람을 떠올려요</h2>
      <p>내 강점을 찾았듯이 그 사람이 잘하는 일도 하나 찾아보세요. 존중하는 모습과 그 사람을 위한 바람을 적어 보세요.</p>
      <a class="btn" href="#together">주변 사람의 강점 찾기 →</a>
      <a href="#ask">이제 내 고민 살펴보기 →</a>
    </div>
  </section>`;
}

export function bindReflection(view, stopVoice) {
  const panel = view.querySelector('#reflection');
  const feeling = panel.querySelector('#reflection-feeling');
  const reply = panel.querySelector('#reflection-reply');
  feeling.onchange = event => {
    reply.textContent = responses[event.target.value][1];
  };
  bindLessons(panel, stopVoice);
  return {
    reset() {
      panel.hidden = true;
      for (const input of feeling.querySelectorAll('input')) input.checked = false;
      reply.textContent = '';
    },
    show(example) {
      panel.hidden = false;
      feeling.hidden = example;
    },
    focus() {
      panel.querySelector('h2').focus({preventScroll: true});
      panel.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    },
  };
}

const limit = 5;
export function renderTogether() {
  return `<section class="together" aria-labelledby="together-heading">
    <div class="together-scene">
      <img src="${import.meta.env.BASE_URL}art/strength-interview.webp" alt="마주 앉아 서로의 이야기를 듣고 강점을 적는 두 사람">
      <div>
        <div class="eyebrow">사랑과 존중</div>
        <h1 id="together-heading">주변 사람의<br>강점 찾기</h1>
        <p>평소에는 지나쳤던 좋은 점을<br>오늘은 말로 건네 보세요.</p>
      </div>
    </div>
    <div class="together-work">
      <a class="together-skip" href="#ask">고민 살펴보기 →</a>
      <div id="letter-tabs" role="group" aria-label="작성한 존중 고백" hidden></div>
      <form id="together-form" autocomplete="off">
        <p class="eyebrow" id="person-count"></p>
        <h2 tabindex="-1">누가 떠오르나요?</h2>
        <p id="person-guide">오늘은 한 사람부터 시작해요. 가까운 다섯 사람까지 차례로 써 볼 수 있어요.</p>
        <label for="person-name">이름이나 부르는 말 <small>선택</small></label>
        <input id="person-name" maxlength="25" placeholder="예) 언니">
        <label for="person-moment">어떤 모습이 기억에 남았나요?</label>
        <textarea id="person-moment" maxlength="240" rows="2" required placeholder="내가 말문이 막혔을 때, 재촉하지 않고 기다려 줬지."></textarea>
        <label for="person-respect">그 사람의 어떤 점을 존중하나요?</label>
        <textarea id="person-respect" maxlength="240" rows="2" required placeholder="상대의 속도에 맞춰 들어주는 그 마음을 존중해."></textarea>
        <label for="person-wish">그 사람이 어떻게 지내길 바라나요?</label>
        <textarea id="person-wish" maxlength="240" rows="2" required placeholder="언니도 오늘은 걱정 내려놓고 푹 잤으면 좋겠어."></textarea>
        <div class="actions">
          <button type="submit">내가 쓴 고백 읽어보기 →</button>
          <button type="button" class="quiet" id="back-to-letter" hidden>작성한 고백으로</button>
        </div>
      </form>
      <section id="letter-preview" hidden aria-labelledby="letter-title">
        <div class="eyebrow">내가 쓴 존중 고백</div>
        <h2 id="letter-title" tabindex="-1"></h2>
        <div class="respect-letter" dir="auto"></div>
        <p>그 사람과 눈을 맞춘다고 생각하고 천천히 읽어 보세요. 마음속으로 전해도 좋아요.</p>
        <div class="actions">
          <button id="another-person" type="button">한 사람 더 떠올리기 →</button>
          <button id="edit-letter" type="button" class="quiet">다시 쓰기</button>
        </div>
        <a href="#ask">이제 내 고민 살펴보기 →</a>
      </section>
      <p class="hint">적은 내용은 이 화면에서만 볼 수 있어요. 화면을 떠나면 사라져요.</p>
    </div>
    <aside class="together-lessons" aria-label="김주환 교수의 사랑과 존중 강의">
      <div>
        <h3>존중을 건네는 연습</h3>
        <p>상대의 구체적인 강점을 발견하고, 어떤 점을 존중하는지 마음속으로 말해 보세요.</p>
        ${lesson('respect', '존중 강의 듣기')}
      </div>
      <div>
        <h3>사랑을 담는 연습</h3>
        <p>김주환 교수는 나와 주변 사람들이 건강하고 행복하게 지내기를 바라는 마음을 사랑이라고 설명해요.</p>
        ${lesson('love', '사랑 강의 듣기')}
      </div>
    </aside>
    <div class="together-guide">
      <details>
        <summary>둘이서 강점 발견 인터뷰를 하려면</summary>
        <p>마주 앉아 “당신은 무엇을 잘하나요?”라고 물어보세요. 상대가 직접 꼽은 강점 다섯 가지를 그대로 받아 적어요. 역할을 바꾼 다음 서로의 강점을 소개하고, 어떤 점을 존중하는지 전해 보세요.</p>
      </details>
      <details>
        <summary>며칠 뒤, 내게 하는 말도 돌아보세요</summary>
        <p>최근에 내린 결정 하나를 떠올려 보세요. 아무도 묻지 않았는데 마음속으로 해명하거나 누군가의 허락을 구하는 일이 예전보다 줄었나요?</p>
        ${lesson('check', '내면소통 점검하기')}
      </details>
    </div>
  </section>`;
}

export function bindTogether(view) {
  const form = view.querySelector('#together-form');
  const preview = view.querySelector('#letter-preview');
  const tabs = view.querySelector('#letter-tabs');
  const title = preview.querySelector('h2');
  const next = view.querySelector('#another-person');
  const back = view.querySelector('#back-to-letter');
  const fields = [...form.querySelectorAll('input, textarea')];
  const letters = [];
  let current = 0;
  bindLessons(view);

  function showEditor(editing, moveFocus = true) {
    closeClip();
    form.hidden = !editing;
    preview.hidden = editing;
    view.querySelector('.together-skip').hidden = !editing;
    tabs.hidden = editing || letters.length < 2;
    if (moveFocus) {
      const heading = editing ? form.querySelector('h2') : title;
      heading.focus({preventScroll: true});
      view.querySelector('.together-work').scrollIntoView({block: 'start'});
    }
  }

  function write(index, moveFocus = true) {
    const previous = current;
    current = index;
    back.hidden = !letters.length;
    back.onclick = () => read(previous);
    view.querySelector('#person-guide').hidden = index > 0 || letters.length > 0;
    form.querySelector('h2').textContent = letters[index] ? '고백 다듬기' : '누가 떠오르나요?';
    view.querySelector('#person-count').textContent = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째'][index] + ' 사람';
    fields.forEach((field, n) => {
      field.value = letters[index]?.[n] ?? '';
      field.setCustomValidity('');
    });
    showEditor(true, moveFocus);
  }

  function read(index) {
    current = index;
    const [name, ...lines] = letters[index];
    title.textContent = name ? name + '에게' : '마음에 떠오른 그 사람에게';
    preview.querySelector('.respect-letter').replaceChildren(...lines.map(line => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      return paragraph;
    }));
    tabs.replaceChildren(...letters.map(([person], n) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = person || (n + 1) + '번째 사람';
      button.setAttribute('aria-pressed', String(index === n));
      button.onclick = () => read(n);
      return button;
    }));
    next.hidden = letters.length >= limit;
    showEditor(false);
  }

  form.oninput = event => event.target.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    const blank = fields.find(field => field.required && !field.value.trim());
    if (blank) {
      blank.setCustomValidity('기억나는 장면이나 마음을 한마디 적어 주세요.');
      blank.reportValidity();
      return;
    }
    letters[current] = fields.map(field => field.value.trim());
    read(current);
  };
  next.onclick = () => write(letters.length);
  view.querySelector('#edit-letter').onclick = () => write(current);
  view.querySelector('.together-guide').addEventListener('toggle', event => {
    if (!event.target.open && event.target.querySelector('.player-shell')) closeClip();
  }, true);
  write(0, false);
}
