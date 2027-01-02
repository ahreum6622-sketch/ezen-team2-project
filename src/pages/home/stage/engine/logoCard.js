// 순위 카드의 입체 로고. 평평한 로고 그림으로 두께와 금속 반사를 계산해 WebGL로 그립니다.
// createLogoCard(canvas, { onLost, onBack }) → { setLogo(team), prepare(teams), render(x, y) }
// team: { id, color, image(그림 주소), crop: [위, 아래], outline(외곽선을 미리 계산한 그림, 선택) }
const FINE = 1.5, // 로고 계산용 그림의 촘촘함. 1이면 640×352
  W = 640 * FINE,
  H = 352 * FINE,
  FAR = 16 * FINE; // 이보다 먼 거리는 모양에 영향이 없어 계산하지 않음

const canvas2d = () => {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  return cv.getContext('2d', { willReadFrequently: true });
};
const rgbOf = (t) => t.color.match(/\w\w/g).map((v) => parseInt(v, 16));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// 팀 색 입히기. 경계의 섞인 색은 섞인 만큼만 바꿔야 작은 글자(농심 RED FORCE)가 뭉치지 않음
function tint(pixels, t) {
  const tc = rgbOf(t);
  if (!/HLE|KT|NS/.test(t.id)) {
    for (let a = 0; a < pixels.length; a += 4) for (let k = 0; k < 3; k++) pixels[a + k] = tc[k];
    return;
  }
  const top = (a) => Math.max(pixels[a], pixels[a + 1], pixels[a + 2]),
    sat = (a, m) => (m ? (m - Math.min(pixels[a], pixels[a + 1], pixels[a + 2])) / m : 0);
  let full = 1;
  for (let a = 0; a < pixels.length; a += 4) {
    const m = top(a);
    if (pixels[a + 3] > 250 && m > full && sat(a, m) > 0.6) full = m;
  }
  for (let a = 0; a < pixels.length; a += 4) {
    const m = top(a),
      s = clamp01((sat(a, m) - 0.3) / 0.3),
      lit = Math.min(1, m / (full * 0.85));
    if (s) for (let k = 0; k < 3; k++) pixels[a + k] += (tc[k] * lit - pixels[a + k]) * s;
  }
}
// 심볼만 잘라 카드 가운데에 알맞은 크기로 놓기. 입체 로고와 평평한 로고가 같이 씀
function place(im, t) {
  const g = canvas2d(),
    h = (t.crop[1] - t.crop[0]) * im.height,
    scale = Math.min((586 * FINE) / im.width, (290 * FINE) / h),
    w = im.width * scale;
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, im.height * t.crop[0], im.width, h, (W - w) / 2, (H - h * scale) / 2, w, h * scale);
  return g;
}
// 입체 로고를 그릴 수 없을 때 쓰는 평평한 로고. 크기·위치·팀 색이 입체 로고와 같음. 그림 주소를 돌려줌
const flats = new Map();
export function flatLogo(t) {
  if (!flats.has(t.id)) {
    const im = new Image();
    im.src = t.image;
    const made = im.decode().then(() => {
      const g = place(im, t),
        data = g.getImageData(0, 0, W, H);
      tint(data.data, t);
      g.putImageData(data, 0, 0);
      return g.canvas.toDataURL();
    });
    made.catch(() => flats.delete(t.id));
    flats.set(t.id, made);
  }
  return flats.get(t.id);
}

