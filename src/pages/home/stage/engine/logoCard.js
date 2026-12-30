// 순위 카드의 입체 로고. 평평한 로고 그림으로 두께와 금속 반사를 계산해 WebGL로 그립니다.
// createLogoCard(canvas) → { setLogo(team), prepare(teams), render(x, y) }
// team: { id, color, image(그림 주소), crop: [위, 아래], outline(외곽선을 미리 계산한 그림, 선택) }
export function createLogoCard(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) return null;
  let last = [0, 0];
  let ready = false,
    uni = {},
    cache = new Map(),
    token = 0;
  function setup() {
    const vs = 'attribute vec2 xy;varying vec2 uv;void main(){uv=xy;gl_Position=vec4(xy,0.,1.);}';
    const fs = `precision highp float;
 varying vec2 uv;uniform sampler2D logo;uniform vec3 color;uniform vec2 turn;uniform float shift;
 float field(vec2 p){return (texture2D(logo,p/vec2(640.,-352.)+.5).r-.5)*64.;}
 float sdf(vec3 p){
  float d=field(p.xy);
  vec2 q=vec2(d+9.,abs(p.z)-15.);
  return min(max(q.x,q.y),0.)+length(max(q,0.))-9.;
 }
 mat2 rot(float x){return mat2(cos(x),sin(x),-sin(x),cos(x));}
 vec3 spin(vec3 p){p.xz=rot(turn.x)*p.xz;p.yz=rot(turn.y)*p.yz;return p;}
 vec3 unspin(vec3 p){p.yz=rot(-turn.y)*p.yz;p.xz=rot(-turn.x)*p.xz;return p;}
 float band(float x,float k){return exp(-x*x*k);}
 void main(){
  vec2 v=uv*vec2(320.,176.);
  vec3 ray=spin(vec3(0.,0.,-1.));
  vec3 p=spin(vec3(v,158.));
  p+=ray*((29.-p.z)/ray.z);float f=99.;
  for(int i=0;i<52;i++){f=sdf(p);if(f<.24||p.z< -26.)break;p+=ray*max(.20,f*.86);}
  if(f>.55||p.z< -26.)discard;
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
  c+=edge*(.045+ir*.24);c*=.52+.48*smoothstep(0.,.48,n.z);c+=vec3(.33,.45,.54)*band(n.z-.68,220.);c*=1.-.29*band(n.z-.39,85.);
  gl_FragColor=vec4(c,1.);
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
    for (let k of ['turn', 'color', 'shift']) uni[k] = gl.getUniformLocation(prog, k);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  function bake(im, t) {
    const cv = document.createElement('canvas'),
      W = (cv.width = 640),
      H = (cv.height = 352),
      g = cv.getContext('2d', { willReadFrequently: true });
    const h = (t.crop[1] - t.crop[0]) * im.height,
      scale = Math.min(586 / im.width, 290 / h),
      w = im.width * scale;
    g.drawImage(im, 0, im.height * t.crop[0], im.width, h, (W - w) / 2, (H - h * scale) / 2, w, h * scale);
    const pixels = g.getImageData(0, 0, W, H).data,
      N = W * H,
      tc = t.color.match(/\w\w/g).map((v) => parseInt(v, 16)),
      hue = (i) => {
        const a = pixels[i],
          b = pixels[i + 1],
          c = pixels[i + 2],
          m = Math.max(a, b, c);
        return m > 40 && (m - Math.min(a, b, c)) / m > 0.38;
      },
      dist = new Float32Array(N),
      out = new Uint8Array(N * 4);
    const all = !/HLE|KT|NS/.test(t.id);
    for (let i = 0; i < N; i++)
      if (pixels[4 * i + 3] && (all || hue(4 * i))) for (let k = 0; k < 3; k++) pixels[4 * i + k] = tc[k];
    for (let i = 0; i < N; i++) {
      let a = pixels[4 * i + 3];
      dist[i] = a > 0 && a < 255 ? Math.abs(a / 255 - 0.5) : 33;
      if (i > W && (a >= 128 != pixels[(i - 1) * 4 + 3] >= 128 || a >= 128 != pixels[(i - W) * 4 + 3] >= 128))
        dist[i] = 0.5;
    }
    for (let r = 0; r < 2; r++)
      for (let k of [1, -1])
        for (let j = W + 1; j < N - W - 1; j++) {
          let i = k === 1 ? j : N - 1 - j;
          dist[i] = Math.min(
            dist[i],
            dist[i - k] + 1,
            dist[i - k * W] + 1,
            dist[i - k * W - k] + 1.4142,
            dist[i - k * W + k] + 1.4142,
          );
        }
    const smoothed = dist.slice();
    for (let i = 0; i < N; i++) if (pixels[i * 4 + 3] >= 128) dist[i] *= -1;
    for (let i = W + 1; i < N - W - 1; i++)
      smoothed[i] =
        (4 * dist[i] +
          2 * (dist[i - 1] + dist[i + 1] + dist[i - W] + dist[i + W]) +
          dist[i - W - 1] +
          dist[i + W - 1] +
          dist[i - W + 1] +
          dist[i + W + 1]) /
        16;
    for (let i = 0; i < N; i++) {
      let a = i * 4;
      out[a] = 128 + Math.max(-127, Math.min(127, Math.round(smoothed[i] * 4)));
      out[a + 1] = pixels[a];
      out[a + 2] = pixels[a + 1];
      out[a + 3] = pixels[a + 2];
    }
    return out;
  }
  function render(x, y) {
    if (!ready) return;
    gl.uniform2f(uni.turn, x * 0.45, -y * 0.39);
    gl.uniform1f(uni.shift, x * 0.22);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function bakeSDF(im, t) {
    /* 외곽선 거리를 미리 계산해 둔 로고 */
    const cv = document.createElement('canvas');
    cv.width = 640;
    cv.height = 352;
    const g = cv.getContext('2d');
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 640, 352).data,
      out = new Uint8Array(d.length),
      c = t.color.match(/\w\w/g).map((v) => parseInt(v, 16));
    for (let i = 0; i < d.length; i += 4) {
      out[i] = d[i];
      out[i + 1] = c[0];
      out[i + 2] = c[1];
      out[i + 3] = c[2];
    }
    return out;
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
    const pixels = await load(t);
    if (request !== token) return false;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 640, 352, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.uniform3f(uni.color, ...t.color.match(/\w\w/g).map((v) => parseInt(v, 16) / 255));
    ready = true;
    render(...last);
    return true;
  }
  setup();
  return {
    setLogo,
    prepare,
    render: (x, y) => {
      last = [x, y];
      render(x, y);
    },
  };
}
