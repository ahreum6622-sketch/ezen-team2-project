import { GoodsDetail } from './GoodsDetail.jsx';
import { GoodsMain } from './GoodsMain.jsx';
import { OldTeam } from './OldTeam.jsx';
import { PlayerDetail } from './PlayerDetail.jsx';
import { TeamMain } from './TeamMain.jsx';
import { ThemePicker } from './ThemePicker.jsx';

const VIEWS = {
  tm: TeamMain,
  tmb: TeamMain,
  tv: TeamMain,
  tg: GoodsMain,
  gd: GoodsDetail,
  gde: GoodsDetail,
  gds: GoodsDetail,
  gdu: GoodsDetail,
  pp: PlayerDetail,
  pr: PlayerDetail,
  pg: PlayerDetail,
  pc: PlayerDetail,
  tr: OldTeam,
  ti: OldTeam,
};
export const viewOf = (screen) => (screen.live ? ThemePicker : VIEWS[screen.key]);
