import { useCallback, useEffect, useRef, useState } from 'react';
import { page } from '../asset.js';
import { NEXT_MATCH } from '../data/match.js';
import { TEAMS } from '../data/teams.js';
import { reducedMotion, usePenta } from '../context/PentaContext.jsx';

// 경기장에 비추는 조명 색 (라이트팬 · T1 · 디플러스 기아 · 젠지)
const LIGHT = { none: '#7246E8', t1: '#E4002B', dk: '#2A5BFF', gen: '#C9A24B' };

// 직관 가이드. 배경은 롤파크 3D 공간(public/home/pages/seat)이고, 누르면 카메라가 떠올라 그 자리에서 좌석 지도로 이어집니다.
// phase: home(홈 배경) → fly(카메라 이동 중) → map(좌석 예매 중)
// 3D 화면이 보내는 신호: penta:ready 준비됨 · penta:map 지도 도착 · penta:home 홈으로 돌아옴 · penta:close 뒤로 · penta:prep / penta:seat 탭 바꾸기
export default function BookingGuide() {
  const { team, fav, scrollRef, guideRef } = usePenta();
  const seatRef = useRef(null);
  const prepRef = useRef(null);
  const [load, setLoad] = useState(false); // 가까이 왔을 때 3D를 불러옴
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState('home');
  const [prep, setPrep] = useState(null); // null(안 엶) · 'on'(보는 중) · 'off'(열어 둔 채 숨김)
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const title = NEXT_MATCH.title[fav] ?? NEXT_MATCH.title.default;

  const send = useCallback((message) => seatRef.current?.contentWindow?.postMessage(message, location.origin), []);

  // 스크롤 위치에 따라 카메라가 살짝 움직이고, 화면 밖에서는 3D를 멈춤
  useEffect(() => {
    const box = scrollRef.current;
    const section = guideRef.current;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { root: box, rootMargin: '1400px 0px' });
    near.observe(section);
    if (!ready) return () => near.disconnect();
    let raf = 0;
    const view = () => {
      raf = 0;
      if (phaseRef.current !== 'home') return;
      const r = section.getBoundingClientRect();
      const h = box.clientHeight;
      const top = r.top - box.getBoundingClientRect().top;
      send({ penta: 'view', on: top < h + 60 && top + r.height > -60, k: Math.max(0, Math.min(1, (h - top) / (h + r.height))) });
    };
    const onScroll = () => (raf ||= requestAnimationFrame(view));
    view();
    box.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      near.disconnect();
      cancelAnimationFrame(raf);
      box.removeEventListener('scroll', onScroll);
    };
  }, [scrollRef, guideRef, ready, phase, send]);

  // 팀 조명과 다음 경기를 3D 화면에 알려 줌
  useEffect(() => {
    if (!ready) return;
    send({ penta: 'mode', c: LIGHT[team], button: TEAMS[team].color, ink: TEAMS[team].ink });
    send({ penta: 'match', date: NEXT_MATCH.date, title, dateText: NEXT_MATCH.dateText });
  }, [ready, team, title, send]);

  useEffect(() => {
    const onMessage = (e) => {
      if (![seatRef, prepRef].some((r) => r.current && r.current.contentWindow === e.source)) return;
      if (e.data === 'penta:ready') setReady(true);
      if (e.data === 'penta:map') {
        setPhase('map');
        seatRef.current.focus({ preventScroll: true });
      }
      if (e.data === 'penta:prep') setPrep('on');
      if (e.data === 'penta:seat') setPrep('off');
      if (e.data === 'penta:close' && phaseRef.current === 'map') {
        setPrep(null);
        setPhase('fly');
        send({ penta: 'close' });
      }
      if (e.data === 'penta:home') setPhase('home');
    };
    addEventListener('message', onMessage);
    return () => removeEventListener('message', onMessage);
  }, [send]);

  // 예매하는 동안에는 홈이 스크롤되지 않게 함
  useEffect(() => {
    if (phase === 'home') return;
    const box = scrollRef.current;
    const timer = setTimeout(() => (box.style.overflowY = 'hidden'), phase === 'map' ? 0 : 900);
    return () => {
      clearTimeout(timer);
      if (phaseRef.current === 'home') box.style.overflowY = '';
    };
  }, [phase, scrollRef]);
  useEffect(() => {
    if (phase === 'home') scrollRef.current.style.overflowY = '';
  }, [phase, scrollRef]);

  const open = () => {
    if (!ready || phase !== 'home') return;
    const box = scrollRef.current;
    const section = guideRef.current;
    const bar = parseFloat(getComputedStyle(section).scrollMarginTop); // 상단바 높이 (styles/23-guide-3d.css)
    setPhase('fly');
    box.scrollTo({
      top: box.scrollTop + section.getBoundingClientRect().top - box.getBoundingClientRect().top - bar,
      behavior: reducedMotion() ? 'instant' : 'smooth',
    });
    send({ penta: 'open' });
  };

  return (
    <section
      ref={guideRef}
      tabIndex={-1}
      className={['g3', ready && 'ready', phase !== 'home' && 'open', phase === 'map' && 'map'].filter(Boolean).join(' ')}
      style={{ '--light': LIGHT[team], '--btn': TEAMS[team].color, '--btn-ink': TEAMS[team].ink }}
      onClick={open}
    >
      <div className="g3-view">
        {load && <iframe ref={seatRef} name="home" title="롤파크 3D 좌석 시야" src={page('seat/index.html')} tabIndex={phase === 'map' ? 0 : -1} />}
        {prep && <iframe ref={prepRef} className="g3-prep" title="직관 준비" src={page(`prep/index.html?team=${team}&fav=${fav}`)} hidden={prep === 'off'} />}
      </div>
      <h2 className="g3-title">GUIDE</h2>
      <div className="g3-info">
        <p className="g3-place" aria-hidden="true">
          LoL PARK
        </p>
        <p className="g3-match">
          {title}
          <span>{NEXT_MATCH.dateText}</span>
        </p>
        <button className="g3-book" disabled={phase !== 'home'}>
          경기 예매하기
        </button>
      </div>
    </section>
  );
}
