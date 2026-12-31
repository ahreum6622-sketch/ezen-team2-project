// 팀 커리어의 월즈 · MSI · LCK 우승 횟수. 아래에 보이는 트로피의 칸만 밝은 흰색(Text/Main). 누르면 그 트로피로 넘어감
import { TRO } from '../data/trophies.js';
import { useTrophy } from '../store.js';

const LABELS = { worlds: '월즈 우승', msi: 'MSI 우승', lck: 'LCK 우승' };

export function TitleCounts({ titles }) {
  const shown = TRO[useTrophy().index].key;
  return (
    <div className="tr27 pick">
      {Object.keys(LABELS).map((key) => (
        <div
          key={key}
          className={key === shown ? 'on' : undefined}
          data-go={'trophy:' + key}
          role="button"
          tabIndex="0"
          aria-pressed={key === shown}
          aria-label={`${LABELS[key]} ${titles[key].length}회`}
        >
          <b>{titles[key].length}</b>
          <span>{LABELS[key]}</span>
        </div>
      ))}
    </div>
  );
}
