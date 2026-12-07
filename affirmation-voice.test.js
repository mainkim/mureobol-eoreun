import assert from 'node:assert/strict';
import test from 'node:test';
import {makePraise} from './affirmation-voice.js';

test('patterns ground each compliment in the action the user actually described',()=>{
  const praise = makePraise([
    '지하철에서 내려서 낯선 길도 금방 찾아감',
    '빨래를 잘 갬',
    '분리수거 규칙을 잘 이해함',
    '예산을 잘 맞춤',
    '수납 공간을 깔끔히 씀',
  ]);
  const [directions,laundry,recycling,budget,storage,closing] = praise.split('\n\n');
  assert.match(directions,/지하철.*방향을 잡는 감각/u);
  assert.match(laundry,/빨래.*가지런하고/u);
  assert.match(recycling,/분리수거.*일상에 적용하는 꼼꼼함/u);
  assert.match(budget,/예산.*균형을 맞추는 감각/u);
  assert.match(storage,/수납 공간.*공간을 알뜰하게/u);
  assert.match(closing,/당신을 존경합니다\.$/u);
  assert.doesNotMatch(praise,/이런 점도|적어 주셨/u);
});

test('two cooking strengths each receive a distinct compliment',()=>{
  const [friedRice,eggRoll,closing] = makePraise([
    '김치볶음밥을 정말 맛있게 만들 수 있다',
    '계란말이를 예쁘게 만들 수 있다',
  ]).split('\n\n');
  assert.match(friedRice,/김치볶음밥.*재료의 맛을 살려/u);
  assert.match(eggRoll,/계란말이.*모양까지 깔끔하게 잡아내는 섬세한 손끝/u);
  assert.equal(closing,'김치볶음밥을 정말 맛있게 만들 수 있는 당신을 존경합니다.');
});

test('unfamiliar strengths retain the input and get a complete compliment',()=>{
  const [first,second,closing] = makePraise([
    '기념 우표를 잘 고름',
    '두 손으로 상자를 잘 들어요',
  ]).split('\n\n');
  assert.match(first,/기념 우표.*분명한 능력/u);
  assert.match(second,/두 손으로 상자.*솜씨/u);
  assert.doesNotMatch(second,/상자를 잘 듣/u);
  assert.match(closing,/당신을 존경합니다\.$/u);
});
