// 하이라이트 · 자체 콘텐츠의 실제 유튜브 영상 (유튜브 공식 플레이어. 영상 파일을 내려받지 않아요)
// 영상을 누르면 유튜브가 재생 · 일시정지해요. 유튜브 재생바는 끄고(controls: 0), 지금 위치와 영상 길이를 onTime 으로 알려줘서 워치 화면의 재생바를 맞춰요
// seekRef: 워치 재생바를 누르면 이 함수로 영상을 그 위치로 옮겨요
// 유튜브를 못 부르거나 외부 재생이 막힌 영상이면 onFail 을 불러서 썸네일 화면으로 바꿔요
import { useEffect, useRef, useState } from 'react'

let api = null
const loadApi = () => api || (api = new Promise((ok, no) => {
  if (!/^https?:$/.test(window.location.protocol)) { no(new Error('file')); return } // 유튜브는 file:// 에서 재생을 막아요
  if (window.YT?.Player) { ok(window.YT); return }
  const before = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => { before?.(); ok(window.YT) }
  const s = document.createElement('script')
  s.src = 'https://www.youtube.com/iframe_api'
  s.onerror = () => no(new Error('blocked'))
  document.head.appendChild(s)
}))

// autoplay: 목록에서 골랐을 때 바로 재생 / start: 이어서 볼 위치(초)
export default function YouTubeVideo({ yt, title, start, autoplay, seekRef, onTime, onFail }) {
  const box = useRef(null)
  const now = useRef({}) // 플레이어가 부르는 함수들이 항상 최신 값을 보게
  now.current = { onTime, onFail }
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let p = null, ready = false, off = false
    const fail = () => { if (!off) now.current.onFail() }
    const wait = setTimeout(() => { if (!ready) fail() }, 8000) // 8초 안에 준비가 안 되면 포기
    loadApi().then((YT) => {
      if (off) return
      const el = box.current.appendChild(document.createElement('div'))
      p = new YT.Player(el, {
        videoId: yt, width: '100%', height: '100%',
        playerVars: { autoplay: autoplay ? 1 : 0, start: Math.floor(start), controls: 0, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: () => { if (off) return; ready = true; seekRef.current = (sec) => p.seekTo(sec, true); p.getIframe().title = title; setShown(true) },
          onError: fail,
        },
      })
    }).catch(fail)
    const tick = setInterval(() => {
      if (!ready) return
      const sec = p.getCurrentTime?.(), total = p.getDuration?.()
      if (sec > 0 && total) now.current.onTime(sec, total)
    }, 250)
    return () => { off = true; seekRef.current = null; clearTimeout(wait); clearInterval(tick); try { p?.destroy() } catch { /* 이미 없어진 플레이어 */ } }
  }, [yt])

  return <div className={'wt-yt' + (shown ? ' on' : '')} ref={box} />
}
