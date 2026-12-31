import { useLayoutEffect, useRef, useState } from 'react';
import { NONE_THEME, TEAMS } from '../data/teams.js';
import { useSway } from '../hooks/useSway.js';
import { SHOWN, drawLogo, loadLogo, logoReady } from '../lib/logo3d.js';
import { logoSrc } from '../state.js';

/* 화면 위쪽의 큰 3D 로고(lib/logo3d.js). 팀마다의 크기도 그 파일에서 맞춤 */
const HEIGHT = SHOWN * 0.55;

/* 저절로 은은하게 좌우로 돎. team: 팀 코드 또는 'LCK' */
export function HeroLogo({ team }) {
  const canvas = useRef(null);
  const [ready, setReady] = useState(logoReady(team));
  const sharp = Math.min(3, Math.max(2, window.devicePixelRatio));

  useLayoutEffect(() => {
    let gone = false;
    if (ready) drawLogo(canvas.current, team, 0, 0);
    else
      loadLogo(team).then(
        () => !gone && setReady(true),
        () => {},
      );
    return () => {
      gone = true;
    };
  }, [ready]);
  useSway(canvas, ready, (x, y) => drawLogo(canvas.current, team, x, y));

  return (
    <div className="hero-logo">
      <canvas
        ref={canvas}
        role="img"
        aria-label={team === 'LCK' ? 'LCK' : TEAMS[team].ko}
        width={Math.round(SHOWN * sharp)}
        height={Math.round(HEIGHT * sharp)}
        style={{ '--team': (TEAMS[team] || NONE_THEME).col, width: SHOWN, height: HEIGHT, opacity: ready ? 1 : 0 }}
      />
    </div>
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
