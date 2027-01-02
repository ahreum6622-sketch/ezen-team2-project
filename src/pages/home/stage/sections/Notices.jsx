import { useState } from 'react';
import { HOME_NOTICES } from '../data/notices.js';
import { usePenta } from '../context/PentaContext.jsx';

// 홈의 공지사항 5개. 누르면 펼쳐지고, 더보기를 누르면 전체 화면(overlays/NoticePage)이 열립니다.
export default function Notices() {
  const { setNoticeOpen } = usePenta();
  const [open, setOpen] = useState(0);
  return (
    <section className="nx-sec pg">
      <div className="nx-hd">
        <h2>NOTICE</h2>
        <button className="nx-more" id="ntMore" onClick={() => setNoticeOpen(true)}>
          더보기
        </button>
      </div>
      <div className="ntc">
        {HOME_NOTICES.map((n, i) => (
          <div key={n.title} className={open === i ? 'r on' : 'r'}>
            <button
              className="h"
              aria-expanded={open === i}
              aria-controls={`notice-${i}`}
              onClick={() => setOpen(open === i ? -1 : i)}
            >
              <span className="d">{n.date}</span>
              <span className="t">{n.title}</span>
              <span className="m" aria-hidden="true" />
            </button>
            <div className="x" id={`notice-${i}`}>
              <div>
                <p>{n.body}</p>
                <ul className="kf">
                  {n.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <a
                  className="go"
                  href={n.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${n.title} 원문 보기, 새 창`}
                >
                  원문 보기
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
