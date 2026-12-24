import { memo } from 'react';

// 이전 시안을 고르던 조절 칸입니다. 화면에는 보이지 않지만 engine이 값을 읽으므로 지우지 마세요.
function HiddenControls() {
  return (
    <>
      <div className="fl-head gone">
        <h1 id="verName">19 올려다본 트로피</h1>
        <button type="button" className="fl-light" id="lightBtn" role="switch" aria-checked="false">
          <span>트로피 빛</span>
          <i></i>
        </button>
      </div>
      <div className="fl-scene fl-face gone" id="faces" role="group" aria-label="시안">
        <button type="button" data-f="0" aria-pressed="true">
          1 지금 히어로
        </button>
        <button type="button" data-f="2" aria-pressed="false">
          2 회전 맞춤
        </button>
      </div>
      <div className="fl-scene gone" id="modes" role="group" aria-label="언제 보는 화면인지">
        <button type="button" data-m="first" aria-pressed="true">
          처음 등장
        </button>
        <button type="button" data-m="again" aria-pressed="false">
          두 번째부터
        </button>
      </div>
      <div
        className="mk ft gone"
        data-foot="g"
        role="group"
        aria-label="히어로에서 빛이 오른쪽에서 왼쪽으로 갈 때 손잡이 빛"
      ></div>
      <div className="mk ft gone" data-foot="x" role="group" aria-label="단상 빛 질감"></div>
      <ol className="fl-time gone">
        <li id="t-zoom" className="lp">
          <p>
            <span>등장</span>
            <b></b>
          </p>
          <div className="lp-o" data-sec="a" role="group" aria-label="등장 조명"></div>
        </li>
        <li id="t-stay" className="lp">
          <p>
            <span>히어로</span>
            <b>스크롤할 때까지</b>
          </p>
          <div className="lp-o" data-sec="h" role="group" aria-label="히어로 조명"></div>
        </li>
        <li id="t-fall" className="lp">
          <p>
            <span>하강</span>
            <b></b>
          </p>
          <div className="lp-o" data-sec="d" role="group" aria-label="하강 조명"></div>
        </li>
        <li id="t-card" className="lp">
          <p>
            <span>하이라이트</span>
            <b></b>
          </p>
          <div className="lp-o" data-sec="s" role="group" aria-label="하이라이트 조명"></div>
        </li>
        <li className="lp">
          <p>
            <span>단상</span>
            <b></b>
          </p>
          <div className="lp-o" data-sec="b" role="group" aria-label="단상 조명"></div>
        </li>
        <li id="t-back">
          <span>위로 올리면 히어로로</span>
          <b></b>
        </li>
      </ol>
      <p className="fl-sum gone">
        움직이는 시간 <b id="t-sum"></b>
      </p>
      <p className="fl-pick gone" id="lpNow" aria-live="polite"></p>
      <button className="ted-open" id="tedOpen" type="button" hidden>
        트로피 시점 편집
      </button>
      <form className="ted" id="ted" hidden>
        <h2>트로피 시점 편집</h2>
        <p>트로피를 끌면 각도, 휠을 굴리면 크기가 바뀌어요. Shift를 누르고 끌면 위치가 움직여요.</p>
        <label>
          좌우 각도<output></output>
          <input type="range" name="yaw" min="-180" max="180" step="1" />
        </label>
        <label>
          위아래 각도<output></output>
          <input type="range" name="pitch" min="-15" max="60" step="0.5" />
        </label>
        <label>
          크기<output></output>
          <input type="range" name="zoom" min="0.6" max="1.8" step="0.01" />
        </label>
        <label>
          좌우 위치<output></output>
          <input type="range" name="x" min="-120" max="120" step="1" />
        </label>
        <label>
          위아래 위치<output></output>
          <input type="range" name="y" min="-160" max="60" step="1" />
        </label>
        <label className="chk">
          <input type="checkbox" name="turn" />
          자동으로 돌리기
        </label>
        <button className="go" type="submit">
          이 시점으로 고정
        </button>
        <div className="two">
          <button type="button" id="tedReset">
            처음 값으로
          </button>
          <button type="button" id="tedClose">
            닫기
          </button>
        </div>
        <p id="tedMsg" role="status"></p>
      </form>
    </>
  );
}

export default memo(HiddenControls, () => true);
