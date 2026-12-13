import {bookNotes,renderBookNote} from './book-notes.js';
import {clipTime} from './clip-policy.js';
import {practiceCount} from './practices.js';
import entries from './inner.json';
import {lectures} from './summaries.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs=s=>s.split(/\n\n+/).map(t=>'<p>'+esc(t)+'</p>').join('');
const categories=[...new Set(entries.map(e=>e.category))];
export const innerEntry=id=>entries.find(e=>e.id===id);
const stamp=clipTime;
const sources=e=>e.sources.map(s=>'<a href="'+s.url+'" target="_blank" rel="noreferrer">'+s.lecture+'강 · '+stamp(s.seconds)+'부터 ↗</a>').join(' · ');
function trainingLink(id) {
 if ([14,18,37,38].includes(id)) return '<a class="practice-training" href="#prepare/why">김주환 교수의 강점 발견 인터뷰 해설 보기 →</a>';
 if ([35,36].includes(id)) return '<a class="practice-training" href="#together">주변 사람의 강점 찾기 →</a>';
 return '';
}
function card(e,open=false){return '<details class="qa" id="qa-'+e.id+'" '+(open?'open':'')+'><summary>'+esc(e.question)+'</summary><div class="qa-content"><p class="eyebrow">'+esc(e.category)+' · 김주환 교수 강의 요약</p>'+paragraphs(e.answer)+'<p class="source-links">'+sources(e)+'</p><p class="hint">'+esc(e.citation)+'<br>직접 인용이나 실제 상담 기록이 아닙니다.</p>'+renderBookNote(e.id)+'<button data-inner="'+e.id+'">내 질문으로 가져가기</button>'+trainingLink(e.id)+'</div></details>'}
export function renderInner(selected){
 const focus=Number(selected);
 return '<a class="collection-banner" href="#listen"><b>여섯 자타긍정 강의 직접 듣기</b><span>고민별 '+practiceCount+'개 문답 · 원본 구간 재생</span></a><div class="eyebrow">김주환의 내면소통 · 강의 아카이브</div><h1>관계의 시작은<br>내 안에 있습니다.</h1><p class="collection-intro">사랑과 존중, 소통불안과 마음근력.<br>두 강의에서 찾은 관점을 일상의 고민과 연결합니다.</p><div class="provenance"><b>두 강의의 고민별 요약</b><p>고민에 맞는 대목을 찾아 강의의 한국어 자막을 대조하고 내용을 풀어 썼습니다. 김주환 교수의 발언은 문답에 연결된 원본 영상에서 확인할 수 있습니다. 함께 읽을 만한 『내면소통』 대목은 쪽수를 붙여 따로 요약했습니다.</p><a href="#inner/summary">두 강의 상세 정리 보기</a></div><div class="inner-tools"><label>문답 검색<input id="inner-search" type="search" placeholder="예: 면접, 친구, 존중, 자신감"></label><label>주제<select id="inner-category"><option value="">모든 주제</option>'+categories.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label></div><p id="inner-count" role="status">38개 문답</p><section id="qa-list">'+entries.map(e=>card(e,e.id===focus)).join('')+'</section><section id="inner-summaries"><div class="eyebrow">원본 영상과 함께 읽기</div><h2>두 강의 상세 정리</h2><p class="hint">강의에서 설명한 개념과 연구를 재서술했습니다. 연구의 과학적 타당성을 이 앱에서 독립적으로 검증한 것은 아닙니다.</p>'+lectures.map(l=>'<article class="lecture-sheet"><h3>'+l.id+'강 · '+esc(l.title)+'</h3><a href="https://www.youtube.com/watch?v='+l.video+'" target="_blank" rel="noreferrer">원본 영상 열기 ↗</a>'+l.sections.map(([title,time,body])=>'<details class="summary-section"><summary>'+esc(title)+'</summary><p>'+esc(body)+'</p><a class="source-links" target="_blank" rel="noreferrer" href="https://www.youtube.com/watch?v='+l.video+'&t='+time+'s">강의 '+stamp(time)+'부터 확인 ↗</a></details>').join('')+'</article>').join('')+'</section><a class="back" href="#ask">← 다른 삶의 기록 살펴보기</a>';
}
export function bindInner(view){
 const input=view.querySelector('#inner-search'),select=view.querySelector('#inner-category');
 const filter=()=>{const term=input.value.trim().toLocaleLowerCase('ko');const found=entries.filter(e=>(!select.value||e.category===select.value)&&(!term||(e.question+' '+e.answer+' '+e.category+' '+(bookNotes[e.id]?.text??'')).toLocaleLowerCase('ko').includes(term)));view.querySelector('#qa-list').innerHTML=found.length?found.map(e=>card(e)).join(''):'<p>일치하는 문답이 없습니다. 검색어를 줄이거나 다른 주제를 골라보세요.</p>';view.querySelector('#inner-count').textContent=found.length+'개 문답'};
 input.addEventListener('input',filter);select.addEventListener('change',filter);
 const id=location.hash.split('/')[1];if(id)requestAnimationFrame(()=>view.querySelector(id==='summary'?'#inner-summaries':'#qa-'+Number(id))?.scrollIntoView({block:'start'}));
}
