// Prompts written for the exercise, separate from the original lecture.
export const prompts = [
  ['당신은 무엇을 잘하나요?', '김치볶음밥을 정말 맛있게 만들 수 있어요.'],
  ['친구들이 자주 부탁하는 일이 있나요?', '사진을 찍을 때 빛이 좋은 자리를 잘 찾아요.'],
  ['누군가 고민을 털어놓으면 어떻게 해 주세요?', '친구의 이야기를 재촉하지 않고 끝까지 들어요.'],
  ['바쁜 날에도 꾸준히 해내는 일이 있나요?', '매일 자기 전에 10분씩 스트레칭을 해요.'],
  ['마지막으로, 너무 익숙해서 잘하는 줄도 몰랐던 일은요?', '처음 가는 동네에서도 길을 잘 찾아요.'],
];

export const duration = 180;
export function createInterview(start) {
  const answers = [];
  let deadline = start + duration * 1000;
  let draft = '';
  let editing = null;
  let pending = '';
  let expired = false;

  return {
    get index() { return editing ?? answers.length; },
    get editing() { return editing !== null; },
    get value() { return draft; },
    get answers() { return [...answers]; },
    get expired() { return expired; },
    get reviewing() { return expired || (!this.editing && answers.length === prompts.length); },
    get timed() { return Boolean(deadline); },

    tick(now) {
      if (!deadline) return 0;
      const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
      if (!remaining) {
        // Retain whatever was typed before the bell, including a partial last reply.
        if (draft.trim()) answers[this.index] = draft.trim();
        if (this.editing && pending.trim()) answers.push(pending.trim());
        draft = '';
        editing = null;
        deadline = 0;
        expired = true;
      }
      return remaining;
    },
    type(text, now) {
      this.tick(now);
      if (!this.reviewing) draft = text;
    },
    accept(now) {
      this.tick(now);
      if (this.reviewing || !draft.trim()) return false;
      answers[this.index] = draft.trim();
      draft = pending;
      pending = '';
      editing = null;
      if (answers.length === prompts.length) deadline = 0;
      return true;
    },
    edit(index, now) {
      this.tick(now);
      if (expired || this.editing || !answers[index]) return false;
      pending = draft;
      editing = index;
      draft = answers[index];
      return true;
    },
    cancelEdit() {
      editing = null;
      draft = pending;
      pending = '';
    },
  };
}
