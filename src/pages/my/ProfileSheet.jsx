// 마이 · 프로필 수정 시트 (프사 옆 연필 버튼을 누르면 아래에서 올라와요)
// 프로필 사진(기본 · 포로 · 팀 로고 · 앨범) 고르기 + 닉네임 바꾸기 → 저장
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../../store.jsx'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import FigIcon from '../../components/FigIcon.jsx'

const TAKEN = ['faker', '페이커', '아름', 'admin'] // 이미 있는 닉네임 (시안 예시)
export const AVATARS = ['default', 'poro', 't1', 'gen', 'dk']

// 팀 화면에서 쓰는 3D(은색 입체) 로고와 같은 요소예요 (public/images/logos/3d/). 아직 3D 로고가 없는 팀은 원래 로고로 보여요
const LOGO_3D = ['t1', 'gen', 'dk']
export function TeamLogo3D({ id, className = '', size = 18 }) {
  if (!LOGO_3D.includes(id)) return <TeamLogo id={id} size={size} />
  return <img className={`logo-3d logo-3d-${id} ${className}`} src={img(`logos/3d/${id}.png`)} alt={id.toUpperCase()} />
}

// 프로필 사진 하나 그리기 (마이 화면에서도 같이 써요)
export function Avatar({ value }) {
  if (value && value.startsWith('data:')) return <img className="pf-av-img" src={value} alt="" />
  if (value === 'poro') return <span className="pf-av pf-av-poro"><img src={img('chat/poro.webp')} alt="" /></span>
  if (LOGO_3D.includes(value)) return <span className="pf-av pf-av-team"><TeamLogo3D id={value} /></span>
  return <span className="pf-av pf-av-basic" /> // 기본 사진은 이미지 없이 CSS 로 그려요 (my.css)
}

// 앨범 사진을 작게 줄여서 저장해요 (휴대폰 사진은 커서 그대로 저장하면 무거워요)
function shrink(file, done) {
  const url = URL.createObjectURL(file)
  const im = new Image()
  im.onload = () => {
    const s = 192, c = document.createElement('canvas')
    c.width = c.height = s
    const k = Math.max(s / im.width, s / im.height)
    const w = im.width * k, h = im.height * k
    c.getContext('2d').drawImage(im, (s - w) / 2, (s - h) / 2, w, h)
    URL.revokeObjectURL(url)
    done(c.toDataURL('image/jpeg', 0.85))
  }
  im.src = url
}

export default function ProfileSheet({ nick, onClose }) {
  const { state, set, t } = useApp()
  const [name, setName] = useState(nick)
  const [av, setAv] = useState(state.avatar || 'default')
  const [closing, setClosing] = useState(false)
  const file = useRef(null)

  const s = name.trim()
  const okChar = s.length > 0 && /^[가-힣a-zA-Z0-9]*$/.test(s)
  const okLen = s.length >= 2
  const taken = s !== nick && TAKEN.includes(s.toLowerCase())
  const check = !s ? '' : !okChar ? 'bad' : !okLen ? 'short' : taken ? 'taken' : s === nick ? '' : 'ok'
  const msg = { bad: t('onb.nickBadChar'), short: t('onb.nickShort'), taken: t('onb.nickTaken'), ok: t('onb.nickOk') }[check]
  const valid = okChar && okLen && !taken
  const changed = s !== nick || av !== (state.avatar || 'default')

  const close = () => { setClosing(true); setTimeout(onClose, 220) }
  const save = () => { if (!valid || !changed) return; set({ nickname: s, avatar: av }); close() }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 화면 맨 위(하단바보다 위)에 띄우려고 앱 바깥 틀(.app)에 바로 붙여요 (팀 색 변수도 거기 있어요)
  return createPortal(
    <div className={'pf-wrap' + (closing ? ' out' : '')} role="dialog" aria-modal="true" aria-label={t('my.editProfile')}>
      <button className="pf-dim" onClick={close} aria-label={t('my.cancel')} />
      <section className="pf-sheet">
        <span className="pf-grab" aria-hidden="true" />
        <header className="pf-head">
          <h2>{t('my.editProfile')}</h2>
          <button onClick={close} aria-label={t('my.cancel')}><FigIcon name="close-gray" /></button>
        </header>

        <div className="pf-now"><Avatar value={av} /></div>

        <p className="pf-label">{t('my.edit.photo')}</p>
        <div className="pf-avs">
          {AVATARS.map((a) => (
            <button key={a} className={'pf-pick' + (av === a ? ' on' : '')} onClick={() => setAv(a)} aria-label={a} aria-pressed={av === a}>
              <Avatar value={a} />
            </button>
          ))}
          <button className={'pf-pick pf-album' + (av.startsWith('data:') ? ' on' : '')} onClick={() => file.current?.click()} aria-label={t('my.edit.album')}>
            {av.startsWith('data:') ? <Avatar value={av} /> : <span className="pf-album-in"><FigIcon name="plus" /><small>{t('my.edit.album')}</small></span>}
          </button>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) shrink(f, setAv); e.target.value = '' }} />
        </div>

        <p className="pf-label">{t('my.edit.nick')}</p>
        <div className={'pf-input' + (check && check !== 'ok' ? ' bad' : '')}>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={12} aria-label={t('my.edit.nick')} />
          <span className="pf-count">{s.length}/12</span>
        </div>
        <p className={'pf-msg ' + check} role="status">{msg}</p>

        <button className="pf-save" disabled={!valid || !changed} onClick={save}>{t('my.edit.save')}</button>
      </section>
    </div>,
    document.querySelector('.app') || document.body
  )
}
