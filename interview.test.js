import test from 'node:test';
import assert from 'node:assert/strict';
import {createInterview, duration, prompts} from './interview.js';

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

test('strength guide uses only the respect lecture and distinguishes the app exercise',()=>{
  const guide=strengthGuide();
  assert.match(guide,/김치찌개[\s\S]*내 입으로 직접 말해요[\s\S]*받아 적는 모습[\s\S]*짝의 목소리/);
  assert.match(guide,/mPFC[\s\S]*나에 대한 긍정적인 정보[\s\S]*자기긍정/);
  assert.match(guide,/개인의 뇌 활동을 측정하지 않아요/);
  assert.deepEqual([...guide.matchAll(/data-excerpt="([^"]+)"/g)].map(m=>m[1]),
    ['interview','network','brain','task','recognition']);
  const links=[...guide.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,6);
  assert.ok(links.every(link=>link.startsWith('https://www.youtube.com/watch?v=kLizfh-5vuE&amp;t=') ||
    link==='https://inzeum.com/lectures/kLizfh-5vuE'));
  assert.doesNotMatch(guide,/자기참조|긍정적 기억|연구진|뇌영상 실험/);
  assert.doesNotMatch(guide,/당신의 뇌|활성화됐어요|활성화되었습니다/);
});
test('every training excerpt uses the named video and the same interval on the button and player',()=>{
  const intervals={
    task:[4833,4881],network:[39,53],brain:[103,137],interview:[5106,5181],recognition:[6663,6760],
    practice:[5355,5444],pair:[5017,5090],respect:[6124,6147],love:[5756,5783],check:[6481,6504]
  };
  assert.deepEqual(Object.keys(excerpts).sort(),Object.keys(intervals).sort());
  for(const [key,[startSeconds,endSeconds]] of Object.entries(intervals)){
    const videoId=key==='love'?'vNqK0GhTP6s':'kLizfh-5vuE';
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
