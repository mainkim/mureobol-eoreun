import {clipTime} from './clip-policy.js';

// Boundaries follow the Korean caption cues of the original public lectures.
const respectVideo = 'kLizfh-5vuE';
export const excerpts = {
  task: {videoId: respectVideo, startSeconds: 4833, endSeconds: 4881, lectureTitle: '존중 강의 · 강점 다섯 가지 떠올리기'},
  network: {videoId: respectVideo, startSeconds: 39, endSeconds: 53, lectureTitle: '존중 강의 · 마음근력과 내측 전전두피질'},
  brain: {videoId: respectVideo, startSeconds: 103, endSeconds: 137, lectureTitle: '존중 강의 · 나와 타인에 관한 정보 처리'},
  interview: {videoId: respectVideo, startSeconds: 5106, endSeconds: 5181, lectureTitle: '존중 강의 · 강점을 떠올리고 말하고 다시 듣는 과정'},
  recognition: {videoId: respectVideo, startSeconds: 6663, endSeconds: 6760, lectureTitle: '존중 강의 · 강점을 말할 때와 인정을 받을 때'},
  practice: {videoId: respectVideo, startSeconds: 5355, endSeconds: 5444, lectureTitle: '존중 강의 · 나와 주변 사람의 장점을 찾는 습관'},
  pair: {videoId: respectVideo, startSeconds: 5017, endSeconds: 5090, lectureTitle: '존중 강의 · 짝이 말한 강점을 대신 소개하는 방법'},
  respect: {videoId: respectVideo, startSeconds: 6124, endSeconds: 6147, lectureTitle: '존중 강의 · 마음속으로 건네는 존중 고백'},
  love: {videoId: 'vNqK0GhTP6s', startSeconds: 5756, endSeconds: 5783, lectureTitle: '사랑 강의 · 나와 주변 사람의 건강과 행복'},
  check: {videoId: respectVideo, startSeconds: 6481, endSeconds: 6504, lectureTitle: '존중 강의 · 내면소통의 변화 살피기'},
};

export function lesson(key, label) {
  const clip = excerpts[key];
  return `<div class="respect-lesson">
    <button type="button" class="lesson-play" data-excerpt="${key}">
      <span aria-hidden="true">▶</span> ${label} <small>${clipTime(clip.startSeconds)}–${clipTime(clip.endSeconds)}</small>
    </button>
    <a href="https://www.youtube.com/watch?v=${clip.videoId}&amp;t=${clip.startSeconds}s"
       aria-label="${clip.lectureTitle} 원본 영상" target="_blank" rel="noreferrer">원본 ↗</a>
    <div class="lesson-player lecture-page"></div>
  </div>`;
}

export function strengthGuide() {
  return `<div class="reflection-insight">
    <div class="eyebrow">김주환 교수의 「존중」 강의 요약</div>
    <h2 id="reflection-heading" tabindex="-1">내 강점을 떠올릴 때</h2>
    <p>내가 뭘 잘하지? 김주환 교수는 이 질문에 답을 찾는 순간부터 <strong>자기긍정</strong>이 시작된다고 설명해요.</p>
    ${lesson('interview','김주환 교수의 단계별 설명')}
    <h3>왜 내측 전전두피질(mPFC)이 관여할까요?</h3>
    <p>김 교수에 따르면 mPFC를 중심으로 한 뇌의 여러 영역은 나와 다른 사람에 관한 정보를 처리해요. 내가 잘하는 일을 찾을 때는 그중에서도 <strong>나에 대한 긍정적인 정보</strong>를 떠올리게 돼요. 김 교수는 이 과정에서 mPFC가 활성화된다고 설명해요.</p>
    ${lesson('network','마음근력과 mPFC')}
    ${lesson('brain','나와 타인에 대한 긍정')}
  </div>
  <div class="reflection-why">
    <div class="eyebrow">존중 강의 속 실습</div>
    <h2>강점 발견 인터뷰</h2>
    <ol class="strength-story">
      <li><strong>잘하는 일 다섯 가지를 떠올려요</strong>
        <p>김 교수는 요리 중에서도 특히 김치찌개를 잘 끓이는 예를 들어요.</p></li>
      <li><strong>내 입으로 직접 말해요</strong>
        <p>짝이 무엇을 잘하느냐고 물으면, 내가 떠올린 강점을 하나씩 말해요.</p></li>
      <li><strong>짝이 받아 적는 모습을 봐요</strong>
        <p>내가 잘하는 일을 말하는 동안, 눈앞에서 짝이 그 이야기를 하나하나 적어요.</p></li>
      <li><strong>짝의 목소리로 다시 들어요</strong>
        <p>이번에는 짝이 다른 사람들 앞에서 내 강점을 소개해요. 김 교수는 이때 한 번 더 기분이 좋아진다고 설명해요.</p></li>
    </ol>
    ${lesson('task','다섯 가지 강점과 김치찌개 예시')}
  </div>
  <div class="reflection-evidence">
    <h3>칭찬을 받을 때와 내 강점을 말할 때는 어떻게 다를까요?</h3>
    <p>김 교수는 다른 사람의 인정을 받아 느끼는 기쁨을 <strong>사회적 보상</strong>이라고 설명해요. 내 강점을 말할 때는 스스로 나의 좋은 점에 주목해요. 두 경험이 이어질 수도 있어요. 회사에서 상을 받은 뒤, 내가 해낸 일을 돌아보며 자부심을 느끼는 경우가 그 예예요.</p>
    ${lesson('recognition','인정받는 기쁨과 자기긍정')}
    <p class="guide-sources"><a href="https://inzeum.com/lectures/${respectVideo}" target="_blank" rel="noreferrer">내면소통연구소 · 존중 강의 목차 ↗</a></p>
    <p class="hint"><strong>물어볼어른에서는</strong> 짝과 함께하는 실습을 혼자 연습할 수 있도록 구성했어요. 3분 동안 직접 쓴 답을 연습용 음성으로 다시 들어요. 이 앱은 개인의 뇌 활동을 측정하지 않아요.</p>
  </div>`;
}
