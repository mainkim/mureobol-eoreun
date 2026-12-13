import test from 'node:test';
import assert from 'node:assert/strict';
import {createInterview, duration, prompts} from './interview.js';

import {bookNotes,bookCitation,bookSearchText,renderBookNote} from './book-notes.js';
import {matchesPractice} from './clip-policy.js';
import {excerpts,lesson,strengthGuide} from './strength-guide.js';
import {clipParameters,clipTime} from './clip-policy.js';
import {readFileSync} from 'node:fs';

const end = duration * 1000;
test('one reply per question, with no default examples or double submissions', () => {
  const task = createInterview(0);
  assert.equal(task.tick(0), 180);
  assert.equal(prompts.length, 5);
  task.type('  ', 10);
  assert.equal(task.accept(20), false);
  for (let i = 0; i < 5; ++i) {
    assert.equal(task.index, i);
    task.type(' 강점 ' + i + ' ', 100 + i);
    assert.equal(task.accept(100 + i), true);
    assert.equal(task.accept(100 + i), false);
  }
  assert.equal(task.timed, false);
  assert.equal(task.reviewing, true);
  assert.ok(task.edit(2, end + 1));
  task.type('바꾼 답', end + 2);
  task.accept(end + 3);
  assert.deepEqual(task.answers, ['강점 0','강점 1','바꾼 답','강점 3','강점 4']);
  assert.equal(task.reviewing, true);
});
test('timeout freezes the last draft and ignores late input', () => {
  const task = createInterview(10);
  task.type('한 가지', 50);
  task.accept(55);
  assert.equal(task.tick(end), 1);
  task.type('두 번째', end);
  task.type('다른 답', end + 10);
  assert.deepEqual(task.answers, ['한 가지','두 번째']);
  assert.equal(task.expired, true);
  assert.equal(task.edit(0, end + 100), false);
  assert.equal(task.accept(end + 200), false);
  const blank = createInterview(0);
  assert.equal(blank.tick(end), 0);
  assert.deepEqual(blank.answers, []);
});
test('editing a previous answer retains the active draft, even on timeout', () => {
  const task = createInterview(0);
  task.type('첫 답', 0);
  task.accept(1);
  task.type('쓰던 글', 2);
  task.edit(0, 3);
  task.type('수정', 4);
  task.cancelEdit();
  assert.equal(task.value, '쓰던 글');
  assert.deepEqual(task.answers, ['첫 답']);
  task.edit(0, 5);
  task.type('새 답', 6);
  assert.equal(task.accept(7), true);
  assert.equal(task.value, '쓰던 글');
  task.edit(0, 8);
  task.type('', 9);
  task.tick(end);
  assert.deepEqual(task.answers, ['새 답', '쓰던 글']);
});

