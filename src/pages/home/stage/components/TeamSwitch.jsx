import { usePenta } from '../context/PentaContext.jsx';
import { TEAMS } from '../data/teams.js';
import HiddenControls from './HiddenControls.jsx';

// 휴대폰 오른쪽의 LCK · T1 · 젠지 · 담원 버튼
export default function TeamSwitch() {
  const { team, setTeam, guide, closeGuide } = usePenta();
  const choose = (id) => {
    if (guide) closeGuide();
    setTeam(id);
  };
  return (
    <section className="flow" id="flow" aria-label="팀 고르기">
      <div className="teams" id="teams" role="group" aria-label="응원 팀">
        {Object.entries(TEAMS).map(([id, t]) => (
          <button
            key={id}
            type="button"
            className={team === id ? 'on' : undefined}
            aria-pressed={team === id}
            style={{ '--c': t.color, '--o': t.ink }}
            onClick={() => choose(id)}
          >
            <i />
            {t.label}
          </button>
        ))}
      </div>
      <HiddenControls />
    </section>
  );
}