export function createLogoCard(canvas, { onLost, onBack } = {}) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) return null;
  let last = [0, 0],
    now = null; // 지금 보여 줄 팀
  let ready = false,
    uni = {},
    cache = new Map(),
    token = 0;
  function setup() {
    const vs = 'attribute vec2 xy;varying vec2 uv;void main(){uv=xy;gl_Position=vec4(xy,0.,1.);}';
    const fs = `precision highp float;
 varying vec2 uv;uniform sampler2D logo;uniform vec3 color;uniform vec2 turn;uniform float shift;uniform float dot1;uniform float many;uniform float soft;
 float field(vec2 p){return (texture2D(logo,p/vec2(640.,-352.)+.5).r*255.-128.)*.1;}
 float sdf(vec3 p){
  float d=field(p.xy);
  vec2 q=vec2(d+9.,abs(p.z)-15.);
  return min(max(q.x,q.y),0.)+length(max(q,0.))-9.;
 }
 mat2 rot(float x){return mat2(cos(x),sin(x),-sin(x),cos(x));}
 vec3 spin(vec3 p){p.xz=rot(turn.x)*p.xz;p.yz=rot(turn.y)*p.yz;return p;}
 vec3 unspin(vec3 p){p.yz=rot(-turn.y)*p.yz;p.xz=rot(-turn.x)*p.xz;return p;}
 float band(float x,float k){return exp(-x*x*k);}
 vec4 look(vec2 v){
  vec3 ray=spin(vec3(0.,0.,-1.));
  vec3 p=spin(vec3(v,158.));
  p+=ray*((29.-p.z)/ray.z);float f=99.;
  vec3 near=p;float gap=99.;
  for(int i=0;i<52;i++){f=sdf(p);if(f<gap){gap=f;near=p;}if(f<.24||p.z< -26.)break;p+=ray*max(.20,f*.86);}
  float cover=1.-smoothstep(.24,.24+max(.7,dot1),gap);
  if(cover<.01)return vec4(0.);
  p=near;
  vec2 e=vec2(2.4,0.);
  vec3 n=normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy),sdf(p+e.yxy)-sdf(p-e.yxy),sdf(p+e.yyx)-sdf(p-e.yyx)));
  vec3 n0=n;vec2 pos=p.xy/vec2(270.,150.);
  n=normalize(unspin(n+vec3(pos*.26,0.)));
  vec3 R=reflect(vec3(0.,0.,-1.),n);
  float edge=pow(1.-max(n.z,0.),.67);
  float a=R.x-.46*R.y+shift+.24*pos.x;
  vec3 steel=vec3(.46,.69,.86),gold=vec3(.94,.74,.42);
  vec3 ir=mix(steel,gold,smoothstep(-.24,.63,a-.22*R.y));
  vec3 rgb=texture2D(logo,p.xy/vec2(640.,-352.)+.5).gba;
  vec3 pigment=rgb;float face=smoothstep(.80,.96,n0.z),dark=1.-smoothstep(.0,.25,max(rgb.r,max(rgb.g,rgb.b)));
  vec3 c=mix(pigment*(.34+.62*n.z+.18*n.y),pigment,face);
  c+=mix(pigment,vec3(1.),.45)*band(a-.30,60.)*(.26+.06*dark);
  c=mix(c,ir,.10*band(a+.45,34.)+.34*edge*(1.-.7*face));
  c+=steel*band(a+.39,95.)*.31;
  c+=gold*band(a-.58,94.)*.24;
  c+=vec3( .85,.95,1.)*band(R.y-.69+.13*R.x,135.)*.39;
  c+=gold*band(R.y+.64,170.)*.24;
  c+=pow(max(0.,dot(R,normalize(vec3(-.34,.31,.89)))),125.)*.32;
  c+=edge*(.045+ir*.24);c*=.52+.48*smoothstep(0.,.48,n.z);float line=1.-.75*soft;c+=vec3(.33,.45,.54)*band(n.z-.68,220.)*line;c*=1.-.29*band(n.z-.39,85.)*line;
  return vec4(clamp(c,0.,1.)*cover,cover);
 }
 void main(){
  vec2 v=uv*vec2(320.,176.);vec4 sum=vec4(0.);
  for(int i=0;i<16;i++){
   float n=float(i);if(n>=many*many)break;
   sum+=look(v+(vec2(mod(n,many),floor(n/many))+.5-many*.5)*dot1*(1.+soft)/many);
  }
  if(sum.a<.01)discard;
  gl_FragColor=vec4(sum.rgb/sum.a,sum.a/(many*many));
 }`;
    let prog = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, 'xy');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    for (let k of ['turn', 'color', 'shift', 'dot1', 'many', 'soft']) uni[k] = gl.getUniformLocation(prog, k);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  function bake(im, t) {
    const g = place(im, t);
    const pixels = g.getImageData(0, 0, W, H).data,
      N = W * H;
    tint(pixels, t);
    // 픽셀마다 가장 가까운 외곽선 위의 점(nx, ny)을 찾아 거리를 정확히 계산. 모서리에서 먼 곳은 건너뜀
    const nx = new Float32Array(N),
      ny = new Float32Array(N),
      best = new Float32Array(N).fill(FAR),
      alpha = new Uint8Array(N);
    for (let i = 0; i < N; i++) alpha[i] = pixels[i * 4 + 3];
    for (let y = 1; y < H - 1; y++)
      for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) {
        const a = alpha[i],
          l = alpha[i - 1],
          r = alpha[i + 1],
          u = alpha[i - W],
          d = alpha[i + W];
        if (a >= 128 ? l >= 128 && r >= 128 && u >= 128 && d >= 128 : l < 128 && r < 128 && u < 128 && d < 128) continue;
        const gx = (r - l) / 2,
          gy = (d - u) / 2,
          len = Math.sqrt(gx * gx + gy * gy),
          off = len ? Math.max(-1, Math.min(1, (127.5 - a) / len)) / len : 0;
        nx[i] = x + gx * off;
        ny[i] = y + gy * off;
        best[i] = Math.abs(off) * len;
      }
    const from = (i, o, x, y) => {
      if (best[o] >= FAR) return;
      const dx = x - nx[o],
        dy = y - ny[o],
        d = Math.sqrt(dx * dx + dy * dy);
      if (d < best[i]) {
        best[i] = d;
        nx[i] = nx[o];
        ny[i] = ny[o];
      }
    };
    for (const k of [1, -1])
      for (let n = 1; n < H - 1; n++)
        for (let m = 1; m < W - 1; m++) {
          const x = k === 1 ? m : W - 1 - m,
            y = k === 1 ? n : H - 1 - n,
            i = y * W + x;
          from(i, i - k, x, y);
          from(i, i - k * W, x, y);
          from(i, i - k * W - k, x, y);
          from(i, i - k * W + k, x, y);
        }
    // 로고 바깥의 검은색이 테두리에 섞이지 않게, 가장자리 색을 가까운 안쪽 색으로 채움
    const src = pixels.slice();
    for (let i = 0; i < N; i++) {
      if (alpha[i] > 250 || best[i] >= FAR) continue;
      const x = i % W,
        y = (i - x) / W,
        d = alpha[i] < 128 ? best[i] : -best[i],
        k = Math.abs(d) > 0.01 ? (d + 2) / d : 1,
        o = Math.round(y + (ny[i] - y) * k) * W + Math.round(x + (nx[i] - x) * k);
      if (alpha[o] > 250) for (let j = 0; j < 3; j++) pixels[i * 4 + j] = src[o * 4 + j];
    }
    for (let i = 0; i < N; i++) if (alpha[i] >= 128) best[i] = -best[i];
    return pack(best, pixels);
  }
  // 거리(R)와 색(GBA)을 그림 한 장으로. 모서리에 필요한 가까운 거리만 촘촘하게 담음
  function pack(dist, pixels) {
    const N = W * H,
      out = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) {
      const edge = i < W + 1 || i >= N - W - 1;
      const d = edge
        ? dist[i]
        : (4 * dist[i] +
            2 * (dist[i - 1] + dist[i + 1] + dist[i - W] + dist[i + W]) +
            dist[i - W - 1] +
            dist[i + W - 1] +
            dist[i - W + 1] +
            dist[i + W + 1]) /
          16;
      const a = i * 4;
      out[a] = 128 + Math.max(-127, Math.min(127, Math.round((d / FINE) * 10)));
      out[a + 1] = pixels[a];
      out[a + 2] = pixels[a + 1];
      out[a + 3] = pixels[a + 2];
    }
    return out;
  }
  // 화면에 보이는 크기의 2배로 그림. 너무 크게 그려서 확 줄이면 테두리가 점선처럼 깨져 보임
  function fit() {
    const seen = canvas.clientWidth * (window.devicePixelRatio || 1),
      w = seen ? Math.min(960, Math.ceil((seen * 2) / 20) * 20) : 960;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = w * 0.55;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uni.dot1, 640 / canvas.width);
    gl.uniform1f(uni.soft, seen ? clamp01((640 / seen - 1) / 1.6) : 0); // 화면이 성길수록 가는 선을 부드럽게. 한화처럼 완만한 곡선에서 선이 꼬여 보이지 않게
    gl.uniform1f(uni.many, canvas.width <= 640 ? 2 : 1); // 한 칸을 나눠 계산해 평균 냄. 가는 반짝임 선이 끊겨 보이지 않게
  }
  function render(x, y) {
    if (!ready || gl.isContextLost()) return;
    gl.uniform2f(uni.turn, x * 0.45, -y * 0.39);
    gl.uniform1f(uni.shift, x * 0.22);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function bakeSDF(im, t) {
    /* 외곽선 거리를 미리 계산해 둔 로고 */
    const g = canvas2d(),
      c = rgbOf(t);
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data,
      dist = new Float32Array(W * H);
    for (let i = 0; i < dist.length; i++) {
      dist[i] = ((d[i * 4] - 128) / 4) * FINE;
      for (let k = 0; k < 3; k++) d[i * 4 + k] = c[k];
    }
    return pack(dist, d);
  }
  // 로고 하나를 계산해 둠. 같은 로고를 두 번 계산하지 않음
  const load = (t) => {
    if (!cache.has(t.id)) {
      const im = new Image();
      im.src = t.outline || t.image;
      cache.set(
        t.id,
        im.decode().then(
          () => (t.outline ? bakeSDF(im, t) : bake(im, t)),
          (e) => {
            cache.delete(t.id);
            throw e;
          },
        ),
      );
    }
    return cache.get(t.id);
  };
  // 쉬는 틈에 하나씩 미리 계산
  let preparing = false;
  async function prepare(teams) {
    if (preparing) return;
    preparing = true;
    for (const t of teams) {
      await new Promise((r) =>
        window.requestIdleCallback ? requestIdleCallback(r, { timeout: 250 }) : setTimeout(r, 30),
      );
      await load(t).catch(() => {});
    }
  }
  // 로고 바꾸기. 새 로고가 준비될 때까지 이전 로고가 그대로 보임. 준비가 끝나면 true
  async function setLogo(t) {
    const request = ++token;
    now = t;
    const pixels = await load(t);
    if (request !== token || gl.isContextLost()) return false;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.uniform3f(uni.color, ...t.color.match(/\w\w/g).map((v) => parseInt(v, 16) / 255));
    ready = true;
    fit();
    render(...last);
    return true;
  }
  // 휴대폰이 메모리를 아끼려고 그래픽을 끊으면 알리고, 돌아오면 처음부터 다시 준비해 그림
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    ready = false;
    onLost?.();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      setup();
    } catch {
      return;
    }
    if (now) setLogo(now).then((ok) => ok && onBack?.(), () => {});
  });
  window.addEventListener('resize', () => {
    if (!ready || gl.isContextLost()) return;
    fit();
    render(...last);
  });
  try {
    setup();
  } catch {
    return null; // 그릴 수 없는 기기: 평평한 로고를 보여 줌
  }
  return {
    setLogo,
    prepare,
    render: (x, y) => {
      last = [x, y];
      render(x, y);
    },
  };
}
