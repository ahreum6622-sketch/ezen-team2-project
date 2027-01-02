// 하이라이트 · 자체 콘텐츠의 실제 유튜브 영상 (유튜브 공식 플레이어. 영상 파일을 내려받지 않아요)
// 버튼과 재생바는 워치 화면 것을 쓰고, 여기서는 영상만 보여줘요. 재생이 시작될 때까지는 뒤의 썸네일이 보여요
// 유튜브를 못 부르는 곳(더블클릭으로 연 HTML, 미리보기 링크)에서는 onFail 을 불러서 썸네일만 움직이게 해요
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

export default function YouTubeVideo({ yt, start, paused, muted, onTime, onEnd, onFail }) {
  const box = useRef(null)
  const player = useRef(null) // 준비가 끝난 플레이어
  const now = useRef({}) // 플레이어가 부르는 함수들이 항상 최신 값을 보게
  now.current = { paused, muted, onTime, onEnd, onFail }
  const [shown, setShown] = useState(false)
  const [rolling, setRolling] = useState(false) // 본 영상이 나오는 중. 그 전(유튜브 광고나 안내가 나올 때)에는 유튜브를 직접 누를 수 있어요

  useEffect(() => {
    let p = null, off = false
    const fail = () => { if (!off) now.current.onFail() }
    const noCaptions = () => p?.unloadModule?.('captions') // 소리를 끄면 저절로 켜지는 자막은 꺼요
    let reveal = 0
    const wait = setTimeout(() => { if (!player.current) fail() }, 8000) // 8초 안에 준비가 안 되면 포기
    loadApi().then((YT) => {
      if (off) return
      const el = box.current.appendChild(document.createElement('div'))
      p = new YT.Player(el, {
        videoId: yt, width: '100%', height: '100%',
        playerVars: { autoplay: 1, mute: now.current.muted ? 1 : 0, start: Math.floor(start), controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: () => { if (off) return; player.current = p; p.getIframe().tabIndex = -1; noCaptions(); reveal = setTimeout(() => setShown(true), 1200); if (now.current.paused) p.pauseVideo(); else p.playVideo() },
          onStateChange: (e) => { if (off) return; if (e.data === 1) { noCaptions(); setShown(true); setRolling(true) } if (e.data === 0) now.current.onEnd() },
          onApiChange: () => noCaptions(),
          onError: fail,
        },
      })
    }).catch(fail)
    const tick = setInterval(() => { const s = player.current?.getCurrentTime?.(); if (s && !now.current.paused) now.current.onTime(s, player.current.getDuration?.()) }, 250)
    return () => { off = true; clearTimeout(wait); clearTimeout(reveal); clearInterval(tick); player.current = null; try { p?.destroy() } catch { /* 이미 없어진 플레이어 */ } }
  }, [yt])
  useEffect(() => { const p = player.current; if (p) { if (paused) p.pauseVideo(); else p.playVideo() } }, [paused])
  useEffect(() => { const p = player.current; if (p) { if (muted) p.mute(); else p.unMute() } }, [muted])

  return <div className={'wt-yt' + (shown ? ' on' : '') + (shown && !rolling ? ' wait' : '')} ref={box} aria-hidden="true" />
}
