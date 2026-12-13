import './respect.css';
import {closeClip, openClip} from './clip-player.js';
import {excerpts, lesson, strengthGuide} from './strength-guide.js';

function bindLessons(container, stopVoice) {
  container.addEventListener('toggle', event => {
    if (event.target.matches('details:not([open])') && event.target.querySelector('.player-shell')) closeClip();
  }, true);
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
    ${strengthGuide()}
    <div class="reflection-now">
      <div id="reflection-practice">
        <div class="eyebrow">내가 쓴 답에서 찾기</div>
        <h2>어떤 점이 내 강점일까요?</h2>
        <div class="reflection-choice">
          <p id="my-strength" dir="auto" aria-live="polite"></p>
          <button type="button" id="another-strength"></button>
        </div>
        <p>이 장면에서 내가 무엇을 보고 어떤 선택을 했는지 짚어 보세요. 내 이야기를 다시 읽거나 들을 때 지금은 어떤 느낌이 드나요?</p>
        <p class="hint">『내면소통』 서문 17~18쪽의 알아차림을 바탕으로 물어볼어른이 구성한 질문이에요.</p>
      </div>
      <div id="reflection-try">
        <div class="eyebrow">내 이야기로 연습하기</div>
        <h2>최근에 잘해 낸 일이 있나요?</h2>
        <p>그때 나는 무엇을 눈여겨봤나요? 어떤 선택을 했나요? 그 장면을 떠올리며 “나는 이런 걸 잘하는구나” 하고 내 말로 들려주세요.</p>
        <button type="button" id="reflection-start">내 강점 인터뷰 시작하기 →</button>
      </div>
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
      <p>김 교수는 존중을 ‘다시 보기’로 풀어요. 나와 타인에 관한 정보를 처리할 때 거의 같은 신경망이 관여한다고 설명해요. 내 강점을 발견할 때처럼, 가까운 사람에게서도 그동안 당연하게 여겼던 모습을 다시 살펴보세요.</p>
      <blockquote>“나에 대한 존중과 타인에 대한 존중은 같은 마음작용이다.”<cite>김주환 『내면소통』 617쪽</cite></blockquote>
      ${lesson('care', '연민 · 나와 타인을 보살피는 마음')}
      <p class="eyebrow">물어볼어른 연습 예시</p>
      <p class="respect-example">“내가 천천히 말해도 끝까지 기다려 주는 네 마음을 존중해. 너도 오늘은 마음 편히 쉬었으면 좋겠어.”</p>
      <a class="btn" href="#together">주변 사람의 강점 찾기 →</a>
      <a href="#ask">이제 내 고민 살펴보기 →</a>
    </div>
  </section>`;
}

export function bindReflection(view, stopVoice) {
  const panel = view.querySelector('#reflection');
  const feeling = panel.querySelector('#reflection-feeling');
  const reply = panel.querySelector('#reflection-reply');
  const answer = panel.querySelector('#my-strength');
  const another = panel.querySelector('#another-strength');
  const practice = panel.querySelector('#reflection-practice');
  const trial = panel.querySelector('#reflection-try');
  const jump = panel.querySelector('#to-reflection');
  jump.onclick = () => {
    stopVoice?.();
    closeClip();
    const target = (trial.hidden ? practice : trial).querySelector('h2');
    target.tabIndex = -1;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start'});
  };
  feeling.onchange = event => {
    reply.textContent = responses[event.target.value][1];
  };
  bindLessons(panel, stopVoice);
  return {
    reset() {
      panel.hidden = true;
      answer.textContent = '';
      another.onclick = null;
      for (const detail of panel.querySelectorAll('details')) detail.open = false;
      for (const input of feeling.querySelectorAll('input')) input.checked = false;
      reply.textContent = '';
    },
    show(answers = []) {
      panel.hidden = false;
      trial.hidden = answers.length > 0;
      jump.textContent = answers.length ? '내가 쓴 답 돌아보기 ↓' : '내 강점으로 연습해 보기 ↓';
      practice.hidden = feeling.hidden = !answers.length;
      if (!answers.length) return;
      let index = 0;
      const display = () => {
        answer.textContent = answers[index];
        another.textContent = '다른 답 보기 · ' + (index + 1) + ' / ' + answers.length;
      };
      another.hidden = answers.length < 2;
      another.onclick = () => {
        index = (index + 1) % answers.length;
        display();
      };
      display();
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
        <p>당연하게 여겼던 모습에서<br>그 사람의 강점을 찾아보세요.</p>
      </div>
    </div>
    <div class="together-work">
      <a class="together-skip" href="#ask">고민 살펴보기 →</a>
      <div id="letter-tabs" role="group" aria-label="작성한 존중 고백" hidden></div>
      <form id="together-form" autocomplete="off">
        <p class="eyebrow" id="person-count"></p>
        <h2 tabindex="-1">누가 떠오르나요?</h2>
        <p id="person-guide">말이 느린 동료의 이야기를 끝까지 듣는 친구처럼, 그 사람다운 모습이 떠오르는 한 명부터 시작해요. 다섯 명까지 적을 수 있어요.</p>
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
        <p>김주환 교수는 가까운 사람의 흠부터 보일 때, 그 사람이 잘하는 일에도 의식적으로 눈을 돌려 보라고 권해요. 기억에 남은 행동을 먼저 짚고, 그 행동에서 어떤 점을 존중하는지 말해 보세요.</p>
        ${lesson('practice', '강점에 주의를 돌리는 이유')}
        <p>직접 말하기가 쑥스럽다면 마음속으로 먼저 건네도 좋아요.</p>
        ${lesson('respect', '존중 강의 듣기')}
      </div>
      <div>
        <h3>사랑을 담는 연습</h3>
        <p>김주환 교수는 나와 주변 사람이 건강하고 행복하기를 바라는 마음을 사랑이라고 설명해요. 이 연습의 마지막 문장에는 그 사람이 요즘 어떤 하루를 보냈으면 하는지 담아 보세요.</p>
        ${lesson('love', '사랑 강의 듣기')}
      </div>
    </aside>
    <div class="together-guide">
      <details>
        <summary>하늘을 바라보는 일과 사람을 존중하는 일이 어떻게 이어질까요?</summary>
        <p>저녁노을을 보면 곧장 사진을 찍고 싶어질 때가 있죠. 오늘은 잠시 휴대폰을 내려놓고 하늘의 빛깔을 그대로 바라보세요. 김 교수는 자연을 내 목적에 쓰려는 마음을 내려놓을 때 느끼는 경외심을 사람에게도 넓혀 보라고 권해요.</p>
        <p>그 사람이 내게 어떤 도움을 주는지 따지기 전에, 그 사람 자체로 귀하게 느껴지는 모습을 찾아보세요. <small class="book-page">『내면소통』 621~622쪽, 626쪽</small></p>
        ${lesson('awe', '존중 · 자연에서 느낀 경외심을 사람에게')}
      </details>
      <details>
        <summary>둘이서 강점 발견 인터뷰를 하려면</summary>
        <p>마주 앉아 “당신은 무엇을 잘하나요?”라고 물어보세요. 상대가 직접 꼽은 강점 다섯 가지를 그대로 받아 적어요. 역할을 바꾼 다음에는 방금 받아 적은 내용을 읽어 주며 서로의 강점을 소개해 보세요. 내가 말한 강점을 상대의 목소리로 들을 때 어떤 느낌이 드는지도 살펴보세요.</p>
        ${lesson('pair', '서로의 강점을 소개하는 방법')}
      </details>
      <details>
        <summary>며칠 뒤, 내게 하는 말도 돌아보세요</summary>
        <p>최근에 내린 결정 하나를 떠올려 보세요. 누군가에게 칭찬받고 싶어서, 혹은 비난받을까 봐 한 선택이었나요? 아무도 묻지 않았는데 마음속으로 누군가에게 내 선택을 해명하고 있었나요? <small class="book-page">『내면소통』 619~620쪽</small></p>
        <p> 김 교수는 스스로를 존중하는 마음이 자라는지 살펴보려면, 그런 해명이나 다른 사람의 인정을 구하는 일이 전보다 잦아졌는지 줄었는지 돌아보라고 권해요.</p>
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
  write(0, false);
}
