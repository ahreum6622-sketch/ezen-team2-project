import { useEffect, useRef, useState } from 'react';
import { page } from '../asset.js';
import { usePenta } from '../context/PentaContext.jsx';
import { slideUp } from './slideUp.js';

// 직관 가이드 화면. 좌석 시야와 직관 준비는 public/pages에 있는 별도 페이지를 불러옵니다.
// 두 페이지는 'penta:close' · 'penta:prep' · 'penta:seat' 신호를 보내 화면을 바꿉니다.
export default function GuidePanel() {
  const { team, guide, setGuide, closeGuide } = usePenta();
  const panelRef = useRef(null);
  const seatRef = useRef(null);
  const prepRef = useRef(null);
  const [prepUsed, setPrepUsed] = useState(false); // 한 번 연 직관 준비는 닫을 때까지 그대로 둠
  const [prepReady, setPrepReady] = useState(false);
  const opened = !!guide;

  useEffect(() => {
    if (opened) slideUp(panelRef.current);
    else {
      setPrepUsed(false);
      setPrepReady(false);
    }
  }, [opened]);

  useEffect(() => {
    if (guide === 'prep') setPrepUsed(true);
    (guide === 'prep' ? prepRef : seatRef).current?.focus();
  }, [guide, prepReady]);

  useEffect(() => {
    if (!opened) return;
    const onMessage = (e) => {
      if (![seatRef, prepRef].some((r) => r.current?.contentWindow === e.source)) return;
      if (e.data === 'penta:close') closeGuide();
      if (e.data === 'penta:prep') setGuide('prep');
      if (e.data === 'penta:seat') setGuide('seat');
    };
    const onKey = (e) => e.key === 'Escape' && closeGuide();
    addEventListener('message', onMessage);
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('message', onMessage);
      removeEventListener('keydown', onKey);
    };
  }, [opened, closeGuide, setGuide]);

  const showPrep = guide === 'prep';
  return (
    <div id="panel" ref={panelRef}>
      {opened && (
        <iframe
          ref={seatRef}
          title="롤파크 3D 좌석 시야"
          src={page('seat/index.html')}
          style={{ visibility: showPrep && prepReady ? 'hidden' : undefined }}
        />
      )}
      {opened && (showPrep || prepUsed) && (
        <iframe
          ref={prepRef}
          title="직관 준비"
          src={page(`prep/index.html?team=${team}`)}
          style={{ position: 'absolute', inset: '52px 0 0', height: 'calc(100% - 52px)' }}
          hidden={!showPrep}
          onLoad={() => setPrepReady(true)}
        />
      )}
    </div>
  );
}
