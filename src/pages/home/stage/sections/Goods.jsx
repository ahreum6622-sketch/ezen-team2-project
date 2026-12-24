import { useRef, useState } from 'react';
import { asset } from '../asset.js';
import { GOODS } from '../data/goods.js';
import { TEAMS } from '../data/teams.js';
import { usePenta } from '../context/PentaContext.jsx';

// 굿즈. 아래 이름을 누르면 위 큰 사진이 바뀝니다. LCK(팀 미선택)일 때는 보이지 않습니다.
export default function Goods() {
  const { team, showToast } = usePenta();
  const items = GOODS[team];
  const [selected, setSelected] = useState(0); // 누른 이름
  const [shown, setShown] = useState(0); // 사진으로 보이는 상품 (사라졌다가 바뀜)
  const listRef = useRef(null);
  if (!items) return null;

  const choose = (i, e) => {
    setSelected(i);
    setTimeout(() => setShown(i), 260);
    const list = listRef.current,
      b = e.currentTarget;
    list.scrollTo({
      left: b.offsetLeft - list.offsetLeft - (list.clientWidth - b.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };
  const item = items[shown];

  return (
    <section className="sy9 sy9-goods pg">
      <div className="sh shx">
        <h2>굿즈</h2>
        <a
          href="#"
          className="nx-more"
          onClick={(e) => {
            e.preventDefault();
            showToast('공식몰로 이동 (시안)');
          }}
        >
          {TEAMS[team].short} 공식몰
        </a>
      </div>
      <div className="show2">
        <div
          className={selected === shown ? 'pr' : 'pr out'}
          style={{ backgroundImage: `url(${asset(item.image)})`, filter: item.filter ?? 'none' }}
        />
        <div className="tag">
          <b>{item.name}</b>
          <span className="pp">{item.price}</span>
        </div>
      </div>
      <div className="gl3" ref={listRef}>
        {items.map((g, i) => (
          <button key={g.tab} className={i === selected ? 'on' : undefined} onClick={(e) => choose(i, e)}>
            {g.tab}
          </button>
        ))}
      </div>
    </section>
  );
}
