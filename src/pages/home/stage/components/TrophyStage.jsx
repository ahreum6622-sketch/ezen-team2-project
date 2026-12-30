import { memo } from 'react';
import { asset } from '../asset.js';

// 인트로, 히어로, 하이라이트가 그려지는 자리입니다.
// 안쪽은 engine/home.js가 직접 움직이므로 React가 다시 그리지 않게 memo로 막아 두었습니다. id를 바꾸지 마세요.
function TrophyStage() {
  return (
    <>
      <section className="hero" id="hero">
        <div className="sticky" id="sticky">
          <p id="loading" role="status">
            트로피를 불러오는 중
          </p>
          <div id="arena">
            <div id="stage">
              <img id="arenaImg" alt="" />
            </div>
            <div id="scr" aria-hidden="true"></div>
            <img id="crowdImg" alt="" hidden />
            <canvas id="crowd" aria-hidden="true" hidden></canvas>
          </div>
          <div id="scene">
            <div id="ring"></div>
            <div id="phero">
              <div className="pbg">
                <img id="pbgImg" alt="" />
                <i className="plight"></i>
              </div>
              {/* 배경 조명: 트로피 뒤 */}
              <canvas id="lightBack" className="light-back" aria-hidden="true"></canvas>
              <div className="stand3" id="stand3">
                <img data-k="1" src={asset('images/stand/stand-01.webp')} alt="" />
                <img data-k="2" src={asset('images/stand/stand-02.webp')} alt="" />
                <img data-k="3" src={asset('images/stand/stand-03.webp')} alt="" />
                <img data-k="4" src={asset('images/stand/stand-04.webp')} alt="" />
                <img data-k="5" src={asset('images/stand/stand-05.webp')} alt="" />
                <img data-k="6" src={asset('images/stand/stand-06.webp')} alt="" />
                <img data-k="7" src={asset('images/stand/stand-07.webp')} alt="" />
                <img data-k="8" src={asset('images/stand/stand-08.webp')} alt="" />
                <img data-k="9" src={asset('images/stand/stand-09.webp')} alt="" />
                <img data-k="10" src={asset('images/stand/stand-10.webp')} alt="" />
                <img className="sh" data-k="1" src={asset('images/stand/shadow-01.webp')} alt="" />
                <img className="sh" data-k="2" src={asset('images/stand/shadow-02.webp')} alt="" />
                <img className="sh" data-k="3" src={asset('images/stand/shadow-03.webp')} alt="" />
                <img className="sh" data-k="4" src={asset('images/stand/shadow-04.webp')} alt="" />
                <img className="sh" data-k="5" src={asset('images/stand/shadow-05.webp')} alt="" />
                <img className="sh" data-k="6" src={asset('images/stand/shadow-06.webp')} alt="" />
                <img className="sh" data-k="7" src={asset('images/stand/shadow-07.webp')} alt="" />
                <img className="sh" data-k="8" src={asset('images/stand/shadow-08.webp')} alt="" />
                <img className="sh" data-k="9" src={asset('images/stand/shadow-09.webp')} alt="" />
                <img className="sh" data-k="10" src={asset('images/stand/shadow-10.webp')} alt="" />
              </div>
              <div className="pring" id="pring"></div>
              <svg className="ppod" viewBox="0 0 260 110" aria-hidden="true">
                <defs>
                  <linearGradient id="podBody" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" style={{ stopColor: '#17101c' }} />
                    <stop offset="1" style={{ stopColor: '#060407' }} />
                  </linearGradient>
                  <radialGradient id="podTop" cx=".5" cy=".35" r=".7">
                    <stop offset="0" style={{ stopColor: 'rgba(var(--rgb),.22)' }} />
                    <stop offset=".6" style={{ stopColor: '#120c16' }} />
                    <stop offset="1" style={{ stopColor: '#0a070c' }} />
                  </radialGradient>
                  <linearGradient id="podSide" x1="0" x2="1">
                    <stop offset="0" style={{ stopColor: 'rgba(var(--rgb),.0)' }} />
                    <stop offset=".5" style={{ stopColor: 'rgba(var(--rgb),.35)' }} />
                    <stop offset="1" style={{ stopColor: 'rgba(var(--rgb),.0)' }} />
                  </linearGradient>
                </defs>
                <g className="tier">
                  <path d="M5 70V92A125 18 0 0 0 255 92V70Z" fill="url(#podBody)" />
                  <path d="M5 70V92A125 18 0 0 0 255 92V70Z" fill="url(#podSide)" opacity=".5" />
                  <ellipse cx="130" cy="70" rx="125" ry="18" fill="url(#podTop)" />
                  <ellipse className="rim" cx="130" cy="70" rx="125" ry="18" />
                </g>
                <g className="tier">
                  <path d="M30 48V70A100 15 0 0 0 230 70V48Z" fill="url(#podBody)" />
                  <path d="M30 48V70A100 15 0 0 0 230 70V48Z" fill="url(#podSide)" opacity=".55" />
                  <ellipse cx="130" cy="48" rx="100" ry="15" fill="url(#podTop)" />
                  <ellipse className="rim" cx="130" cy="48" rx="100" ry="15" />
                </g>
                <g className="tier">
                  <path d="M52 28V48A78 12 0 0 0 208 48V28Z" fill="url(#podBody)" />
                  <path d="M52 28V48A78 12 0 0 0 208 48V28Z" fill="url(#podSide)" opacity=".6" />
                  <ellipse cx="130" cy="28" rx="78" ry="12" fill="url(#podTop)" />
                  <ellipse className="rim" cx="130" cy="28" rx="78" ry="12" />
                </g>
              </svg>
              <div className="hbg" id="hbg" aria-hidden="true">
                <div className="hl l-stage">
                  <b>
                    <img id="hStage" alt="" />
                    <i></i>
                  </b>
                </div>
                <div className="hl l-cards" id="hCards"></div>
                <canvas id="rigCv"></canvas>
                <canvas id="hGL"></canvas>
                <div className="hl l-mirror">
                  <canvas id="hMirror"></canvas>
                </div>
              </div>
              <div className="hbt" id="hbt"></div>
              <div className="pcut" id="pcut" role="img" aria-label="소환사의 컵 3D 트로피"></div>
              <div className="hfg" id="hfg" aria-hidden="true">
                <canvas id="hGLf"></canvas>
                <div className="hl l-fans">
                  <img src={asset('images/arena/crowd-t1.webp')} id="hFans" alt="" />
                </div>
                <div className="hl l-near" id="hNear"></div>
              </div>
              {/* 배경 조명: 트로피 앞, 큰 카드 뒤 */}
              <canvas id="lightFront" className="light-front" aria-hidden="true"></canvas>
              <div className="hft" id="hft"></div>
              <div className="pring pring-front" id="pringFront"></div>
              <div id="tedPad"></div>
            </div>
          </div>
          <div className="fx vig"></div>
          <div id="ui">
            <div className="hint">좌우로 끌어서 경기별로 넘겨 보세요</div>
          </div>
        </div>
      </section>
    </>
  );
}

export default memo(TrophyStage, () => true);
