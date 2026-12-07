// Official YouTube IFrame Player API. No downloaded or rehosted media.
import {clipParameters,clipTime} from './clip-policy.js';
let apiPromise,active=null,sequence=0;
function loadAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(apiPromise)return apiPromise;
 apiPromise=new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{apiPromise=null;reject(Error('유튜브 연결 시간이 초과되었습니다. 다시 시도하거나 원본 영상에서 들어주세요.'))},15000);
  const previous=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);previous?.();resolve(window.YT)};
  let script=document.querySelector('script[data-youtube-api]');
  if(!script){script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.dataset.youtubeApi='true';script.onerror=()=>{clearTimeout(timer);script.remove();apiPromise=null;reject(Error('유튜브를 불러오지 못했습니다. 원본 영상 링크를 이용해주세요.'))};document.head.append(script)}
 });
 return apiPromise;
}
export function closeClip(){
 sequence++;
 if(!active)return;
 const old=active;active=null;clearInterval(old.timer);
 old.player?.destroy();old.mount.replaceChildren();
}
export async function openClip(record,mount){
 closeClip();const token=sequence;
 mount.innerHTML='<div class="player-shell"><div class="player-target"></div></div><p class="player-status" role="status">원본 유튜브 구간을 불러오고 있습니다…</p><div class="actions"><button class="quiet" data-replay>이 구간 다시 듣기</button><button class="quiet" data-close-player>플레이어 닫기</button></div><p class="hint">재생 버튼을 누르면 유튜브에 연결됩니다. '+clipTime(record.startSeconds)+'–'+clipTime(record.endSeconds)+' 구간이 끝나면 멈춥니다. 영상의 전체 맥락은 원본에서 확인할 수 있습니다.</p>';
 const current={mount,player:null,timer:null};active=current;
 const status=mount.querySelector('.player-status');
 mount.querySelector('[data-close-player]').onclick=()=>closeClip();
 mount.querySelector('[data-replay]').onclick=()=>current.player?.loadVideoById(clipParameters(record));
 try{
  const YT=await loadAPI();if(token!==sequence||!mount.isConnected)return;
  current.player=new YT.Player(mount.querySelector('.player-target'),{
   width:'100%',height:'250',videoId:record.videoId,
   playerVars:{playsinline:1,origin:location.origin,rel:0,hl:'ko',cc_lang_pref:'ko',start:record.startSeconds,end:record.endSeconds},
   events:{
    onReady:({target})=>{if(token!==sequence)return;target.getIframe().title=record.lectureTitle+' · '+clipTime(record.startSeconds)+'–'+clipTime(record.endSeconds);target.loadVideoById(clipParameters(record));status.textContent='원본 영상 · '+clipTime(record.startSeconds)+'–'+clipTime(record.endSeconds);},
    onAutoplayBlocked:()=>{status.textContent='플레이어의 재생 버튼을 눌러 이 구간을 들어주세요.'},
    onError:({data})=>{status.textContent=([101,150].includes(data)?'이 영상은 외부 재생이 제한되어 있습니다.':data===153?'브라우저가 유튜브에 재생 정보를 전달하지 못했습니다.':'지금 이 영상을 재생할 수 없습니다.')+' 아래 원본 영상 링크에서 같은 시간부터 들을 수 있습니다.'},
    onStateChange:({data,target})=>{
     if(token!==sequence)return;
     clearInterval(current.timer);
     if(data===YT.PlayerState.ENDED){status.textContent='선택한 구간을 모두 들었습니다.';return}
     if(data!==YT.PlayerState.PLAYING)return;
     current.timer=setInterval(()=>{
      const time=target.getCurrentTime();
      // Native seeking can clear YouTube's endSeconds; keep our chosen bounds.
      if(time>=record.endSeconds||time<record.startSeconds-1){target.pauseVideo();status.textContent=time>=record.endSeconds?'선택한 구간을 모두 들었습니다.':'선택 구간을 벗어나 멈췄습니다. 다시 듣기를 눌러주세요.';clearInterval(current.timer);return}
      status.textContent='듣는 중 · '+clipTime(time)+' / 구간 끝 '+clipTime(record.endSeconds);
     },250);
    }
   }
  });
  mount.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }catch(error){if(token===sequence)status.textContent=error.message}
}
