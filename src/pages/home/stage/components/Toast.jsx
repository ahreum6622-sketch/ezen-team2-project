import { usePenta } from '../context/PentaContext.jsx';

// 아직 만들지 않은 버튼을 눌렀을 때 잠깐 뜨는 안내
const style = {
  position: 'absolute',
  left: 24,
  right: 24,
  bottom: 104,
  zIndex: 60,
  minHeight: 48,
  borderRadius: 14,
  background: '#fff',
  color: '#111',
  font: '700 14px Noto Sans KR,sans-serif',
  display: 'grid',
  placeItems: 'center',
  transition: 'opacity .25s',
  pointerEvents: 'none',
};

export default function Toast() {
  const { toast } = usePenta();
  return (
    <div role="status" style={{ ...style, opacity: toast.show ? 1 : 0 }}>
      {toast.text}
    </div>
  );
}
