import { useCallback, useEffect, useRef, useState } from 'react';
import { ALL_NOTICES } from '../data/notices.js';
import { usePenta } from '../context/PentaContext.jsx';
import { slideUp } from './slideUp.js';

const KEY = 'penta-read'; // 읽은 공지를 이 브라우저에 기억
const idOf = (n) => n.date + n.title;
const loadRead = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  } catch {
    return new Set();
  }
};

// 공지사항 전체 화면. 안 읽은 공지는 앞에 점이 보이고, 누르면 그 자리에서 펼쳐집니다.
export default function NoticePage() {
  const { noticeOpen, setNoticeOpen } = usePenta();
  const [open, setOpen] = useState(-1);
  const [read, setRead] = useState(loadRead);
  const pageRef = useRef(null);
  const listRef = useRef(null);
  const backRef = useRef(null);

  const close = useCallback(() => {
    setNoticeOpen(false);
    document.getElementById('ntMore')?.focus({ preventScroll: true });
  }, [setNoticeOpen]);

  useEffect(() => {
    if (!noticeOpen) return;
    setOpen(-1);
    listRef.current.scrollTop = 0;
    backRef.current.focus({ preventScroll: true });
    slideUp(pageRef.current);
    const onKey = (e) => e.key === 'Escape' && close();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [noticeOpen, close]);

  const toggle = (i) => {
    setOpen(open === i ? -1 : i);
    const next = new Set(read).add(idOf(ALL_NOTICES[i]));
    setRead(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      // 저장이 막힌 브라우저에서는 새로고침하면 다시 안 읽음으로 보임
    }
  };

  return (
    <div id="npg" role="dialog" aria-label="공지사항" hidden={!noticeOpen} ref={pageRef}>
      <div className="np-h">
        <button className="np-b" ref={backRef} onClick={close} aria-label="뒤로">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        공지사항
      </div>
      <div className="np-s" ref={listRef}>
        {ALL_NOTICES.map((n, i) => (
          <div
            key={idOf(n)}
            className={['np-r', read.has(idOf(n)) && 'rd', open === i && 'on'].filter(Boolean).join(' ')}
          >
            <button aria-expanded={open === i} aria-controls={`npx${i}`} onClick={() => toggle(i)}>
              <span className="np-d" />
              <span className="np-t">
                <b>{n.title}</b>
                <small>
                  {`${n.category}, ${n.date}`}
                  {n.team && <i data-m={n.team}>{n.team.toUpperCase()}</i>}
                </small>
              </span>
              <span className="np-p" />
            </button>
            <div className="np-x" id={`npx${i}`}>
              <div>
                <p>{n.body}</p>
                <ul>
                  {n.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <a href={n.url} target="_blank" rel="noopener" aria-label={`${n.title} 원문 보기, 새 창`}>
                  원문 보기
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M6 3H3v10h10v-3M9 3h4v4M13 3 7 9" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
