import test from 'node:test';
import assert from 'node:assert/strict';
import {bindHomeMusic} from './home-music.js';

function homepage({blocked=false}={}) {
  const page=Object.assign(new EventTarget(),{hidden:false,defaultView:new EventTarget()});
  const song=Object.assign(new EventTarget(),{
    paused:true, attempts:0, src:'song.mp3',
    async play(){
      if (++this.attempts===1 && blocked) throw new DOMException('gesture needed','NotAllowedError');
      this.paused=false;
      this.dispatchEvent(new Event('play'));
    },
    pause(){this.paused=true;this.dispatchEvent(new Event('pause'))},
    removeAttribute(key){delete this[key]},
    load(){this.released=true}
  });
  const action={};
  const button=Object.assign(new EventTarget(),{
    classList:{toggle(){}}, setAttribute(key,value){this[key]=value},
    querySelector:()=>action
  });
  const hero=Object.assign(new EventTarget(),{
    ownerDocument:page,closest:()=>null,
    querySelector:s=>s==='audio'?song:button
  });
  const exit=bindHomeMusic(hero);
  return {song,button,hero,action,exit,visible(show){
    page.hidden=!show;
    page.dispatchEvent(new Event('visibilitychange'));
  }};
}

test('home audio suspends when hidden and releases the track when leaving',()=>{
  const {song,action,exit,visible}=homepage();
  assert.equal(action.textContent,'일시정지');
  visible(false);
  assert.ok(song.paused);
  visible(true);
  assert.equal(song.paused,false);
  exit();
  visible(true);
  assert.ok(song.paused && song.released && !song.src);
  assert.equal(song.attempts,2);
});

test('a gesture unlocks blocked audio and a deliberate pause is respected on return',async()=>{
  const {song,hero,button,action,exit,visible}=homepage({blocked:true});
  await Promise.resolve();
  assert.equal(action.textContent,'재생');
  hero.dispatchEvent(new Event('click'));
  assert.equal(song.paused,false);
  button.dispatchEvent(new Event('click'));
  visible(false);
  visible(true);
  hero.dispatchEvent(new Event('click'));
  assert.ok(song.paused);
  exit();
  const back=homepage();
  assert.equal(back.song.attempts,0);
  back.button.dispatchEvent(new Event('click'));
  assert.equal(back.song.paused,false);
  back.exit();
});
