// 깃발 천. 천 한 장을 가로 14 × 세로 200칸 그물로 만들어 물결을 준다.
import { FLAG_DIM, mix, rgb } from './flagTeams.js'

export const SHORT = 134, LONG = 196 // 고르기 전과 고른 뒤의 길이
const FLAG_W = 62, PAD = 6, TEX = 4

/* ---------- 천에 그려진 그림 ---------- */
const SHORT_TAIL = 15.84, LONG_TAIL = 32.4 // 아래 뾰족한 부분의 높이
const THICK = 2.5 // 천 두께
const NAME = 12, CAP = 0.735 // 팀 이름 글자 크기, 그에 대한 글자의 실제 높이
const WRAP = 5.2 // 봉을 감싼 천의 반지름

// kind: off = 고르기 전, dim = 다른 팀을 골랐을 때, team = 고른 뒤. 로고는 천에 새긴다
export function paint(kind, team, logo) {
  const on = kind === 'team', len = on ? LONG : SHORT
  const c = document.createElement('canvas')
  c.width = (FLAG_W + PAD * 2) * TEX
  c.height = (len + PAD * 2) * TEX
  const g = c.getContext('2d')
  g.scale(TEX, TEX)
  g.translate(PAD, PAD)
  g.imageSmoothingQuality = 'high'
  const tail = len - (on ? LONG_TAIL : SHORT_TAIL)
  const shape = new Path2D(`M0 0H62V${tail}L31 ${len}L0 ${tail}Z`)
  const fill = g.createLinearGradient(0, 0, 0, on ? 270 : len)
  if (on) {
    fill.addColorStop(0, mix(team.color, 0, 0.15))
    fill.addColorStop(0.75, mix(team.color, 0, 0.52))
    fill.addColorStop(1, mix(team.color, 0, 0.7))
  } else {
    fill.addColorStop(0, '#1b1b20')
    fill.addColorStop(1, '#121215')
  }
  g.globalAlpha = kind === 'dim' ? FLAG_DIM : 1
  edge(g, team, kind, len, tail, shape)
  g.fillStyle = fill
  g.fill(shape)
  g.strokeStyle = '#ffffff14'
  g.stroke(shape)

  hem(g, team, kind, len, tail, shape)
  sleeve(g, team, kind)

  const [w, h] = team.logo
  const color = on ? team.color : '#2b2b33'
  if (!on) g.globalAlpha = kind === 'dim' ? 0.75 : 1
  g.drawImage(emblem(logo, w, h, color), 31 - w / 2 - 1, 43 - h / 2 - 1, w + 2, h + 2)
  if (!on) g.drawImage(emblem(label(team.flag), FLAG_W, 20, color), -1, nameLine(team, logo) - 16.5, FLAG_W + 2, 22)
  return silk(c, len, on ? 1 : 0.7)
}

// 천에 새긴 문양. 글자나 무늬의 위쪽 가장자리에는 그늘, 아래쪽에는 옅은 빛을 넣어 천에 눌린 것처럼 만든다
function emblem(img, w, h, color) {
  const c = document.createElement('canvas'), W = c.width = (w + 2) * TEX, H = c.height = (h + 2) * TEX
  const g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'
  g.drawImage(img, TEX, TEX, w * TEX, h * TEX)
  const pic = g.getImageData(0, 0, W, H), p = pic.data, n = W * H, depth = new Float32Array(n)
  const light = (i) => (p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11) / 255
  let low = 1, high = 0
  for (let i = 0; i < n; i++) if (p[i * 4 + 3] > 200) { low = Math.min(low, light(i)); high = Math.max(high, light(i)) }
  // 여러 색 로고는 밝은 곳만 깊게, 한 가지 색 로고는 전체를 같은 깊이로
  const range = high - low
  for (let i = 0; i < n; i++) depth[i] = p[i * 4 + 3] / 255 * (range > 0.3 ? 0.5 + 0.5 * Math.min(Math.max((light(i) - low) / range, 0), 1) : 1)
  // 어두운 팀 컬러에서는 더 어둡게 새기면 안 보여서 밝은 톤으로 새긴다
  const [r, gr, b] = rgb(color), dark = r * 0.3 + gr * 0.59 + b * 0.11 < 60
  const tone = rgb(dark ? mix(color, 255, 0.42) : mix(color, 0, 0.74))
  for (let i = 0; i < n; i++) {
    const up = depth[i - W * 2] || 0, down = depth[i + W * 2] || 0, slope = down - up // 양수면 위쪽 가장자리
    const k = i * 4, shade = Math.max(slope, 0), shine = Math.max(-slope, 0)
    const a = depth[i] * 0.62, all = a + (1 - a) * Math.max(shade * 0.5, shine * 0.3)
    for (let j = 0; j < 3; j++) p[k + j] = (tone[j] * a + (all - a) * (shine > shade ? 255 : 0)) / (all || 1)
    p[k + 3] = all * 255
  }
  g.putImageData(pic, 0, 0)
  return c
}

