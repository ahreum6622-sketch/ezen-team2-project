// 팀 미선택 화면의 테마 카드. 넘기면 화면 색이 섞이며 바뀌고, 누르면 뒤집어 슬로건을 써 줌
import { useState } from 'react';
import { NONE_THEME, TEAMS } from '../data/teams.js';
import { NCPEN } from '../data/sloganPens.js';
import { NCARDS, THEME_SIDE, cfImg, cfName, ncId } from '../data/themeCards.jsx';
import { useCardTrack } from '../hooks/useCardTrack.jsx';
import { lightOf, lineOf } from '../lib/color.js';
import { goT } from '../nav/transitions.js';
import { S } from '../state.js';
import { applyTheme } from '../theme.js';
import { CardLight } from './CardLight.jsx';
import { MarkerText } from './Handwriting.jsx';
import { mixTheme } from './HeroBackground.jsx';

/* lit: 가운데에 온 카드. 테두리에 그 팀 색(LCK는 보라) 빛이 돎 · near: 화면에 보이는 카드 */
function ThemeCard({ index, flipped, lit, near }) {
  const card = NCARDS[index];
  const theme = TEAMS[card.team] || NONE_THEME;
  const pen = NCPEN[ncId(card)];
  const tabIndex = near ? undefined : -1;
  const cls = ['ncf', flipped && 'on', lit && 'lit'];
  return (
    <div className={cls.filter(Boolean).join(' ')} style={{ '--light': lightOf(theme), '--line': lineOf(theme) }}>
      <div className="ncface ncfront">
        <CardLight>
          <div className="ncd">
            <img src={cfImg(index)} className="cx" alt={card.alt} />
            {cfName(index)}
            <i className="ncst" />
            <i className="ncdk" />
            <button className="nclb" type="button" data-nc="lb" tabIndex={tabIndex}>
              {card.lb}
            </button>
          </div>
        </CardLight>
      </div>
      <div className="ncface back">
        <CardLight>
          <div className="ncd back">
            <i className="ncbg" />
            <i className="ncst" />
            <i className="ncdk" />
            <b className="ncsl" role="img" aria-label={card.slogan}>
              {pen ? (
                <MarkerText pen={pen} width={212} height={160} tip={4.3} longest={2.75} play={flipped && near} />
              ) : null}
            </b>
            <button className="nclb" type="button" data-nc="ok" tabIndex={tabIndex}>
              {card.lb}
            </button>
          </div>
        </CardLight>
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
    loop: NCARDS.length,
    first: S.nc || 0,
    side: THEME_SIDE,
    onMove: mixTheme,
    onSlot: (i) => {
      S.nc = i;
      const team = NCARDS[i].team || null;
      if ((S.pv || null) === team) return;
      S.pv = team;
      applyTheme();
    },
    // 다른 카드에서 멈추면 뒤집어 둔 카드는 앞면으로
    onRest: (i) => S.fl && S.fl !== ncId(NCARDS[i]) && flip(null),
  });

  const onClick = (e) => {
    e.stopPropagation();
    if (car.wasDragged()) return;
    const el = e.target.closest('.ci');
    if (!el) return;
    const slot = +el.dataset.s;
    const card = NCARDS[+el.dataset.i];
    const label = e.target.closest('.nclb'); // 카드 아래 글씨는 어느 카드에 있든 바로 실행
    // 앞뒤 모두 '미리보기': 응원 팀은 그대로 두고 그 팀 테마만 보여 줌
    if (label && card.team && slot === car.slot) {
      goT('look:' + card.team);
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
      <div className="car" style={{ top: 222 }}>
        <div {...car.props} id="ncTrack" onClick={onClick}>
          {car.rail}
          {car.pool.map(({ n, card, on, near }) => (
            <div key={n} ref={car.card(n)} className="ci" data-i={card} aria-hidden={near ? undefined : true}>
              <ThemeCard index={card} flipped={flipped === ncId(NCARDS[card])} lit={on} near={near} />
            </div>
          ))}
        </div>
      </div>
      <div className="ncdots theme-dots">
        {NCARDS.map((_, i) => (
          <i key={i} className={i === car.current ? 'on' : ''} />
        ))}
      </div>
    </>
  );
}
