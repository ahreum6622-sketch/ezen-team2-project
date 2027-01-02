// 질문 5개의 순서, 색, 그림. 글자는 text.js에 언어별로 있음
// color: 위 막대·아래 바탕·고른 답의 색
import ezreal from '../images/ezreal.webp';
import ezrealBg from '../images/ezreal-bg.webp';
import garen from '../images/garen.webp';
import garenBg from '../images/garen-bg.webp';
import teemo from '../images/teemo.webp';
import teemoBg from '../images/teemo-bg.webp';
import jhin from '../images/jhin.webp';
import jhinBg from '../images/jhin-bg.webp';
import samira from '../images/samira.webp';
import samiraBg from '../images/samira-bg.webp';
import { layouts } from './questionLayouts.js';

export const questions = [
  {
    id: 'ezreal',
    color: '#4CC9FF',
    dark: '#12255E',
    image: ezreal,
    background: ezrealBg,
    layout: layouts.ezreal,
  },
  {
    id: 'garen',
    color: '#8C86FF',
    dark: '#1B2148',
    image: garen,
    background: garenBg,
    layout: layouts.garen,
  },
  {
    id: 'teemo',
    color: '#FFC928',
    dark: '#1E3A1C',
    image: teemo,
    background: teemoBg,
    layout: layouts.teemo,
  },
  {
    id: 'jhin',
    color: '#F83140',
    dark: '#18233B',
    image: jhin,
    background: jhinBg,
    layout: layouts.jhin,
  },
  {
    id: 'samira',
    color: '#FF8A7A',
    dark: '#3A0F16',
    image: samira,
    background: samiraBg,
    layout: layouts.samira,
  },
];
