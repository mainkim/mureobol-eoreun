import {bookSearchText} from './book-notes.js';

export function clipTime(value){const s=Math.floor(value),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':':'')+(h?String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')}
export function clipParameters(record){
 if(!/^[a-zA-Z0-9_-]{11}$/.test(record.videoId)||!Number.isInteger(record.startSeconds)||!Number.isInteger(record.endSeconds)||record.startSeconds<0||record.endSeconds<=record.startSeconds)throw Error('확인된 재생 구간이 없습니다.');
 return {videoId:record.videoId,startSeconds:record.startSeconds,endSeconds:record.endSeconds};
}

// The original 18 records store the first interval on the record itself.
export function practiceClips(record) {
  return record.sources.map((source,index) => index ? source : {...record,url:source.url});
}

export function matchesPractice(record, search, topic) {
  const clips = practiceClips(record);
  if (topic && !clips.some(clip => clip.practice === topic)) return false;
  const normalize = value => value.normalize('NFC').toLowerCase().replace(/\s+/gu,'');
  const term = normalize(search);
  if (!term) return true;
  const text = [record.question,record.answer,record.keywords,bookSearchText(record.id),...clips.flatMap(c=>[c.practice,c.evidence])];
  return text.some(value=>value && normalize(value).includes(term));
}
