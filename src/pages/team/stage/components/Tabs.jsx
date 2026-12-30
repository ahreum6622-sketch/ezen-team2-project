import { usePhone } from '../store.js';

/* 섹션 탭: 스크롤하면 상단바 아래에 붙음. 붙은 동안에는 바탕을 깔고 위쪽 틈을 가림 */
export function Tabs({ items, current }) {
  const pinned = usePhone((p) => p.pinned);
  return (
    <div className={pinned ? 'tabs pinned' : 'tabs'} role="tablist" style={{ gap: items.length === 4 ? 20 : 40 }}>
      {items.map(([key, name]) => (
        <div
          key={key}
          className="tab"
          role="tab"
          tabIndex={0}
          aria-selected={key === current}
          data-go={'tab:' + key}
          style={{ '--reach': items.length === 4 ? '-10px' : '-20px' }}
        >
          {name}
        </div>
      ))}
    </div>
  );
}
