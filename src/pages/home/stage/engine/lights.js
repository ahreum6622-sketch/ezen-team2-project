// 배경 조명. 4번 '연기 속 조명' 하나를 그립니다. 모양과 조절 값은 light4.js에 있습니다.
//   좌표: X = 화면 가운데에서 좌우(px), Y = 위에서 아래(px). 390×844 히어로 화면 기준이고,
//   하강하면 빛 전체가 트로피와 함께 작아지며 단상으로 내려갑니다. (왕관 끝 약 300, 트로피 바닥 752, 바닥 742)
import { GLSL, HOME_AT, HOME_SMOKE, NO_TINT, START, UNIFORMS, crown, keepHue, numbers, teamTint } from './light4.js';
import { DIVE, FALL, FALL_HEAD, FALLS, crownY } from './falls.js';
import { ARRIVE_HEAD } from './arrive.js';
import { HIGH_AT, HIGH_HEAD } from './highs.js';
import { STUDIO } from './studioState.js';
import { IDLE, INTRO_HEAD, INTROS, PACE } from './intros.js';

const HEAD = `precision highp float;
uniform vec2 uR;uniform vec4 uV;uniform float uT,uI,uH,uA;
${UNIFORMS}
#define FL 742.
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s*1.07;}
float GB(vec2 p,float x,float y,float rx,float ry){vec2 e=(p-vec2(x,y))/vec2(rx,ry);return exp(-dot(e,e));}
// 팀 색감: 약한 빛은 깊은 색(uGa), 센 빛은 부드럽고 연한 색(uGb). 밝기는 그대로
vec3 grade(float i){return i*mix(uGa,uGb,smoothstep(.03,.34,i));}
// 하이라이트 조명의 색: 센 곳은 하얗게 타고, 중간은 팀 색, 약한 곳은 깊은 팀 색으로 꺼짐
vec3 heat(float i){return i*mix(uGa,uGb,smoothstep(.12,.8,i))+vec3(.96,.98,1.)*pow(max(i-.42,0.),1.5)*1.15;}
// 위에서 트로피로 내려오는 빛줄기의 세기. 위가 가장 진하고 아래로 갈수록 연해짐. 경계가 없이 가운데에서 바깥으로 꺼짐
float shaft(vec2 p){float yy=clamp((p.y-430.)/345.,0.,1.),w=mix(42.,128.,yy),a=abs(p.x);
 return (exp(-pow(a/w,2.)*1.5)+.2*exp(-pow(a/(w*2.1),2.)))*mix(1.12,.16,pow(yy,.8))*(1.-smoothstep(775.,830.,p.y))*(.86+.28*n2(vec2(p.x/26.+uT*.04,p.y/300.-uT*.03)));}
// 빛이 바닥에 맺힌 자리: 단상 전체를 품는 타원. 둘레는 부드럽게 꺼짐
float landing(vec2 p){return 1.-smoothstep(.42,1.08,length((p-vec2(0.,758.))/vec2(188.,46.)));}
float soft(vec2 p,vec2 c,float rx,float ry){vec2 e=(p-c)/vec2(rx,ry);return exp(-dot(e,e)*1.7);}
`;
// intro: 시작할 때의 빛 하나(intros.js). 없으면 평소의 빛
const source = (
  intro,
) => `${HEAD}${intro ? INTRO_HEAD : ''}${intro?.place ? FALL_HEAD : ''}${intro?.high ? HIGH_HEAD : ''}${intro?.settle ? ARRIVE_HEAD : ''}
void main(){
 vec2 sc=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*uV.w;           // 화면 좌표(px)
 vec2 P=vec2(sc.x-uV.x,(sc.y-uV.y)/1.)/uV.z;P.y+=752.;              // 히어로 기준 좌표로
 float Y=P.y;
 if(uFront>.5){   // 트로피 앞: 빛줄기가 트로피를 감싸고 지나가고, 단상 윗면에 둥글게 맺힘
  vec2 p=vec2(sc.x-uV.x,sc.y);float pool=landing(p);
  vec3 F=(heat(shaft(p)*.95)*.1+heat(pool*.45)*.16)*uHi*uBm*smoothstep(.6,1.,uH)*uBo*1.9*smoothstep(430.,475.,p.y);F=1.-exp(-F*1.35);
  gl_FragColor=vec4(F,max(F.r,max(F.g,F.b)));return;}

${intro ? GLSL.replace('/*@warp*/', intro.warp).replace('/*@draw*/', `{${intro.draw}}`) : GLSL}
 L*=smoothstep(0.,1.,(uI*1250.-(Y+70.))/300.);
 L*=mix(smoothstep(48.,122.,sc.y),smoothstep(40.,84.,sc.y),uG.x);   // 상태 표시줄에는 빛이 닿지 않음
 ${intro?.high ? '' : 'L*=mix(1.,mix(.04,1.,smoothstep(392.,468.,sc.y)),uH);'}              // 하이라이트: 큰 카드 뒤는 어둡게
 L*=mix(1.,.42+.58*exp(-pow(abs(sc.x-uV.x)/176.,4.)),uH);
 L=max(L,0.)*uA;L=1.-exp(-L*1.18);
 L=clamp(mix(vec3(dot(L,vec3(.3,.55,.15))),L,uQ.z),0.,1.);              // 채도: 0 흰빛, 1 그대로, 2 진하게
 // 위쪽 그라데이션: 가로줄로 보이지 않게 가장자리로 갈수록 낮아지고 연기 결을 따라 흔들림. 빛이 맺힌 자리는 남겨 둠
 float cx=(sc.x-uV.x)/195.,f=clamp((sc.y-40.-46.*cx*cx-70.*(s-.5))/(uG.y-40.),0.,1.);f=f*f*(3.-2.*f);
 vec2 o=(P-uP.xy-vec2(0.,30.))/vec2(74.,58.);L*=mix(1.,mix(f,1.,.8*exp(-dot(o,o))),uG.x);
 // 새 조명 (studio.js). uBm: 쓰는 정도
 if(uBm>.001){
  // 히어로: 트로피 뒤 받침 높이의 조명 하나가 공기를 비춤. 빛의 양(I)만 정하고 색은 grade()가 입힘
  vec2 q=P-vec2(uBl.x*16.,520.);float an=atan(q.x,-q.y),rr=length(q);
  float ray=mix(1.,.55+.9*n2(vec2(an*5.+uT*.035,uT*.05+3.))*(.6+.8*n2(vec2(an*13.-uT*.05,7.))),smoothstep(70.,220.,rr)*.75);   // 트로피에 가려 갈라지는 빛살
  float I=.05+.3*GB(P,0.,400.,118.,240.)*ray;
  I+=(1.5*exp(-length((P-vec2(uBl.x*12.,545.))/vec2(1.,1.3))/40.)+.62*GB(P,uBl.x*10.,290.,92.,98.))*mix(.62,1.25,uBl.y);   // 받침과 컵 바로 뒤. 주광이 뒤로 돌수록 세짐
  I*=(.62+.76*s)*(1.+.3*uBl.x*P.x/(60.+abs(P.x)))*uBl.z;
  vec3 Bg=grade(I*1.2)*2.24*(1.-smoothstep(640.,800.,P.y)*.92);
  // 하이라이트: 히어로의 빛은 내려오면서 꺼지고 위에서 떨어지는 스포트라이트로 바뀜. 화면 좌표 기준, 단상 윗면 약 735
  if(uH>.001){vec2 p=vec2(sc.x-uV.x,sc.y);
   vec3 Hb=uHi>.001?uHi*(heat(shaft(p)*1.15)*1.05+heat(landing(p)*.42)*.5):vec3(0.);
   Bg=mix(Bg,Hb*smoothstep(330.,470.,p.y),smoothstep(.25,.95,uH));}
  Bg*=mix(.35,1.,smoothstep(0.,120.,sc.y))*uBo*1.9;
  L=mix(L,1.-exp(-Bg*1.35),uBm);
 }
 float g=h2(gl_FragCoord.xy+fract(uT)*61.)-.5;
 L+=g*(1.4/255.+.018*max(L.r,max(L.g,L.b)));L=clamp(L,0.,1.);       // 띠가 지지 않게 아주 고운 입자
 gl_FragColor=vec4(L,max(L.r,max(L.g,L.b)));
}`;

