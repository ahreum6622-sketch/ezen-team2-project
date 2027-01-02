import t1 from '../images/team-t1.webp';
import gen from '../images/team-gen.webp';
import dk from '../images/team-dk.webp';
import t1Logo from '../images/logo-t1.png';
import genLogo from '../images/logo-gen.png';
import dkLogo from '../images/logo-dk.png';

// id는 PENTA 앱(src/data/teams.js)에서 쓰는 팀 이름과 같음
// color: 팀 색, ink: 팀 색 위의 글자색, onWhite: 흰 바탕 위 로고 색(젠지 금색은 흐려 보여 진하게)
// ratio: 로고 세로/가로, scale: 세 팀 로고가 비슷한 크기로 보이게 맞춘 값, bubbleLogo: 결과 말풍선 로고 자리와 크기
// 팀 이름은 text.js에 언어별로 있음
export const teams = [
  {
    id: 't1', color: '#E4002B', ink: '#FFFFFF', onWhite: '#E4002B',
    stadium: t1, logo: t1Logo, ratio: 0.406, scale: 1, bubbleLogo: { x: 140, size: 136 },
  },
  {
    id: 'gen', color: '#D4B780', ink: '#141414', onWhite: '#A8741A',
    stadium: gen, logo: genLogo, ratio: 0.848, scale: 0.46, bubbleLogo: { x: 132, size: 178.08 },
  },
  {
    id: 'dk', color: '#0EC7B5', ink: '#141414', onWhite: '#0EC7B5',
    stadium: dk, logo: dkLogo, ratio: 0.428, scale: 0.88, bubbleLogo: { x: 132, size: 168 },
  },
];
