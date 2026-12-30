/* 누르는 곳에 붙이는 속성. go는 갈 곳(nav/go.js가 읽음), 키보드로도 누를 수 있게 초점과 역할을 함께 붙임 */
export const press = (go, label) => ({ 'data-go': go, role: 'button', tabIndex: 0, 'aria-label': label });

export const toastGo = (text) => 'toast:' + text;
