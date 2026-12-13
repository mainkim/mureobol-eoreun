import './style.css';
import './lecture.css';
import {refreshWalk} from './walk.js';
import {personScene} from './scenes.js';
import {people,topics,suggest} from './catalog.js';
import {configured,reflect} from './ai.js';
import {renderInner,bindInner,innerEntry} from './inner.js';
import {requestMaterial} from './privacy.js';
import {renderPractices,bindPractices,practiceEntry,renderQuestionnaireLink,readingLinks} from './practices.js';
import {clipTime,practiceClips} from './clip-policy.js';
import {bookCitation,bookNotes} from './book-notes.js';
import {closeClip} from './clip-player.js';
import {renderAffirmation,bindAffirmation} from './affirmation.js';
import {renderTogether,bindTogether} from './respect.js';
import {bindHomeMusic} from './home-music.js';
import homeTrack from './god-road.mp3';
import {drawTitle} from './title-drawing.js';
const view=document.querySelector('main');
const storage='mureobol-eoreun.notebook.v1';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>view.querySelector(s);
let lectureChoice=null;
let clearAffirmation;
let clearHomeMusic;
let concern='',topic,choice,question='',source='',draft='',date='',notice='',matches=[],packId='',generation=0;
function saved(){try{return JSON.parse(localStorage.getItem(storage)||'[]')}catch{return []}}