test('strength guide distinguishes book, lecture, training and measured neurofeedback',()=>{
  const guide=strengthGuide();
  assert.match(guide,/김치찌개[\s\S]*내 입으로 직접 말해요[\s\S]*받아 적는 모습[\s\S]*짝의 목소리/);
  assert.match(guide,/mPFC[\s\S]*나에 대한 긍정적인 정보[\s\S]*자기긍정/);
  assert.match(guide,/물어볼어른 예시[\s\S]*김치볶음밥/);
  assert.match(guide,/그림 1-1[\s\S]*기능적 연결성[\s\S]*49쪽[\s\S]*뉴로피드백[\s\S]*50~51쪽/);
  assert.match(guide,/개인의 뇌 활동을 측정하지 않아요/);
  assert.doesNotMatch(guide,/Moran|Speer|doi\.org|pubmed|당신의 뇌|활성화됐어요|활성화되었습니다/);
  const keys=[...guide.matchAll(/data-excerpt="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(keys,['interview','minds','brain','positive','network','caution','story','task','recognition','blind']);
  const links=[...guide.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(links,[
    ...keys.map(key=>'https://www.youtube.com/watch?v='+excerpts[key].videoId+'&amp;t='+excerpts[key].startSeconds+'s'),
    ...['hw4_kLaHOMg','ENm40KZM1_g','vNqK0GhTP6s','ZCty0wvogDo','2VTv6WW8Kn8','kLizfh-5vuE'].map(id=>'https://inzeum.com/lectures/'+id)
  ]);
});
test('book summaries use only supplied pages and known IDs across both archives',()=>{
  const records=['practices','inner'].flatMap(file=>JSON.parse(readFileSync(new URL('./'+file+'.json',import.meta.url))));
  assert.equal(Object.keys(bookNotes).length,28);
  for(const [id,note] of Object.entries(bookNotes)){
    const record=records.find(row=>String(row.id)===id);
    assert.ok(record);
    assert.ok(note.pages.match(/\d+/g).every(n=>(n>=11&&n<=25)||(n>=46&&n<=53)||(n>=616&&n<=626)));
    assert.ok(note.text.length>50 && !/[<>]/.test(note.text));
    assert.ok(renderBookNote(id).includes(bookCitation(id)) && renderBookNote(id).includes(note.text));
    if(id.startsWith('p')) assert.ok(matchesPractice(record,note.text.substring(0,30),''));
  }
  assert.equal(renderBookNote('p19'),'');
  assert.match(bookCitation(37),/48~51쪽/);
  assert.match(bookCitation('p18'),/616~617쪽/);
});
test('preface explanations keep book examples, lectures and app questions distinct',()=>{
  const guide=strengthGuide();
  assert.match(guide,/서문 15~16쪽/);
  assert.match(guide,/자기참조과정[\s\S]*자타긍정[\s\S]*용서·연민·사랑·수용·감사·존중[\s\S]*서문 23~24쪽/);
  assert.match(guide,/서문 17쪽[\s\S]*음악[\s\S]*경험자아[\s\S]*기억자아[\s\S]*배경자아[\s\S]*물어볼어른에서 해 보기/);
  assert.match(guide,/자기조절력[\s\S]*대인관계력[\s\S]*자기동기력[\s\S]*서문 19쪽, 21쪽/);
  const expected = {p5:'17',p12:'19~20',p31:'18~19',5:'16',30:'19쪽, 21',35:'23~24'};
  const rows=['practices','inner'].flatMap(f=>JSON.parse(readFileSync(new URL('./'+f+'.json',import.meta.url))));
  for(const [id,pages] of Object.entries(expected)){
    const row=rows.find(item=>String(item.id)===id);
    assert.equal(bookCitation(id),'김주환 『내면소통』 · 서문 '+pages+'쪽');
    const {prompt}=bookNotes[id];
    assert.ok(row.reflection || prompt);
    if(prompt){
      assert.ok(!row.reflection && !/[<>]/.test(prompt));
      assert.ok(bookSearchText(id).includes(prompt));
      assert.ok(renderBookNote(id).split('</aside>')[1].includes(prompt));
    }
  }
  assert.equal(bookSearchText('p19'),'');
  assert.ok(matchesPractice(rows.find(row=>row.id==='p31'),'서문 18~19쪽',''));
});
test('every training excerpt uses the named video and the same interval on the button and player',()=>{
  const intervals={
    task:[4833,4881],network:[39,80],brain:[103,137],interview:[5106,5181],recognition:[6663,6760],
    positive:[192,227],story:[3740,3789],minds:[3507,3568],care:[2871,2915],caution:[4548,4583],blind:[5254,5298],awe:[4378,4398],
    practice:[5355,5444],pair:[5017,5090],respect:[6124,6147],love:[5756,5783],check:[6481,6504]
  };
  assert.deepEqual(Object.keys(excerpts).sort(),Object.keys(intervals).sort());
  for(const [key,[startSeconds,endSeconds]] of Object.entries(intervals)){
    const videoId={positive:'vNqK0GhTP6s',story:'2VTv6WW8Kn8',love:'vNqK0GhTP6s',minds:'2VTv6WW8Kn8',care:'ENm40KZM1_g',caution:'hw4_kLaHOMg'}[key]??'kLizfh-5vuE';
    assert.deepEqual(clipParameters(excerpts[key]),{videoId,startSeconds,endSeconds});
    const markup=lesson(key,'강의');
    assert.ok(markup.includes(videoId+'&amp;t='+startSeconds+'s'));
    assert.ok(markup.includes(clipTime(startSeconds)+'–'+clipTime(endSeconds)));
  }
});
test('related questions retain the original clips and link the additional explanation',()=>{
  const data=JSON.parse(readFileSync(new URL('./practices.json',import.meta.url)));
  for(const [id,key] of [['p16','respect'],['p17','recognition'],['p18','interview']]){
    const entry=data.find(r=>r.id===id);
    assert.ok(entry.reflection && entry.sources.length>=2);
    assert.deepEqual(clipParameters(entry.sources.at(-1)),clipParameters(excerpts[key]));
  }
});
