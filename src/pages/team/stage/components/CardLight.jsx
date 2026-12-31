// 카드 테두리를 도는 빛. 선수 카드와 테마 카드가 같이 씀. 부모에 .lit이 붙으면 켜짐(색은 --light)
//   카드 면이 이미 팀 색이라 테두리 바로 바깥에 둠. Ring 테두리 선 · Glow 같은 빛이 카드 뒤로 번지는 것
const Ring = () => <i className="card-ring" aria-hidden="true" />;
const Glow = () => (
  <i className="card-glow" aria-hidden="true">
    <Ring />
  </i>
);

/* 카드 면 하나를 감쌈 */
export const CardLight = ({ children }) => (
  <>
    <Glow />
    {children}
    <Ring />
  </>
);