const button=(label,attrs)=>'<button '+attrs+'>'+escape(label)+'</button>';
const back=(url,label)=>'<a class="back" href="#'+url+'">← '+label+'</a>';
function lectureReferences(record){
 const refs=record.videoId
  ? practiceClips(record).map(c=>({url:c.url,label:c.practice+' · '+clipTime(c.startSeconds)+'–'+clipTime(c.endSeconds)}))
  : record.sources.map(c=>({url:c.url,label:c.lecture+'강 · '+clipTime(c.seconds)}));
 refs.push(...readingLinks(record));
 const citation=bookCitation(record.id);
 const links=refs.map(c=>'<a href="'+escape(c.url)+'" target="_blank" rel="noreferrer">'+escape(c.label)+' ↗</a>').join(' · ');
 if(!citation) return links;
 const target=record.videoId?'listen':'inner';
 return links+'<br><a href="#'+target+'/'+escape(record.id)+'">'+escape(citation)+' · 책 요약 보기</a>';
}
function savedLectureReferences(entry){
 const record=entry.practiceId ? practiceEntry(entry.practiceId) : innerEntry(entry.innerId);
 if(record) return '<br>'+lectureReferences(record);
 return entry.sourceUrl?'<br><a target="_blank" rel="noreferrer" href="'+escape(entry.sourceUrl)+'">출처 확인 ↗</a>':'';
}
function show(){
 generation++;
 clearHomeMusic?.();
 clearHomeMusic=undefined;
 clearAffirmation?.();
 clearAffirmation=undefined;
 closeClip();
 const [page,topicId]=(location.hash.slice(1)||'home').split('/');
 document.body.classList.toggle('home',page==='home');
 document.body.classList.toggle('walking',page==='records');
 if(page==='records') topic=topics.find(item=>item[0]===topicId)||topic||topics[0];
 if(page==='home'){
 view.innerHTML=`<section class="hero">
  <audio src="${homeTrack}" preload="none" loop></audio>
  <button type="button" class="hero-music" aria-label="god 〈길〉 재생">
   <span class="music-icon" aria-hidden="true"></span>god · 길
   <span class="music-action">재생</span>
  </button>
  <p class="hero-purpose">어디로 가고 있는지 불안하다면,</p>
  ${drawTitle()}
  <a class="btn" href="#prepare">강점 발견 인터뷰 시작하기 →</a>
 </section>`;
 clearHomeMusic=bindHomeMusic($('.hero'));
 }else if(page==='prepare'){
 view.innerHTML=renderAffirmation();
 clearAffirmation=bindAffirmation(view,topicId==='why');
 }else if(page==='together'){
 view.innerHTML=renderTogether();
 bindTogether(view);
 }else if(page==='listen'){
 view.innerHTML='<div class="lecture-page">'+renderPractices(topicId)+'</div>';
 bindPractices(view,topicId);
 }else if(page==='inner'){
 view.innerHTML='<div class="lecture-page">'+renderInner(topicId)+'</div>';
 bindInner(view);
 }else if(page==='ask'){
 view.innerHTML='<div class="eyebrow">고민별 질문 아카이브</div><h1>어떤 고민이 있나요?</h1><div class="split"><section><h2>지금의 갈림길 고르기</h2>'+topics.map(([id,label])=>button(label,'class="row" data-topic="'+id+'"')).join('')+'</section><section><h2>내 말로 적어보기</h2><form id="find"><label for="concern">어떤 선택을 앞두고 있나요?</label><textarea required maxlength="500" id="concern" placeholder="한 학기 휴학하고 일을 해보고 싶어요.">'+escape(concern)+'</textarea><p class="hint">여덟 가지 주제에서 비슷한 고민을 찾아드립니다. 나에게 맞는 주제는 직접 골라주세요.</p><button>시작할 질문 찾기 →</button></form><div aria-live="polite" id="found"></div></section></div>'+renderQuestionnaireLink();
 $('#find').onsubmit=e=>{e.preventDefault();concern=$('#concern').value.trim();if(!concern)return;matches=suggest(concern);$('#found').innerHTML='<h3>'+ (matches.length?'이 고민과 비슷한가요?':'어떤 고민이 가장 가까운가요?')+'</h3><p>'+ (matches.length?'적어주신 내용과 비슷한 단어가 있는 주제입니다.':'정확히 맞는 주제를 찾지 못했어요. 가까운 고민을 직접 골라주세요.')+'</p>'+topics.filter(t=>!matches.length||matches.includes(t[0])).map(t=>button(t[1],'class="row" data-topic="'+t[0]+'"')).join('')};
 }else if(page==='records'&&topic){
 view.innerHTML=topic[3].map(([id,title,q,override],i)=>{
   const [name,fact,cite,url]=people[id];
   const portrait='<img class="face" src="'+import.meta.env.BASE_URL+'art/'+id+'.jpg" alt="인물 사진 · '+escape(name)+'">';
   const path=id==='curie'?'<div class="paris"><img class="city" src="'+import.meta.env.BASE_URL+'art/paris.svg" alt=""><img class="curie" src="'+import.meta.env.BASE_URL+'art/curie-walk.svg" alt=""></div>':personScene(id,topic[0]);
   return '<article class="walk-chapter card tone-'+i+'" id="chapter-'+i+'"><div class="chapter-top"><a href="#ask">← 고민 목록</a><span>'+escape(topic[1])+'</span></div><div class="chapter-body"><div>'+portrait+'<p class="byline">'+escape(name)+'</p><h2>'+escape(title)+'</h2></div><div class="account"><p>'+escape(override||fact)+'</p><small>'+(url?'<a href="'+url+'" target="_blank" rel="noreferrer">'+escape(cite)+' ↗</a>':escape(cite))+'</small>'+button('이 질문 가져가기 →','data-person="'+i+'"')+'</div></div><div class="landscape">'+path+'</div><nav class="stops" aria-label="세 인물의 관점">'+topic[3].map(([pid],idx)=>'<button data-stop="'+idx+'" '+(idx===i?'aria-current="step"':'')+'>'+escape(people[pid][0])+'</button>').join('')+'</nav></article>';
 }).join('')+'<footer><a href="'+import.meta.env.BASE_URL+'credits.html">이미지 출처</a></footer>';
 refreshWalk();
 }else if(page==='pack'&&choice){
 const [id,title,base,override]=choice;
 view.innerHTML='<div class="sheet"><div class="eyebrow">나의 선택 노트</div><h2>'+escape(title)+'</h2><p>기록에서 가져온 관점 · '+escape(people[id][0])+'</p>'+(lectureChoice?'<p class="hint">'+escape(lectureChoice.provenance)+'<br>'+lectureReferences(lectureChoice)+'</p>':'')+'<label><input type="checkbox" id="cloud"> 기기 내 AI를 사용할 수 없으면 클라우드 사용에 동의합니다</label><p class="hint">기기 전용 모드에서는 적어주신 고민을 사용할 수 있습니다. 클라우드에 동의하면 어느 경로에서 실행되든 공개 주제·기록·기본 질문만 전달하며, 개인 고민은 보내지 않습니다.</p><details><summary>AI에 전달할 내용 미리보기</summary><p id="preview"></p></details>'+button('AI로 질문 다듬기','id="ai" class="quiet"')+'<p id="status" role="status">'+escape(source||(!configured?'아카이브 모드 · AI 연결 준비 중입니다. 아래 질문을 직접 고치고 저장할 수 있습니다.':''))+'</p><section class="adviser-question"><label id="question-label" for="question">'+(source?'다듬은 질문':'나의 시작 질문')+'</label><textarea id="question" maxlength="900">'+escape(question||base)+'</textarea></section><form id="save"><label for="action">이번 주에 해볼 한 가지</label><textarea id="action" maxlength="350" required placeholder="'+(lectureChoice?'언제, 어떤 일을 해볼지 적어 보세요.':'학사 담당자에게 휴학 중 청강할 수 있는 수업을 물어보기.')+'">'+escape(draft)+'</textarea><label for="date">언제 다시 살펴볼까요?</label><input id="date" type="date" required value="'+escape(date)+'"><div class="actions"><button>내 노트에 저장하기</button></div><p class="hint">이 브라우저에 저장됩니다. 내 노트에서 달력 알림 파일을 받을 수 있습니다.</p></form></div>'+back(lectureChoice?(lectureChoice.videoId?'listen/'+lectureChoice.id:'inner'):'records/'+topic[0],lectureChoice?'내면소통 문답으로':'다른 두 관점 읽기');
 const requestData=()=>requestMaterial({allowCloud:$('#cloud').checked,concern:lectureChoice?'':concern,topic:topic[1],record:override||people[id][1],question:base});
 const cloud=$('#cloud'), status=$('#status'), field=$('#question');
 const fitQuestion=()=>{
  field.style.height='auto';
  field.style.height=(field.scrollHeight+2)+'px';
 };
 fitQuestion();
 field.addEventListener('input',()=>{question=field.value;fitQuestion()});
 const preview=()=>{
  const data=requestData();
  $('#preview').textContent=[data.concern,data.record,data.question].join(' · ');
 };
 cloud.onchange=preview;
 preview();
 $('#ai').onclick=async e=>{
  const btn=e.currentTarget, token=generation, data=requestData();
  const update=message=>{if(token===generation) status.textContent=message};
  btn.disabled=true;
  cloud.disabled=true;
  field.readOnly=true;
  update('기기 내 모델을 확인하고 있습니다…');
  try{
   const answer=await reflect(data,update);
   if(token!==generation)return;
   question=answer.text;
   source=answer.source;
   field.value=question;
   $('#question-label').textContent='다듬은 질문';
   fitQuestion();
   update('생성 경로 · '+source);
   field.closest('section').scrollIntoView({block:'nearest'});
  }catch(err){
   const verification=/app.?check|attestation|unauthenticated|401/i.test(String(err.message));
   if(!configured) update(err.message);
   else if(verification) update('이 브라우저를 확인하지 못했습니다. 질문은 직접 고치고 저장할 수 있습니다.');
   else if(data.allowCloud) update('지금은 AI를 사용할 수 없습니다. 질문을 직접 고치거나 잠시 후 다시 시도해주세요.');
   else update('기기 내 모델이 질문을 만들지 못했습니다. 클라우드 사용에 동의하고 다시 시도하거나 기본 질문을 직접 고쳐주세요.');
  }finally{
   btn.disabled=false;
   cloud.disabled=false;
   field.readOnly=false;
  }
 };
 $('#save').onsubmit=e=>{e.preventDefault();draft=$('#action').value.trim();question=$('#question').value.trim();date=$('#date').value;if(!draft||!question){$('#status').textContent='저장하기 전에 질문과 다음 행동을 적어주세요.';return}packId=packId||crypto.randomUUID();const entry={id:packId,concern:lectureChoice?.question||concern||topic[1],name:people[id][0],question,action:draft,date};if(lectureChoice){entry.provenance=lectureChoice.provenance;entry.citation=lectureChoice.videoId&&lectureChoice.sources.length>1?lectureChoice.category:lectureChoice.citation;entry.sourceUrl=lectureChoice.sources[0].url;if(lectureChoice.videoId)entry.practiceId=lectureChoice.id;else entry.innerId=lectureChoice.id}try{localStorage.setItem(storage,JSON.stringify([entry,...saved().filter(p=>p.id!==packId)]));notice='이 기기에 저장했습니다.';location.hash='shelf'}catch{$('#status').textContent='브라우저에 저장할 수 없습니다. 화면을 떠나기 전에 내용을 복사해주세요.'}};
 }else if(page==='shelf'){
 view.innerHTML='<div class="eyebrow">내 기기에 보관한 기록</div><h1>내 노트</h1><p role="status" id="status">'+escape(notice)+'</p>'+saved().map(p=>'<article class="sheet"><small>다시 볼 날 · '+escape(p.date)+' · '+escape(p.name)+'</small><h2>'+escape(p.concern)+'</h2>'+((p.name==='김주환'&&p.provenance)?'<p class="hint">'+escape(p.provenance)+' · '+escape(p.citation)+savedLectureReferences(p)+'</p>':'')+'<b>나의 질문</b><p>'+escape(p.question)+'</p><b>다음 행동</b><p>'+escape(p.action)+'</p><div class="actions">'+button('노트 복사','data-copy="'+escape(p.id)+'"')+button('달력 알림 받기','class="quiet" data-calendar="'+escape(p.id)+'"')+'</div></article>').join('')+(saved().length?'':'<p>아직 저장한 노트가 없습니다. 고민을 고르고 나만의 질문을 남겨보세요.</p>')+back('ask','다른 고민 살펴보기');
 }else{location.replace('#ask');return}
 window.scrollTo(0,0);
 const heading=$('#reflection:not([hidden]) #reflection-heading')||$('h1,h2');if(heading){heading.tabIndex=-1;heading.classList.add('screenTitle');heading.focus({preventScroll:true})}
}
view.onclick=async e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.stop!==undefined){document.querySelector('#chapter-'+el.dataset.stop)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
 if(el.dataset.inner){
  lectureChoice=practiceEntry(el.dataset.inner)||innerEntry(Number(el.dataset.inner));
  topic={0:'inner',1:lectureChoice.category};
  choice=['joohan',lectureChoice.question,lectureChoice.reflection||bookNotes[lectureChoice.id]?.prompt||'이 관점을 내 상황에 비추어 볼 때, 내가 먼저 돌아볼 점은 무엇인가요?',lectureChoice.answer];
  question=choice[2];source='';draft='';date='';packId='';location.hash='pack';return;
 }
 if(el.dataset.topic){lectureChoice=null;concern=$('#concern')?.value.trim()||'';topic=topics.find(t=>t[0]===el.dataset.topic);location.hash='records/'+topic[0]}
 if(el.dataset.person!==undefined){lectureChoice=null;choice=topic[3][Number(el.dataset.person)];question=choice[2];source='';draft='';date='';packId='';location.hash='pack'}
 const p=saved().find(p=>p.id===(el.dataset.copy||el.dataset.calendar));if(!p)return;
 const note=[p.concern,p.name,p.question,p.action,p.date].join('\n');
 if(el.dataset.copy){try{await navigator.clipboard.writeText(note);$('#status').textContent='노트를 복사했습니다.'}catch{$('#status').textContent='자동 복사를 사용할 수 없습니다. 노트의 내용을 선택해 복사해주세요.'}}
 if(el.dataset.calendar){const clean=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;');const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mureobol Eoreun//Decision notebook//KO','BEGIN:VEVENT','UID:'+p.id+'@crossroads','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;VALUE=DATE:'+p.date.replaceAll('-',''),'SUMMARY:내 선택 다시 살펴보기','DESCRIPTION:'+clean(note),'BEGIN:VALARM','TRIGGER:-PT9H','ACTION:DISPLAY','DESCRIPTION:내 선택 다시 살펴보기','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');const url=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));const a=document.createElement('a');a.href=url;a.download='mureobol-eoreun-reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
};
window.addEventListener('hashchange',show);show();

view.addEventListener('pointermove',event=>{const hero=event.target.closest('.hero');if(hero){const box=hero.getBoundingClientRect();hero.style.setProperty('--mx',(event.clientX-box.left)+'px');hero.style.setProperty('--my',(event.clientY-box.top)+'px')}});
