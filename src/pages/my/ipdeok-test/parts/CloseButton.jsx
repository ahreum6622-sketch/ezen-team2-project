import { useText } from '../data/text.js';

// 오른쪽 위 X (테스트 나가기)
export default function CloseButton({ top, onClick }) {
  return (
    <button type="button" className="ipt-close" style={{ top }} aria-label={useText().close} onClick={onClick}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
