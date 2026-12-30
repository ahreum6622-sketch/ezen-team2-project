import { useEffect, useState } from 'react';
import { asset } from '../asset.js';
import { POG, POG_WEEK } from '../data/pog.js';
import { useScene } from '../sceneStore.js';
import { reducedMotion, usePenta } from '../context/PentaContext.jsx';

const back = (p) => asset(`images/pog/${p.id}-back.webp`); // 팀 색 배경
const front = (p) => asset(`images/pog/${p.id}-front.webp`); // 배경을 뺀 선수
const lit = (p) => asset(`images/pog/${p.id}-lit.webp`); // 같은 사진에 조명을 비춘 것
const face = (p) => asset(`images/pog/${p.id}-face.webp`); // 정면 사진
const fresh = (p) => asset(`images/pog/${p.id}-new.webp`); // 새 사진 (포즈)
const logo = (p) => asset(`images/logos/pog/${p.team}.png`);

// 이번 주 POG. 2.4초마다 다음 선수로 넘어갑니다. 이름을 누르면 그 선수로 바뀌고, 멈추지 않고 같은 간격으로 이어서 넘어갑니다.
// 네 선수를 모두 그려 두고 투명도만 바꿉니다. 새로 그리지 않아서 넘어갈 때 번쩍이지 않습니다.
export default function Pog() {
  const { showToast } = usePenta();
  const { pog, shine, face: view } = useScene(); // 배경 밝기(%), 선수 조명(%), 사진 종류
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(0); // 이름을 누른 횟수. 누르면 기다리는 시간을 처음부터 다시 셈
  const [was, setWas] = useState(null); // 바로 전 선수. 새 선수가 다 나타날 때까지 뒤에 남겨 둠
  const player = POG[index];

  const show = (i) => {
    if (i === index) return;
    setWas(index);
    setIndex(i);
  };
  useEffect(() => {
    if (reducedMotion()) return;
    const timer = setTimeout(() => show((index + 1) % POG.length), 2400);
    return () => clearTimeout(timer);
  }, [index, picked]);

  return (
    <section className="nx-sec pg" aria-labelledby="nxPogT">
      <div className="nx-hd">
        <h2 id="nxPogT">POG</h2>
        <button className="nx-more" onClick={() => showToast('POG 전체 보기 (시안)')}>
          더보기
        </button>
      </div>
      <div className="pogn" style={{ '--pc': player.color, '--lit': pog / 100, '--shine': shine / 100 }}>
        {/* 선수마다 한 장: 아래에서부터 배경 → 팀 색 빛 → 흐르는 팀 이름 → 선수 */}
        {POG.map((p, i) => {
          const ghost = Array(12).fill(p.teamName).join(' ');
          return (
            <div
              key={p.id}
              className={i === index ? 'pslide on' : i === was ? 'pslide was' : 'pslide'}
              style={{ '--pc': p.color, '--k': p.light }}
              aria-hidden={i !== index}
            >
              <img className="back" src={back(p)} alt="" />
              <i className="glow" />
              <div className="ghost" aria-hidden="true">
                <p>
                  <span>{ghost}</span>
                </p>
                <p>
                  <span>{ghost}</span>
                </p>
              </div>
              <div className={{ front: 'front face', new: 'front fresh' }[view] ?? 'front'}>
                {view === 'new' ? (
                  <img src={fresh(p)} alt={p.name} />
                ) : view === 'front' ? (
                  <img src={face(p)} alt={p.name} />
                ) : (
                  <>
                    <img src={front(p)} alt={p.name} />
                    <img className="lit" src={lit(p)} alt="" />
                  </>
                )}
              </div>
            </div>
          );
        })}
        <p className="wk">
          <b>{POG_WEEK}</b>
          <span>LCK 이번 주 POG</span>
        </p>
        <div className="names" role="group" aria-label="이번 주 POG 선수">
          {POG.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.name}
              aria-pressed={i === index}
              className={i === index ? 'on' : undefined}
              onClick={() => {
                setPicked((n) => n + 1);
                show(i);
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
