import {renderBookNote} from './book-notes.js';
import archive from './practices.json';
import {topics,topicRows,orderPractices} from './practice-topics.js';
import readings from './readings.json';
import {openClip,closeClip} from './clip-player.js';
import {clipTime,practiceClips,matchesPractice} from './clip-policy.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const records = orderPractices(archive);
const topicLines = topicRows.map(row=>`<span>${row.join(' · ')}</span>`).join('');
export const practiceEntry=id=>records.find(r=>r.id===id);
export const practiceCount = records.length;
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
    <span class="practice-topics">${topicLines}</span>
    <span class="questionnaire-link-action">김주환 교수 강의로 듣는 고민 ${practiceCount}개 →</span>
   </span>
   ${cover}
  </a>
  <a class="practice-feature" href="#listen/p19">
   <span class="eyebrow">김주환 교수 편 · 사랑과 존중</span>
   <strong>${esc(practiceEntry('p19').question)} <span aria-hidden="true">→</span></strong>
  </a>
 </section>`;
}
function clipPoster(clip, id) {
 const start = clipTime(clip.startSeconds);
 const end = clipTime(clip.endSeconds);
 return `<div class="clip-poster lecture-scene">
   <p class="clip-poster-topic">${esc(clip.evidence ? clip.lectureTitle : clip.practice)}</p>
   <p class="clip-poster-title">${esc(clip.evidence || clip.lectureTitle)}</p>
   <p class="clip-poster-time">${start}–${end} · ${clip.endSeconds - clip.startSeconds}초</p>
   <button data-play-clip="${id}" aria-label="이 구간 듣기">이 구간 듣기 <span aria-hidden="true">▶</span></button>
  </div>`;
}

function clipPlaylist(clips, id) {
 return `<div class="clip-poster lecture-scene clip-playlist">
   <p class="clip-poster-topic">김주환 교수의 원본 강의 · 구간을 골라 들어보세요</p>
   ${clips.map((clip,i)=>`<div class="clip-option">
     <button type="button" data-play-clip="${id}" data-index="${i}">
      <span class="segment-icon" aria-hidden="true">▶</span>
      <span><strong>${esc(clip.evidence)}</strong>
       <small>${esc(clip.practice)} · ${clipTime(clip.startSeconds)}–${clipTime(clip.endSeconds)}</small>
      </span>
     </button>
     <a href="${esc(clip.url)}" aria-label="${esc(clip.evidence)} 원본 영상" target="_blank" rel="noreferrer">원본 ↗</a>
    </div>`).join('')}
  </div>`;
}

export function readingLinks(record) {
 const sources = readings[record.reading]?.entries ?? record.research?.sources ?? [];
 return sources.filter(s=>s.url).map(({url,label,year})=>({url,label: year ? '가트맨 '+year+' · '+label : label}));
}

function readingNote(record) {
 const note = readings[record.reading];
 if (!note) return '';
 return `<aside class="study-note" aria-label="${esc(note.kind)}">
  <span class="eyebrow">${esc(note.kind)} · 물어볼어른 해설</span>
  <h3>${esc(note.heading)}</h3>
  <p>${esc(note.intro)}</p>
  <div class="study-links">${readingLinks(record).map(({url,label})=>
   `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)} ↗</a>`).join('')}
  </div>
  <details class="study-library">
   <summary>${esc(note.details)}</summary>
   <ol>${note.entries.map(entry=>`<li>
    <strong>${esc(entry.name)}</strong>
    <p>${esc(entry.text)}</p>
    <cite>${esc(entry.citation)}</cite>
   </li>`).join('')}</ol>
  </details>
 </aside>`;
}

function researchNote({research, support}) {
 const result = research.sources.find(source => source.year === 2000);
 const link = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noreferrer">${esc(label)} ↗</a>`;
 return `<aside class="study-note" aria-label="관련 연구 해설">
  <span class="eyebrow">가트맨 연구 원문 대조 · 물어볼어른 해설</span>
  <h3>${esc(research.heading)}</h3>
  <p class="hint">김주환 교수는 가트맨의 연구를 소개합니다. 아래 논문과 저서의 서지와 수치는 물어볼어른이 원문에서 확인한 내용입니다.</p>
  <p>${esc(research.example)}</p>
  <p>${esc(research.method)}</p>
  <p>${esc(research.finding)}</p>
  <div class="study-links">
   ${link(result.url,'14년 추적 논문 · 742쪽')}
   ${link(support.url,support.label)}
  </div>
  <details class="study-library">
   <summary>연구 논문 3편과 저서 1권 보기</summary>
   <p class="hint">${esc(research.limitation)}</p>
   <ol>${research.sources.map(source => `<li>
    <strong>${esc(source.authors)} (${source.year})</strong>
    <p>${esc(source.text)}</p>
    <cite lang="en">${esc(source.title)}. ${esc(source.publication)}</cite>
    <div class="study-links">
     ${link(source.url,source.label)}
     ${source.doi ? link('https://doi.org/'+source.doi,'DOI '+source.doi) : ''}
    </div>
   </li>`).join('')}</ol>
  </details>
 </aside>`;
}

