// 3D 홈 화면 시작. App.jsx가 화면을 그린 뒤 한 번만 부릅니다.
import { startHome } from './home.js';
import { startTrophy } from './trophyMount.js';
import { STUDIO } from './studioState.js';
import prismLights from '../data/prism-lights.json';

export function startEngine() {
  if (window.__penta) return window.__penta; // 두 번 시작하지 않게
  const home = startHome();
  const trophy = startTrophy(home);
  STUDIO.restore(prismLights); // 트로피를 도는 주광. 색감은 data/trophy-light.js
  window.__penta = { ...home, trophy };
  return window.__penta;
}

// 개발 중 engine 폴더를 고치면 화면 전체를 새로고침 (움직임은 중간부터 이어 붙일 수 없음)
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
