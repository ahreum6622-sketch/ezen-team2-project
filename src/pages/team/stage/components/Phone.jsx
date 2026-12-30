// 화면: 스크롤되는 본문 + 위에 고정된 바탕. 상단바·하단바는 앱 공통 부품(src/components/Layout.jsx)이 위에 얹혀요
import { Fragment, useLayoutEffect } from 'react';
import { isGoods, isHome } from '../data/screens.js';
import { usePhoneInput } from '../hooks/usePhoneInput.js';
import { viewOf } from '../screens/index.js';
import { syncScroll } from '../scrollSync.js';
import { S } from '../state.js';
import { usePhone, useScreen } from '../store.js';
import { ui } from '../ui.js';
import { HeroBackground } from './HeroBackground.jsx';
import { FollowingFold } from './ProductInfo.jsx';
import { Toast } from './Toast.jsx';

function PageContent({ screen }) {
  const View = viewOf(screen);
  // 새로 그린 화면의 시작 위치
  useLayoutEffect(() => {
    ui.scroll.current.scrollTop = screen.startAt;
    syncScroll();
  }, []);
  return <View screen={screen} />;
}

function FixedContent({ screen }) {
  const following = usePhone((p) => p.fold);
  const { product } = screen;
  const longImage = product && S.gx === product.n && S.gi === product.n && product.info && product.info.im;
  return (
    <>
      <div className="fixtop" aria-hidden="true" />
      {longImage ? <FollowingFold on={following} /> : null}
    </>
  );
}

/* 화면이 바뀔 때마다 내용은 새로 만들고(카드·글씨가 이전 상태를 끌고 오지 않게) 배경 영상은 이어서 씀 */
function Page() {
  const screen = useScreen();
  const height = usePhone((p) => p.height);
  return (
    <>
      <div className="scroll" id="scroll" ref={ui.scroll} onScroll={syncScroll}>
        {/* 짧은 탭으로 바꿔도 화면이 위로 튀지 않게, 탭이 붙는 위치까지는 언제나 스크롤되는 높이 */}
        <div id="page" className="page" ref={ui.page} style={{ minHeight: height + ((screen && screen.pin) || 0) }}>
          <HeroBackground team={screen && screen.heroTeam} live={!!(screen && screen.live)} />
          {screen ? (
            <Fragment key={screen.n}>
              <PageContent screen={screen} />
            </Fragment>
          ) : null}
        </div>
      </div>
      <div className="layer" id="fixed" ref={ui.fixed}>
        {screen ? <FixedContent key={screen.n} screen={screen} /> : null}
      </div>
    </>
  );
}
/* 화면 종류마다 다른 상단바 바탕: 로고가 있는 첫 화면 · 배경 영상 위 · 상품 사진 위 */
const shellOf = (s) => (s ? (isGoods(s.key) ? 'on-photo' : isHome(s.key) ? 'on-video home' : 'on-video') : '');

/* 폰 껍데기: 크기와 지금 상태(CSS 클래스). 상태만 바뀌면 안쪽은 다시 그리지 않음 */
function Shell({ children }) {
  const phone = usePhone();
  const shell = useScreen(shellOf);
  const input = usePhoneInput();
  const s = phone.scale;
  const cls = [
    'phone',
    shell,
    phone.scrolled && 'scrolled',
    phone.pastPhoto && 'pastphoto',
  ];
  return (
    <div
      className={cls.filter(Boolean).join(' ')}
      id="phone"
      ref={ui.phone}
      style={{
        height: phone.height,
        transform: `scale(${s})`,
        '--z': s,
      }}
      {...input}
    >
      {children}
    </div>
  );
}
const inside = (
  <>
    <Page />
    <Toast />
  </>
);
export const Phone = () => <Shell>{inside}</Shell>;