const TINT_TIME = 1100; // 팀을 바꿀 때 조명 색이 다 바뀌는 시간(ms)
const N = NO_TINT.length,
  PLAIN = [...NO_TINT, ...NO_TINT, 0, 0, 0, 0];
const both = (a, b) => [
  ...keepHue(a.slice(0, N), b.slice(0, N)),
  ...keepHue(a.slice(N, 2 * N), b.slice(N, 2 * N)),
  ...b.slice(2 * N),
];
const heat = (v, id) => ['bt', 'st'].map((k) => v[`${id}.${k}`] ?? v[k]); // 빛 온도: 팀 값이 있으면 그것, 없으면 공통 값
const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
const mix = (a, b, t) => a + (b - a) * t;

// back: 트로피 뒤 캔버스(WebGL) · front: 트로피 앞, 큰 카드 뒤 캔버스(2D, 뒤 그림을 옅게 겹침)
export function createLights(back, front, phero) {
  let gl = null,
    dead = false,
    on = true,
    made = {}, // 만들어 둔 셰이더: 0은 평소의 빛, 나머지는 시작할 때의 빛 번호. 고른 것만 만듦
    intro = null,
    dive = null, // 내려갈 때의 빛 (falls.js). 없으면 저장본의 방식
    high = null, // 하이라이트에 도착했을 때의 빛 (highs.js). 없으면 저장본의 방식
    pace = PACE.start, // 빛이 켜지는 속도(배)
    values = START,
    highs = START, // 하이라이트에서 쓰는 값. 팀 빛 색만 다르고 나머지는 values와 같음 (data/teamLights.js)
    last = 0,
    drift = HOME_SMOKE, // 연기가 흐른 시간. 속도를 바꿔도 연기가 튀지 않게 쌓아 감
    was = { t: 0, fel: -1 },
    team = PLAIN, // 지금 물든 팀 색. 앞은 온보딩·히어로, 뒤는 하이라이트, 끝 넷은 빛 온도
    goal = team,
    from = team, // 물들기 시작할 때의 색
    fade = 1, // 물든 정도 0~1. TINT_TIME 동안 고르게 바뀌고 끝에서 튀지 않음
    teamId = null,
    owed = 0, // 색이 바뀌는 동안 트로피도 다시 그려야 하는 횟수
    ratio = 1,
    dirty = false,
    where = '',
    stamp = 0, // 6안의 빛이 바뀐 횟수 (studio.js)
    watcher = null;
  const fx = front.getContext('2d'),
    calm = matchMedia('(prefers-reduced-motion:reduce)');
  // 순위 아래로 내려가 화면에서 벗어나면 조명 층을 끔
  let seen = true;
  const show = () => {
    back.style.visibility = front.style.visibility = on && seen ? '' : 'hidden';
  };
  new IntersectionObserver((list) => {
    seen = list.at(-1).isIntersecting; // 신호가 몰려 오면 마지막 것이 지금 상태
    dirty = seen;
    show();
  }).observe(phero);

  const boot = () => {
    gl = back.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
  };
  // 그래픽 카드가 멈추면 빛만 숨기고 검은 배경을 남김 (멈춘 캔버스가 흰색으로 보이지 않게)
  back.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    back.style.display = front.style.display = 'none';
  });
  // 다시 연결되면 셰이더를 새로 만들어 빛을 되살림 (새로고침하지 않아도 돌아오게)
  back.addEventListener('webglcontextrestored', () => {
    made = {};
    gl = null;
    dead = !boot();
    dirty = true;
    if (!dead) back.style.display = front.style.display = '';
  });
  const program = (n) => {
    const no = n?.id ?? n?.no ?? 0;
    if (made[no]) return made[no];
    const pr = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],
      [gl.FRAGMENT_SHADER, source(n)],
    ]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('배경 조명: ' + gl.getShaderInfoLog(o));
      gl.attachShader(pr, o);
    }
    gl.bindAttribLocation(pr, 0, 'a');
    gl.linkProgram(pr);
    return (made[no] = { pr, at: new Proxy({}, { get: (c, k) => (c[k] ??= gl.getUniformLocation(pr, k)) }) });
  };
  const paint = (s) => {
    const W = phero.clientWidth || 390,
      H = phero.clientHeight || 844,
      k = Math.min(devicePixelRatio || 1, 2) * 0.7,
      w = Math.round(W * k),
      h = Math.round(H * k);
    for (const c of [back, front])
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    const { pr, at } = program(s.n);
    gl.viewport(0, 0, w, h);
    gl.useProgram(pr);
    gl.uniform2f(at.uR, w, h);
    gl.uniform4f(at.uV, W / 2, s.y, s.k, 1 / k);
    gl.uniform1f(at.uT, s.t);
    gl.uniform1f(at.uI, s.i);
    gl.uniform1f(at.uH, s.h);
    gl.uniform1f(at.uA, s.a);
    gl.uniform1f(at.uS, s.drift);
    if (s.n) {
      gl.uniform1f(at.uE, s.e);
      gl.uniform1f(at.uK, s.n.k(s.e));
      if (s.n.place) gl.uniform4f(at.uJ, ...s.j);
      if (s.n.x) gl.uniform4f(at.uX, ...s.n.x(s.e));
      if (s.n.ends) gl.uniform2f(at.uZ, ...s.n.ends(s.e));
    }
    const num = numbers(s.v, s.h, s.team),
      mist = STUDIO.smoke(num, s.h); // 6안일 때만 값을 바꿈. mist: 받침 앞 연기
    for (const [k, v] of Object.entries(num)) v.length ? gl[`uniform${v.length}fv`](at[k], v) : gl.uniform1f(at[k], v);
    fx.globalCompositeOperation = 'copy';
    gl.uniform1f(at.uFront, 0);
    if (num.uHi > 0.01 && s.h > 0.5) {
      // 트로피 앞을 지나는 빛을 먼저 그려 앞 캔버스로 옮긴 뒤, 뒤 배경을 그림
      gl.uniform1f(at.uFront, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      fx.globalAlpha = 1;
      fx.drawImage(back, 0, 0);
      gl.uniform1f(at.uFront, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    fx.globalAlpha = mist || values.veil / 100;
    if (!mist) {
      fx.drawImage(back, 0, 0);
      return;
    }
    // 6안: 받침과 단상 둘레에만 옅게. 뒤 연기를 좌우로 뒤집어 같은 무늬가 겹쳐 보이지 않게 하고, 보석과 카드 글자가 있는 위쪽은 비움
    fx.setTransform(-1, 0, 0, 1, w, 0);
    fx.drawImage(back, 0, 0);
    fx.setTransform(1, 0, 0, 1, 0, 0);
    const fall = fx.createLinearGradient(0, (h * 700) / 844, 0, (h * 800) / 844);
    fall.addColorStop(0, 'rgba(0,0,0,0)');
    fall.addColorStop(1, '#000');
    fx.globalCompositeOperation = 'destination-in';
    fx.globalAlpha = 1;
    fx.fillStyle = fall;
    fx.fillRect(0, 0, w, h);
  };
  // 지금 팀과 조절 값에 맞는 색으로 물들기 시작
  const retint = () => {
    const id = teamId;
    if (!id) goal = both(goal, PLAIN);
    else {
      goal = [...teamTint(values, id), ...teamTint(highs, id)];
      if (team[6] < 0.02 && team[7] < 0.02) team = both(goal, team); // 기본 빛에서는 바로 그 색으로
    }
    goal = [...goal.slice(0, 2 * N), ...heat(values, id), ...heat(highs, id)];
    from = team;
    fade = 0;
    dirty = true;
  };
  return {
    /** 조절 값 바꾸기 (light4.js의 GROUPS에 있는 이름) */
    tune(v, high = v) {
      values = v;
      highs = high;
      retint();
    },
    /** 배경 조명을 팀 색으로. id: 't1' 같은 팀, 없으면 기본 빛으로 돌아감 (색은 조절 값에서 읽음) */
    team(id) {
      teamId = id;
      retint();
    },
    /** 시작할 때 빛이 켜지는 방식. 0은 저장본의 방식, 1~30은 intros.js */
    intro(no) {
      intro = INTROS[no - 1] ?? null;
      // 재생이 시작되기 전에 미리 만들어 첫 장면이 끊기지 않게 함
      if (intro && !dead && (gl || boot())) gl.getProgramParameter(program(intro).pr, gl.LINK_STATUS);
    },
    /** 홈에서 하이라이트로 내려갈 때의 빛. 번호(0은 저장본의 방식, 나머지는 falls.js)나 ends.js의 시안 · speed: 31번의 속도 { line, light } */
    dive(pick, speed) {
      Object.assign(DIVE, speed);
      dive = (typeof pick === 'object' ? pick : FALLS[pick - 1]) ?? null;
      if (dive && !dead && (gl || boot())) gl.getProgramParameter(program(dive).pr, gl.LINK_STATUS);
    },
    /** 하이라이트에 도착했을 때의 빛 (highs.js의 시안) */
    high(pick) {
      high = pick ?? null;
      dirty = true;
      if (high && !dead && (gl || boot())) gl.getProgramParameter(program(high).pr, gl.LINK_STATUS);
    },
    /** 시작할 때 빛이 켜지는 속도(배). 트로피의 움직임은 그대로 */
    pace(v) {
      pace = v;
      dirty = true;
    },
    /** 켜기 · 끄기 */
    toggle(v) {
      on = v;
      dirty = true;
      show();
    },
    /** 지금 화면이 바뀔 때 알림: 'hero' 멈춘 히어로 · 'high' 하이라이트 · 'move' 움직이는 중 */
    watch(f) {
      watcher = f;
      f(where);
    },
    /** 물드는 중이라 트로피도 다시 그려야 하면 true. 하이라이트에서는 트로피가 멈춰 있어 따로 그려 줘야 함 */
    tinting: () => owed > 0 && owed-- > 0,
    /** 트로피 카메라의 배율. 히어로 = 1 */
    zoom(r) {
      ratio = r;
    },
    /** 매 화면마다 불림. t: 등장이 시작된 뒤(초) · fel: 하강이 시작된 뒤(초, 전이면 -1) · land: 착지 시각 */
    frame({ t, fel, land, now }) {
      const place = fel >= land ? 'high' : fel < 0 && t > 2.4 ? 'hero' : 'move';
      if (place !== where) watcher?.((where = place));
      let h = fel < 0 ? 0 : smooth(fel / land);
      const e = t * pace, // 빛의 시계. 트로피의 시계(t)와 따로 감
        // 빛이 다 켜질 때까지, 그리고 내려가는 동안만 다르게 그림
        up = high && fel >= HIGH_AT, // 카드가 지나간 뒤부터는 도착했을 때의 빛이 이어받아 계속 그림
        n = up
          ? high
          : calm.matches
            ? null
            : fel >= 0
              ? fel < (dive?.end ?? FALL)
                ? dive
                : null
              : e < IDLE
                ? intro
                : null,
        c = up && calm.matches ? 9 : n?.place ? fel : e,
        v = n ? { ...values, ...n.v(c, values) } : values,
        at = n?.place?.(fel);
      const h0 = h;
      back.style.zIndex = ''; // 도착한 뒤에도 빛은 뒤쪽 작은 카드보다 뒤
      if (at) h = at.h;
      // 내려가는 동안 온보딩·히어로의 빛에서 하이라이트의 빛으로 고르게 넘어감
      const tint = Array.from({ length: N }, (_, i) => mix(team[i], team[N + i], h0)),
        // 등장할 때의 빛(intros.js)이 온도를 바꾸는 만큼은 그대로 더함
        warm = {
          bt: v.bt - values.bt + mix(team[2 * N], team[2 * N + 2], h0),
          st: v.st - values.st + mix(team[2 * N + 1], team[2 * N + 3], h0),
        };
      window.crownLight = crown({ ...v, ...warm }, h0, on && !dead ? (n ? n.k(c) : smooth(e / 1.7)) : 0, tint); // 왕관에 닿는 빛 (trophy.js가 읽음)
      if (!on || dead || !seen) return;
      const moving =
        t < 3.4 || e < IDLE || (fel >= 0 && fel < Math.max(dive ? (dive.end ?? FALL) : land, high?.settle ?? 0) + 0.1);
      if (!dirty && !moving && now - last < 32) return; // 멈춰 있을 때는 초당 30번이면 충분
      if (!dirty && calm.matches && !moving && stamp === STUDIO.stamp) return;
      stamp = STUDIO.stamp;
      if (!gl && !boot()) {
        dead = true;
        return;
      }
      const gap = Math.min(Math.max(now - last, 0), 100);
      // 등장하는 동안은 거꾸로 세어, 홈에 도착하는 순간 늘 같은 연기 모양이 되게 함. 그 뒤로는 계속 흐름
      const flow = values.sv / 100;
      if (fel < 0 && t < HOME_AT) drift = HOME_SMOKE - (HOME_AT - t) * flow;
      else if (fel < 0 && (was.fel >= 0 || t < was.t - 0.3)) drift = HOME_SMOKE;
      else drift += (gap / 1000) * flow * (1 + 2.2 * (n?.flow?.(fel) ?? 0));
      was = { t, fel };
      if (fade < 1) {
        fade = calm.matches ? 1 : Math.min(1, fade + gap / TINT_TIME);
        const ease = smooth(fade);
        team = goal.map((v, i) => mix(from[i], v, ease));
        owed = 3; // 트로피는 한 장면 늦게 색을 읽으므로 끝난 뒤에도 몇 번 더
      }
      last = now;
      dirty = false;
      const near =
        fel < 0 ? 1 + (ratio - 1) * (intro ? mix(intro.z ?? 0.15, 0.5, smooth((t - 1.9) / 0.7)) : 0.5) : ratio;
      paint({
        n,
        v: { ...v, ...warm },
        team: tint,
        e: c,
        j: at && [crownY(fel), ratio, at.y - 634 * at.k, (crownY(fel) - at.y) / at.k + 752],
        y: at ? at.y : mix(752, 764, h),
        k: at ? at.k : Math.max(0.2, near),
        drift: calm.matches ? HOME_SMOKE : drift,
        t: (now / 1000) % 3600,
        i: n ? 1 : smooth(e / 1.7),
        h,
        a: 1 - 0.38 * Math.sin(Math.PI * h) + 0.14 * h, // 떨어지는 동안 살짝 가라앉았다가 단상에서 다시 밝아짐
      });
    },
  };
}
