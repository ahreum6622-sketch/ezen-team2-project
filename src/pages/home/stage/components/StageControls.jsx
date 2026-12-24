import { memo } from 'react';
import { asset } from '../asset.js';

// 화면 아래 속도 조절 바와 "크기·위치 조절". 시안을 확인할 때 쓰는 도구입니다. 값은 engine이 읽습니다.
function StageControls() {
  return (
    <>
      <div className="tools">
        <div className="spd" id="spd">
          <label className="all">
            <span>
              전체 속도<output id="out-all"></output>
            </span>
            <input type="range" id="spd-all" min="0.3" max="3" step="0.05" defaultValue="1" />
          </label>
        </div>
        <div className="play" id="play">
          <button type="button" data-go="fall">
            하강 보기
          </button>
          <button type="button" data-go="up">
            위로 올리기
          </button>
          <button type="button" id="spdReset">
            속도 초기화
          </button>
          <button type="button" id="toolsBtn" aria-expanded="false">
            크기·위치 조절
          </button>
        </div>
        <div className="sizes">
          <div className="size">
            <label htmlFor="hsize">하이라이트 크기</label>
            <button type="button" id="hsizeDown">
              작게
            </button>
            <input id="hsize" type="range" min="50" max="150" step="1" defaultValue="119" />
            <button type="button" id="hsizeUp">
              크게
            </button>
            <output id="hsizeOut" htmlFor="hsize">
              119%
            </output>
            <button type="button" id="hsizeReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="hpos">하이라이트 위치</label>
            <button type="button" id="hposDown">
              위로
            </button>
            <input id="hpos" type="range" min="-200" max="200" step="1" defaultValue="4" />
            <button type="button" id="hposUp">
              아래로
            </button>
            <output id="hposOut" htmlFor="hpos">
              아래 4
            </output>
            <button type="button" id="hposReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="rsize">뒤 카드 크기</label>
            <button type="button" id="rsizeDown">
              작게
            </button>
            <input id="rsize" type="range" min="50" max="250" step="1" defaultValue="92" />
            <button type="button" id="rsizeUp">
              크게
            </button>
            <output id="rsizeOut" htmlFor="rsize">
              92%
            </output>
            <button type="button" id="rsizeReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="rpos">뒤 카드 위치</label>
            <button type="button" id="rposDown">
              위로
            </button>
            <input id="rpos" type="range" min="-200" max="200" step="1" defaultValue="100" />
            <button type="button" id="rposUp">
              아래로
            </button>
            <output id="rposOut" htmlFor="rpos">
              아래 100
            </output>
            <button type="button" id="rposReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="tsize">트로피 크기</label>
            <input id="tsize" type="range" min="60" max="150" step="1" defaultValue="77" />
            <output id="tsizeOut" htmlFor="tsize">
              77%
            </output>
            <button type="button" id="tsizeReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="tpos">트로피 위치</label>
            <button type="button" id="tposDown">
              위로
            </button>
            <input id="tpos" type="range" min="-200" max="200" step="1" defaultValue="44" />
            <button type="button" id="tposUp">
              아래로
            </button>
            <output id="tposOut" htmlFor="tpos">
              아래 44
            </output>
            <button type="button" id="tposReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="spos">단상 위치</label>
            <button type="button" id="sposDown">
              위로
            </button>
            <input id="spos" type="range" min="-200" max="200" step="1" defaultValue="44" />
            <button type="button" id="sposUp">
              아래로
            </button>
            <output id="sposOut" htmlFor="spos">
              아래 44
            </output>
            <button type="button" id="sposReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="tyaw">트로피 좌우 각도</label>
            <button type="button" id="tyawDown">
              왼쪽
            </button>
            <input id="tyaw" type="range" min="-180" max="180" step="1" defaultValue="-79" />
            <button type="button" id="tyawUp">
              오른쪽
            </button>
            <output id="tyawOut" htmlFor="tyaw">
              -79°
            </output>
            <button type="button" id="tyawReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="tpitch">트로피 위아래 각도</label>
            <button type="button" id="tpitchDown">
              낮게
            </button>
            <input id="tpitch" type="range" min="-15" max="60" step="0.1" defaultValue="4.6" />
            <button type="button" id="tpitchUp">
              높게
            </button>
            <output id="tpitchOut" htmlFor="tpitch">
              4.6°
            </output>
            <button type="button" id="tpitchReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="ssize">단상 크기</label>
            <button type="button" id="ssizeDown">
              작게
            </button>
            <input id="ssize" type="range" min="50" max="150" step="1" defaultValue="80" />
            <button type="button" id="ssizeUp">
              크게
            </button>
            <output id="ssizeOut" htmlFor="ssize">
              80%
            </output>
            <button type="button" id="ssizeReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="sview">단상 위아래 각도</label>
            <button type="button" id="sviewDown">
              낮게
            </button>
            <input id="sview" type="range" min="-30" max="40" step="0.1" defaultValue="4.7" />
            <button type="button" id="sviewUp">
              높게
            </button>
            <output id="sviewOut" htmlFor="sview">
              3.6°
            </output>
            <button type="button" id="sviewReset" disabled>
              처음으로
            </button>
          </div>
          <div className="size">
            <label htmlFor="tturn">트로피 자동 회전</label>
            <input id="tturn" type="checkbox" />
            <button type="button" id="copyVals">
              지금 값 복사
            </button>
            <output id="copyMsg" role="status" style={{ width: 'auto' }}></output>
          </div>
        </div>
        <div className="looks" id="looks" role="group" aria-label="단상 시안">
          <button type="button" data-k="1" aria-label="1번 강철">
            <img src={asset('images/stand/stand-01.webp')} alt="" />1 강철
          </button>
          <button type="button" data-k="2" aria-label="2번 검은 금속 + 금테">
            <img src={asset('images/stand/stand-02.webp')} alt="" />2 금테
          </button>
          <button type="button" data-k="3" aria-label="3번 금색">
            <img src={asset('images/stand/stand-03.webp')} alt="" />3 금색
          </button>
          <button type="button" data-k="4" aria-label="4번 육각">
            <img src={asset('images/stand/stand-04.webp')} alt="" />4 육각
          </button>
          <button type="button" data-k="5" aria-label="5번 팔각">
            <img src={asset('images/stand/stand-05.webp')} alt="" />5 팔각
          </button>
          <button type="button" data-k="6" aria-label="6번 클래식">
            <img src={asset('images/stand/stand-06.webp')} alt="" />6 클래식
          </button>
          <button type="button" data-k="7" aria-label="7번 뜬 원판">
            <img src={asset('images/stand/stand-07.webp')} alt="" />7 뜬 원판
          </button>
          <button type="button" data-k="8" aria-label="8번 세로 홈">
            <img src={asset('images/stand/stand-08.webp')} alt="" />8 세로 홈
          </button>
          <button type="button" data-k="9" aria-label="9번 검은 거울">
            <img src={asset('images/stand/stand-09.webp')} alt="" />9 거울
          </button>
          <button type="button" data-k="10" aria-label="10번 갑옷 조각">
            <img src={asset('images/stand/stand-10.webp')} alt="" />
            10 갑옷
          </button>
        </div>
      </div>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="penta" viewBox="0 0 1000 252">
          <path
            fillRule="evenodd"
            d="M21.95 164.63L21.95 77.33L10.99 61.54L0.03 45.75L72.18 45.70C121.92 45.66 145.31 45.71 147.46 45.84C153.93 46.23 159.50 47.56 165.22 50.09C181.47 57.26 193.49 72.57 197.17 90.80C197.97 94.72 198.25 97.53 198.36 102.57C198.46 107.54 198.27 111.14 197.69 114.93C194.90 133.33 183.76 149.19 168.01 157.21C162.39 160.07 157.06 161.74 150.72 162.60L148.58 162.90L111.90 162.96L75.22 163.02L75.22 177.78L75.22 192.54L49.36 221.45C35.14 237.35 23.15 250.71 22.72 251.15L21.95 251.94L21.95 164.63ZM482.01 190.83L445.58 130.16L445.53 171.51L445.49 212.87L420.52 232.03C406.79 242.56 395.52 251.15 395.47 251.11C395.43 251.07 395.40 204.92 395.40 148.57L395.40 46.11L420.44 46.06L445.49 46.02L445.49 46.36C445.49 46.55 461.95 74.13 482.08 107.65L518.67 168.58L518.72 107.30L518.76 46.02L543.72 46.02L568.67 46.02L568.67 129.46L568.67 212.90L543.71 232.20C529.98 242.82 518.67 251.50 518.59 251.50C518.50 251.50 502.04 224.20 482.01 190.83ZM767.96 236.94C767.96 236.90 787.87 190.76 812.19 134.41L856.42 31.95L883.89 31.90L911.35 31.86L911.85 32.96C913.60 36.87 999.84 236.85 999.79 236.90C999.68 237.02 938.51 222.70 938.45 222.54C938.42 222.46 934.75 213.63 930.30 202.92L922.20 183.45L883.95 183.41L845.70 183.36L844.98 185.09C844.58 186.04 840.91 194.86 836.83 204.69C832.75 214.52 829.30 222.62 829.17 222.69C829.04 222.77 815.36 225.98 798.76 229.83C782.16 233.69 768.44 236.88 768.27 236.93C768.10 236.98 767.96 236.98 767.96 236.94ZM212.51 236.70C212.44 236.63 212.39 200.75 212.39 156.95L212.39 77.33L201.43 61.54L190.47 45.75L227.93 45.71C253.41 45.67 265.51 45.72 265.75 45.84C265.99 45.96 284.35 46.04 323.02 46.06L379.93 46.11L365.50 67.47L351.06 88.84L308.36 88.84L265.66 88.85L265.71 103.76L265.75 118.67L318.36 118.72C347.30 118.74 370.97 118.82 370.96 118.89C370.96 118.97 364.49 128.58 356.58 140.27L342.20 161.50L303.93 161.55L265.66 161.59L265.66 175.31L265.66 189.03L322.82 189.07L379.97 189.12L365.51 212.92L351.05 236.73L281.84 236.77C243.77 236.79 212.57 236.76 212.51 236.70ZM650.97 236.74C650.97 236.70 651.47 236.37 652.08 236.00C667.03 227.06 675.75 210.52 678.13 186.55C678.80 179.81 678.81 179.13 678.89 142.94L678.96 107.21L675.54 107.31C672.13 107.41 670.54 107.61 667.88 108.30C663.10 109.53 659.00 112.18 656.29 115.78C655.26 117.14 653.95 119.57 653.71 120.58C653.64 120.84 653.49 121.06 653.36 121.06C652.96 121.06 647.25 119.12 644.73 118.12C625.63 110.56 611.10 97.77 601.51 80.03C595.08 68.15 591.08 54.33 589.45 38.41C589.15 35.48 588.89 23.16 589.10 22.03L589.22 21.39L590.21 22.78C593.01 26.69 598.14 32.15 601.95 35.25C613.82 44.94 628.81 51.43 646.09 54.34C648.72 54.78 650.69 55.03 655.52 55.51L656.43 55.60L657.65 58.11C662.23 67.49 668.70 74.70 676.67 79.27C677.71 79.87 678.64 80.35 678.75 80.35C678.86 80.35 678.94 79.94 678.94 79.29L678.94 78.23L675.66 74.73L672.38 71.24L678.14 71.15L683.90 71.06L672.64 55.80C666.45 47.41 661.41 40.42 661.45 40.28C661.48 40.15 666.56 31.03 672.74 20.02L683.98 0.01L701.67 0.05L719.35 0.09L730.64 20.18C736.86 31.23 741.94 40.32 741.94 40.38C741.95 40.44 736.89 47.35 730.71 55.74C724.53 64.12 719.47 71.02 719.47 71.06C719.47 71.11 722.01 71.17 725.11 71.19L730.75 71.24L727.50 74.69L724.26 78.14L724.25 79.34L724.25 80.55L725.82 79.73C729.10 78.04 733.41 74.75 736.29 71.73C740.28 67.56 744.04 61.97 746.22 56.96L746.81 55.59L747.70 55.50C748.19 55.45 749.85 55.29 751.40 55.13C756.91 54.59 763.35 53.31 769.43 51.57C788.02 46.25 803.06 36.40 812.84 23.15L814.11 21.42L814.22 22.24C814.40 23.51 814.36 31.29 814.16 34.43C813.36 47.10 810.71 59.35 806.46 70.09C805.27 73.12 802.30 79.28 800.71 82.04C790.14 100.41 773.98 113.29 752.89 120.16C749.87 121.14 749.73 121.17 749.73 120.84C749.73 120.71 749.30 119.74 748.77 118.67C745.11 111.26 737.40 107.26 726.76 107.26L724.23 107.26L724.30 143.41L724.36 179.56L724.66 183.01C725.54 193.24 726.96 200.58 729.44 207.88C733.71 220.41 740.95 229.94 750.58 235.70C751.48 236.24 752.21 236.71 752.21 236.75C752.21 236.78 729.43 236.81 701.59 236.81C673.75 236.81 650.97 236.78 650.97 236.74ZM882.12 152.44C894.63 148.00 904.94 144.31 905.02 144.24C905.10 144.17 900.41 133.11 894.59 119.66C888.76 106.22 883.94 95.28 883.87 95.35C883.74 95.49 855.14 161.17 854.95 161.79L854.84 162.12L857.11 161.32C858.36 160.88 869.62 156.88 882.12 152.44ZM133.98 124.73C139.63 123.31 143.86 119.97 146.35 114.94C147.87 111.88 148.49 108.81 148.49 104.39C148.50 98.86 147.57 95.30 145.20 91.73C142.14 87.11 137.47 84.26 132.09 83.72C130.78 83.58 121.59 83.54 102.74 83.58L75.31 83.63L75.26 104.16C75.24 115.45 75.26 124.79 75.31 124.92L75.39 125.14L104.11 125.08L132.83 125.02L133.98 124.73Z"
          />
        </symbol>
      </svg>
    </>
  );
}

export default memo(StageControls, () => true);
