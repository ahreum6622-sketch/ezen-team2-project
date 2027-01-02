import { useText } from '../data/text.js';

// 팀 로고를 원하는 색으로 칠해서 보여 줌. x, y는 로고 가운데
export default function TeamLogo({ team, x, y, size, color }) {
  const text = useText();
  const width = size * team.scale;
  const height = width * team.ratio;
  const mask = `url(${team.logo}) center / contain no-repeat`;
  return (
    <div
      role="img"
      aria-label={text.result.logo(text.teams[team.id])}
      style={{
        position: 'absolute', left: x - width / 2, top: y - height / 2, width, height,
        background: color, WebkitMask: mask, mask,
      }}
    />
  );
}
