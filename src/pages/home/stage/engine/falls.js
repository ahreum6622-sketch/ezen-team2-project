// 홈에서 하이라이트로 내려갈 때의 빛 30가지 + 9번에서 이어 만든 31번.
//   출발(홈의 빛)과 도착(하이라이트의 빛)은 모두 저장본과 같고, 내려가는 동안(FALL초까지)만 다르게 그립니다.
//   k(t): 빛의 세기(왕관에 닿는 빛도 따라감) · v(t, V): 조절 값을 잠깐 바꿈 · place(t): 빛의 자리 { k 크기, y 바닥 자리, h 하이라이트로 바뀐 정도 }
//   draw · warp: 셰이더 조각. intros.js와 같은 이름에 더해
//     S 화면 좌표(가운데 0, 위에서 아래로 px) · uJ (왕관 끝 y, 트로피 배율, 빛 시작점 y, 왕관 끝의 P 좌표)
import { S, keys, mix } from './intros.js';

export const FALL = 3; // 이 시간이 지나면 평소의 빛
export const LAND = 1.9; // 트로피가 단상에 닿는 때(초)

// 화면에서 잰 트로피의 움직임
export const crownY = keys(
  [0, 292],
  [0.25, 436],
  [0.5, 536],
  [0.75, 550],
  [1, 527],
  [1.25, 508],
  [1.5, 497],
  [1.9, 493],
);
const size = keys(
  [0, 1],
  [0.25, 0.958],
  [0.5, 0.89],
  [0.75, 0.804],
  [1, 0.718],
  [1.25, 0.627],
  [1.5, 0.549],
  [1.75, 0.491],
  [2, 0.4728],
);
const HOME = { k: 1, y: 752, h: 0 },
  STAND = { k: 0.4728, y: 764, h: 1 };
// 지금 방식: 빛 전체가 트로피와 같은 배율로 작아지며 내려감
export const along = (t) => {
  const h = S(0, LAND, t);
  return { k: size(Math.max(0, t)), y: mix(752, 764, h), h };
};
const cut = (at) => (t) => (t < at ? HOME : STAND); // 어두운 사이에 자리를 옮김
const between = (a, b) => (t) => {
  const u = S(a, b, t);
  return { k: mix(1, STAND.k, u), y: mix(752, 764, u), h: u };
};
const win = (a, b, c, d) => (t) => S(a, b, t) * (1 - S(c, d, t));
const one = () => 1;
const unit = (x) => Math.max(0, Math.min(1, x));

// 31번의 속도(배). 막대로 바꿈 · line 한 줄이 줄어드는 속도, light 카드에서 새 빛이 켜지는 속도
// stop: 줄이 사라질 때 위 끝이 왕관에서 얼마나 위인지(px) · gap: 줄의 아래 끝과 왕관 사이의 거리(px). 둘 다 ends.js의 21번에서 씀
// up · low: 줄이 모여 사라지는 점이 왕관 테두리에서 얼마나 위인지(px, 22번 · 23번) · lift: 줄이 얼마나 사라졌을 때 아래 끝이 떨어지기 시작하는지(%)
// tail: 카드가 덮기 전까지 남아 있는 줄의 길이(px, 24번) · spot, off: 25번의 점 높이(px)와 아래 끝이 떨어지는 때(%)
// 저장본 6: 25번, spot 40 · off 20 · line 1.4 · light 1
export const DIVE = {
  line: 1.4,
  light: 1,
  stop: 145,
  gap: 60,
  up: 120,
  low: 60,
  lift: 40,
  tail: 170,
  spot: 40,
  off: 20,
  melt: 1.5, // 줄이 연기로 풀리는 속도(배, tails.js). 1 = 0.74초, 1.5 = 0.49초
};
export const DIVE_MELT = { min: 0.5, max: 4, step: 0.1 };
export const DIVE_STOP = { min: 0, max: 300, step: 5 };
export const DIVE_GAP = { min: 0, max: 200, step: 5 };
export const DIVE_SPOT = { min: 20, max: 260, step: 5 };
export const DIVE_TAIL = { min: 40, max: 280, step: 10 };
export const DIVE_LIFT = { min: 0, max: 80, step: 5 };
export const DIVE_PACE = { min: 0.5, max: 3, step: 0.1 };
const cardY = keys([1.4, 680], [1.49, 592], [1.6, 520], [1.71, 481], [1.8, 456], [1.9, 446], [2.6, 446]); // 화면에서 잰 큰 카드의 아래 끝
export const LINE = 0.55; // 줄이 사라지기 시작하는 때(초)
export const SWAP = 1.42; // 큰 카드가 화면을 가린 사이에 빛의 자리를 옮김
const CARD = 1.5; // 카드 아래에서 새 빛이 나오기 시작하는 때(초). 카드가 왕관을 지나 올라간 순간
// 카드에서 새 빛이 나오는 부분의 셰이더 (31번과 ends.js가 함께 씀)
export const CARD_DRAW = `else{float dn=ss(.72,1.,uX.z),on=ss(0.,.35,uX.z),fr=mix(1.-ss(uX.y-170.,uX.y,sc.y),1.,dn);L*=on*fr*mix(ss(uX.x-8.,uX.x+22.,sc.y),1.,dn);A*=ss(0.,.7,uX.z)*fr;
 float W=26.+120.*ss(0.,.6,uX.z),y0=sc.y-uX.x;L+=uCB*ss(0.,.16,uX.z)*(1.-ss(.3,.95,uX.z))*(.55+.5*sm)*exp(-pow(S.x/W,2.))*(.8*exp(-pow(y0/26.,2.))+.3*exp(-abs(y0)/60.))*ss(-14.,6.,y0);}`;
