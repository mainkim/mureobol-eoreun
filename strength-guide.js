import {clipTime} from './clip-policy.js';

// Boundaries follow the Korean caption cues of the original public lectures.
const respectVideo = 'kLizfh-5vuE';
export const excerpts = {
  task: {videoId: respectVideo, startSeconds: 4833, endSeconds: 4881, lectureTitle: '존중 강의 · 강점 다섯 가지 떠올리기'},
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
    <div class="eyebrow">물어볼어른의 연습 예시</div>
    <h2 id="reflection-heading" tabindex="-1">내 강점을 떠올릴 때</h2>
    <ol class="strength-story">
      <li><strong>한 장면을 떠올려요</strong>
        <p>친구가 힘든 얘기를 하다 한참 동안 말을 멈췄어요.</p></li>
      <li><strong>그때 내가 한 일을 짚어 봐요</strong>
        <p>조언을 해 주고 싶었지만, 친구가 다시 입을 열 때까지 기다렸어요.</p></li>
      <li><strong>그 행동에서 내 강점을 찾아요</strong>
        <p>‘나는 상대가 자기 속도로 말할 수 있게 기다려 주는 사람이구나.’</p></li>
    </ol>
    ${lesson('interview','김주환 교수의 강점 발견 인터뷰')}
  </div>
  <div class="reflection-why">
    <div class="eyebrow">김주환 교수의 존중 강의 · 요약</div>
    <h2>왜 mPFC가 관여할까요?</h2>
    <p>김주환 교수는 <strong>내측 전전두피질(mPFC)</strong>을 중심으로 한 뇌의 여러 영역이 나와 타인에 관한 정보를 처리한다고 설명해요. 내가 뭘 잘하는지 스스로 찾는 동안에도 나에 대한 긍정적인 정보를 처리하기 때문에 mPFC가 활성화된다고 봐요.</p>
    <p><strong>‘기다렸다’에서 ‘나는 어떤 사람인가’로</strong><br>‘나는 잘 기다려 주는 편인가?’에 답하려면 그날 내 행동이 평소의 나를 얼마나 잘 보여 주는지 판단해야 해요. 이렇게 정보를 나와 연결하는 걸 <strong>자기참조 처리</strong>라고 해요. 이때 내가 잘한 점에 주목하는 게 이 연습의 <strong>자기긍정</strong>이에요.</p>
    ${lesson('brain','나와 타인에 대한 긍정')}
  </div>
  <div class="reflection-evidence">
    <p class="evidence-summary"><strong>연구에서 확인한 점</strong> 한 뇌영상 실험에서 mPFC는 참가자가 자신을 잘 설명한다고 여긴 말에 더 크게 반응했어요. 그 말이 긍정적인지 부정적인지에 따른 차이는 뚜렷하지 않았어요. 이 인터뷰에서는 개인의 뇌 활동을 측정하지 않아요.</p>
    <details>
      <summary>뇌가 ‘활성화된다’는 건 어떻게 알 수 있나요?</summary>
      <p>아래 두 연구에서는 기능적 자기공명영상(fMRI)으로 뇌에 흐르는 혈액의 산소 상태에 따라 달라지는 신호를 살폈어요. 연구진은 두 조건을 비교해 한쪽에서 더 큰 신호가 나타나면 그때 해당 부위가 더 활발하게 활동한 것으로 해석해요.</p>
      <p class="hint">물어볼어른이 강의 이해를 돕기 위해 별도로 찾아본 연구예요. 두 연구 모두 이 3분 인터뷰의 효과를 시험한 것은 아니에요.</p>
      <div class="strength-studies">
        <article>
          <h3>이 말은 나를 잘 설명할까?</h3>
          <p>참가자들은 ‘정직하다’, ‘게으르다’ 같은 말이 자신에게 맞는지 판단했어요. 자신을 잘 설명한다고 여긴 특성에 mPFC가 더 크게 반응했고, 장점과 단점 사이에는 유의한 차이가 없었어요.</p>
          <a href="https://doi.org/10.1162/jocn.2006.18.9.1586" target="_blank" rel="noreferrer">Moran 외 (2006) · 논문 ↗</a>
          <cite lang="en">Neuroanatomical Evidence for Distinct Cognitive and Affective Components of Self. Journal of Cognitive Neuroscience, 18, 1586–1594.</cite>
        </article>
        <article>
          <h3>기억을 떠올리며 어떤 기분이 들까?</h3>
          <p>연구진은 즐거웠던 기억과 감정이 두드러지지 않는 일상 기억을 떠올릴 때를 비교했어요. 회상하는 동안 기분이 좋았다고 보고할수록 mPFC와 선조체 일부의 신호가 더 컸어요.</p>
          <a href="https://doi.org/10.1016/j.neuron.2014.09.028" target="_blank" rel="noreferrer">Speer 외 (2014) · 논문 ↗</a>
          <cite lang="en">Savoring the Past: Positive Memories Evoke Value Representations in the Striatum. Neuron, 84, 847–856.</cite>
        </article>
      </div>
    </details>
    <details>
      <summary>내 강점을 직접 말하는 것과 칭찬을 듣는 건 어떻게 다른가요?</summary>
      <p>김 교수는 누군가의 인정을 받아 기쁜 경우와 스스로 잘한 점을 알아보고 뿌듯한 경우를 구분해요. 다른 사람에게 받은 칭찬도 내가 해낸 일을 스스로 인정하는 계기가 될 수 있다고 설명해요.</p>
      <p>강의에서는 자기 강점을 짝에게 말하고, 짝이 그 말을 받아 적는 모습을 본 뒤, 짝이 내 강점을 소개하는 말을 들어요. 여기서는 내가 쓴 답을 바탕으로 만든 음성을 들으며 어떤 말에 스스로 고개가 끄덕여지는지 살펴봐요.</p>
      ${lesson('recognition','인정받는 기쁨과 자기긍정')}
    </details>
    <p class="guide-sources"><a href="https://inzeum.com/lectures/${respectVideo}" target="_blank" rel="noreferrer">내면소통연구소 · 존중 강의 목차 ↗</a></p>
  </div>`;
}
