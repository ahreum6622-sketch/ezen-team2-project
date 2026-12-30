import { useTheme } from '../store.js';

/* 응원 팀 색(CSS 변수)을 앱 전체에 붙임. 색만 바뀌면 안쪽은 다시 그리지 않음 */
export function ThemeRoot({ children }) {
  return (
    <div className="app" style={useTheme() || undefined}>
      {children}
    </div>
  );
}
