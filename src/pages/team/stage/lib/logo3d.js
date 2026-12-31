// 3D 로고. 홈 화면 순위 카드의 입체 로고(logoCard.js)와 같은 계산
//   평평한 로고 그림에서 외곽선까지의 거리를 재 두고, 그 값으로 두께와 금속 반사를 WebGL로 그림
//   WebGL 화면은 앱 전체에 하나만 두고, 그린 결과를 각 화면의 <canvas>에 옮김
import { idle, offscreen } from './dom.js';

const W = 640; // 거리를 재는 판
const H = 352;
export const SHOWN = 199; // 그 판이 화면에서 차지하는 폭(px)
const REACH = 11; // 두께를 깎는 데 필요한 거리(px)

/* height: 화면에서의 높이(px). 칠해진 넓이와 바깥 크기를 같이 재서 눈에 보이는 크기가 비슷하게 맞춤
   crop: 글자를 빼고 심볼만 쓰는 위아래 범위(0~1)
   gray: 색으로만 나뉘는 로고(한화·KT·농심)는 색을 뺀 밝기를 [가장 어두운 곳, 가장 밝은 곳]으로 옮겨 모양이 남게 함 */
const SILVER = [190, 195, 207]; // 모든 로고의 색(은색)
const LOGO = {
  T1: { height: 62, crop: [0.328, 0.702] },
  GEN: { height: 85, crop: [0.294, 1] },
  DK: { height: 48, crop: [0, 0.758] },
  HLE: { height: 60, crop: [0.309, 0.682], gray: [0.62, 1] },
  KT: { height: 76, crop: [0, 0.686], gray: [0.6, 1] },
  NS: { height: 92, crop: [0, 1], gray: [0.24, 1] },
  BFX: { height: 88, crop: [0, 1] },
  BRO: { height: 94, crop: [0, 1] },
  DRX: { height: 84, crop: [0, 1] },
  DNS: { height: 94, crop: [0, 0.81] },
  LCK: { height: 69, crop: [0, 1] },
};

const VERTEX = 'attribute vec2 xy;varying vec2 uv;void main(){uv=xy;gl_Position=vec4(xy,0.,1.);}';
/* 원근이 있는 카메라로 두꺼운 로고를 비춤. 금속처럼 주변(스튜디오 조명)이 로고 색으로 비쳐 보이고,
   옆면은 뒤로 갈수록 어두워지고, 파인 곳은 그늘짐 */
