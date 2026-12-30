// 이번 주 POG 선수. 사진은 public/assets/images/pog/{id}-back.webp(배경)와 {id}-front.webp(선수), 로고는 images/logos/pog/{team}.png
export const POG_WEEK = 'WEEK 51';

export const POG = [
  {
    id: 'faker',
    light: 1.5, // 배경 밝기 보정. 1이면 다른 선수와 같은 값
    nick: 'FAKER',
    name: '페이커',
    position: 'MID',
    team: 't1',
    teamName: 'T1',
    color: '#E4002B',
    kda: '8/0/5',
  },
  {
    id: 'canyon',
    light: 1.05, // 배경 밝기 보정. 1이면 다른 선수와 같은 값
    nick: 'CANYON',
    name: '캐니언',
    position: 'JGL',
    team: 'gen',
    teamName: 'GEN',
    color: '#D4B780',
    kda: '4/1/11',
  },
  {
    id: 'lucid',
    light: 1.15, // 배경 밝기 보정. 1이면 다른 선수와 같은 값
    nick: 'LUCID',
    name: '루시드',
    position: 'JGL',
    team: 'dk',
    teamName: 'DK',
    color: '#0EC7B5',
    kda: '3/0/9',
  },
  {
    id: 'dudu',
    light: 1.45, // 배경 밝기 보정. 1이면 다른 선수와 같은 값
    nick: 'DUDU',
    name: '두두',
    position: 'TOP',
    team: 'dns',
    teamName: 'DNS',
    color: '#0A52EC',
    kda: '5/2/6',
  },
];
