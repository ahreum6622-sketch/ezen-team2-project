import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TEAMS } from '../data/teams.js';

// 앱에서 고른 응원 팀. 여기에 없는 팀이거나 고르지 않았으면 LCK(none)
const known = (id) => (Object.hasOwn(TEAMS, id) ? id : 'none');
const query = new URLSearchParams(location.search);
const startTeam = known(query.get('team'));
const startFav = known(query.get('fav') ?? startTeam);

// 여러 화면이 함께 쓰는 값: 응원 팀, 스크롤 영역, 열려 있는 화면, 안내 문구
const PentaContext = createContext(null);
export const usePenta = () => useContext(PentaContext);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function PentaProvider({ children }) {
  const [team, setTeam] = useState(startTeam);
  // team은 화면 색상, fav는 테마를 꺼도 유지되는 응원팀
  const [fav, setFav] = useState(startFav);
  const [guide, setGuide] = useState(null); // 직관 가이드: null(닫힘) · 'seat'(좌석 시야) · 'prep'(직관 준비)
  const [noticeOpen, setNoticeOpen] = useState(false); // 공지사항 전체 화면
  const [toast, setToast] = useState({ text: '', show: false });
  const scrollRef = useRef(null); // 휴대폰 화면 안의 스크롤 영역
  const rankingRef = useRef(null);
  const guideRef = useRef(null);
  const toastTimer = useRef(0);

  // 팀을 바꾸면 화면 전체에서 쓰는 팀 색을 바꿈
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--team', TEAMS[team].team);
    root.setProperty('--rgb', TEAMS[team].rgb);
    window.__penta?.trophy.setTeam();
  }, [team]);

  // 앱에서 응원 팀을 바꾸면 따라 바꿈
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === parent && e.origin === location.origin && e.data?.type === 'penta-team') {
        setTeam(known(e.data.team));
        setFav(known(e.data.fav ?? e.data.team));
      }
    };
    addEventListener('message', onMessage);
    return () => removeEventListener('message', onMessage);
  }, []);

  const showToast = useCallback((text) => {
    setToast({ text, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 1500);
  }, []);

  // 원하는 섹션으로 부드럽게 이동 (92 = 위쪽 헤더 높이 + 여백)
  const scrollToSection = useCallback((ref) => {
    const box = scrollRef.current;
    const top = ref
      ? box.scrollTop + ref.current.getBoundingClientRect().top - box.getBoundingClientRect().top - 92
      : 0;
    box.scrollTo({ top, behavior: reducedMotion() ? 'instant' : 'smooth' });
  }, []);

  const closeGuide = useCallback(() => {
    setGuide(null);
    guideRef.current?.focus({ preventScroll: true });
  }, []);

  const value = useMemo(
    () => ({
      team,
      fav,
      setTeam,
      guide,
      setGuide,
      closeGuide,
      noticeOpen,
      setNoticeOpen,
      toast,
      showToast,
      scrollRef,
      rankingRef,
      guideRef,
      scrollToSection,
    }),
    [team, fav, guide, closeGuide, noticeOpen, toast, showToast, scrollToSection],
  );
  return <PentaContext.Provider value={value}>{children}</PentaContext.Provider>;
}
