// 국가/언어 C-3: 인사말을 LED 전광판 점으로 보여줘요
// 이전 인사말이 두 번 깜빡이며 꺼지고 → 새 인사말이 키보드로 치듯 한 글자씩 켜지고 → 밑줄 커서가 잠깐 깜빡여요
// 한글·한자는 글자 전체 높이, 영어·베트남어는 대문자 높이를 같은 칸 수로 맞춰서 네 인사말이 같은 크기로 보여요
import { useEffect, useRef } from 'react'

const kind = (s) => (/[\uac00-\ud7a3]/.test(s) ? 'ko' : /[\u4e00-\u9fff]/.test(s) ? 'zh' : 'lat')
const REF = { ko: '한', zh: '好', lat: 'H' }
const hexRgb = (hex) => {
  const h = hex.trim().replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return isNaN(n) ? [114, 70, 232] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export default function LedHello({ text, all, lang }) {
  const cvRef = useRef(null)
  const st = useRef({ prev: null, raf: 0 })

  useEffect(() => {
    const cv = cvRef.current
    if (!cv) return
    let alive = true
    const base = getComputedStyle(cv).fontFamily
    const fontOf = (s) => (kind(s) === 'zh' ? `'Noto Sans SC', ${base}` : base)
    // 글꼴이 받아진 뒤에 그려야 모양이 맞아요
    Promise.all([...new Set(all.map(fontOf))].map((f) => document.fonts.load(`600 40px ${f}`, all.join('')))).catch(() => {}).finally(() => alive && draw())
    function draw() {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight
      if (!W || !H) return
      cv.width = W * dpr
      cv.height = H * dpr
      const g = cv.getContext('2d')
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const P = 3.7, R = P * 0.375, cols = Math.floor(W / P), rows = Math.floor(H / P)
      const ox = (W - cols * P) / 2 + P / 2, oy = (H - rows * P) / 2 + P / 2
      const m = document.createElement('canvas').getContext('2d')
      const met = (s) => {
        m.font = `600 100px ${fontOf(s)}`
        const r = m.measureText(REF[kind(s)])
        return { h: (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent) / 100, d: r.actualBoundingBoxDescent / 100, w: m.measureText(s).width / 100 }
      }
      let T = Math.round(rows * 0.56)
      all.forEach((s) => { const k = met(s); T = Math.min(T, Math.floor((cols * 0.88) / (k.w / k.h))) })
      const k = met(text), fs = T / k.h, baseY = Math.round((rows + T) / 2)
      // 작은 칸에 바로 쓰면 둥근 획이 네모나게 뭉개져요 → 6배 크게 쓴 뒤 칸마다 글자가 덮은 비율로 점을 켜요
      const SS = 6, big = document.createElement('canvas')
      big.width = cols * SS
      big.height = rows * SS
      const bg = big.getContext('2d')
      bg.font = `600 ${fs * SS}px ${fontOf(text)}`
      bg.fillStyle = '#fff'
      bg.textAlign = 'center'
      bg.textBaseline = 'alphabetic'
      bg.fillText(text, (cols * SS) / 2, (baseY - k.d * fs) * SS)
      const bp = bg.getImageData(0, 0, big.width, big.height).data
      const cov = new Float32Array(cols * rows)
      for (let y = 0; y < rows * SS; y++) for (let x = 0; x < cols * SS; x++) cov[((y / SS) | 0) * cols + ((x / SS) | 0)] += bp[(y * big.width + x) * 4 + 3] / 255 / (SS * SS)
      const on = new Uint8Array(cols * rows)
      for (let i = 0; i < on.length; i++) on[i] = cov[i] > 0.4 ? 1 : 0
      // 글자마다 시작 칸(왼쪽 끝) → 한 글자씩 켤 때 써요
      m.font = `600 ${fs}px ${fontOf(text)}`
      const chars = [...text], wAll = m.measureText(text).width
      const bounds = chars.map((_, i) => Math.round(cols / 2 - wAll / 2 + m.measureText(chars.slice(0, i).join('')).width)).concat(Math.round(cols / 2 + wAll / 2))
      // 점 색: 지금 포인트 색(라이트팬이면 펜타 보라)
      const col = hexRgb(getComputedStyle(cv).getPropertyValue('--point') || '#7246E8')
      const lit = col.map((c) => Math.round(c + (255 - c) * 0.55)), core = col.map((c) => Math.round(c + (255 - c) * 0.85))
      let glyphBot = 0
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (on[y * cols + x]) glyphBot = Math.max(glyphBot, y)
      const cur0 = { on, cols, rows, P, ox, oy }
      const prev = st.current.prev || { ...cur0, on: new Uint8Array(on.length) }
      st.current.prev = cur0
      // 점 하나(빛 번짐 포함)를 미리 그려 두고 찍어요
      const S = Math.ceil(P * 3 * dpr), dot = document.createElement('canvas')
      dot.width = dot.height = S
      const dg = dot.getContext('2d'), c0 = S / 2, rr = R * dpr
      const halo = dg.createRadialGradient(c0, c0, 0, c0, c0, S / 2)
      halo.addColorStop(0, `rgba(${col},.55)`)
      halo.addColorStop(0.35, `rgba(${col},.18)`)
      halo.addColorStop(1, `rgba(${col},0)`)
      dg.fillStyle = halo
      dg.fillRect(0, 0, S, S)
      const bulb = dg.createRadialGradient(c0 - rr * 0.3, c0 - rr * 0.3, 0, c0, c0, rr)
      bulb.addColorStop(0, `rgb(${core})`)
      bulb.addColorStop(1, `rgb(${lit})`)
      dg.fillStyle = bulb
      dg.beginPath()
      dg.arc(c0, c0, rr, 0, 6.283)
      dg.fill()
      cancelAnimationFrame(st.current.raf)
      const t0 = performance.now(), STEP = 130, typedEnd = 180 + chars.length * STEP
      const frame = (now) => {
        const t = now - t0
        g.clearRect(0, 0, W, H)
        let src = on, Ls = cur0, upto = cols, amp = 1, cur = -1, lastAmp = 1, lastFrom = 1e9
        if (t < 180) { src = prev.on; Ls = prev; upto = prev.cols; amp = [1, 0.15, 0.8, 0.1][Math.floor(t / 45)] ?? 0 }
        else {
          const n = Math.min(chars.length, Math.floor((t - 180) / STEP) + 1), since = (t - 180) % STEP
          upto = bounds[n]
          lastFrom = bounds[n - 1]
          if (t < typedEnd) lastAmp = since < 40 ? 0.35 : since < 70 ? 1.3 : 1
          if (t < typedEnd + 1800) cur = t < typedEnd || Math.floor((t - typedEnd) / 300) % 2 === 0 ? bounds[n] + 1 : -1
        }
        // 가만히 있을 때: 화면 새로고침 띠가 위에서 아래로 은은하게 지나가요
        const band = ((now / 2600) % 1.4) * rows
        const sz = (S / dpr) * (Ls.P / P)
        for (let y = 0; y < Ls.rows; y++) {
          const b = t > 560 ? 1 + 0.22 * Math.max(0, 1 - Math.abs(y - band) / 3) : 1
          for (let x = 0; x < Math.min(upto, Ls.cols); x++) if (src[y * Ls.cols + x]) {
            g.globalAlpha = Math.min(1, (x >= lastFrom ? lastAmp : amp) * b * 0.92)
            g.drawImage(dot, Ls.ox + x * Ls.P - sz / 2, Ls.oy + y * Ls.P - sz / 2, sz, sz)
          }
        }
        // 밑줄 커서 (글자 바닥에 점 2줄 × 6칸)
        if (cur >= 0) {
          g.globalAlpha = 0.9
          for (let y = glyphBot - 1; y <= glyphBot; y++) for (let x = cur + 1; x < Math.min(cols, cur + 7); x++) g.drawImage(dot, ox + x * P - S / dpr / 2, oy + y * P - S / dpr / 2, S / dpr, S / dpr)
        }
        g.globalAlpha = 1
        st.current.raf = requestAnimationFrame(frame)
      }
      st.current.raf = requestAnimationFrame(frame)
    }
    return () => { alive = false; cancelAnimationFrame(st.current.raf) }
  }, [text, lang])

  return (
    <div className="onb-led" lang={lang === 'zh' ? 'zh-Hans' : lang}>
      <canvas ref={cvRef} aria-label={text} role="img" />
    </div>
  )
}
