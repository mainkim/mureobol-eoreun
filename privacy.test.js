import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {requestMaterial} from './privacy.js';
import {lectures} from './summaries.js';
const entries=JSON.parse(readFileSync(new URL('./inner.json',import.meta.url)));
test('cloud permission never includes the personal note, regardless of actual SDK route',()=>{
 const data={concern:'개인적으로 민감한 고민',topic:'휴학',record:'공개 기록',question:'기본 질문'};
 assert.deepEqual(requestMaterial({...data,allowCloud:false}),{concern:data.concern,record:data.record,question:data.question,allowCloud:false});
 const cloud=requestMaterial({...data,allowCloud:true});
 assert.equal(cloud.concern,'휴학');assert.ok(!JSON.stringify(cloud).includes(data.concern));
});
test('38 distinct Q&A preserve the two source lectures and paraphrase attribution',()=>{
 assert.deepEqual(entries.map(e=>e.id),Array.from({length:38},(_,i)=>i+1));
 assert.equal(new Set(entries.map(e=>e.category)).size,8);
 for(const e of entries){assert.ok(e.answer&&e.question&&e.provenance.includes('재서술'));assert.ok(e.sources.length);for(const s of e.sources){const url=new URL(s.url);assert.equal(url.hostname,'www.youtube.com');assert.equal(url.searchParams.get('v'),s.lecture===1?'G98Ohak4py0':'MKlQ7X6f09A');assert.equal(url.searchParams.get('t'),s.seconds+'s')}}
 assert.equal(lectures[0].sections.length,20);assert.equal(lectures[1].sections.length,14);
});
test('Korean app has independent notebook storage and no inherited Firebase deployment default',()=>{
 const main=readFileSync(new URL('./main.js',import.meta.url),'utf8');
 assert.ok(main.includes('mureobol-eoreun.notebook.v1'));assert.ok(!main.includes('crossroads.notebook.v1'));
 assert.deepEqual(JSON.parse(readFileSync(new URL('./.firebaserc',import.meta.url))),{projects:{}});
 const ai=readFileSync(new URL('./ai.js',import.meta.url),'utf8');assert.ok(ai.includes("const originalProject=config.projectId==='hackathon-b4455'"));assert.ok(ai.includes('configured=!originalProject&&'));
});
