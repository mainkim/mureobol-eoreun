import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clipParameters,clipTime} from './clip-policy.js';
const records=JSON.parse(readFileSync(new URL('./practices.json',import.meta.url)));
test('all six practices have three fixed Q&A and explicitly reviewed source ranges',()=>{
 assert.equal(records.length,18);for(const name of ['감사','수용','용서','연민','사랑','존중'])assert.equal(records.filter(r=>r.practice===name).length,3);
 assert.equal(new Set(records.map(r=>r.id)).size,18);
 for(const r of records){const clip=clipParameters(r);assert.ok(clip.endSeconds-clip.startSeconds>=20);assert.ok(clip.endSeconds-clip.startSeconds<=120);assert.ok(r.answer&&r.question&&r.verification.method.includes('자막'));assert.equal(new URL(r.sources[0].url).searchParams.get('t'),r.startSeconds+'s');assert.equal(new URL(r.outlineUrl).pathname,'/lectures/'+r.videoId)}
});
test('YouTube requests include an absolute end time and reject incomplete ranges',()=>{
 assert.deepEqual(clipParameters(records[0]),{videoId:'2VTv6WW8Kn8',startSeconds:1236,endSeconds:1276});
 assert.throws(()=>clipParameters({...records[0],endSeconds:null}));assert.throws(()=>clipParameters({...records[0],endSeconds:1}));assert.throws(()=>clipParameters({...records[0],videoId:'invalid'}));
 assert.equal(clipTime(5980),'1:39:40');assert.equal(clipTime(66),'1:06');
});
