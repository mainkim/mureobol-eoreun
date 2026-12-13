import test from 'node:test';
import assert from 'node:assert/strict';
import {createInterview, duration, prompts} from './interview.js';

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
