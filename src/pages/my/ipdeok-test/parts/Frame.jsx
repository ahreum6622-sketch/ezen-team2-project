// 만화 칸의 흰 테두리
export default function Frame({ line }) {
  return (
    <svg className="ipt-frame" aria-hidden="true" width="430" height="932" viewBox="0 0 430 932">
      <path d={line} fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