const FRAGMENT = `precision highp float;
 varying vec2 uv;uniform sampler2D logo;uniform vec2 turn;uniform float shift;
 const float white=.70;                                     // 0 은색 ~ 1 흰색. 12-30에 70으로 확정
 const float DEEP=20.;                                      // 두께의 절반(모서리 9 제외)
 float field(vec2 p){return (texture2D(logo,p/vec2(640.,-352.)+.5).r*255.-160.)/16.;}
 float sdf(vec3 p){
  vec2 q=vec2(field(p.xy)+9.,abs(p.z)-DEEP);
  return min(max(q.x,q.y),0.)+length(max(q,0.))-9.;
 }
 mat2 rot(float x){return mat2(cos(x),sin(x),-sin(x),cos(x));}
 vec3 spin(vec3 p){p.xz=rot(turn.x)*p.xz;p.yz=rot(turn.y)*p.yz;return p;}
 vec3 unspin(vec3 p){p.yz=rot(-turn.y)*p.yz;p.xz=rot(-turn.x)*p.xz;return p;}
 float band(float x,float k){return exp(-x*x*k);}
 // 스튜디오: 위에서 오는 넓은 조명 · 왼쪽 위 주조명 · 오른쪽 세로 조명 · 어두운 바닥
 vec2 studio(vec3 r){
  float x=r.x+shift,room=mix(mix(.40,.64,white),mix(.95,.93,white),smoothstep(-.85,.32,r.y))-.16*band(r.y+.12,26.);
  float key=smoothstep(.62,.97,dot(normalize(vec3(x,r.yz)),normalize(vec3(-.40,.52,.76))));
  float strip=band(x-.56,46.)*smoothstep(-.70,.10,r.y),sky=smoothstep(.55,.95,r.y);
  float a=x-.46*r.y;                                         // 비스듬히 지나가는 빛줄기 두 개
  float streak=band(a-.34,70.)*.62+band(a-.55,420.)*.34+band(a+.36,110.)*.42;
  return vec2(room,key*.42+strip*.38+sky*.40+streak);
 }
 void main(){
  vec3 eye=vec3(0.,0.,1000.),look=normalize(vec3(uv*vec2(320.,176.),0.)-eye);
  vec3 ray=spin(look),p=spin(eye);
  p+=ray*((DEEP+10.-p.z)/ray.z);
  float f=99.,near=99.;vec3 best=p;
  for(int i=0;i<64;i++){
   f=sdf(p);if(f<near){near=f;best=p;}
   if(f<.12||p.z< -DEEP-10.)break;
   p+=ray*max(.16,f*.88);
  }
  float cover=1.-smoothstep(.12,.95,near);p=best;            // 스쳐 지나간 점은 반투명하게: 가장자리의 계단을 없앰
  if(cover<=0.)discard;
  vec2 e=vec2(2.2,0.);
  vec3 n0=normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy),sdf(p+e.yxy)-sdf(p-e.yxy),sdf(p+e.yyx)-sdf(p-e.yyx)));
  vec3 n=normalize(unspin(n0+vec3(p.xy/vec2(270.,150.)*.30*max(n0.z,0.),0.))),r=reflect(look,n);
  vec3 base=texture2D(logo,p.xy/vec2(640.,-352.)+.5).gba*mix(vec3(1.),vec3(1.24,1.225,1.185),white),glow=mix(base,vec3(.93,.96,1.),.42);
  float open=max(dot(n,-look),0.),rim=pow(1.-open,3.),side=1.-smoothstep(.05,.45,abs(n0.z));
  vec2 s=studio(r);
  vec3 c=base*s.x+glow*s.y*mix(.62,.34,white);                             // 금속에 비친 방과 조명
  c+=glow*(band(n0.z-.72,170.)*(.30+.36*max(n.y,0.)+.14*max(-n.x,0.))+band(n0.z-.30,120.)*.16);// 깎인 모서리의 밝은 선
  c=mix(c,base*(mix(.30,.36,white)+.35*smoothstep(-DEEP,DEEP,p.z)+.30*max(n.y,0.)+.16*max(-n.x,0.)),side*.88);
  c+=glow*rim*.20*(1.-side*.5);
  c*=mix(mix(.50,.56,white),1.,clamp(sdf(p+n0*5.)/4.6,0.,1.));             // 파인 곳의 그늘
  float over=max(c.r,max(c.g,c.b));                         // 너무 밝은 곳은 색이 틀어지지 않게 흰빛으로
  if(over>1.)c=mix(c/over,vec3(.97,.98,1.),min(.55,(over-1.)*.8));
  gl_FragColor=vec4(c,cover);
 }`;

/* ---------- WebGL 화면 하나 ---------- */
let stage; // 아직 안 만듦: undefined · 못 만드는 기기: null
const getStage = () => (stage === undefined ? (stage = openStage()) : stage);

function openStage() {
  const canvas = document.createElement('canvas');
  canvas.width = 800; // 화면에 보이는 것보다 크게 그려 줄이면 가장자리가 매끈함
  canvas.height = 440;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const xy = gl.getAttribLocation(program, 'xy');
  gl.enableVertexAttribArray(xy);
  gl.vertexAttribPointer(xy, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  // 기기가 WebGL을 거둬 가면 다음에 그릴 때 새로 만듦. 그동안은 마지막 그림이 남아 있음
  canvas.addEventListener('webglcontextlost', () => (stage = undefined));
  return {
    canvas,
    gl,
    turn: gl.getUniformLocation(program, 'turn'),
    shift: gl.getUniformLocation(program, 'shift'),
    team: null, // 지금 올려 둔 로고
  };
}

function render(team, pixels, x, y) {
  const { canvas, gl, turn, shift, team: before } = getStage();
  if (before !== team) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    stage.team = team;
  }
  gl.uniform2f(turn, x * 0.45, -y * 0.39);
  gl.uniform1f(shift, x * 0.22);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return canvas;
}

