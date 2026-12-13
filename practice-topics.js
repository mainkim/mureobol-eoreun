// 김주환, 『내면소통』 서문 23~24쪽. Keep archive IDs and clip order stable.
export const lectureIds = Object.freeze({
  용서: 'hw4_kLaHOMg',
  연민: 'ENm40KZM1_g',
  사랑: 'vNqK0GhTP6s',
  수용: 'ZCty0wvogDo',
  감사: '2VTv6WW8Kn8',
  존중: 'kLizfh-5vuE',
});
export const topics = Object.freeze(Object.keys(lectureIds));
export const topicRows = [topics.slice(0, 3), topics.slice(3)];

export function orderPractices(records) {
  return [...records].sort((a,b) => topics.indexOf(a.practice) - topics.indexOf(b.practice));
}
