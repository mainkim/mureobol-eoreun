import records from './practices.json';
import {openClip,closeClip} from './clip-player.js';
import {clipTime} from './clip-policy.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const practiceEntry=id=>records.find(r=>r.id===id);
const cover = `<img class="questionnaire-cover" src="${import.meta.env.BASE_URL}art/inner-communication-cover.png" width="957" height="1388" alt="김주환 지음, 『내면소통』 책 표지">`;
const title = '내면소통:';
const subtitleLead = '삶의 변화를 가져오는';
const subtitleEnd = '마음 근력 훈련';
const subtitle = `${subtitleLead} ${subtitleEnd}`;
const displayTitle = `${title} <span class="questionnaire-subtitle">${subtitleLead} <span class="questionnaire-phrase">${subtitleEnd}</span></span>`;

export function renderQuestionnaireLink() {
 return `<section class="questionnaire-entry" aria-label="내면소통">
  <a class="questionnaire-link lecture-scene" href="#listen" aria-label="${title} ${subtitle} 열기">
   <span class="questionnaire-link-text">
    <strong>${displayTitle}</strong>
    <span>감사·수용·용서·연민·사랑·존중</span>
    <span class="questionnaire-link-action">살펴보기 →</span>
   </span>
   ${cover}
  </a>
 </section>`;
}
function card(record, open = false) {
 const start = clipTime(record.startSeconds);
 const end = clipTime(record.endSeconds);
 return `<details class="qa listening-qa" id="listen-${record.id}" data-practice="${esc(record.practice)}" ${open ? 'open' : ''}>
  <summary>${esc(record.question)}</summary>
  <div class="qa-content">
   <p class="eyebrow">${esc(record.practice)} · 김주환 교수 강의 요약</p>
   <p>${esc(record.answer)}</p>
   <div class="clip-card">
    <div class="clip-poster lecture-scene">
     <p class="clip-poster-topic">${esc(record.practice)}</p>
     <p class="clip-poster-title">${esc(record.lectureTitle)}</p>
     <p class="clip-poster-time">${start}–${end} · ${record.endSeconds - record.startSeconds}초</p>
     <button data-play-clip="${record.id}" aria-label="이 구간 듣기">이 구간 듣기 <span aria-hidden="true">▶</span></button>
    </div>
    <div class="clip-mount" data-mount="${record.id}"></div>
    <p class="source-links">
     <a href="${esc(record.sources[0].url)}" target="_blank" rel="noreferrer">원본 영상 · ${start}부터 ↗</a><br>
     <a href="${esc(record.outlineUrl)}" target="_blank" rel="noreferrer">내면소통연구소 공식 강의 목차 ↗</a>
    </p>
   </div>
   <button class="quiet" data-inner="${record.id}">내 질문으로 가져가기</button>
  </div>
 </details>`;
}
export function renderPractices(selected) {
 const topics = [...new Set(records.map(record => record.practice))];
 return `<section class="questionnaire-intro lecture-scene">
  <div>
   <div class="eyebrow">김주환의 내면소통</div>
   <h1>${displayTitle}</h1>
   <p class="collection-intro">감사 · 수용 · 용서 · 연민 · 사랑 · 존중</p>
   <button type="button" id="practice-browse">고민 살펴보기 ↓</button>
  </div>
  ${cover}
 </section>
 <div class="provenance">
  <p>고민은 일상에서 쓸 법한 말로 구성하고, 김주환 교수의 강의 내용은 해당 구간의 한국어 자막과 대조해 요약했습니다. 문답을 열면 교수의 발언을 원본 영상에서 들을 수 있습니다.</p>
  <a href="#inner">소통·관계 38개 문답과 상세 정리</a>
 </div>
 <div class="inner-tools">
  <label>고민 검색<input type="search" id="practice-search" placeholder="예: 자책, 화해, 감사일기, 타인의 평가"></label>
  <label>강의 주제<select id="practice-category"><option value="">여섯 주제 모두</option>${topics.map(topic => `<option>${esc(topic)}</option>`).join('')}</select></label>
 </div>
 <p id="practice-count" role="status">${records.length}개 문답 · 여섯 강의</p>
 <section id="practice-list">${records.map(record => card(record, record.id === selected)).join('')}</section>
 <a class="back" href="#ask">← 기존 고민 질문지</a>`;
}

export function bindPractices(view, selected){
 const input=view.querySelector('#practice-search'),select=view.querySelector('#practice-category'),list=view.querySelector('#practice-list');
 view.querySelector('#practice-browse').onclick=()=>{
  input.closest('.inner-tools').scrollIntoView({block:'start'});
  input.focus({preventScroll:true});
 };
 const filter=()=>{closeClip();const term=input.value.trim();const found=records.filter(r=>(!select.value||r.practice===select.value)&&(!term||(r.question+' '+r.answer+' '+r.keywords).includes(term)));list.innerHTML=found.length?found.map(r=>card(r)).join(''):'<p>일치하는 강의 구간이 없습니다. 다른 표현이나 주제로 찾아보세요.</p>';view.querySelector('#practice-count').textContent=found.length+'개 문답'};
 input.oninput=filter;select.onchange=filter;
 view.querySelector('#practice-list').onclick=event=>{const button=event.target.closest('[data-play-clip]');if(!button)return;const record=practiceEntry(button.dataset.playClip);openClip(record,view.querySelector('[data-mount="'+record.id+'"]'))};
 list.addEventListener('toggle',e=>{if(e.target.matches('details')&&!e.target.open&&e.target.querySelector('.clip-mount iframe'))closeClip()},true);
 if(practiceEntry(selected))requestAnimationFrame(()=>view.querySelector('#listen-'+selected)?.scrollIntoView({block:'start'}));
}
