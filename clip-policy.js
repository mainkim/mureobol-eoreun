export function clipTime(value){const s=Math.floor(value),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':':'')+(h?String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')}
export function clipParameters(record){
 if(!/^[a-zA-Z0-9_-]{11}$/.test(record.videoId)||!Number.isInteger(record.startSeconds)||!Number.isInteger(record.endSeconds)||record.startSeconds<0||record.endSeconds<=record.startSeconds)throw Error('확인된 재생 구간이 없습니다.');
 return {videoId:record.videoId,startSeconds:record.startSeconds,endSeconds:record.endSeconds};
}