const shrunk = (t) => unit(((t - LINE) * DIVE.line) / 0.42);
const opened = (t) => unit(((t - CARD) * DIVE.light) / 0.95);

export const FALL_GROUPS = [
  '함께 내려감',
  '꺼졌다 켜짐',
  '모양이 바뀜',
  '연기와 함께',
  '속도감',
  '하이라이트로 이어짐',
];

export const FALLS = [
  // ── 함께 내려감
  {
    name: '꼭 붙어 따라감',
    note: '빛이 왕관 바로 위에 붙어 트로피와 한 몸처럼 내려갑니다.',
    at: 0.5,
    place: (t) => {
      const b = along(t),
        src = mix(crownY(t) - 174, 464, S(0.9, LAND, t));
      return { ...b, y: src + 634 * b.k };
    },
    draw: ``,
  },
  {
    name: '길게 늘어나는 빛',
    note: '빛은 위에 머물고, 빛줄기가 트로피를 따라 길게 늘어납니다.',
    at: 0.75,
    place: between(0.95, 1.95),
    v: (t, V) => {
      const w = win(0.05, 0.5, 1.3, 2.1)(t);
      return { bl: mix(V.bl, 190, w), beam: mix(V.beam, 150, w), sb: mix(V.sb, 70, w), sd: V.sd * (1 - w) };
    },
    draw: `float w0=ss(.05,.45,T)*(1.-ss(1.2,1.9,T));L+=uCB*ray(S,vec2(0.,uJ.z-18.),0.,.5)*(.45+.55*sm)*w0*.75*(1.-ss(uJ.x-10.,uJ.x+190.,sc.y));`,
  },
  {
    name: '한 박자 늦게',
    note: '트로피가 먼저 떨어지고, 빛이 뒤늦게 따라가 내려앉습니다.',
    at: 0.75,
    place: (t) => along(mix(Math.max(0, t - 0.55), t, S(1.7, 2.6, t))),
    draw: ``,
  },
  {
    name: '먼저 가서 기다림',
    note: '빛이 먼저 내려가 자리를 비추고, 트로피가 그 빛 속으로 들어옵니다.',
    at: 0.5,
    place: (t) => along(2 * S(-0.15, 0.85, t) * (t < 0.001 ? 0 : S(0, 0.2, t))),
    draw: `float w0=ss(.25,.7,T)*(1.-ss(1.2,2.1,T));L+=uCB*(.3+.7*sm)*soft(S,vec2(0.,600.),170.,190.)*.42*w0;`,
  },
  {
    name: '빛 꼬리',
    note: '떨어지는 트로피 뒤로 빛의 꼬리가 길게 남습니다.',
    at: 0.5,
    k: keys([0, 1], [0.4, 0.5], [1.1, 0.5], [1.9, 1]),
    draw: `L*=uK;A*=mix(.7,1.,uK);float e0=ss(.02,.28,T)*(1.-ss(.75,1.5,T)),up=uJ.x-sc.y,wd=20.+.13*max(up,0.);
 float n=n2(vec2(S.x*.1,sc.y*.006+T*4.)),n3=n2(vec2(S.x*.28+5.,sc.y*.01+T*7.));
 L+=uCB*e0*exp(-S.x*S.x/(wd*wd*2.))*ss(-60.,30.,up)*(1.-ss(120.,470.,up))*(.35+1.1*pow(n*.65+n3*.45,1.6))*.95;`,
  },
  // ── 꺼졌다 켜짐
  {
    name: '어둠 속으로, 착지하며 켜짐',
    note: '빛이 꺼진 채 떨어지다가 단상에 닿을 때 다시 밝아집니다.',
    at: 1.75,
    k: keys([0, 1], [0.5, 0], [1.4, 0], [1.95, 1.12], [2.4, 1]),
    place: cut(0.8),
    draw: `L*=uK;A*=uK;`,
  },
  {
    name: '착지에 탁',
    note: '희미한 빛으로 떨어지다가, 닿는 순간 한 번에 켜지며 연기가 튑니다.',
    at: 1.85,
    k: keys([0, 1], [0.45, 0.16], [1.7, 0.16], [1.77, 1.9], [2.1, 1.25], [2.6, 1]),
    draw: `L*=uK;A*=mix(.35,1.,min(uK,1.));float u=max(T-1.72,0.),R=60.+430.*(1.-exp(-u*2.6)),q0=length((S-vec2(0.,700.))*vec2(1.,1.7));
 L+=uCB*(.25+1.1*sm)*exp(-pow((q0-R)/(30.+R*.24),2.))*1.05*exp(-u*2.9)*step(1.72,T);`,
  },
  {
    name: '위로 걷히고 아래에서 켜짐',
    note: '홈의 빛은 위로 걷히고, 단상 위에서 새 빛이 피어납니다.',
    at: 0.25,
    k: keys([0, 1], [0.6, 0.2], [1, 0.1], [1.8, 1]),
    place: cut(0.78),
    draw: `if(T<.78){float g=1.-ss(-60.,130.,Y-mix(880.,-70.,ss(0.,.7,T)));L*=g;A*=g;}
 else{float d0=length(P-vec2(0.,126.)),R=40.+950.*pow(clamp((T-.95)/1.35,0.,1.),1.8),g=mix(exp(-d0*d0/(R*R)),1.,ss(1.9,2.4,T))*ss(.95,1.7,T);L*=g;A*=g;}`,
  },
  {
    name: '실처럼 좁아졌다 넓어짐',
    note: '빛이 가는 실로 모여 따라 내려가고, 단상에서 다시 넓어집니다.',
    at: 0.75,
    k: keys([0, 1], [0.5, 0.45], [1.2, 0.45], [2, 1]),
    v: (t, V) => {
      const w = win(0, 0.5, 1.15, 2.15)(t);
      return {
        bw: V.bw * mix(1, 0.05, w),
        cw: V.cw * mix(1, 0.07, w),
        cl: mix(V.cl, 170, w),
        core: mix(V.core, 60, w),
      };
    },
    draw: `float w0=ss(.1,.5,T)*(1.-ss(1.15,1.8,T));A*=mix(1.,.3,w0);
 L+=uCB*w0*ss(uJ.z-40.,uJ.z+40.,sc.y)*(1.-ss(uJ.x-4.,uJ.x+30.,sc.y))*(1.05*exp(-abs(S.x)/1.5)+.24*exp(-abs(S.x)/12.));`,
  },
  {
    name: '숨을 고르듯',
    note: '내려가는 동안 살짝 어두워졌다가 도착하며 돌아옵니다. 가장 차분합니다.',
    at: 0.75,
    k: keys([0, 1], [0.75, 0.55], [2.1, 1]),
    draw: `L*=uK;A*=uK;`,
  },
  // ── 모양이 바뀜
  {
    name: '둥근 빛으로',
    note: '빛줄기가 둥근 빛으로 바뀌어 트로피를 감싸며 내려갑니다.',
    at: 0.6,
    k: keys([0, 1], [0.4, 0.22], [1.2, 0.25], [2, 1]),
    draw: `L*=uK;A*=mix(.5,1.,uK);float w0=ss(.05,.45,T)*(1.-ss(1.1,2.,T));vec2 c=S-vec2(0.,uJ.x-46.);float d0=length(c),R=128.*mix(1.,.62,ss(.7,1.7,T));
 L+=uCB*w0*(.55+.45*sm)*(.62*exp(-pow(d0/R,2.)*1.5)+.2*exp(-d0/(R*.95)));`,
  },
  {
    name: '빛의 줄',
    note: '가는 빛의 줄에 매달린 것처럼 트로피가 내려갑니다.',
    at: 0.75,
    k: keys([0, 1], [0.35, 0.3], [1.3, 0.3], [2, 1]),
    draw: `L*=uK;A*=mix(.45,1.,uK);float w0=ss(.05,.3,T)*(1.-ss(1.5,1.95,T)),tp=mix(70.,455.,ss(1.05,1.8,T));
 float m0=ss(tp-10.,tp+70.,sc.y)*(1.-ss(uJ.x+2.,uJ.x+26.,sc.y));
 L+=uCB*w0*m0*(1.15*exp(-abs(S.x)/1.2)+.2*exp(-abs(S.x)/9.))+uCB*w0*.8*exp(-length((S-vec2(0.,uJ.x))*vec2(1.,1.4))/16.);`,
  },
  {
    name: '넓게 퍼졌다 모임',
    note: '빛이 화면 위쪽 가득 퍼졌다가 단상으로 모입니다.',
    at: 0.75,
    k: keys([0, 1], [0.7, 0.72], [2.1, 1]),
    v: (t, V) => {
      const w = win(0, 0.65, 1, 2.2)(t);
      return {
        bw: mix(V.bw, 560, w),
        cw: mix(V.cw, 900, w),
        cl: mix(V.cl, 260, w),
        cs: mix(V.cs, 100, w),
        bd: mix(V.bd, 100, w),
        core: mix(V.core, 62, w),
        beam: mix(V.beam, 110, w),
      };
    },
    draw: `A*=mix(1.,1.7,ss(0.,.65,T)*(1.-ss(1.,2.2,T)));`,
  },
  {
    name: '빛 커튼',
    note: '여러 가닥의 빛이 위로 흐르며 속도를 보여 줍니다.',
    at: 0.6,
    k: keys([0, 1], [0.6, 0.7], [2, 1]),
    draw: `float w0=ss(.02,.35,T)*(1.-ss(1.05,1.95,T)),n=n2(vec2(S.x*.11,sc.y*.0045+T*3.2)),n3=n2(vec2(S.x*.32+9.,sc.y*.008+T*5.)),st=pow(n*.7+n3*.45,3.)*2.6;
 L*=mix(1.,.3+st,w0);A*=mix(1.,.5,w0);
 L+=uCB*st*exp(-S.x*S.x/16000.)*.5*w0*(1.-ss(uJ.x-30.,uJ.x+170.,sc.y));`,
  },
  {
    name: '둘로 갈라졌다 모임',
    note: '빛이 양쪽으로 갈라져 트로피를 비추다가 단상에서 하나가 됩니다.',
    at: 0.75,
    draw: `float w0=ss(.05,.4,T)*(1.-ss(1.5,2.1,T)),X=mix(8.,185.,ss(.05,.75,T))*(1.-ss(1.05,2.,T)),y0=mix(96.,452.,ss(1.05,1.95,T)),a0=atan(X,max(uJ.x-y0,60.)+30.);
 float two=(ray(S,vec2(-X,y0),-a0,.55)+ray(S,vec2(X,y0),a0,.55))*(.42+.75*sm);
 L=mix(L,uCB*two*.85,w0);A*=mix(1.,.8,w0);`,
  },
  // ── 연기와 함께
  {
    name: '연기를 가르며',
    note: '트로피가 연기를 가르고 지나간 자리가 양옆으로 벌어집니다.',
    at: 0.6,
    k: keys([0, 1], [0.6, 0.62], [2, 1]),
    draw: `L*=uK;float e0=ss(.03,.35,T)*(1.-ss(.9,1.8,T)),up=max(uJ.x+30.-sc.y,0.),x0=abs(S.x),w1=34.+.3*up;
 float n=fbm(vec2(S.x*.017+.004*sc.y,sc.y*.0085+T*2.2)+s*1.3);
 A*=1.-.8*e0*(1.-ss(w1*.5,w1*1.2,x0))*ss(0.,50.,up);
 L+=uCS*e0*ss(0.,40.,up)*(1.-ss(230.,470.,up))*exp(-pow((x0-w1)/(20.+.13*up),2.))*(.08+2.1*pow(n,2.2));`,
  },
  {
    name: '연기가 위로 흐름',
    note: '연기가 빠르게 위로 흘러 떨어지는 속도가 느껴집니다.',
    at: 0.6,
    flow: win(0, 0.3, 0.9, 2),
    draw: `float w0=ss(0.,.35,T)*(1.-ss(1.1,2.1,T));float g=1.7*pow(fbm(vec2(S.x*.014,sc.y*.0042+T*1.9)+vec2(s2*1.5,s*.8)),2.5);L*=mix(1.,.45+.8*g,w0);A*=mix(1.,.5,w0);L+=uCS*g*w0*1.2*(1.-ss(620.,780.,sc.y));`,
  },
  {
    name: '연기 속에 잠김',
    note: '짙은 연기에 잠겼다가 단상에서 걷히며 나타납니다.',
    at: 0.75,
    k: keys([0, 1], [0.6, 0.3], [1.3, 0.35], [2.2, 1]),
    draw: `float w0=ss(0.,.6,T)*(1.-ss(1.2,2.4,T));L*=uK;
 A+=uCS*(.08+.66*pow(s2,1.4)+.2*sm)*.72*w0*ss(40.,190.,sc.y)*(1.-ss(690.,800.,sc.y));
 L+=uCB*w0*(.2+.8*sm)*soft(S,vec2(0.,uJ.x-120.),150.,150.)*.35;`,
  },
  {
    name: '착지하며 연기가 퍼짐',
    note: '단상에 닿는 순간 바닥의 연기가 옆으로 퍼집니다.',
    at: 2.0,
    k: keys([0, 1], [0.6, 0.5], [1.6, 0.6], [2, 1.1], [2.6, 1]),
    draw: `L*=uK;A*=uK;float u=max(T-1.68,0.),R=50.+400.*(1.-exp(-u*2.)),q0=length((S-vec2(0.,716.))*vec2(1.,2.5));
 L+=uCS*(.2+1.35*sm)*exp(-pow((q0-R)/(44.+R*.26),2.))*1.9*exp(-u*2.1)*ss(1.68,1.78,T);`,
  },
  {
    name: '소용돌이를 타고',
    note: '연기가 트로피를 휘감으며 함께 내려갑니다.',
    at: 0.75,
    warp: `{vec2 o0=P-vec2(0.,uJ.w-70.);float an=4.6*ss(0.,.7,T)*(1.-ss(1.,2.3,T))*exp(-length(o0)/230.);Q+=mat2(cos(an),sin(an),-sin(an),cos(an))*o0-o0;}`,
    draw: `float w0=ss(0.,.55,T)*(1.-ss(1.1,2.2,T)),d0=length(P-vec2(0.,uJ.w-70.));L*=mix(1.,.2+1.1*sm,w0);A*=mix(1.,1.9,w0);L+=uCB*sm*exp(-d0/140.)*.62*w0;`,
  },
  // ── 속도감
  {
    name: '스쳐 가는 빛 선',
    note: '가는 빛 선들이 양옆으로 스쳐 올라갑니다.',
    at: 0.5,
    k: keys([0, 1], [0.4, 0.6], [2, 1]),
    draw: `L*=uK;float e0=ss(.03,.25,T)*(1.-ss(.8,1.5,T));
 for(int i=0;i<2;i++){float z0=i==0?15.:23.,id=floor(S.x/z0+float(i)*7.),r1=h2(vec2(id,2.+float(i))),r2=h2(vec2(id,8.)),fx=(fract(S.x/z0+float(i)*7.)-.5)*z0;
  float ph=fract(sc.y/(330.+260.*r1)+T*(1.5+1.3*r2)+r2),seg=ss(0.,.05,ph)*(1.-ss(.05,.42,ph));
  L+=uCB*e0*step(.42,r1)*seg*exp(-fx*fx/(i==0?1.1:2.4))*(i==0?.75:.4)*ss(30.,120.,abs(S.x))*(1.-.4*ss(150.,195.,abs(S.x)));}`,
  },
  {
    name: '층층이 지나는 조명',
    note: '무대의 조명 층을 지나듯 가로 빛이 차례로 올라갑니다.',
    at: 0.5,
    k: keys([0, 1], [0.35, 0.35], [1.2, 0.4], [2, 1]),
    draw: `L*=uK;A*=mix(.6,1.,uK);float e0=ss(.02,.2,T)*(1.-ss(.85,1.35,T));
 for(int i=0;i<4;i++){float y0=900.+250.*float(i)-1250.*T+180.*T*T,d0=sc.y-y0;
  L+=uCB*e0*exp(-S.x*S.x/34000.)*(.5*exp(-d0*d0/40.)+.3*exp(-abs(d0)/20.)+.1*(.3+sm)*exp(-abs(d0)/60.))*ss(70.,190.,y0);}`,
  },
  {
    name: '위로 흐르는 별빛',
    note: '작은 빛 입자들이 위로 흘러 지나갑니다.',
    at: 0.5,
    k: keys([0, 1], [0.4, 0.55], [2, 1]),
    draw: `L*=uK;float e0=ss(.02,.25,T)*(1.-ss(.95,1.7,T));
 for(int i=0;i<40;i++){float j=float(i),r1=h2(vec2(j,1.7)),r2=h2(vec2(j,5.3)),r3=h2(vec2(j,9.1)),y0=850.-mod(r2*850.+T*(330.+420.*r3),850.);
  vec2 c=S-vec2((r1-.5)*380.,y0);float z0=.6+r3;L+=uCB*e0*(1.5*exp(-c.x*c.x/(1.5*z0)-c.y*c.y/(70.*z0))+.14*exp(-length(c*vec2(1.,.55))/(9.*z0)));}`,
  },
  {
    name: '빛의 고리를 지나',
    note: '빛의 고리들이 아래에서 올라와 트로피를 지나갑니다.',
    at: 0.6,
    k: keys([0, 1], [0.35, 0.4], [1.3, 0.45], [2, 1]),
    draw: `L*=uK;A*=mix(.6,1.,uK);float e0=ss(.02,.25,T)*(1.-ss(1.,1.5,T));
 for(int i=0;i<4;i++){float y0=880.+210.*float(i)-900.*T,q0=length((S-vec2(0.,y0))*vec2(1.,3.6))-150.;
  L+=uCB*e0*(.35+.8*sm)*(.5*exp(-q0*q0/70.)+.36*exp(-abs(q0)/20.))*ss(90.,230.,y0);}`,
  },
  {
    name: '아래에서 마중',
    note: '단상 쪽에서 빛이 차올라 내려오는 트로피를 맞이합니다.',
    at: 1.0,
    k: keys([0, 1], [0.6, 0.4], [1.3, 0.5], [2.1, 1]),
    draw: `L*=uK;A*=mix(.6,1.,uK);float w0=ss(.12,.85,T)*(1.-ss(1.35,2.3,T));
 L+=uCB*w0*(.3+.85*sm)*(.62*soft(S,vec2(0.,790.),260.,330.)+.5*exp(-pow(S.x/(46.+.3*max(790.-sc.y,0.)),2.))*ss(300.,760.,sc.y)*.7);`,
  },
  // ── 하이라이트로 이어짐
  {
    name: '카드 아래로 번짐',
    note: '카드가 올라올 때 빛이 카드 아래를 따라 옆으로 번집니다.',
    at: 1.75,
    k: keys([0, 1], [0.7, 0.6], [1.5, 0.8], [2.1, 1]),
    draw: `L*=uK;float w0=ss(1.05,1.6,T)*(1.-ss(1.9,2.9,T)),W=30.+210.*ss(1.05,2.1,T);
 L+=uCB*w0*(.35+.75*sm)*exp(-pow(S.x/W,2.)*1.3)*(.85*exp(-pow((sc.y-478.)/30.,2.))+.32*exp(-abs(sc.y-478.)/62.));`,
  },
  {
    name: '비켜났다가 돌아옴',
    note: '홈의 빛이 옆으로 비켜나고, 반대편에서 새 빛이 돌아와 비춥니다.',
    at: 0.3,
    k: keys([0, 1], [0.35, 0.85], [0.72, 0], [0.95, 0], [1.45, 0.9], [2.1, 1]),
    place: cut(0.84),
    v: (t, V) => ({
      rot: V.rot + (t < 0.84 ? keys([0, 0], [0.8, -66])(t) : keys([0.84, 66], [1.75, -5], [2.4, 0])(t)),
    }),
    draw: `L*=uK;A*=mix(uK,1.,ss(1.6,2.3,T));`,
  },
  {
    name: '다섯 줄기로 펼쳐짐',
    note: '빛이 다섯 줄기로 펼쳐졌다가 단상에서 하나로 모입니다. PENTA의 다섯입니다.',
    at: 0.75,
    draw: `float op=ss(.02,.6,T)*(1.-ss(1.15,2.,T)),w0=ss(.02,.4,T)*(1.-ss(1.55,2.15,T)),y0=mix(98.,452.,ss(1.05,1.95,T)),sum=0.;
 for(int i=0;i<5;i++){float j=float(i)-2.;sum+=ray(S,vec2(j*5.*op,y0),-j*.3*op,mix(.6,.26,op))*mix(1.,.8,abs(j)*.5);}
 L=mix(L,uCB*(sum*(.4+.75*sm)*.72+.75*exp(-length((S-vec2(0.,y0+12.))*vec2(1.,.8))/17.)),w0);A*=mix(1.,.75,w0);`,
  },
  {
    name: '빛 한 방울이 먼저',
    note: '빛 한 방울이 먼저 떨어지고, 닿은 자리에서 새 빛이 피어납니다.',
    at: 0.5,
    k: keys([0, 1], [0.35, 0.12], [0.8, 0], [1.1, 0.1], [2, 1]),
    place: cut(0.86),
    draw: `float u=clamp((T-.06)/.68,0.,1.),D=mix(126.,712.,u*u),live=ss(.02,.12,T)*(1.-ss(.72,.8,T));vec2 c=S-vec2(0.,D);
 if(T<.86){L*=uK;A*=uK;}else{float d0=length(P-vec2(0.,126.)),R=40.+950.*pow(clamp((T-1.05)/1.35,0.,1.),1.8),g=mix(exp(-d0*d0/(R*R)),1.,ss(2.,2.5,T))*uK;L*=g;A*=g;}
 L+=uCB*live*(1.6*exp(-length(c*vec2(1.,.55))/7.)+.45*exp(-length(c)/36.)+.75*exp(-abs(S.x)/2.)*ss(-190.*u-30.,0.,c.y)*step(c.y,0.));
 float h0=max(T-.74,0.),R2=20.+330.*(1.-exp(-h0*2.4)),q0=length((S-vec2(0.,716.))*vec2(1.,2.7));
 L+=uCB*step(.74,T)*((.25+sm)*exp(-pow((q0-R2)/(18.+R2*.2),2.))*1.3*exp(-h0*2.6)+.4*(.4+.6*sm)*exp(-q0/120.)*(1.-ss(1.3,2.2,T)));`,
  },
  {
    name: '시작 때처럼 은은하게',
    note: '홈의 빛이 조용히 옅어지고, 단상 위 빛 자리에서 시작 때처럼 은은하게 번집니다.',
    at: 1.75,
    k: keys([0, 1], [0.7, 0], [0.95, 0], [2.5, 1]),
    place: cut(0.84),
    v: (t, V) => {
      if (t < 0.84) return {};
      const g = S(1.2, 2.7, t);
      return { cs: mix(45, V.cs, g), cb: mix(80, V.cb, g), cw: mix(120, V.cw, g), cl: mix(60, V.cl, g) };
    },
    draw: `if(T<.84){L*=uK;A*=uK;}else{vec2 c0=P-vec2(0.,126.);float u=clamp((T-.95)/1.65,0.,1.),R=34.+820.*pow(u,2.3),d0=length(c0*vec2(1.,c0.y>0.?.72:1.));
 float g0=mix(exp(-d0*d0/(R*R)),1.,ss(2.1,2.7,T)),q0=1.-ss(1.4,2.5,T),R1=30.+46.*u;L*=uK*g0;A*=uK*g0;
 L+=uCB*uK*q0*(.42*exp(-d0*d0/(R1*R1*1.5))+.5*(.6+.4*sm)*exp(-d0/(R1*1.9)));}`,
  },
  // ── 9번에서 이어 만든 것
  {
    name: '한 줄이 되었다가, 카드에서 새로',
    note: '빛이 한 줄로 모여 트로피 쪽으로 빠르게 줄어들고, 큰 카드 아래에서 하이라이트 빛이 새로 나옵니다.',
    at: 0.75,
    end: 4,
    k: (t) => {
      if (t < SWAP)
        return mix(keys([0, 1], [0.5, 0.45])(t) + 0.3 * shrunk(t) ** 2, 0.12, S(0, 0.3, t - LINE - 0.42 / DIVE.line));
      return mix(0.12, 1, S(0, 0.8, opened(t)));
    },
    place: (t) => (t < SWAP ? along(t) : { ...STAND, y: cardY(t) + 18 + 634 * STAND.k }),
    v: (t, V) => {
      const w = t < SWAP ? S(0, 0.5, t) : 0.62 * (1 - S(0.1, 0.95, opened(t)));
      return {
        bw: V.bw * mix(1, 0.05, w),
        cw: V.cw * mix(1, 0.07, w),
        cl: mix(V.cl, 170, t < SWAP ? w : 0),
        core: mix(V.core, 60, t < SWAP ? w : 0),
      };
    },
    // uX: 줄 [위 끝 y, 위 끝이 풀리는 길이, 세기, 0] · 새 빛 [카드 아래 끝 y, 빛이 내려온 y, 켜진 정도, 1]
    x: (t) => {
      if (t >= SWAP) return [cardY(t), cardY(t) - 20 + 560 * S(0, 0.9, opened(t)), opened(t), 1];
      const b = along(t),
        u = shrunk(t);
      return [mix(b.y - 634 * b.k, crownY(t) + 34, u * u), mix(40, 16, u), S(0.1, 0.5, t) * (1 - S(0.9, 1, u)), 0];
    },
    draw: `if(uX.w<.5){float m0=ss(uX.x-uX.y,uX.x+uX.y,sc.y);L*=mix(1.,m0,ss(.45,.6,T))*mix(1.,uX.z,ss(.5,.6,T));A*=mix(1.,.3,ss(.1,.5,T))*(1.-ss(.95,1.32,T));
 L+=uCB*uX.z*m0*(1.-ss(uJ.x-4.,uJ.x+30.,sc.y))*(1.05*exp(-abs(S.x)/1.5)+.24*exp(-abs(S.x)/12.));}
${CARD_DRAW}`,
  },
].map((n, i) => ({
  no: i + 1,
  id: 'f' + (i + 1),
  g: Math.floor(i / 5),
  k: one,
  v: () => ({}),
  place: along,
  warp: '',
  ...n,
}));

export const FALL_HEAD = `uniform vec4 uJ,uX;uniform vec2 uZ;
#define S vec2(sc.x-uV.x,sc.y)
float wz(vec2 p){vec2 q=vec2(fbm(p),fbm(p+vec2(5.2,1.3)));return smoothstep(.27,.73,fbm(p+1.7*q));} // 휘감기는 연기 결 0~1
float ln(float q,float w){return 1.05*exp(-abs(q)/(1.5*w))+.24*exp(-abs(q)/(12.*w));} // 한 줄 빛
`;
