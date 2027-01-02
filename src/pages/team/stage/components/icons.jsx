// 아이콘. 색은 글자색(currentColor)을 따라감
const LINE = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
const icon = (size, props) => ({
  width: size,
  height: size,
  viewBox: `0 0 ${size} ${size}`,
  'aria-hidden': true,
  ...props,
});

export const BackIcon = () => (
  <svg {...icon(24, LINE)} strokeWidth="1.5">
    <path d="M15 18L9 12L15 6" />
  </svg>
);
/* dot: 알림 점의 색 */
export const BellIcon = ({ dot }) => (
  <svg {...icon(24, LINE)} strokeWidth="1.5">
    <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" />
    <path d="M13.73 21C13.5542 21.3031 13.3018 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" />
    <circle cx="17" cy="4" r="3" stroke="none" fill={dot} />
  </svg>
);
export const PersonIcon = () => (
  <svg {...icon(24, LINE)} strokeWidth="1.5">
    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.9391 15 5.9217 15.4214 5.1716 16.1716C4.4214 16.9217 4 17.9391 4 19V21" />
    <path d="M16 7C16 9.20914 14.2091 11 12 11C9.7909 11 8 9.20914 8 7C8 4.79086 9.7909 3 12 3C14.2091 3 16 4.79086 16 7Z" />
  </svg>
);
/* 제목 옆 '더보기' 화살표 */
export const MoreIcon = () => (
  <svg {...icon(12, LINE)} strokeWidth="1.283" strokeLinejoin="miter">
    <path d="M4 9L7 6L4 3" />
  </svg>
);
/* '펼치기'(아래) · '접기'(위) */
export const FoldIcon = ({ open }) => (
  <svg {...icon(12, LINE)} strokeWidth="1" strokeLinecap="square" strokeLinejoin="miter">
    <path d={open ? 'M3 8L6 5L9 8' : 'M3 4L6 7L9 4'} />
  </svg>
);
export const LinkIcon = () => (
  <svg {...icon(12, LINE)} strokeWidth="1.283">
    <path d="M4.5 3L7.5 6L4.5 9" />
  </svg>
);
/* 버튼 안의 16 아이콘 */
export const DownIcon = ({ up }) => (
  <svg {...icon(16, LINE)} strokeWidth="1.283" strokeLinejoin="miter" transform={up ? 'rotate(180)' : undefined}>
    <path d="M4.5 6.25L8 9.75L11.5 6.25" />
  </svg>
);
/* 상단바의 종과 같은 모양 (src/components/Icon.jsx 의 bell) */
export const AlarmIcon = ({ on }) => (
  <svg {...icon(24, LINE)} width="18" height="18" strokeWidth="1.8">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" fill={on ? 'currentColor' : 'none'} />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </svg>
);
export const NextIcon = () => (
  <svg {...icon(16, LINE)} strokeWidth="1.283">
    <path d="M6 4L10 8L6 12" />
  </svg>
);
/* 상품 상세 정보 안의 화살표 */
const THIN = { ...LINE, strokeWidth: '1.2' };
export const ThinDownIcon = () => (
  <svg {...icon(12, THIN)}>
    <path d="M2.5 4.5 6 8l3.5-3.5" />
  </svg>
);
export const ThinUpIcon = () => (
  <svg {...icon(12, THIN)}>
    <path d="M2.5 7.5 6 4l3.5 3.5" />
  </svg>
);
export const ThinNextIcon = () => (
  <svg {...icon(12, THIN)}>
    <path d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);
/* 트로피 양옆 화살표 */
export const PrevArrow = () => (
  <svg {...icon(24, LINE)} strokeWidth="2">
    <path d="M15 18L9 12L15 6" />
  </svg>
);
export const NextArrow = () => (
  <svg {...icon(24, LINE)} strokeWidth="2">
    <path d="M9 18L15 12L9 6" />
  </svg>
);
/* 상태바의 신호 · 와이파이 · 배터리 */
export const StatusIcons = () => (
  <svg width="73" height="13" viewBox="0 0 73 13" fill="none" aria-hidden="true">
    <path
      fill="#fff"
      d="M2 8H1a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1ZM7 5.5H6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1ZM12 3h-1a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1ZM17 .5h-1a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-10a1 1 0 0 0-1-1Z"
    />
    <path
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      d="M25.6 5.1A9 9 0 0 1 38.4 5.1M28.4 7.9A5 5 0 0 1 35.6 7.9"
    />
    <circle cx="32" cy="10.8" r="1.6" fill="#fff" />
    <rect x="46.5" y=".5" width="23" height="12" rx="3.5" stroke="#fff" strokeOpacity=".4" />
    <rect x="48.5" y="2.5" width="19" height="8" rx="2" fill="#fff" />
    <path d="M71 4.5v4c.8-.3 1.5-1 1.5-2s-.7-1.7-1.5-2Z" fill="#fff" fillOpacity=".45" />
  </svg>
);