/* ---------- 로고 그림 → 외곽선까지의 거리와 색 ---------- */
function measure(image, team) {
  const { crop, gray, height: shown } = LOGO[team];
  const paint = offscreen(W, H);
  const top = image.height * crop[0];
  const height = image.height * (crop[1] - crop[0]);
  const scale = ((shown / height) * W) / SHOWN;
  const w = image.width * scale;
  const h = height * scale;
  paint.drawImage(image, 0, top, image.width, height, (W - w) / 2, (H - h) / 2, w, h);
  const sheet = paint.getImageData(0, 0, W, H);
  const { data } = sheet;
  const N = W * H;
  for (let i = 0; i < N * 4; i += 4) {
    if (!data[i + 3]) continue;
    const bright = gray ? gray[0] + ((gray[1] - gray[0]) * Math.max(data[i], data[i + 1], data[i + 2])) / 255 : 1;
    for (let k = 0; k < 3; k++) data[i + k] = SILVER[k] * bright;
  }
  if (!getStage()) {
    paint.putImageData(sheet, 0, 0);
    return paint.canvas; // WebGL이 없는 기기: 은색 평평한 로고
  }

  // 외곽선이 지나가는 점마다 둘레 REACH 안의 거리를 재서 가장 가까운 값을 남김. 안쪽은 음수
  const alpha = (i) => data[i * 4 + 3];
  let dist = new Float32Array(N).fill(REACH * REACH);
  const from = (x, y) => {
    for (let v = Math.ceil(y - REACH); v <= y + REACH; v++)
      for (let u = Math.ceil(x - REACH); u <= x + REACH; u++) {
        const d = (u - x) ** 2 + (v - y) ** 2;
        if (d < dist[v * W + u]) dist[v * W + u] = d;
      }
  };
  for (let y = REACH; y < H - REACH; y++)
    for (let x = REACH; x < W - REACH; x++) {
      const i = y * W + x;
      const cross = (j) => alpha(i) >= 128 !== alpha(j) >= 128 && (alpha(i) - 127.5) / (alpha(i) - alpha(j));
      const right = cross(i + 1);
      const down = cross(i + W);
      if (right !== false) from(x + right, y);
      if (down !== false) from(x, y + down);
    }
  for (let i = 0; i < N; i++) dist[i] = Math.sqrt(dist[i]) * (alpha(i) >= 128 ? -1 : 1);
  // 비스듬한 선의 계단을 고르게 폄
  for (let round = 0; round < 2; round++) {
    const next = dist.slice();
    for (let i = W + 1; i < N - W - 1; i++)
      next[i] =
        (4 * dist[i] +
          2 * (dist[i - 1] + dist[i + 1] + dist[i - W] + dist[i + W]) +
          dist[i - W - 1] +
          dist[i + W - 1] +
          dist[i - W + 1] +
          dist[i + W + 1]) /
        16;
    dist = next;
  }
  const pixels = new Uint8Array(N * 4); // R 거리 · GBA 색
  for (let i = 0; i < N; i++) {
    pixels[i * 4] = Math.max(0, Math.min(255, Math.round(160 + dist[i] * 16))); // -10~6을 1/16 간격으로
    pixels.set(data.subarray(i * 4, i * 4 + 3), i * 4 + 1);
  }
  return pixels;
}

/* ---------- 밖에서 쓰는 것 ---------- */
const loading = new Map(); // 팀 → 계산이 끝나는 Promise
const done = new Map(); // 팀 → 계산한 값

export const logoReady = (team) => done.has(team);
export function loadLogo(team) {
  if (!loading.has(team)) {
    const image = new Image();
    image.src = `lg/3d/${team.toLowerCase()}.png`;
    const ready = image.decode().then(() => void done.set(team, measure(image, team)));
    ready.catch(() => loading.delete(team)); // 못 받았으면 다음에 다시
    loading.set(team, ready);
  }
  return loading.get(team);
}
/* 모든 팀 로고를 하나씩 미리 계산해 두면 팀을 바꿔도 바로 보임 */
export async function loadAllLogos() {
  for (const team of Object.keys(LOGO)) {
    await loadLogo(team).catch(() => {});
    await new Promise((next) => idle(next, 30));
  }
}
/* x · y: 로고를 돌리는 정도(-1~1) */
export function drawLogo(canvas, team, x, y) {
  const logo = done.get(team);
  const paint = canvas.getContext('2d');
  paint.imageSmoothingQuality = 'high';
  paint.clearRect(0, 0, canvas.width, canvas.height);
  paint.drawImage(logo instanceof Uint8Array ? render(team, logo, x, y) : logo, 0, 0, canvas.width, canvas.height);
}
