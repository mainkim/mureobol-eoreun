// One centerline per pen stroke. Each syllable occupies a 100-unit square.
const strokes = {
  내: [
    'M12 18V72Q31 72 48 68',
    'M59 11V88', 'M59 46H85', 'M85 7V94'
  ],
  면: [
    'M12 14V56', 'M12 14H48V56', 'M12 56H48',
    'M48 24H83', 'M48 45H83', 'M83 7V69', 'M24 71V90H85'
  ],
  소: [
    'M50 12C50 34 33 52 14 58', 'M50 23C55 40 71 53 86 58',
    'M50 57V82', 'M7 82H93'
  ],
  통: [
    'M20 9H81', 'M20 23H78', 'M20 9V37H82',
    'M50 37V52', 'M7 52H93',
    'M50 66C10 66 10 93 50 93S90 66 50 66Z'
  ],
  으: [
    'M50 13C8 13 8 60 50 60S92 13 50 13Z', 'M7 82H93'
  ],
  로: [
    'M18 12H81V34H19', 'M19 34V56H83',
    'M50 56V82', 'M7 82H93'
  ],
  두: [
    'M18 14H81', 'M18 14V44H83', 'M7 62H93', 'M50 62V93'
  ],
  려: [
    'M12 17H48V44H12', 'M12 44V73Q34 73 57 69',
    'M48 29H84', 'M48 56H84', 'M84 7V94'
  ],
  움: [
    'M50 7C10 7 10 38 50 38S90 7 50 7Z',
    'M7 52H93', 'M50 52V67',
    'M20 67V92', 'M20 67H80V92', 'M20 92H80'
  ],
  에: [
    'M27 18C3 18 3 75 27 75S51 18 27 18Z',
    'M45 45H61', 'M61 11V88', 'M85 7V94'
  ],
  서: [
    'M37 15C37 41 26 62 8 74', 'M36 34Q41 57 63 71',
    'M56 42H84', 'M84 7V94'
  ],
  자: [
    'M10 18H57', 'M35 18C35 43 24 62 7 73',
    'M34 37Q41 58 60 70', 'M72 7V94', 'M72 44H94'
  ],
  유: [
    'M50 10C8 10 8 47 50 47S92 10 50 10Z',
    'M7 63H93', 'M31 63V93', 'M69 63V93'
  ],
  워: [
    'M36 12C6 12 6 47 36 47S66 12 36 12Z',
    'M6 63Q41 63 67 59', 'M36 62V87',
    'M56 75H84', 'M84 7V94'
  ],
  지: [
    'M11 18H65', 'M38 18C38 42 26 62 8 73',
    'M37 36Q45 59 67 70', 'M84 7V94'
  ],
  기: [
    'M12 17H57Q57 58 10 77', 'M84 7V94'
  ]
};

const lines = ['내면소통으로', '두려움에서', '자유로워지기'];

export function drawTitle() {
  let start = 100;
  const rows = lines.map((line, row) => {
    const letters = [...line].map((letter, col) => {
      const paths = strokes[letter];
      const delay = start;
      const advance = 138 + paths.length * 10;
      start += advance;
      const ink = paths.map((d, i) => {
        const offset = delay + Math.round(i * advance / paths.length);
        const duration = d.endsWith('Z') ? 200 : 128;
        return `<path d="${d}" pathLength="1" style="--draw-at:${offset}ms;--draw-for:${duration}ms"/>`;
      }).join('');
      return `<g transform="translate(${col * 100} 0)" style="--ink-at:${delay + 70}ms">
        <path class="title-guide" d="${paths.join(' ')}"/>${ink}
      </g>`;
    }).join('');
    start += 90;
    return `<g transform="translate(0 ${row * 124})">${letters}</g>`;
  }).join('');
  return `<h1 class="drawn-title">
    <span>${lines.join('<br>')}</span>
    <svg aria-hidden="true" focusable="false" viewBox="0 0 600 348" fill="none"
         stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${rows}</svg>
  </h1>`;
}
