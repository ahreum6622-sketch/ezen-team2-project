import { usePenta } from '../context/PentaContext.jsx';

// 휴대폰 왼쪽의 단계 목록. 앞의 세 단계(data-p)는 engine/home.js가 클릭과 표시를 맡습니다.
export default function SideSteps({ position }) {
  const { guide, closeGuide, scrollToSection, rankingRef, guideRef } = usePenta();
  const on = (yes) => (yes ? 'on' : undefined);
  return (
    <aside className="side" onClickCapture={() => guide && closeGuide()}>
      <div className="txa gone" id="txa" role="group" aria-label="히어로 글자 조절"></div>
      <ol className="steps" id="steps">
        <li data-p="0">
          <b>01 등장</b>
          <small>검은 화면에서 트로피가 나타나 가까이 훑고, 작아지며 한 바퀴 더 돎</small>
        </li>
        <li data-p=".4">
          <b>02 히어로</b>
          <small>크게 떠 있는 상태로 멈춤</small>
        </li>
        <li data-p=".6">
          <b>03 하이라이트</b>
          <small>스크롤하면 트로피가 1100px 내려가 도는 카드 사이에 안착</small>
        </li>
        <li className={on(position.ranking && !position.guide)} onClick={() => scrollToSection(rankingRef)}>
          <b>04 LCK 순위</b>
          <small>카드를 기울여 팀 로고 보기</small>
        </li>
        <li className={on(position.ranking && position.guide)} onClick={() => scrollToSection(guideRef)}>
          <b>05 직관 가이드</b>
          <small>롤파크 좌석별 3D 시야</small>
        </li>
      </ol>
      <p className="note">화면 안에서 스크롤하거나 위 항목을 선택하세요. 경기 하이라이트는 예시입니다.</p>
    </aside>
  );
}
