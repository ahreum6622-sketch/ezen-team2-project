import { TEAMS } from '../data/teams.js';
import { logoSrc } from '../state.js';

/* 화면 위쪽의 큰 로고: 칠해진 면적이 T1(150×62)과 비슷해 보이게 팀마다 맞춘 크기.
   w_: 안쪽 선을 살린 흰색 판 · m_: 글자를 뺀 심볼 · hero_: 원본. white는 통째로 흰색으로 */
const HERO = {
  T1: { src: 'a/raw_eb2308ffe8807810.webp', w: 150, h: 62, fit: 'cover' },
  GEN: { src: 'lg/hero_gen.png', w: 100.5, h: 86, white: true },
  DK: { src: 'lg/m_dk.png', w: 132, h: 43, white: true },
  HLE: { src: 'lg/m_hle.png', w: 150, h: 55.7, white: true },
  KT: { src: 'lg/w_kt.png', w: 96.3, h: 67.7 },
  NS: { src: 'lg/w_ns.png', w: 63.8, h: 85 },
  BFX: { src: 'lg/w_bfx.png', w: 86, h: 86 },
  BRO: { src: 'lg/w_bro.png', w: 89.3, h: 86 },
  DRX: { src: 'lg/m_drx.png', w: 78, h: 78, white: true },
  DNS: { src: 'lg/hero_dns.png', w: 48.8, h: 92, white: true },
};
/* 가운데가 (215, 199): 상단바와 카드의 한가운데 */
export function HeroLogo({ team }) {
  const { src, w, h, white, fit } = HERO[team];
  return (
    <img
      className={white ? 'hero-logo white' : 'hero-logo'}
      src={src}
      alt={TEAMS[team].ko}
      style={{ left: 215 - w / 2, top: 199 - h / 2, width: w, height: h, objectFit: fit }}
    />
  );
}

/* 목록 안의 24 로고. 젠지만 16 */
export function SmallLogo({ team }) {
  return (
    <span className="lg27">
      <img src={logoSrc(team)} alt="" style={team === 'GEN' ? { width: 16 } : undefined} />
    </span>
  );
}
