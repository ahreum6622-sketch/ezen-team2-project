import { useText } from '../data/text.js';

// 왼쪽 위 화살표 (테스트 나가기). 질문 화면의 '이전 질문' 화살표와 같은 모양과 자리
export default function CloseButton({ top, onClick }) {
  return (
    <button type="button" className="ipt-close" style={{ top }} aria-label={useText().close} onClick={onClick}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}
