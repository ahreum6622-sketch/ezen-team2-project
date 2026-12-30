import { G } from '../state.js';

const FRAME = [784, 621]; // 선수 사진을 맞춘 틀
const T1_TILES = ['T1_Doran', 'T1_Oner', 'T1_Faker', 'T1_Peyz', 'T1_Keria'];

/* 틀 폭을 width로 줄였을 때의 선수 사진. 몸 크기와 자리는 선수마다 db.json의 pl.rb 값 */
export function PlayerPhoto({ file, width, className, style }) {
  const k = width / FRAME[0];
  const [x, y, w, h] = (G.DB.pl[file] || {}).rb || [0, 0, ...FRAME];
  return (
    <div className={`player-photo ${className || ''}`} style={{ width, height: FRAME[1] * k, ...style }}>
      <img src={`pl/${file}.webp`} alt="" style={{ left: x * k, top: y * k, width: w * k, height: h * k }} />
    </div>
  );
}
/* 선수단 목록의 네모 사진 71.6×70. T1은 디자인에서 잘라 둔 사진을 씀 */
export function PlayerTile({ file, color }) {
  return (
    <div className="player-tile" style={{ background: color }}>
      {T1_TILES.includes(file) ? (
        <img src={`pl/tile_${file}.webp`} alt="" />
      ) : (
        <PlayerPhoto file={file} width={108} style={{ left: -18, top: -7 }} />
      )}
    </div>
  );
}
