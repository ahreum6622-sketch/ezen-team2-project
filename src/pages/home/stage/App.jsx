import { useEffect } from 'react';
import { PentaProvider, usePenta } from './context/PentaContext.jsx';
import { useScrollPosition } from './hooks/useScrollPosition.js';
import { startEngine } from './engine/index.js';
import { light, useLight } from './lightStore.js';
import { teamLights } from './data/teamLights.js';
import SideSteps from './components/SideSteps.jsx';
import StageControls from './components/StageControls.jsx';
import TeamSwitch from './components/TeamSwitch.jsx';
import TrophyStage from './components/TrophyStage.jsx';
import Toast from './components/Toast.jsx';
import LckBand from './sections/LckBand.jsx';
import Ranking from './sections/Ranking.jsx';
import Pog from './sections/Pog.jsx';
import Notices from './sections/Notices.jsx';
import Goods from './sections/Goods.jsx';
import BookingGuide from './sections/BookingGuide.jsx';
import NoticePage from './overlays/NoticePage.jsx';

function Screen() {
  const { team, noticeOpen, scrollRef, rankingRef, guideRef } = usePenta();
  const position = useScrollPosition(scrollRef, rankingRef, guideRef);

  // 화면이 그려진 뒤 3D 홈을 시작
  useEffect(() => {
    light.start(startEngine().lights);
  }, []);

  // 확정한 조명: 온보딩·히어로와 하이라이트의 빛이 다름 (data/teamLights.js)
  const { v } = useLight();
  useEffect(() => {
    const { hero, high } = teamLights(v);
    window.__penta?.lights.tune(hero, high);
  }, [v]);

  // 팀을 고르면 배경 조명과 하이라이트 포스터가 그 팀 것으로 바뀜. 고르지 않았으면 LCK
  useEffect(() => {
    window.__penta?.lights.team(team === 'none' ? null : team);
    window.__penta?.setHighlights(team);
  }, [team]);

  // 앱(Home.jsx)에 알리기: 상단바에 바탕을 깔 때와 공지사항이 전체 화면으로 열렸을 때
  useEffect(() => {
    parent.postMessage({ type: 'penta-home', header: position.moved, overlay: noticeOpen }, location.origin);
  }, [position.moved, noticeOpen]);

  const phoneClass = ['phone', position.moved && 'moved', position.ranking && 'below', position.header && 'lower-on']
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <SideSteps position={position} />
      <StageControls />
      <TeamSwitch />
      <div className={phoneClass} id="phone" data-mode={team} data-nt="21" data-bk="fill" data-ink="dark">
        <div className="scroller" id="sc" ref={scrollRef} inert={noticeOpen ? '' : undefined}>
          {/* 인트로 · 히어로 · 하이라이트 */}
          <TrophyStage />
          <div className="pg pg-rank">
            <LckBand />
            <Ranking />
          </div>
          <div className="nx">
            <Pog />
            <Notices />
            <Goods key={team} />
          </div>
          <BookingGuide />
          <div className="tabpad" />
        </div>
        {/* 상단바·시계는 앱의 공통 부품을 씀. engine이 찾는 자리만 숨겨서 남겨 둠 */}
        <div className="ph-top" hidden>
          <i className="ph-time" />
          <i className="ph-logo" />
        </div>
        <div id="panel" hidden />
        <NoticePage />
        <Toast />
      </div>
    </>
  );
}

export default function App() {
  return (
    <PentaProvider>
      <Screen />
    </PentaProvider>
  );
}
