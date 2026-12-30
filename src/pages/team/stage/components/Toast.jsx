import { setToast, useToast } from '../store.js';

let timer = 0;
export function toast(text) {
  setToast({ text, on: true });
  clearTimeout(timer);
  timer = setTimeout(() => setToast({ on: false }), 1600);
}
export function Toast() {
  const { text, on } = useToast();
  return (
    <div className={on ? 'toast on' : 'toast'} id="toast">
      {text}
    </div>
  );
}
