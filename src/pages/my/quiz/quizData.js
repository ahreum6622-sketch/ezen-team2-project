// 입덕테스트 내용과 자리. 화면 크기는 430×932 기준입니다.
import ezreal from './quiz-ezreal.webp';
import ezrealBg from './quiz-ezreal-bg.webp';
import garen from './quiz-garen.webp';
import garenBg from './quiz-garen-bg.webp';
import jinx from './quiz-jinx.webp';
import jinxBg from './quiz-jinx-bg.webp';
import jhin from './quiz-jhin.webp';
import jhinBg from './quiz-jhin-bg.webp';
import samira from './quiz-samira.webp';
import samiraBg from './quiz-samira-bg.webp';

// 칸 나누기 세 가지. 각 칸은 [x, y] 꼭짓점 네 개 이상
// eye: 얼굴 확대 칸, name: 이름 칸, hero: 챔피언 칸, answers: 답 세 칸
// eyeAt: 확대 칸에서 눈이 올 자리, nameAt: 이름표 자리, fxAt: 효과음 자리
const LAYOUT_TOP = {
  eye: [[14, 126], [252, 126], [234, 236], [14, 262]],
  name: [[262, 126], [416, 126], [416, 214], [244, 235]],
  hero: [[14, 272], [416, 224], [416, 558], [14, 592]],
  answers: [
    [[14, 602], [416, 568], [416, 680], [14, 696]],
    [[14, 706], [416, 690], [416, 800], [14, 796]],
    [[14, 806], [416, 810], [416, 916], [14, 916]],
  ],
  eyeAt: [130, 190],
  nameAt: [262, 168],
  fxAt: [176, 204],
};
const LAYOUT_BOTTOM = {
  eye: [[176, 480], [416, 452], [416, 556], [160, 585]],
  name: [[14, 499], [166, 481], [150, 586], [14, 602]],
  hero: [[14, 126], [416, 126], [416, 442], [14, 489]],
  answers: [
    [[14, 612], [416, 566], [396, 680], [14, 702]],
    [[14, 712], [395, 690], [416, 800], [14, 806]],
    [[14, 816], [416, 810], [400, 916], [14, 916]],
  ],
  eyeAt: [292, 518],
  nameAt: [14, 512],
  fxAt: [318, 528],
};
const LAYOUT_SIDE = {
  eye: [[14, 126], [196, 126], [180, 262], [14, 284]],
  name: [[14, 294], [179, 272], [148, 581], [14, 594]],
  hero: [[206, 126], [416, 126], [416, 557], [158, 580]],
  answers: [
    [[14, 604], [416, 567], [416, 680], [240, 698], [256, 682], [14, 706]],
    [[14, 716], [234, 694], [218, 710], [416, 690], [416, 794], [190, 812], [206, 796], [14, 816]],
    [[14, 826], [184, 808], [168, 824], [416, 804], [416, 916], [14, 916]],
  ],
  eyeAt: [104, 200],
  nameAt: [14, 500],
  fxAt: [124, 240],
};

