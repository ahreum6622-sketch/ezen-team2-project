import { teams } from './teams.js';

// 팀 설문조사 '응원팀을 고르는 기준'의 응답 비율을 질문 점수로 씀: 선수, 성적, 경기, 이야기, 응원
const WEIGHTS = [36.7, 22.8, 17.7, 13.9, 8.9];

// reasons: 1등 팀을 고른 질문 번호 (앞에서 3개까지), rank: 2 | 3 | 'tie'(공동 2위)
// answers: 질문마다 고른 답 번호 5개 (0 T1, 1 젠지, 2 담원)
export function getResult(answers) {
  const points = [0, 0, 0];
  answers.forEach((pick, i) => {
    points[pick] += WEIGHTS[i];
  });

  // 공동 1등이면 1번 질문(선수)에서 고른 팀이 이김
  const best = Math.max(...points);
  const top = [0, 1, 2].filter((k) => best - points[k] < 0.01);
  const win = top.includes(answers[0]) ? answers[0] : top[0];

  // 퍼센트는 정수로, 세 팀의 합은 항상 100
  const percent = points.map(Math.floor);
  let left = 100 - percent.reduce((a, b) => a + b, 0);
  [0, 1, 2]
    .sort((a, b) => (points[b] % 1) - (points[a] % 1))
    .forEach((k) => {
      if (left-- > 0) percent[k] += 1;
    });

  const others = [0, 1, 2].filter((k) => k !== win).sort((a, b) => percent[b] - percent[a]);
  const tie = percent[others[0]] === percent[others[1]];

  return {
    team: teams[win],
    pick: win,
    percent: percent[win],
    reasons: answers.flatMap((pick, i) => (pick === win ? [i] : [])).slice(0, 3),
    others: others.map((k, i) => ({ team: teams[k], percent: percent[k], rank: tie ? 'tie' : i + 2 })),
  };
}
