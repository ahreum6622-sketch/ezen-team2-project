// 처음 열 때: 데이터 받기 → 앱이 알려준 응원팀·화면으로 첫 화면 그리기
import { query, readSpot, setFav, startBridge } from './bridge.js';
import { loadAllLogos } from './lib/logo3d.js';
import { loadList, preTeam } from './lib/preload.js';
import { goodsKey, homeGoods, leagueGoods, teamGoods } from './data/goods.js';
import { isScreen } from './data/screens.js';
import { TEAMS } from './data/teams.js';
import { idle } from './lib/dom.js';
import { render } from './render.js';
import { G, S } from './state.js';

const load = (file, optional) => {
  const p = fetch(file).then((r) => r.json());
  return optional ? p.catch(() => ({})) : p;
};

export async function start() {
  const [db, sig, rsig] = await Promise.all([load('db.json'), load('sig.json', true), load('rsig.json', true)]);
  Object.values(rsig).forEach((p) => {
    p.r = 1;
  });
  Object.assign(G, { DB: db, SIG: sig, RSIG: rsig });
  // Keria 사진은 아래가 비어 있고 몸이 좁아서 7.5% 키우고 다른 선수와 아랫단을 맞춤
  if (db.pl && db.pl.T1_Keria) db.pl.T1_Keria.rb = [-20, 0, 843, 668];

  setFav(query.get('fav'));
  const spot = readSpot();
  // 홈에서 연 상품 목록은 응원팀을 유지하고, 알림은 지정한 T1 상세를 연다.
  let first = spot ? spot.key : isScreen(query.get('key')) ? query.get('key') : 'tm';
  if (!spot && first === 'tg') {
    const item = homeGoods(query.get('item'));
    if (item) {
      S.team = item.team;
      S.goods = item;
      S.exit = 1;
      first = goodsKey(item);
    } else {
      S.exit = 'tg';
      if (S.fav === 'NONE') S.leagueGoods = leagueGoods();
    }
  } else if (!spot && query.get('key')) {
    S.exit = 1;
    S.team = 'T1'; // 굿즈 알림은 T1 상품
    S.goods = teamGoods().find((g) => goodsKey(g) === query.get('key')) || null;
  }
  // 경기 순위에서 넘어온 팀은 응원팀과 별도로 표시한다.
  const team = query.get('team')?.toUpperCase();
  if (!spot && Object.hasOwn(TEAMS, team)) {
    const player = query.get('player')?.toLowerCase();
    const index = TEAMS[team].r.findIndex(([nick]) => nick.toLowerCase() === player);
    S.team = team;
    S.tv = 1;
    S.exit = 1;
    if (index >= 0) S.pi = index;
    first = index >= 0 ? 'pp' : 'tv';
  }
  if (document.fonts) await document.fonts.ready.catch(() => {});
  render(first, spot ? spot.y : 0);
  startBridge();
  // 한가할 때 다음 화면 이미지와 3D 로고를 미리 준비
  idle(
    () =>
      load('pre.json')
        .then((list) => {
          loadList(list);
          preTeam(S.team);
        })
        .catch(() => {}),
    500,
  );
  idle(loadAllLogos, 800);
}
