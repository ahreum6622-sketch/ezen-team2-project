import { useEffect } from 'react';
import { PentaProvider, usePenta } from './context/PentaContext.jsx';
import { useScrollPosition } from './hooks/useScrollPosition.js';
import { startEngine } from './engine/index.js';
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
import GuidePanel from './overlays/GuidePanel.jsx';
import NoticePage from './overlays/NoticePage.jsx';

function Screen() {
  const { team, guide, noticeOpen, scrollRef, rankingRef, guideRef } = usePenta();
  const position = useScrollPosition(scrollRef, rankingRef, guideRef);

  // 화면이 그려진 뒤 3D 홈을 시작
  useEffect(() => {
    startEngine();
  }, []);

  // 앱(Home.jsx)에 알리기: 상단바 모양을 바꿀 때와 전체 화면이 열렸을 때
  const overlay = !!guide || noticeOpen;
  useEffect(() => {
    parent.postMessage({ type: 'penta-home', header: position.header, overlay }, location.origin);
  }, [position.header, overlay]);

  const phoneClass = ['phone', position.ranking && 'below', position.header && 'lower-on'].filter(Boolean).join(' ');

  return (
    <>
      <SideSteps position={position} />
      <StageControls />
      <TeamSwitch />
      <div className={phoneClass} id="phone" data-mode={team} data-nt="21" data-bk="fill" data-ink="dark">
        <div className="scroller" id="sc" ref={scrollRef} inert={guide || noticeOpen ? '' : undefined}>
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
        <GuidePanel />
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
