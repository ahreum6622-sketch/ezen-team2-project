import { TEAMS, rgb } from './flagTeams.js'
import { ClothView, LONG, SHORT, paint, paintMark } from './cloth.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/* 자리 */
const COL = 78, ROW = 225, LEFT = 28, TOP = 6, CANVAS_TOP = -31
/* 움직임(초) */
const TURN = 0.213                           // 색과 길이가 바뀌기
const UNROLL = 0.53, REROLL = 0.4            // 봉에 감긴 천이 풀리기, 다시 감기기
const GUST = 11.25, WEIGHT = 7.5, DRAG = 0.8 // 들리는 힘, 내려오는 무게, 흔들림이 멎는 정도
const part = (k, from, to) => Math.min(Math.max((k - from) / (to - from), 0), 1)
const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10)

// i번째 깃발이 걸린 자리
export const spot = (i) => ({ x: LEFT + (i % 5) * COL, y: TOP + (i < 5 ? 0 : 1) * ROW })

// 깃발 그림 40장(10팀 × 4장). 앞 화면이 버벅이지 않게 한 팀씩 쉬어 가며 그린다
export async function paintAll(logos) {
  const pics = []
  for (const [i, team] of TEAMS.entries()) {
    await new Promise((ok) => setTimeout(ok, 30))
    pics.push({ off: paint('off', team, logos[i]), dimmed: paint('dim', team, logos[i]), on: paint('team', team, logos[i]), mark: paintMark(team, logos[i]) })
  }
  return pics
}

export class FlagMotion {
  constructor(canvas, pics) {
    this.clock = 0
    this.picked = -1
    this.view = new ClothView(canvas, 430, 540)
    const skin = (pic) => this.view.texture(pic)
    // power: 고른 상태로 바뀐 정도(0~1), free: 감긴 천이 풀린 정도(0~1)
    // lift: 앞으로 들린 각도, push: 들리는 빠르기, wave: 물결 크기, dim: 흐려진 정도
    this.flags = TEAMS.map((team, i) => {
      const { x, y } = spot(i)
      return {
        x, y: y - CANVAS_TOP, seed: i * 1.7, back: rgb(team.color).map((c) => c / 255 * 0.42),
        skin: { off: skin(pics[i].off), dimmed: skin(pics[i].dimmed), on: skin(pics[i].on), mark: skin(pics[i].mark) },
        power: 0, free: 0, lift: 0, push: 0, wave: 0, dim: 0,
      }
    })
  }

  start() {
    this.advance(0) // 화면이 뜨는 순간부터 깃발이 걸려 있게
    let last = performance.now()
    const tick = (now) => {
      this.frame = requestAnimationFrame(tick)
      this.advance(Math.min(Math.max(now - last, 0) / 1000, 0.05))
      last = now
    }
    this.frame = requestAnimationFrame(tick)
  }

  stop() { cancelAnimationFrame(this.frame) }

  resize(ratio) { this.view.resize(ratio) }

  /* 고르거나 취소하면 깃발이 앞으로 묵직하게 들리고, 그사이 색과 길이가 바뀐 뒤 무게로 내려와 걸린다 */
  pick(i) {
    if (this.picked === i) return
    for (const [n, force] of [[this.picked, 0.6], [i, 1]]) {
      if (this.flags[n] && !calm) Object.assign(this.flags[n], { push: GUST * force, wave: 1.5 * force })
    }
    this.picked = i
  }

  step(f, dt) {
    const on = this.flags[this.picked] === f
    f.power = calm ? +on : part(f.power + (on ? dt : -dt) / TURN, 0, 1)
    f.free = calm ? +on : part(f.free + (on ? dt / UNROLL : -dt / REROLL), 0, 1)
    f.dim += ((this.picked >= 0 && !on ? 1 : 0) - f.dim) * (1 - Math.exp(-dt * 13.5))
    f.push -= (f.lift * WEIGHT * WEIGHT + f.push * 2 * DRAG * WEIGHT) * dt
    f.lift += f.push * dt
    f.wave *= Math.exp(-dt * 3.9)
  }

  advance(dt) {
    this.clock += dt
    this.view.begin()
    for (let left = dt; left > 0; left -= 0.005) for (const f of this.flags) this.step(f, Math.min(left, 0.005))
    // 들린 깃발이 옆 깃발 앞으로 지나가도록 나중에 그린다
    for (const f of [...this.flags].sort((a, b) => a.power - b.power)) {
      const turn = smooth(f.power)
      this.view.draw({
        x: f.x, y: f.y, skin: f.skin, back: f.back, seed: f.seed, time: this.clock, breeze: calm ? 0 : 0.6,
        len: SHORT + (LONG - SHORT) * turn, turn, dim: f.dim, lift: f.lift,
        wave: f.wave, loose: smooth(part(f.free, 0, 0.65)),
      })
    }
  }
}
