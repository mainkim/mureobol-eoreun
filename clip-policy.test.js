import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clipParameters,clipTime,practiceClips,matchesPractice} from './clip-policy.js';
const records=JSON.parse(readFileSync(new URL('./practices.json',import.meta.url)));
const original=JSON.parse(readFileSync(new URL('./inner.json',import.meta.url)));
const find=id=>records.find(r=>r.id===id);
const videos={감사:'2VTv6WW8Kn8',수용:'ZCty0wvogDo',용서:'hw4_kLaHOMg',연민:'ENm40KZM1_g',사랑:'vNqK0GhTP6s',존중:'kLizfh-5vuE'};
const durations={감사:7081,수용:6138,용서:5737,연민:6506,사랑:5793,존중:7144};

test('the earlier 18 and 38 entries remain distinct from the 20 additions',()=>{
 assert.equal(records.length,38);
 assert.equal(new Set([...records,...original].map(r=>r.question)).size,76);
 for(let i=1;i<=38;i++)assert.ok(find('p'+i));
 const added=records.filter(r=>Number(r.id.slice(1))>18);
 for(const topic of Object.keys(videos))assert.ok(added.filter(r=>r.practice===topic).length>=3);
 for(const r of added){
  assert.ok(r.reflection.endsWith('?'));
  assert.ok(r.answer && r.provenance && r.evidence);
 }
});
test('all 41 source intervals point to the correct official outline and video at the stated time',()=>{
 const all=records.flatMap(practiceClips);
 assert.equal(all.length,41);
 for(const clip of all){
  const {videoId,startSeconds,endSeconds}=clipParameters(clip);
  assert.equal(videoId,videos[clip.practice]);
  assert.ok(endSeconds-startSeconds>=20 && endSeconds-startSeconds<=120);
  assert.ok(endSeconds<=durations[clip.practice]);
  assert.equal(clip.startLabel,clipTime(startSeconds));
  assert.equal(clip.endLabel,clipTime(endSeconds));
  assert.ok(clip.verification.method.includes('자막') && clip.verification.startCue && clip.verification.endCue);
  assert.equal(clip.url,'https://www.youtube.com/watch?v='+videoId+'&t='+startSeconds+'s');
  assert.equal(clip.outlineUrl,'https://inzeum.com/lectures/'+videoId);
 }
});
test('both lecture filters find the same marriage question with three independent clips',()=>{
 const record=find('p19');
 assert.deepEqual(practiceClips(record).map(clipParameters),[
  {videoId:videos.사랑,startSeconds:3419,endSeconds:3497},
  {videoId:videos.존중,startSeconds:6027,endSeconds:6060},
  {videoId:videos.존중,startSeconds:6124,endSeconds:6155}
 ]);
 assert.match(record.answer,/경멸.*존 가트맨.*이혼을 예측.*\n\n.*존중 고백/);
 assert.equal(record.support.url,'https://www.gottman.com/blog/the-four-horsemen-contempt/');
 for(const topic of ['사랑','존중','']){
  for(const term of ['부부','경멸','가트맨','이혼 예측','존중고백','존중 고백','사랑고백','부부 싸움']) assert.ok(matchesPractice(record,term,topic));
 }
 assert.equal(matchesPractice(record,'부부','연민'),false);
 assert.equal(matchesPractice(find('p1'),'감사','감사'),true);
});
test('p19 separates the lecture from the research and cites three papers and a book',()=>{
 const record=find('p19');
 const {method,finding,sources}=record.research;
 assert.match(method,/79쌍.*15분/);
 assert.match(finding,/14년.*22쌍.*9쌍.*13쌍/);
 assert.doesNotMatch(record.answer,/79쌍|14년/);
 assert.deepEqual(sources.map(s=>s.year),[1992,1993,1994,2000]);
 assert.deepEqual(sources.filter(s=>s.doi).map(s=>s.doi),[
  '10.1037/0022-3514.63.2.221','10.1037/0893-3200.7.1.57','10.1111/j.1741-3737.2000.00737.x'
 ]);
 for (const item of sources) {
  assert.ok(item.title && item.publication && item.text && item.authors);
  assert.equal(new URL(item.url).protocol,'https:');
  if(item.doi) assert.match(item.url,/\.pdf/);
 }
 assert.ok(matchesPractice(record,'레벤슨','존중'));
});
test('the relationship anxiety entry links both the actual question and the explanation of confluent love',()=>{
 const record=find('p22');
 assert.deepEqual(practiceClips(record).map(clipParameters),[
  {videoId:videos.사랑,startSeconds:5615,endSeconds:5657},
  {videoId:videos.사랑,startSeconds:3713,endSeconds:3823}
 ]);
 assert.match(record.answer,/로맨틱 러브.*집착.*\n\n.*컨플루언트 러브.*합리적 사랑/);
 for(const term of ['연락 불안','로맨틱러브','집착','컨플루언트 러브','합리적 사랑']) assert.ok(matchesPractice(record,term,'사랑'));
});
test('YouTube requests include an absolute end time and reject incomplete ranges',()=>{
 const first=find('p1');
 assert.deepEqual(clipParameters(first),{videoId:'2VTv6WW8Kn8',startSeconds:1236,endSeconds:1276});
 for (const invalid of [{endSeconds:null},{endSeconds:1},{videoId:'invalid'}])assert.throws(()=>clipParameters({...first,...invalid}));
 assert.equal(clipTime(5980),'1:39:40');assert.equal(clipTime(66),'1:06');
});
