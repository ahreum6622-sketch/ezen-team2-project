import { useEffect, useState } from 'react';
import { asset } from '../asset.js';
import { POG, POG_WEEK } from '../data/pog.js';
import { reducedMotion, usePenta } from '../context/PentaContext.jsx';

const photo = (p) => asset(`images/pog/${p.id}.webp`);
const logo = (p) => asset(`images/logos/pog/${p.team}.png`);

// 이번 주 POG. 2.4초마다 다음 선수로 넘어가고, 이름을 누르면 그 선수에서 멈춥니다.
export default function Pog() {
  const { showToast } = usePenta();
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(() => !reducedMotion());
  const player = POG[index];
  const ghost = Array(12).fill(player.teamName).join(' ');

  // 넘어갈 때 비어 보이지 않게 사진을 미리 불러옴
  useEffect(() => {
    POG.forEach((p) => [photo(p), logo(p)].forEach((src) => (new Image().src = src)));
  }, []);

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % POG.length), 2400);
    return () => clearInterval(timer);
  }, [auto]);

  return (
    <section className="nx-sec pg" aria-labelledby="nxPogT">
      <div className="nx-hd">
        <h2 id="nxPogT">POG</h2>
        <button className="nx-more" onClick={() => showToast('POG 전체 보기 (시안)')}>
          더보기
        </button>
      </div>
      <div className="pogn" style={{ '--pc': player.color }}>
        <div className="ghost" aria-hidden="true">
          <p>
            <span>{ghost}</span>
          </p>
          <p>
            <span>{ghost}</span>
          </p>
        </div>
        <p className="wk">
          <b>{POG_WEEK}</b>
          <span>LCK 이번 주 POG</span>
        </p>
        {/* key가 바뀌면 사진이 새로 그려져 들어오는 움직임이 다시 재생됨 */}
        <img key={player.id} className="ph" src={photo(player)} alt={player.name} />
        <div className="names" role="group" aria-label="이번 주 POG 선수">
          {POG.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.name}
              aria-pressed={i === index}
              className={i === index ? 'on' : undefined}
              onClick={() => {
                setAuto(false);
                setIndex(i);
              }}
            >
              {p.nick}
            </button>
          ))}
        </div>
        <div className="ft">
          <div className="who">
            <b>
              <img src={logo(player)} alt="" />
              {`${player.teamName} · ${player.position}`}
            </b>
          </div>
          <div className="kda">
            KDA<b>{player.kda}</b>
          </div>
        </div>
      </div>
    </section>
  );
}
