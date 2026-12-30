import { Fragment } from 'react';

/* 'width:16px;top:2px' 같은 문자열을 React style 객체로 */
export function css(text) {
  const out = {};
  String(text || '')
    .split(';')
    .forEach((d) => {
      const i = d.indexOf(':');
      if (i < 0) return;
      const k = d.slice(0, i).trim();
      const v = d.slice(i + 1).trim();
      if (!k || !v) return;
      out[
        k.startsWith('--')
          ? k
          : k
              .replace(/^-/, '')
              .replace(k[0] === '-' ? /^([a-z])/ : /^$/, (c) => c.toUpperCase())
              .replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      ] = v;
    });
  return out;
}
/* 데이터의 <br>을 줄바꿈으로 */
export function rich(text) {
  const lines = String(text).split('<br>');
  if (lines.length === 1) return text;
  return lines.map((l, i) => (
    <Fragment key={i}>
      {i ? <br /> : null}
      {l}
    </Fragment>
  ));
}
