// 팀 메인의 선수 카드 다섯 장. 넘기기 · 누르면 뒤집기
import { useMemo, useRef, useState } from 'react';
import { rosterOf } from '../data/players.js';
import { useCardTrack } from '../hooks/useCardTrack.jsx';
import { goT } from '../nav/transitions.js';
import { S } from '../state.js';
import { PlayerCard } from './PlayerCard.jsx';

export function PlayerCarousel({ team, startFlipped }) {
  const players = useMemo(() => rosterOf(team), [team]);
  const [flipped, setFlipped] = useState(startFlipped);
  const pressed = useRef(null);
  const car = useCardTrack({
    loop: players.length,
    first: S.pi,
    onSlot: (i) => {
      S.pi = i;
    },
  });

  const onClick = (e) => {
    e.stopPropagation();
    if (car.wasDragged()) return;
    // 뒤집힌 카드는 손을 뗄 때 잡히는 면이 달라질 수 있어서 처음 누른 곳을 기준으로
    const target = pressed.current || e.target;
    pressed.current = null;
    const card = target.closest('.ci');
    if (!card) return;
    const slot = +card.dataset.s;
    if (slot !== car.slot) car.slideTo(slot);
    else if (flipped && target.closest('.card-more')) goT('player:' + car.current);
    else setFlipped(!flipped);
  };
  return (
    <>
      <div className="car" id="car" style={{ top: 282 }}>
        <div
          {...car.props}
          id="track"
          onPointerDown={(e) => {
            pressed.current = e.target;
            car.props.onPointerDown(e);
          }}
          onClick={onClick}
        >
          {car.rail}
          {car.pool.map(({ n, card, on, near }) => (
            <div key={n} ref={car.card(n)} className="ci" data-i={card} aria-hidden={near ? undefined : true}>
              {/* 뒷면으로 뒤집은 상태면 넘겨도 다음 카드가 계속 뒷면으로 보임 */}
              <PlayerCard player={players[card]} flipped={flipped && on} lit={on} />
            </div>
          ))}
        </div>
      </div>
      <div className="dots" id="dots" style={{ top: 636 }}>
        {players.map((p) => (
          <i key={p.nick} className={p.i === car.current ? 'on' : ''} />
        ))}
      </div>
    </>
  );
}
