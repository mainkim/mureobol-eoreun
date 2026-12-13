import {clipTime} from './clip-policy.js';

// Boundaries follow the Korean caption cues of the original public lectures.
const respectVideo = 'kLizfh-5vuE';
export const excerpts = {
  task: {videoId: respectVideo, startSeconds: 4833, endSeconds: 4881, lectureTitle: '존중 강의 · 강점 다섯 가지 떠올리기'},
  network: {videoId: respectVideo, startSeconds: 39, endSeconds: 80, lectureTitle: '존중 강의 · 편도체 안정화와 전전두피질 활성화'},
  brain: {videoId: respectVideo, startSeconds: 103, endSeconds: 137, lectureTitle: '존중 강의 · 나와 타인에 관한 정보 처리'},
  minds: {videoId: '2VTv6WW8Kn8', startSeconds: 3507, endSeconds: 3568, lectureTitle: '감사 강의 · 내 생각과 상대의 마음을 헤아릴 때'},
  care: {videoId: 'ENm40KZM1_g', startSeconds: 2871, endSeconds: 2915, lectureTitle: '연민 강의 · 나와 타인을 보살피는 마음'},
  caution: {videoId: 'hw4_kLaHOMg', startSeconds: 4548, endSeconds: 4583, lectureTitle: '용서 강의 · 편도체 안정화라는 비유'},
  blind: {videoId: respectVideo, startSeconds: 5254, endSeconds: 5298, lectureTitle: '존중 강의 · 내 장점이 잘 보이지 않는 이유'},
  awe: {videoId: respectVideo, startSeconds: 4378, endSeconds: 4398, lectureTitle: '존중 강의 · 자연에서 느낀 경외심을 사람에게'},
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

function lectureOutlines() {
  return ['interview', 'minds', 'caution', 'care'].map(key => {
    const {videoId, lectureTitle} = excerpts[key];
    return `<a href="https://inzeum.com/lectures/${videoId}" target="_blank" rel="noreferrer">${lectureTitle.split(' ')[0]} ↗</a>`;
  }).join(' ');
}

export function strengthGuide() {
  return `<div class="reflection-insight">
    <div class="eyebrow">김주환 교수의 「존중」과 「감사」 강의</div>
    <h2 id="reflection-heading" tabindex="-1">내 강점을 떠올릴 때</h2>
    <p>“내가 뭘 잘하지?” 김주환 교수는 이 질문에 답을 찾는 순간부터 <strong>자기긍정</strong>이 시작된다고 설명해요. 아직 아무도 나를 칭찬해 주지 않았는데도요.</p>
    ${lesson('interview','존중 · 강점을 찾고 말하고 다시 듣기')}
    <h3>왜 내측 전전두피질(mPFC)이 관여할까요?</h3>
    <p>“그때 나는 무슨 생각을 했지? 왜 그렇게 느꼈지?” 김 교수는 내 생각과 감정, 믿음을 마음에 그려 볼 때 <strong>mPFC를 중심으로 한 신경망</strong>이 관여한다고 설명해요. “상대는 어떤 마음이었을까?” 하고 다른 사람의 입장을 헤아릴 때도 비슷한 신경망을 써요.</p>
    <div class="strength-example">
      <span class="eyebrow">물어볼어른 예시 · 같은 장면을 다시 보기</span>
      <p>“오늘은 김치볶음밥이 고슬고슬하게 됐다.”</p>
      <p>“밥이 좀 질어서 평소보다 센 불에 볶았지. <strong>나는 밥 상태에 맞춰 불 조절을 잘하는구나.</strong>”</p>
    </div>
    <p>처음엔 볶음밥이 어땠는지 떠올렸어요. 두 번째는 <strong>내가 무엇을 보고 어떻게 판단했는지</strong> 되짚었죠. 그제야 늘 하던 불 조절이 내가 잘하는 일로 보이기 시작해요.</p>
    <p>그러니까 강점을 찾을 때는 두 가지를 함께 해요. 내 행동에 비춰 내가 어떤 사람인지 생각하고, 그중에서도 <strong>나에 대한 긍정적인 정보</strong>에 주의를 기울여요. 김 교수는 이렇게 강점을 찾고 말하는 동안 mPFC가 활성화된다고 설명해요.</p>
    ${lesson('minds','감사 · 내 마음과 상대의 입장을 헤아릴 때')}
    ${lesson('brain','존중 · 자기긍정과 타인긍정')}
    <button type="button" class="guide-jump" id="to-reflection"></button>
  </div>
  <div class="reflection-why">
    <div class="eyebrow">김주환 『내면소통』 · 46~51쪽</div>
    <h2>긴장할 때는 왜 생각이 잘 안 날까요?</h2>
    <p>갑자기 위험이 닥치면 몸이 재빨리 움직여야 해요. 그런데 발표나 면접에서는 질문의 뜻을 살피고, 상대의 입장도 생각하면서 차분히 답을 골라야 하죠.</p>
    <p>김 교수는 이때도 위험에 맞닥뜨린 것처럼 편도체가 과도하게 활성화되면, 전전두피질이 맡는 <strong>‘천천히 생각하기’</strong>가 어려워질 수 있다고 설명해요. 반대로 mPFC는 편도체의 반응을 조절해 감정을 가라앉히는 데 관여해요. <small class="book-page">46~48쪽</small></p>
    <figure class="regulation-figure">
      <div class="balance-labels"><b>편도체<br><span>안정화</span></b><b>내측 전전두피질<br><span>활성화</span></b></div>
      <svg viewBox="0 0 320 54" aria-hidden="true" focusable="false">
        <path d="M145 51 L160 26 L175 51 Z" fill="currentColor"/>
        <path d="M54 41 L266 11" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="54" cy="41" r="9" fill="#985337"/><circle cx="266" cy="11" r="9" fill="currentColor"/>
      </svg>
      <figcaption>마음근력 훈련의 두 방향 · 『내면소통』 그림 1-1의 시소 비유를 재구성했어요.</figcaption>
    </figure>
    <h3>강점을 찾는 일과 어떻게 이어질까요?</h3>
    <p>김 교수는 호흡과 몸의 감각을 살피며 긴장을 가라앉히는 연습과, 나와 타인을 긍정적으로 바라보는 연습을 함께 제안해요. 강점 발견 인터뷰는 <strong>자기긍정을 통해 전전두피질을 활성화하는 훈련</strong>에 해당해요.</p>
    <p>여기서 중요한 건 두 영역의 활동이 얼마나 긴밀하게 맞물리는가예요. 김 교수는 mPFC와 편도체의 <strong>기능적 연결성</strong>이 강할수록 감정을 더 잘 조절하는 경향이 있다고 설명해요. <small class="book-page">48~49쪽, 51쪽</small></p>
    ${lesson('network','존중 · 마음근력 훈련의 두 방향')}
    <details class="guide-detail">
      <summary>49쪽 실험에서 뇌 활동은 어떻게 달라졌나요?</summary>
      <p>연구진은 참가자에게 불쾌한 자극을 주고 기능적 자기공명영상(fMRI)으로 뇌 활동을 살폈어요. 참가자는 자신의 편도체 활동을 실시간으로 확인하면서 스스로 감정을 조절해 봤어요. 이런 훈련을 뉴로피드백이라고 해요.</p>
      <p>김 교수는 mPFC 활동이 더 많이 증가한 사람일수록 편도체가 더 안정되는 경향을 보였다고 소개해요. 이 실험에서 훈련한 과제와 앱에서 강점을 적는 과제는 달라요.</p>
    </details>
    <details class="guide-detail">
      <summary>시소 비유는 어디까지 맞을까요?</summary>
      <p>김 교수는 손가락 근육이 움직인다는 사실만으로 피아노를 친다고 단정할 수 없듯, 특정 뇌 부위의 활동만으로 마음 상태를 알 수 없다고 설명해요. 기분이 좋을 때도 편도체가 활성화될 수 있어요. <small class="book-page">50~51쪽</small></p>
      ${lesson('caution','용서 · ‘편도체 안정화’라는 비유')}
    </details>
    <p class="hint">시소는 두 영역의 관계를 설명하는 비유예요. 이 앱은 개인의 뇌 활동을 측정하지 않아요. 한 번의 인터뷰로 편도체가 안정됐거나 두 영역의 연결이 강해졌는지는 알 수 없어요.</p>
  </div>
  <div class="reflection-evidence">
    <div>
      <div class="eyebrow">「존중」 강의 속 실습</div>
      <h3>왜 말하고, 적고, 다시 들을까요?</h3>
      <ol class="strength-story">
        <li><strong>잘하는 일 다섯 가지를 떠올려요</strong>
          <p>김 교수는 요리 중에서도 특히 김치찌개를 잘 끓이는 예를 들어요. 늘 하던 일을 구체적으로 떠올려 보세요.</p></li>
        <li><strong>내 입으로 직접 말해요</strong>
          <p>짝의 질문에 답하면서, 방금 찾아낸 좋은 점을 스스로 다시 말하게 돼요.</p></li>
        <li><strong>짝이 받아 적는 모습을 봐요</strong>
          <p>내가 잘하는 일을 말하는 동안 짝이 그 이야기를 하나하나 기록해요.</p></li>
        <li><strong>짝의 목소리로 다시 들어요</strong>
          <p>짝이 다른 사람들 앞에서 내 강점을 소개해요. 김 교수는 이때 한 번 더 기분이 좋아진다고 설명해요.</p></li>
      </ol>
      ${lesson('task','존중 · 다섯 가지 강점과 김치찌개 예시')}
      <p class="hint"><strong>물어볼어른에서는</strong> 혼자 해 볼 수 있게 실습을 바꿨어요. 3분간 답을 적고, 그 내용을 바탕으로 만든 존중 고백을 연습용 음성으로 들어요.</p>
    </div>
    <div>
      <div class="eyebrow">자기존중과 인정 · 618~620쪽</div>
      <h3>아무도 칭찬하지 않아도 남는 건 뭘까요?</h3>
      <p>회사에서 상을 받았을 때, 다른 사람들이 나를 알아줘서 기쁠 수 있어요. 김 교수는 이를 <strong>사회적 보상</strong>이라고 설명해요. 상을 계기로 내가 해낸 일을 돌아보며 스스로 뿌듯할 수도 있죠. 한 사건에서 두 경험이 이어질 수 있어요.</p>
      ${lesson('recognition','존중 · 인정받는 기쁨과 자기긍정')}
      <p>『내면소통』에서 김 교수는 스스로 소중한 존재라고 느끼는 <strong>자기가치감</strong>을 자기존중의 바탕으로 봐요. 칭찬받아야만 안심한다면, 어느새 남의 평가를 기준으로 내 선택을 정하게 될 수 있어요.</p>
      <p>오늘은 누가 알아주지 않아도 내가 잘했다고 생각하는 일 하나를 골라 보세요. 다섯 가지가 다 떠오르지 않아도 괜찮아요.</p>
      ${lesson('blind','존중 · 내 단점은 잘 보이는데 장점은 왜 어려울까')}
    </div>
    <p class="guide-sources">내면소통연구소 강의 목차 ${lectureOutlines()}</p>
  </div>`;
}
