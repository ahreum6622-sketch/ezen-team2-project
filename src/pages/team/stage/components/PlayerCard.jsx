// 팀 메인의 선수 카드 한 장(220×310). 색은 응원 팀이 아니라 그 선수의 팀 색
import { memo } from 'react';
import { TEAMS } from '../data/teams.js';
import { lightOf, lineOf } from '../lib/color.js';
import { penSig } from '../state.js';
import { CardLight } from './CardLight.jsx';
import { HandName, MarkerText } from './Handwriting.jsx';
import { PlayerPhoto } from './PlayerPhoto.jsx';
import { MoreIcon } from './icons.jsx';

/* 카드 아래의 팀 색 선(4px)과 남색 띠 */
const Band = () => (
  <>
    <i className="card-line" />
    <svg className="card-navy" width="220" height="48" viewBox="0 0 220 48" aria-hidden="true">
      <path d="M0 30L220 0V48H0V30Z" fill="#141824" />
    </svg>
  </>
);
/* 앞면: 이름 · 포지션 · 사진 */
function Front({ player }) {
  return (
    <div className="player-card">
      <img className="cbg" src={`a/card_bg_${player.team.toLowerCase()}.webp`} alt="" />
      <i className="card-shade" />
      <b className="card-name">{player.up}</b>
      <PlayerPhoto file={player.file} width={340} className="card-photo" />
      <Band />
      <span className="card-pos">{player.pos}</span>
    </div>
  );
}
/* 뒷면: 선수 사인. 실제 사인이 없는 선수는 손글씨체. writing이면 처음부터 써 나감 */
function Back({ player, writing }) {
  const pen = penSig(player.nick);
  const name = player.nick[0].toUpperCase() + player.nick.slice(1).toLowerCase();
  return (
    <div className="player-card">
      <span className="card-pos-big">{player.pos}</span>
      <Band />
      <span className="card-more">
        더보기
        <MoreIcon />
      </span>
      <div className="card-sign">
        {pen ? (
          <MarkerText pen={pen} width={200} height={112} real={!!pen.r} tip={pen.r ? pen.t || 4 : 0} play={writing} />
        ) : (
          <HandName text={name} size={Math.min(64, Math.round(300 / name.length))} play={writing} />
        )}
      </div>
    </div>
  );
}

/* lit: 가운데에 온 카드 */
export const PlayerCard = memo(function PlayerCard({ player, flipped, lit }) {
  const team = TEAMS[player.team];
  const cls = ['cf', flipped && 'on', lit && 'lit'];
  return (
    <div
      className={cls.filter(Boolean).join(' ')}
      style={{ '--color': team.col, '--light': lightOf(team), '--line': lineOf(team) }}
    >
      <div className="face">
        <CardLight>
          <Front player={player} />
        </CardLight>
      </div>
      <div className="face back">
        <CardLight>
          <Back player={player} writing={flipped} />
        </CardLight>
      </div>
    </div>
  );
});
