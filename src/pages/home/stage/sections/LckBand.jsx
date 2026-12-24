import { LCK_BAND } from '../data/teams.js';

// 옆으로 흐르는 LCK 2026 띠. 끊김 없이 이어지도록 같은 목록을 두 번 그립니다.
export default function LckBand() {
  return (
    <div className="lckband" aria-label="LCK 2026 · 10개 팀">
      <span className="lab">LCK 2026</span>
      <div className="trk" aria-hidden="true">
        <div className="row">
          {[0, 1].flatMap((n) =>
            LCK_BAND.map(([id, name]) => (
              <span key={id + n}>
                <i className={`lb-${id}`} />
                {name}
              </span>
            )),
          )}
        </div>
      </div>
    </div>
  );
}
