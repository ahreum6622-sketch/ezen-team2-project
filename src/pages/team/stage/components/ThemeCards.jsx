// 팀 미선택 화면의 테마 카드. 넘기면 화면 색이 섞이며 바뀌고, 누르면 뒤집어 슬로건을 써 줌
import { useState } from 'react';
import { NCPEN } from '../data/sloganPens.js';
import { NCARDS, NLOOP, NOFF, cfImg, cfName, ncId } from '../data/themeCards.jsx';
import { useCardTrack } from '../hooks/useCardTrack.js';
import { goT } from '../nav/transitions.js';
import { S } from '../state.js';
import { applyTheme } from '../theme.js';
import { MarkerText } from './Handwriting.jsx';
import { mixTheme } from './HeroBackground.jsx';

const middle = (slot) => slot >= NOFF && slot < NOFF + NCARDS.length; // 화면에 보이는 가운데 벌

function ThemeCard({ slot, flipped }) {
  const index = NLOOP[slot];
  const card = NCARDS[index];
  const pen = NCPEN[ncId(card)];
  const tabIndex = middle(slot) ? undefined : -1;
  return (
    <div className={flipped ? 'ncf on' : 'ncf'}>
      <div className="ncd ncfront">
        <img src={cfImg(index)} className="cx" alt={card.alt} />
        {cfName(index)}
        <i className="ncst" />
        <i className="ncdk" />
        <button className="nclb" type="button" data-nc="lb" tabIndex={tabIndex}>
          {card.team ? '테마 선택' : card.lb}
        </button>
      </div>
      <div className="ncd back">
        <i className="ncbg" />
        <i className="ncst" />
        <i className="ncdk" />
        <b className="ncsl" role="img" aria-label={card.slogan}>
          {pen ? (
            <MarkerText pen={pen} width={212} height={160} tip={4.3} longest={2.75} play={flipped && middle(slot)} />
          ) : null}
        </b>
        <button className="nclb" type="button" data-nc="ok" tabIndex={tabIndex}>
          {card.team ? '테마 확정' : card.lb}
        </button>
      </div>
    </div>
  );
}

export function ThemeCards() {
  const [flipped, setFlipped] = useState(S.fl);
  const flip = (id) => {
    S.fl = id;
    setFlipped(id);
  };
  const car = useCardTrack({
    total: NLOOP.length,
    home: NOFF,
    loop: NCARDS.length,
    start: NOFF + (S.nc || 0),
    onMove: mixTheme,
    onSlot: (s) => {
      S.nc = NLOOP[s];
      const team = NCARDS[S.nc].team || null;
      if ((S.pv || null) === team) return;
      S.pv = team;
      applyTheme();
    },
    // 다른 카드에서 멈추면 뒤집어 둔 카드는 앞면으로
    onRest: (s) => S.fl && S.fl !== ncId(NCARDS[NLOOP[s]]) && flip(null),
  });

  const onClick = (e) => {
    e.stopPropagation();
    if (car.wasDragged()) return;
    const el = e.target.closest('.ci');
    if (!el) return;
    const slot = +el.dataset.s;
    const card = NCARDS[NLOOP[slot]];
    const label = e.target.closest('.nclb'); // 카드 아래 글씨는 어느 카드에 있든 바로 실행
    if (label && card.team && label.dataset.nc === 'ok') {
      goT('fav:' + card.team);
      return;
    }
    if (slot !== car.slot) {
      car.slideTo(slot, !!label);
      if (!label) return;
    }
    if (!card.team && label) goT(card.go);
    else flip(S.fl === ncId(card) ? null : ncId(card));
  };
  return (
    <>
      <div className="car" style={{ top: 282 }}>
        <div {...car.props} id="ncTrack" onClick={onClick}>
          {NLOOP.map((index, slot) => (
            <div
              key={slot}
              ref={car.card(slot)}
              className="ci"
              data-i={index}
              data-s={slot}
              aria-hidden={middle(slot) ? undefined : true}
            >
              <ThemeCard slot={slot} flipped={flipped === ncId(NCARDS[index])} />
            </div>
          ))}
        </div>
      </div>
      <div className="ncdots theme-dots">
        {NCARDS.map((_, i) => (
          <i key={i} className={i === NLOOP[car.slot] ? 'on' : ''} />
        ))}
      </div>
    </>
  );
}