function card(record, open = false) {
 const clips = practiceClips(record);
 const multiple = clips.length > 1;
 const outlines = [...new Map(clips.map(c => [c.videoId,c])).values()];
 return `<details class="qa listening-qa" id="listen-${record.id}" data-practice="${esc(record.practice)}" ${open ? 'open' : ''}>
  <summary>${esc(record.question)}</summary>
  <div class="qa-content">
   <p class="eyebrow">${esc(record.category)} · 김주환 교수 강의 요약</p>
   ${record.answer.split('\n\n').map((p,i)=>`<p>${esc(p)}</p>${i===0 && record.research ? researchNote(record)+'<span class="eyebrow">존중 · 김주환 교수 강의 요약</span>' : ''}`).join('')}
   ${record.support && !record.research ? `<a class="source-links" href="${esc(record.support.url)}" target="_blank" rel="noreferrer">${esc(record.support.label)} ↗</a>` : ''}
   ${renderBookNote(record.id)}
   ${readingNote(record)}
   <div class="clip-card">
    ${multiple ? clipPlaylist(clips,record.id) : clipPoster(clips[0],record.id)}
    <div class="clip-mount" data-mount="${record.id}"></div>
    <p class="source-links">
     ${multiple ? '내면소통연구소 공식 강의 목차 · ' : `<a href="${esc(clips[0].url)}" target="_blank" rel="noreferrer">원본 영상 · ${clipTime(record.startSeconds)}부터 ↗</a><br>`}
     ${outlines.map(c=>`<a href="${esc(c.outlineUrl)}" target="_blank" rel="noreferrer">${multiple ? esc(c.practice) : '내면소통연구소 공식 강의 목차'} ↗</a>`).join(' · ')}
    </p>
   </div>
   ${record.reflection ? `<div class="practice-reflection"><span class="eyebrow">내게 묻는 질문</span><p>${esc(record.reflection)}</p></div>` : ''}
   <button class="quiet" data-inner="${record.id}">내 질문으로 가져가기</button>
   ${['p16','p19'].includes(record.id) ? '<a class="practice-training" href="#together">존중 고백 연습하기 →</a>' : ''}
   ${['p17','p18'].includes(record.id) ? '<a class="practice-training" href="#prepare/why">김주환 교수의 강점 발견 인터뷰 해설 보기 →</a>' : ''}
  </div>
 </details>`;
}
function renderCards(rows, selected, filterTopic) {
 return rows.map((row,index)=>{
  // A question with two lectures stays under its first one unless a filter is active.
  const topic=filterTopic || row.practice;
  const first=index===0 || (!filterTopic && rows[index-1].practice!==topic);
  const label=first ? `<h2 class="practice-heading"><span aria-hidden="true">0${topics.indexOf(topic)+1}</span>${esc(topic)}</h2>` : '';
  return label+card(row,row.id===selected);
 }).join('');
}
export function renderPractices(selected) {
 return `<section class="questionnaire-intro lecture-scene">
  <div>
   <div class="eyebrow">김주환의 내면소통</div>
   <h1>${displayTitle}</h1>
   <p class="collection-intro practice-topics">${topicLines}</p>
   <button type="button" id="practice-browse">고민 살펴보기 ↓</button>
  </div>
  ${cover}
 </section>
 <div class="provenance">
  <p>물어볼어른이 일상의 고민에 맞춰 질문을 만들고, 김주환 교수의 강의를 한국어 자동자막과 공식 목차에 맞춰 요약했어요. 문답을 열면 원본 강의를 들을 수 있어요. 『내면소통』과 함께 읽을 수 있는 대목에는 책 요약과 쪽수도 표시했어요.</p>
  <a href="#inner">다른 두 강의 보기 · 소통과 관계 문답 38개</a>
 </div>
 <div class="inner-tools">
  <label>고민이나 저자 검색<input type="search" id="practice-search" placeholder="부부, 답장, 기든스, 가트맨, 감사일기"></label>
  <label>강의 주제<select id="practice-category"><option value="">여섯 주제 모두</option>${topics.map(topic => `<option>${esc(topic)}</option>`).join('')}</select></label>
 </div>
 <p id="practice-count" role="status">${records.length}개 문답 · 여섯 강의</p>
 <section id="practice-list">${renderCards(records,selected)}</section>
 <a class="back" href="#ask">← 기존 고민 질문지</a>`;
}

export function bindPractices(view, selected){
 const input=view.querySelector('#practice-search'),select=view.querySelector('#practice-category'),list=view.querySelector('#practice-list');
 view.querySelector('#practice-browse').onclick=()=>{
  input.closest('.inner-tools').scrollIntoView({block:'start'});
  input.focus({preventScroll:true});
 };
 const filter=()=>{
  closeClip();
  const found=records.filter(r=>matchesPractice(r,input.value,select.value));
  list.innerHTML=found.length ? renderCards(found,null,select.value) : '<p>일치하는 강의 구간이 없습니다. 다른 표현이나 주제로 찾아보세요.</p>';
  view.querySelector('#practice-count').textContent=found.length+'개 문답';
 };
 input.oninput=filter;
 select.onchange=filter;
 list.onclick=event=>{
  const button=event.target.closest('[data-play-clip]');
  if (!button) return;
  const record=practiceEntry(button.dataset.playClip);
  const clip=practiceClips(record)[Number(button.dataset.index || 0)];
  openClip(clip,button.closest('details').querySelector('.clip-mount'));
 };
 list.addEventListener('toggle',e=>{
  if(e.target.matches('details')&&!e.target.open&&e.target.querySelector('.player-shell'))closeClip();
 },true);
 if(practiceEntry(selected))requestAnimationFrame(()=>view.querySelector('#listen-'+selected)?.scrollIntoView({block:'start'}));
}