// 로고 그림에서 실제로 보이는 아래 끝(위 0 ~ 아래 1)
function foot(img) {
  const c = document.createElement('canvas'), W = c.width = img.width, H = c.height = img.height
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const p = g.getImageData(0, 0, W, H).data
  let last = W * H - 1
  while (last > 0 && p[last * 4 + 3] < 60) last--
  return (Math.floor(last / W) + 1) / H
}

// 이름을 적는 줄의 높이: 로고 아래 끝에서 14 띄운다
const nameLine = (team, logo) => 43 + team.logo[1] * (foot(logo) - 0.5) + 14 + CAP * NAME

// 이름 글자 한 줄. 글자 아래 줄은 위에서 15.5
function label(text) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = FLAG_W * TEX
  c.height = 20 * TEX
  g.scale(TEX, TEX)
  g.fillStyle = '#fff'
  g.font = `700 ${NAME}px 'Flag Name', sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  if ('letterSpacing' in g) g.letterSpacing = `${NAME * -0.02}px`
  g.fillText(text, 31, 15.5)
  return c
}

// 고른 깃발에만 나타나는 이름과 하단 무늬
export function paintMark(team, logo) {
  const c = document.createElement('canvas')
  c.width = (FLAG_W + PAD * 2) * TEX
  c.height = (LONG + PAD * 2) * TEX
  const g = c.getContext('2d')
  g.scale(TEX, TEX)
  g.translate(PAD, PAD)
  g.drawImage(emblem(label(team.flag), FLAG_W, 20, team.color), -1, nameLine(team, logo) - 16.5, FLAG_W + 2, 22)

  // 하단 무늬: 어두운 선 아래에 밝은 선을 살짝 어긋나게 겹쳐 눌린 자국처럼
  const lines = [new Path2D('M1.65 .65H14.65M22.65 .65H35.65M18.65 8.65V24.65'), new Path2D('M.65 24.65L18.65 40.65L36.65 24.65M4.65 34.65L18.65 47.15L32.65 34.65')]
  const dots = new Path2D('M3.5 0L7 4.5L3.5 9L0 4.5ZM5.1 32.5A1.6 1.6 0 1 1 1.9 32.5A1.6 1.6 0 1 1 5.1 32.5Z')
  g.lineWidth = 1.3
  g.lineCap = g.lineJoin = 'round'
  const emboss = (dy, dark) => {
    g.save()
    g.translate(12.35, LONG - 68.65 + dy)
    g.strokeStyle = dark ? '#00000057' : '#ffffff29'
    g.stroke(lines[0])
    if (dark) g.strokeStyle = mix(team.color, 0, 0.65)
    g.stroke(lines[1])
    g.restore()
    g.save()
    g.translate(27.5, LONG - 72.5 + dy)
    g.fillStyle = dark ? '#00000057' : '#ffffff29'
    g.fill(dots)
    g.restore()
  }
  emboss(0.8, false)
  emboss(0, true)
  return c
}

// 천 두께: 같은 모양을 아래로 겹쳐 깔아 옆면을 만든다
function edge(g, team, kind, len, tail, shape) {
  g.save()
  g.fillStyle = kind === 'team' ? mix(team.color, 0, 0.64) : '#25252b'
  g.beginPath()
  g.rect(-PAD, tail - 1, FLAG_W + PAD * 2, len)
  g.clip()
  for (let d = THICK; d > 0; d -= 0.25) { g.save(); g.translate(0, d); g.fill(shape); g.restore() }
  g.restore()
  if (kind === 'dim') { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fill(shape); g.restore() }
}

// 천의 바탕: 가운데는 은은하게 밝고 가장자리는 짙으며, 가장자리를 접어 박은 단이 한 톤 밝다
function hem(g, team, kind, len, tail, shape) {
  const on = kind === 'team', slope = (len - tail) / 31, side = Math.sqrt(1 + slope * slope), n = 2.2
  g.save()
  g.clip(shape)
  g.globalAlpha *= on ? 1 : 0.35
  const mid = g.createRadialGradient(31, 34, 4, 31, 60, 110)
  mid.addColorStop(0, on ? mix(team.color, 255, 0.16) + '66' : '#ffffff14')
  mid.addColorStop(1, on ? mix(team.color, 0, 0.2) + '00' : '#ffffff00')
  g.fillStyle = mid
  g.fill(shape)
  const across = g.createLinearGradient(0, 0, 62, 0)
  for (const [at, dark] of [[0, '55'], [0.22, '00'], [0.78, '00'], [1, '55']]) across.addColorStop(at, (on ? mix(team.color, 0, 0.85) : '#000000') + dark)
  g.fillStyle = across
  g.fill(shape)
  const inner = `M${n} -2V${tail - n * (side - slope)}L31 ${len - n * side}L${62 - n} ${tail - n * (side - slope)}V-2Z`
  g.fillStyle = on ? mix(team.color, 255, 0.16) + '66' : '#ffffff1c'
  g.fill(new Path2D(`M-9 -9H71V${len + 9}H-9Z ${inner}`), 'evenodd')
  g.lineWidth = 0.6
  g.strokeStyle = on ? mix(team.color, 0, 0.7) + '80' : '#000000a0'
  g.stroke(new Path2D(inner))
  g.restore()
}

// 천 윗부분이 봉을 한 바퀴 감싼 모양: 둥근 음영과 그 아래 천에 지는 옅은 그늘
function sleeve(g, team, kind) {
  const on = kind === 'team', tone = (to, k) => on ? mix(team.color, to, k) : mix('#1b1b20', to, k)
  const under = g.createLinearGradient(0, WRAP, 0, WRAP + 11)
  under.addColorStop(0, tone(0, 0.8) + 'a0')
  under.addColorStop(0.3, tone(0, 0.8) + '48')
  under.addColorStop(1, tone(0, 0.8) + '00')
  g.fillStyle = under
  g.fillRect(0, WRAP, FLAG_W, 11)
  g.clearRect(-PAD, -PAD, FLAG_W + PAD * 2, PAD + WRAP)
  const round = g.createLinearGradient(0, -WRAP, 0, WRAP)
  for (const [at, to, k] of on ? [[0, 0, 0.42], [0.3, 255, 0.12], [0.55, 0, 0.12], [1, 0, 0.58]] : [[0, 255, 0.02], [0.3, 255, 0.16], [0.55, 255, 0.08], [1, 0, 0.3]]) round.addColorStop(at, tone(to, k))
  g.fillStyle = round
  g.beginPath()
  g.roundRect(-0.6, -WRAP, FLAG_W + 1.2, WRAP * 2, 1.6)
  g.fill()
}

// 비단: 거의 평평한 천. 양옆 아래쪽에만 넓고 옅은 음영이 비스듬히 진다
function silk(c, len, depth) {
  const g = c.getContext('2d'), pic = g.getImageData(0, 0, c.width, c.height), p = pic.data
  const soft = (from, wide) => Math.exp(-from * from / (wide * wide))
  for (let y = 0, k = 0; y < c.height; y++) {
    const d = (y / TEX - PAD) / len
    for (let x = 0; x < c.width; x++, k += 4) {
      if (!p[k + 3]) continue
      const at = (x / TEX - PAD - 31) / 31
      const left = soft(at + 1.02 - 0.75 * (d - 0.35), 0.3) * soft(d - 0.72, 0.3)
      const right = soft(at - 0.98 + 0.6 * (d - 0.2), 0.34) * soft(d - 0.6, 0.34)
      const shade = 1 - depth * (0.1 * left + 0.12 * right)
      for (let j = 0; j < 3; j++) p[k + j] *= shade
    }
  }
  g.putImageData(pic, 0, 0)
  return c
}

/* ---------- 그리기 ---------- */
const VERT = `
attribute vec2 a;
uniform vec2 uView, uOrigin;
uniform highp float uLen, uTime, uSeed, uWave, uBreeze, uLift;
varying float vX, vD; varying vec3 vN;
// 천 위의 점(가로 x, 위에서부터 d) → 공간 위치
vec3 place(float x, float d) {
  float y = d, z = 0.;
  float k = clamp(d / uLen, 0., 1.);
  float across = (x - 31.) * .035;
  z += uWave * k * sin(d * .05 - uTime * 4.5 + across);
  z += uWave * .45 * k * sin(d * .033 - uTime * 4. - across * 2.4 + uSeed);
  z += uBreeze * k * (sin(d * .043 - uTime * 1.7 + across + uSeed) + .6 * sin(d * .021 - uTime * 1.1 - across * 1.7 + uSeed * 2.));
  x += z * .05; y += z * .16;
  // 들림: 막대 쪽은 그대로 있고 아래로 갈수록 앞으로 둥글게 휜다
  float top = uLen * .1, bend = uLift / (uLen - top), a = bend * max(y - top, 0.);
  if (abs(a) > .0005) { y = top + sin(a) / bend - z * sin(a); z = 2. * sin(a * .5) * sin(a * .5) / bend + z * cos(a); }
  return vec3(x, y, z);
}
void main() {
  float x = a.x * ${FLAG_W + PAD * 2}. - ${PAD}., d = a.y * (uLen + ${PAD * 2}.) - ${PAD}.;
  vec3 p = place(x, d);
  vec3 dx = place(x + .5, d) - place(x - .5, d), dy = place(x, d + .5) - place(x, d - .5);
  vN = normalize(cross(dx, dy));
  vX = x; vD = d;
  float f = 900. / (900. - p.z);
  vec2 q = vec2(31., 0.) + (p.xy - vec2(31., 0.)) * f + uOrigin;
  gl_Position = vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., -p.z / 400., 1.);
}`
const FRAG = `
precision highp float;
uniform sampler2D uOff, uDimmed, uOn, uMark;
uniform float uDim, uTurn, uLen, uLoose;
uniform vec3 uBack;
varying float vX, vD; varying vec3 vN;
// 지금 천의 한 점이 그림(길이 len, 꼬리 tail)의 어디인지. 로고와 아래 끝은 그대로 두고 가운데 민무늬만 늘린다
vec2 spot(float len, float tail, float shift) {
  float side = abs(vX - 31.) / 31., now = uLen - mix(${SHORT_TAIL}, ${LONG_TAIL}, uTurn) * side, pic = len - tail * side;
  float d = vD;
  if (d > now - 12.) d += pic - now;
  else if (d > 94.) d = 94. + (d - 94.) * (pic - 106.) / (now - 106.);
  return vec2((vX + ${PAD}.) / ${FLAG_W + PAD * 2}., (d + shift + ${PAD}.) / (len + ${PAD * 2}.));
}
// 천이 내려오는 만큼 봉에 감긴 천이 풀려 얇아진다. 그림에서 위아래로 얼마나 옮겨 읽을지
float thinner(float d) {
  float r = ${WRAP} * mix(1., .72, uLoose);
  return (d < r ? d * ${WRAP} / r : d < 20. ? 20. - (20. - d) * ${20 - WRAP} / (20. - r) : d) - d;
}
// 봉 위쪽 빈 곳에는 아무것도 그리지 않는다(그림 가장자리 색이 얇은 선으로 번지지 않게)
float under(float d) { return step(-${WRAP + 0.3}, d); }
// 풀리는 동안 봉을 따라 한 바퀴 돌아 내려가는 천의 끝선
float seam(float d) {
  float at = d / (${WRAP} * mix(1., .72, uLoose));
  if (abs(at) > 1.) return 0.;
  float turn = asin(at) + 1.5708 - uLoose * 9.4248;     // 봉 앞면을 위에서 아래로 지나간다
  return exp(-pow(sin(turn * .5) / .16, 2.)) * smoothstep(0., .12, uLoose) * (1. - smoothstep(.8, 1., uLoose));
}
void main() {
  float slip = thinner(vD);
  vec2 at = spot(${SHORT}., ${SHORT_TAIL}, slip);
  vec4 t = mix(texture2D(uOff, at), texture2D(uDimmed, at), uDim);
  t = mix(t, texture2D(uOn, spot(${LONG}., ${LONG_TAIL}, slip)), uTurn);
  float low = step(${LONG - 98}., vD);
  vec4 mark = texture2D(uMark, vec2((vX + ${PAD}.) / ${FLAG_W + PAD * 2}., (vD + low * (${LONG}. - uLen) + ${PAD}.) / ${LONG + PAD * 2}.));
  t.rgb *= 1. - .3 * seam(vD);
  t *= under(vD + slip);
  mark *= t.a * uTurn;
  t = mark + t * (1. - mark.a);
  if (t.a < .02) discard;
  vec3 n = normalize(vN);
  if (n.z < 0.) { t.rgb = mix(vec3(.075, .075, .088), uBack, uTurn) * t.a; n = -n; }
  // 빛은 앞쪽 위에서. 평평하면 정확히 1이라 원래 색이 그대로 나온다
  float light = (n.z * .8 - n.y * .6) / .8;
  t.rgb *= clamp(mix(1., light, .85), .78, 1.08);          // 물결이 져도 번쩍이지 않게 밝은 쪽은 막아 둔다
  gl_FragColor = t;
}`

export class ClothView {
  constructor(canvas, width, height) {
    this.canvas = canvas; this.w = width; this.h = height
    const gl = this.gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: true })
    if (!gl) { this.ctx = canvas.getContext('2d'); return }
    const p = this.p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.linkProgram(p); gl.useProgram(p)
    this.u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; this.u[n] = gl.getUniformLocation(p, n) }
    const cols = 14, rows = 200, pts = [], idx = []
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) pts.push(c / cols, r / rows)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * (cols + 1) + c, j = i + cols + 1; idx.push(i, j, i + 1, i + 1, j, j + 1) }
    this.count = idx.length
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(p, 'a')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform2f(this.u.uView, width, height)
    for (const [i, name] of ['uOff', 'uDimmed', 'uOn', 'uMark'].entries()) gl.uniform1i(this.u[name], i)
  }
  // 그림을 천에 입힐 준비. 축소해도 깨끗하게 보이도록 2의 거듭제곱 크기로 맞춘다
  texture(src) {
    if (!this.gl) return { src }
    const gl = this.gl, c = document.createElement('canvas')
    c.width = 256; c.height = 1024
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, 256, 1024)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const ani = gl.getExtension('EXT_texture_filter_anisotropic')
    if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    return { t, src }
  }
  resize(ratio) {
    this.canvas.width = Math.round(this.w * ratio); this.canvas.height = Math.round(this.h * ratio)
    if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    this.ratio = ratio
  }
  begin() {
    if (this.gl) { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT) }
    else { this.ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0); this.ctx.clearRect(0, 0, this.w, this.h) }
  }
  draw(f) {
    if (!this.gl) { // WebGL이 없는 기기: 움직임 없이 그림만 바뀐다
      const on = f.turn > 0.5, { off, dimmed, on: color, mark } = f.skin
      for (const { src } of on ? [color, mark] : [f.dim > 0.5 ? dimmed : off]) this.ctx.drawImage(src, f.x - PAD, f.y - PAD, FLAG_W + PAD * 2, src.height / TEX)
      return
    }
    const gl = this.gl, u = this.u
    gl.clear(gl.DEPTH_BUFFER_BIT)
    for (const [i, { t }] of [f.skin.off, f.skin.dimmed, f.skin.on, f.skin.mark].entries()) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) }
    gl.uniform2f(u.uOrigin, f.x, f.y)
    gl.uniform3fv(u.uBack, f.back)
    gl.uniform1f(u.uTime, f.time); gl.uniform1f(u.uSeed, f.seed); gl.uniform1f(u.uBreeze, f.breeze); gl.uniform1f(u.uWave, f.wave); gl.uniform1f(u.uLift, f.lift)
    gl.uniform1f(u.uLen, f.len); gl.uniform1f(u.uLoose, f.loose); gl.uniform1f(u.uTurn, f.turn); gl.uniform1f(u.uDim, f.dim)
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0)
  }
}
