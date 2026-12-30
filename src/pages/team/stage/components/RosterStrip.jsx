import { rosterOf } from '../data/players.js';
import { TEAMS } from '../data/teams.js';
import { offscreen } from '../lib/dom.js';
import { PlayerTile } from './PlayerPhoto.jsx';
import { press } from './press.js';

const WIDTH = 71.6;
const DETAIL_ORDER = [2, 3, 1, 0, 4]; // 선수 상세에서는 MID부터

/* 칸보다 긴 이름은 대문자가 시작하는 곳에서 두 줄로 (ShowMaker → SHOW / MAKER) */
const pen = offscreen();
function nameLines({ nick, up }) {
  pen.font = '500 14px Pretendard, "Apple SD Gothic Neo", sans-serif';
  if (pen.measureText(up).width - 0.28 * up.length <= WIDTH) return up;
  const cut = nick.slice(1).search(/[A-Z]/) + 1;
  return cut > 0 ? `${up.slice(0, cut)}\n${up.slice(cut)}` : up;
}

/* 선수단. current: 선수 상세에서 지금 보고 있는 선수(나머지는 흐리게) */
export function RosterStrip({ team, current }) {
  const detail = current != null;
  const players = rosterOf(team);
  const list = detail ? DETAIL_ORDER.map((i) => players[i]) : players;
  return (
    <div className="roster">
      {list.map((p) => (
        <div key={p.nick} className={detail && p.i !== current ? 'dim' : undefined} {...press('player:' + p.i)}>
          <PlayerTile file={p.file} color={TEAMS[team].col} />
          <small>{p.pos}</small>
          <b>{nameLines(p)}</b>
        </div>
      ))}
    </div>
  );
}