// man: 챔피언 [왼쪽, 위, 너비], top: 챔피언이 칸 위로 나올 수 있는 높이
// zoom: 확대 칸 [눈 x, 눈 y, 그림 너비] (그림 너비 기준 좌표)
// bubble: 말풍선 [왼쪽, 위, 너비], tail: 꼬리 [왼쪽, 좌우 방향, 'down' 또는 'up']
// bar: 위쪽 진행 막대와 효과음 색, main: 고른 답 색, dark: 그림 뒤 바탕색
export const QUESTIONS = [
  {
    id: 'ezreal', name: '이즈리얼', desc: '세계를 누비는 탐험가', topic: '선수',
    image: ezreal, bg: ezrealBg, bar: '#4CC9FF', main: '#2358D8', dark: '#12255E', fx: '반짝!',
    layout: LAYOUT_TOP, man: [158, 192, 396], top: 180, zoom: [331, 232, 1100],
    bubble: [26, 296, 212], tail: [136, 1, 'down'],
    question: '유망주부터 전설까지 다 만나봤지. 너는 어떤 선수에게 마음이 가?',
    answers: ['한 팀에서 오래 뛴 전설 같은 선수', '실수 없이 꾸준히 잘하는 선수', '무섭게 크고 있는 젊은 선수'],
    replies: ['역시, 전설은 전설을 알아보는 법이지!', '오, 믿음직한 사람을 좋아하는구나?', '보물은 빨리 발견할수록 좋지!'],
  },
  {
    id: 'garen', name: '가렌', desc: '승리를 위해 싸우는 기사', topic: '성적',
    image: garen, bg: garenBg, bar: '#8C86FF', main: '#8A5D14', dark: '#1B2148', fx: '척!',
    layout: LAYOUT_BOTTOM, man: [12, 146, 276], top: 100, zoom: [485.6, 172, 896],
    bubble: [202, 336, 200], tail: [22, -1, 'up'],
    question: '승리에는 여러 길이 있다. 너는 어떤 팀에 끌리나?',
    answers: ['세계 대회에서 가장 많이 우승한 팀', '국내 리그에서 늘 1위를 다투는 팀', '정상을 되찾으려고 도전하는 팀'],
    replies: ['좋다. 정상에 선 자의 길이군!', '흔들리지 않는 강함이다. 훌륭하다!', '다시 일어서는 자가 진짜 강한 법이다!'],
  },
  {
    id: 'jinx', name: '징크스', desc: '조용한 건 못 참는 사고뭉치', topic: '경기 스타일',
    image: jinx, bg: jinxBg, bar: '#FF7DB4', main: '#C9246E', dark: '#4A1038', fx: '펑!',
    layout: LAYOUT_SIDE, man: [140, 166, 340], top: 100, zoom: [470, 360, 900],
    bubble: [24, 312, 206], tail: [150, 1, 'down'],
    question: '지루한 건 딱 질색이야! 넌 어떤 경기가 보고 싶어?',
    answers: ['지다가도 마지막에 뒤집는 경기', '처음부터 끝까지 빈틈없는 경기', '먼저 달려들어 계속 싸우는 경기'],
    replies: ['마지막에 터지는 게 제일 짜릿하지!', '흠, 너무 완벽한데? 그래도 멋져!', '그거야! 일단 달려들고 보는 거지!'],
  },
  {
    id: 'jhin', name: '진', desc: '완벽한 무대를 꿈꾸는 예술가', topic: '이야기',
    image: jhin, bg: jhinBg, bar: '#A9C2EA', main: '#3D5A8C', dark: '#18233B', fx: '탕!',
    layout: LAYOUT_BOTTOM, man: [30, 216, 436], top: 100, zoom: [455.08, 93, 806],
    bubble: [26, 146, 212], tail: [140, 1, 'down'],
    question: '좋은 이야기는 한 편의 공연과 같지. 너는 어떤 이야기에 끌리나?',
    answers: ['오랫동안 최고로 불린 팀 이야기', '차근차근 쌓아 강팀이 된 이야기', '작은 팀이 세계 1등까지 간 이야기'],
    replies: ['오래도록 이어진 걸작이로군.', '한 막씩 완성되는 이야기, 훌륭해.', '작은 무대에서 세계로! 박수가 절로 나오는군.'],
  },
  {
    id: 'samira', name: '사미라', desc: '멋을 아는 모험가', topic: '응원',
    image: samira, bg: samiraBg, bar: '#FF8A7A', main: '#C4262E', dark: '#3A0F16', fx: '탕탕!',
    layout: LAYOUT_TOP, man: [-60, 226, 620], top: 118, zoom: [1036.1, 288.6, 1690],
    bubble: [26, 296, 212], tail: [136, 1, 'down'],
    question: '멋진 무대엔 함성이 필요해! 어떤 응원석에 앉을래?',
    answers: ['팬이 가장 많고 뜨거운 응원석', '차분하고 세련된 응원석', '가족처럼 끈끈한 응원석'],
    replies: ['역시 화끈하네! 마음에 들어.', '조용히 멋있는 타입이네?', '다 같이 가자! 그게 제일 신나지.'],
  },
];

// 그만두기 확인 화면에 나오는 챔피언 (징크스)
export const QUIT = {
  name: '징크스', image: jinx, bg: jinxBg,
  panel: [[30, 206], [400, 184], [400, 510], [30, 534]], eyeAt: [270, 380], zoom: [432.4, 323.84, 828],
  say: '벌써 가려고? 이제 재밌어지는데!',
};

// 답 순서와 팀: 0번 답은 T1, 1번 답은 젠지, 2번 답은 담원
export const TEAMS = ['t1', 'gen', 'dk'];
// 질문마다의 비중(팀 설문 결과: 선수, 성적, 경기 스타일, 이야기, 응원)
const WEIGHTS = [36.7, 22.8, 17.7, 13.9, 8.9];

// 고른 답(예: [0, 2, 1, 0, 0])으로 어울리는 팀을 고릅니다. 점수가 같으면 1번 질문(선수) 답을 따릅니다.
export function pickTeam(answers) {
  const score = [0, 0, 0];
  answers.forEach((a, i) => (score[a] += WEIGHTS[i]));
  const best = Math.max(...score);
  const ties = [0, 1, 2].filter((k) => best - score[k] < 0.01);
  const win = ties.includes(answers[0]) ? answers[0] : ties[0];
  // 셋을 더하면 항상 100이 되도록 소수점이 큰 쪽부터 1씩 올림
  const percent = score.map(Math.floor);
  let left = 100 - percent.reduce((a, b) => a + b, 0);
  [0, 1, 2]
    .sort((a, b) => (score[b] % 1) - (score[a] % 1))
    .forEach((k) => {
      if (left-- > 0) percent[k] += 1;
    });
  return { team: TEAMS[win], percent: { t1: percent[0], gen: percent[1], dk: percent[2] } };
}
