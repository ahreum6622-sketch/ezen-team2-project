// 한 줄이 된 빛이 사라지는 방식 20가지 + 1번과 16번을 섞은 21번. falls.js의 31번에서 줄이 사라지는 구간만 바꿉니다.
//   한 줄로 모이는 처음(0~0.55초)과 카드에서 나오는 새 빛(1.5초~)은 31번과 같음
//   d: 사라지는 데 걸리는 시간(초, 속도 1배일 때) · hit: 왕관이 빛을 받아 밝아지는 정도
//   draw에서 쓰는 이름
//     u 사라진 정도 0~1 · a 줄의 위 끝 y · c 왕관 끝 y · m0 원래 줄의 모양
//     바꿀 수 있는 것: m 남은 모양 · b 밝기 · w 굵기 · dx 옆으로 휜 거리 · X 더할 빛 · kp 둘레의 옅은 빛 · mg 줄의 번짐 (둘 다 -1이면 m을 따라감)
import { S, keys, mix } from './intros.js';
import { CARD_DRAW, DIVE, FALLS, LINE, SWAP, along, crownY } from './falls.js';

const base = FALLS[30];
const src = (t) => ((p) => p.y - 634 * p.k)(along(t));
const top = (t) => src(t < LINE ? t : LINE + 0.12 * (1 - Math.exp((LINE - t) / 0.12))); // 사라지는 동안 위 끝은 거의 멈춤
// 왕관까지 빠르게 줄어드는 줄 (지금 시안과 같은 움직임). p: 줄어든 정도
const shrink = `float h1=mix(a,c+34.,p*p),f1=mix(40.,16.,p);m=ss(h1-f1,h1+f1,y)*(1.-ss(c-4.,c+30.,y))*(1.-ss(.88,1.,p));`;
const AWAY = `b=0.;kp=m0*(1.-ss(0.,.28,u));`; // 줄이 옆으로 움직이면 둘레의 옅은 빛은 먼저 거둠

export const END_GROUPS = ['트로피로', '짧아지고 갈라짐', '흩어짐', '꺼짐'];

// 위아래 끝이 한 점으로 모이는 줄. uZ: [점의 높이, 아래 끝이 떨어지기 시작하는 때 0~1]
//   처음에는 왕관에 붙어 있고, 위 끝이 먼저 내려오다가 아래 끝도 떨어져 올라와 같은 순간에 점에 닿음
//   at: 점의 기준. 'c'면 왕관을 따라 움직이고, 숫자면 화면에 고정됨
const meet = (
  at,
) => `float pt=${at}+18.-uZ.x,e1=mix(pow(u,1.5),ss(0.,1.,u),.5),v1=ss(uZ.y,1.,u),h1=mix(a,pt,e1),b1=mix(c+13.,pt,v1),f1=mix(40.,7.,ss(0.,.95,u)),f2=mix(17.,7.,v1);
 m=ss(h1-f1,h1+f1,y)*(1.-ss(b1-f2,b1+f2,y));w=mix(1.,.3,ss(0.,.9,u));b=mix(1.,.8,u)*(1.-ss(.93,1.,u));mg=m*b*mix(1.,.6,u);`;

const MEET = meet('c');

const ENDS_RAW = [
  // ── 트로피로
  {
    name: '왕관에 스며들어 번짐',
    note: '줄이 왕관으로 들어가고, 왕관 둘레가 은은하게 한 번 밝아집니다.',
    d: 0.78,
    hit: 0.7,
    draw: `float p=min(u/.52,1.);${shrink}float d0=length((S-vec2(0.,c+8.))*vec2(.75,1.)),h=ss(.4,.56,u)*(1.-ss(.6,1.,u));
 X+=h*(.6*exp(-d0/20.)+.5*exp(-d0*d0/(3200.+15000.*u))*(.45+.75*sm));`,
  },
  {
    name: '도화선처럼 타들어 감',
    note: '밝은 불씨가 줄을 태우며 내려가 왕관에 닿습니다.',
    d: 0.6,
    hit: 0.5,
    draw: `float hy=mix(a-34.,c+12.,pow(u,1.35)),on=ss(0.,.07,u)*(1.-ss(.93,1.,u)),d0=length(S-vec2(0.,hy));m=m0*ss(hy-5.,hy+5.,y);
 X+=on*(1.5*exp(-d0/5.)+.42*exp(-d0/26.));
 for(int i=0;i<16;i++){float j=float(i),r1=h2(vec2(j,3.1)),r2=h2(vec2(j,7.7)),t0=(j+.4)/17.,g=u-t0;if(g>0.&&g<.34){
  vec2 q0=S-vec2((r1-.5)*300.*g,mix(a-34.,c+12.,pow(t0,1.35))-(60.+90.*r2)*g+620.*g*g);X+=(1.-g/.34)*(1.1*exp(-length(q0)/1.5)+.1*exp(-length(q0)/7.));}}`,
  },
  {
    name: '방울로 맺혀 떨어짐',
    note: '줄이 빛방울로 맺혔다가 아래부터 하나씩 왕관으로 떨어집니다.',
    d: 0.78,
    hit: 0.4,
    draw: `m=m0*(1.-ss(.05,.26,u));w=mix(1.,.5,ss(0.,.25,u));
 for(int i=0;i<6;i++){float j=float(i),y1=a+(j+.55)*(c-a)/6.,g=clamp((u-.2-.075*(5.-j))/.36,0.,1.),yb=mix(y1,c+20.,g*g);vec2 q0=(S-vec2(0.,yb))*vec2(1.,mix(.7,.36,g));
  float l0=length(q0);X+=ss(.03,.24,u)*(1.-ss(.84,1.,g))*(1.35*exp(-l0*l0/24.)+.34*exp(-l0/12.));}`,
  },
  {
    name: '뚝 끊겨 떨어짐',
    note: '줄이 네 토막으로 끊어져 아래부터 차례로 떨어집니다.',
    d: 0.7,
    hit: 0.3,
    draw: `b=0.;mg=0.;kp=m0*(1.-ss(0.,.28,u));float sg=(c-a+70.)/4.;
 for(int i=0;i<4;i++){float j=float(i),g=max(u-.1-.08*(3.-j),0.),ys=y-1050.*g*g,lo=a-40.+sg*j,hi=lo+sg,gp=5.*ss(0.,.14,u),r1=h2(vec2(j,4.3))-.5,k0=ss(0.,.2,u);
  float se=(i==0?1.:ss(lo+gp-2.,lo+gp+2.,ys))*(i==3?1.:1.-ss(hi-gp-2.,hi-gp+2.,ys)),sg2=(i==0?1.:ss(lo-9.,lo+26.*k0-8.9,ys))*(i==3?1.:1.-ss(hi-26.*k0+8.9,hi+9.,ys)),q0=x-r1*80.*g*(1.+(ys-lo)/sg);
  sg2=mix(se,sg2,k0);X+=ss(a-40.,a+40.,ys)*(1.-ss(c-4.,c+30.,y))*mix(1.,1.3,k0)*(se*1.05*exp(-abs(q0)/1.5)+sg2*.26*exp(-abs(q0)/12.));}X*=1.-ss(.9,1.,u);`,
  },
  {
    name: '빛의 고리로 퍼짐',
    note: '줄이 왕관에 닿는 순간 둥근 고리가 되어 옆으로 퍼집니다.',
    d: 0.8,
    hit: 0.5,
    draw: `float p=min(u/.46,1.);${shrink}float g=max(u-.4,0.),R=10.+185.*(1.-exp(-g*4.6)),q0=length((S-vec2(0.,c+34.))*vec2(1.,3.3))-R;
 X+=ss(.4,.47,u)*(1.-ss(.55,1.,u))*(.8*exp(-q0*q0/26.)+.36*exp(-abs(q0)/15.));`,
  },
  // ── 짧아지고 갈라짐
  {
    name: '위로 빨려 올라감',
    note: '줄이 트로피에서 떨어져 위로 빠르게 걷혀 올라갑니다.',
    d: 0.5,
    draw: `float h1=mix(c+60.,a-50.,pow(u,1.9));m=m0*(1.-ss(h1-22.,h1+22.,y));`,
  },
  {
    name: '가운데 한 점으로',
    note: '양 끝이 가운데로 모여 작은 점이 되었다가 꺼집니다.',
    d: 0.62,
    draw: `float p=min(u/.68,1.),my=(a+c)*.5,h1=((c-a)*.5+70.)*(1.-p*p);m=m0*(1.-ss(h1-16.,h1+4.,abs(y-my)))*(1.-ss(.9,1.,p));
 float d0=length(S-vec2(0.,my));X+=ss(.42,.68,u)*(1.-ss(.74,1.,u))*(1.5*exp(-d0/4.)+.4*exp(-d0/24.));`,
  },
  {
    name: '가운데부터 벌어짐',
    note: '줄의 가운데가 끊기고 위아래로 멀어지며 사라집니다.',
    d: 0.55,
    hit: 0.2,
    draw: `float g=((c-a)*.5+90.)*pow(u,1.6);m=m0*ss(g-20.,g,abs(y-(a+c)*.5));`,
  },
  {
    name: '두 줄로 갈라져 비켜남',
    note: '한 줄이 두 줄이 되어 트로피 양옆으로 비켜나며 옅어집니다.',
    d: 0.72,
    draw: `${AWAY}float g=112.*u*u*(1.6-.6*u);X+=m0*mix(.5,.78,ss(0.,.2,u))*(1.-ss(.42,1.,u))*(ln(x-g,1.)+ln(x+g,1.));`,
  },
  {
    name: '다섯 줄로 펼쳐짐',
    note: '왕관에서 다섯 줄이 부채처럼 펼쳐지며 사라집니다. PENTA의 다섯입니다.',
    d: 0.78,
    draw: `${AWAY}float g=ss(0.,.8,u);
 for(int i=0;i<5;i++){float an=(float(i)-2.)*.23*g;vec2 q0=S-vec2(0.,c+14.);float sd=q0.x*cos(an)+q0.y*sin(an),ys=c+14.-(q0.x*sin(an)-q0.y*cos(an));
  X+=ss(a-40.,a+40.,ys)*(1.-ss(c-4.,c+30.,ys))*ln(sd,1.)*mix(.2,.72,ss(0.,.25,u));}X*=1.-ss(.5,1.,u);`,
  },
  // ── 흩어짐
  {
    name: '연기로 풀림',
    note: '곧은 줄이 연기처럼 휘고 풀리면서 사라집니다.',
    d: 0.85,
    draw: `${AWAY}float g=u*u,o0=(fbm(vec2(y*.0065,T*.9+3.))-.5)*210.*g+(n2(vec2(y*.02,T*1.6+9.))-.5)*34.*g,o1=(fbm(vec2(y*.0075+4.,T*.8))-.5)*230.*g,w1=mix(1.,13.,g),st=.35+1.15*fbm(vec2(y*.018-T*2.2,x*.03));
 X+=m0*mix(1.,st,ss(0.,.35,u))*(1.-ss(.42,1.,u))*(ln(x-o0,w1)+.55*ss(.08,.45,u)*exp(-pow((x-o1)/(8.+34.*u),2.)))/(1.+1.1*u);`,
  },
  {
    name: '빛가루로 흩어짐',
    note: '줄이 고운 빛가루로 부서져 양옆으로 떠오릅니다.',
    d: 0.85,
    draw: `float n0=n2(vec2(y*.16,2.));m=mix(m0,m0*ss(u*2.2-.3,u*2.2,.05+n0),ss(0.,.06,u));mg=m0*(1.-ss(.06,.5,u));
 for(int i=0;i<46;i++){float j=float(i),r1=h2(vec2(j,1.3)),r2=h2(vec2(j,5.9)),r3=h2(vec2(j,8.7)),t0=.04+.34*r2,g=max(u-t0,0.);
  vec2 q0=S-vec2((r3-.5)*190.*pow(g,.75)+7.*sin(g*9.+j),a+r1*(c-a)-46.*g*(.3+r2));float l0=length(q0);
  X+=ss(0.,.05,g)*(1.-ss(.6+.2*r3,1.,u))*(.5+.75*r2)*(1.25*exp(-l0*l0/(2.2+2.*r3))+.15*exp(-l0/7.));}`,
  },
  {
    name: '바람에 흩날림',
    note: '위쪽부터 바람에 날리듯 옆으로 휘며 흩어집니다.',
    d: 0.8,
    draw: `${AWAY}float hy=a-70.+(c-a+240.)*u,g=max(hy-y,0.),wv=(n2(vec2(y*.012,T*1.5))-.5)*g*.22;
 for(int i=0;i<4;i++){float j=float(i),o0=g*g*(.0013+.0006*j)+wv+(n2(vec2(y*.014+j*5.,T*1.2))-.5)*g*.16;
  X+=m0*(i==0?mix(1.,.55,ss(0.,60.,g)):.4*ss(0.,60.,g))*exp(-g/120.)*mix(1.,.45+1.*n2(vec2(y*.05+j*3.,2.)),ss(0.,90.,g))*ln(x-o0,1.+g*.022);}X*=1.-ss(.85,1.,u);`,
  },
  {
    name: '별빛만 남음',
    note: '줄은 옅어지고 그 자리에 별빛 몇 개가 남아 하나씩 꺼집니다.',
    d: 0.85,
    draw: `b=1.-ss(0.,.42,u);
 for(int i=0;i<8;i++){float j=float(i),r1=h2(vec2(j,2.9)),r2=h2(vec2(j,6.1)),e0=.56+.42*h2(vec2(j,9.4));vec2 q0=abs(S-vec2((r1-.5)*26.,a+(j+.2+.6*r2)*(c-a)/8.));float z0=.85+.9*r2;
  X+=ss(.04,.3,u)*(1.-ss(e0-.16,e0,u))*z0*(1.3*exp(-length(q0)/2.)+.7*exp(-q0.x/.95-q0.y/(9.*z0))+.7*exp(-q0.y/.95-q0.x/(9.*z0))+.15*exp(-length(q0)/12.));}`,
  },
  {
    name: '물결치며 풀림',
    note: '줄이 실처럼 출렁이다가 힘을 잃고 사라집니다.',
    d: 0.82,
    draw: `${AWAY}float g=30.*ss(0.,.6,u)*ss(-10.,150.,c-y),ph=y*.03+u*10.,o0=g*sin(ph),sl=g*.03*cos(ph);X+=m0*(1.-ss(.45,1.,u))*ln((x-o0)/sqrt(1.+sl*sl),mix(1.,1.7,u));`,
  },
  // ── 꺼짐
  {
    name: '가늘어지며 사라짐',
    note: '줄이 점점 가늘어지며 조용히 사라집니다. 가장 차분합니다.',
    d: 0.65,
    draw: `w=mix(1.,.4,u);b=pow(1.-u,1.3);kp=m0*b*b;`,
  },
  {
    name: '깜빡이다 꺼짐',
    note: '오래된 조명처럼 두 번 깜빡인 뒤 꺼집니다.',
    d: 0.68,
    draw: `b=1.-.86*ss(.04,.12,u)*(1.-ss(.2,.28,u))-.92*ss(.42,.5,u)*(1.-ss(.6,.68,u))-.35*ss(.6,.68,u);b*=1.-ss(.8,.94,u);`,
  },
  {
    name: '위에서부터 차례로 꺼짐',
    note: '줄이 여덟 칸으로 나뉘어 위에서 아래로 한 칸씩 꺼집니다.',
    d: 0.72,
    hit: 0.3,
    draw: `float z0=clamp((y-a+30.)/(c-a+40.),0.,.999)*8.,id=floor(z0),f0=fract(z0),t0=.06+id*.108,hy=a-30.+(c-a+40.)*clamp((u-.06)/.864+.06,0.,1.);m=m0*mix(1.,ss(0.,.07,f0)*(1.-ss(.88,.95,f0)),ss(0.,.1,u));
 b=(1.+.7*ss(t0-.07,t0,u))*(1.-ss(t0,t0+.09,u));mg=m0*mix(1.,ss(hy-34.,hy+26.,y),ss(0.,.1,u));`,
  },
  {
    name: '점선으로 끊어짐',
    note: '줄이 점선이 되고, 점이 점점 작아지다 사라집니다.',
    d: 0.72,
    draw: `float f0=abs(fract((y-a)/30.)-.5)*2.,th=mix(1.3,0.,pow(u,.7));m=m0*(1.-ss(th-.16,th+.04,f0));b=1.-ss(.8,1.,u);w=mix(1.,1.25,u);mg=m0*b*min(th,1.);`,
  },
  {
    name: '넓게 번지며 사라짐',
    note: '줄이 옆으로 넓어져 옅은 빛의 막이 되었다가 사라집니다.',
    d: 0.8,
    draw: `${AWAY}float g=pow(u,1.4),w1=mix(1.,30.,g);X+=m0*(1.-ss(.35,1.,u))*mix(1.,.45+.85*sm,ss(0.,.4,u))*(1.05*exp(-abs(x)/(1.5*w1))+.24*exp(-abs(x)/(12.+40.*g)))/(1.+1.6*g);`,
  },
  // ── 1번과 16번을 섞은 것
  {
    name: '가늘어지며 왕관으로',
    note: '줄이 왕관 쪽으로 내려가 가까워지면서, 점점 가늘고 작아지다 사라집니다.',
    d: 0.54,
    hit: 0.2,
    // 위 끝이 왕관 위 st(px)에 올 때 꺼짐. ue: 그때의 u, fw: 옅어지는 구간
    draw: `float st=uZ.x,gp=uZ.y,gk=ss(0.,30.,gp),ue=pow(clamp((c-st-a)/(c+26.-a),.02,1.),1./1.7),fw=mix(.07,.2,ss(0.,110.,st)),f=1.-ss(ue-fw,min(ue+.05,1.),u);
 float h1=mix(a,c+26.,pow(u,1.7)),f1=mix(40.,14.,min(u/ue,1.));m=ss(h1-f1,h1+f1,y)*(1.-ss(mix(c-4.,c-gp-46.,gk),mix(c+30.,c-gp,gk),y));w=mix(1.,.28,ss(0.,ue,u));b=mix(1.,.7,min(u/ue,1.))*f;mg=m*b*mix(1.,.55,min(u/ue,1.));`,
  },
  // ── 줄어들다가 위아래가 한 점으로 모이는 것
  {
    name: '위쪽 점으로 모임',
    note: '트로피에 붙은 채 줄어들다가 아래쪽도 떨어져, 위쪽 점으로 모이며 사라집니다.',
    d: 0.6,
    ends: () => [DIVE.up, DIVE.lift / 100],
    draw: MEET,
  },
  {
    name: '아래쪽 점으로 모임',
    note: '트로피에 붙은 채 줄어들다가 아래쪽도 떨어져, 아래쪽 점으로 모이며 사라집니다.',
    d: 0.6,
    ends: () => [DIVE.low, DIVE.lift / 100],
    draw: MEET,
  },
  // ── 큰 카드가 올라오며 가리는 것
  {
    name: '카드 뒤로 사라짐',
    note: '줄이 트로피 쪽으로 줄어들며 남아 있다가, 올라오는 카드에 가려 사라집니다.',
    fixed: true, // 카드가 덮는 때(약 1.16~1.4초)에 맞춰 시간은 고정하고, 속도는 줄어드는 빠르기에만 씀
    ends: () => [DIVE.tail, DIVE.line],
    draw: `float g=clamp(u*.86*uZ.y/.7,0.,1.),h1=mix(a,c+18.-uZ.x,mix(pow(g,1.5),ss(0.,1.,g),.6)),f1=mix(40.,20.,g);
 m=ss(h1-f1,h1+f1,y)*(1.-ss(c-4.,c+30.,y));w=mix(1.,.5,g);b=mix(1.,.85,g);mg=m*b;`,
  },
  // ── 카드가 나오기 전에, 트로피를 따라가지 않고
  {
    name: '카드 전에, 제자리에서',
    note: '줄이 일찍 트로피에서 떨어져, 화면의 한 점에 멈춘 채 모이며 사라집니다. 카드가 나오기 전에 끝납니다.',
    d: 0.45,
    ends: () => [DIVE.spot, DIVE.off / 100],
    draw: meet('545.'), // 545 = 줄이 사라지는 동안 왕관 끝의 평균 높이
  },
];

// 줄이 사라지는 방식 하나를 lights.dive()에 넘길 모양으로. tails.js의 디테일 시안도 이걸로 만듦
//   sec: 사라지는 데 걸리는 시간(초)을 속도와 상관없이 고정 · glint(s): 왕관이 잠깐 밝아지는 정도 (s = 줄이 사라지기 시작한 뒤 초)
export const makeEnd = (n) => {
  const took = () => (n.sec ? n.sec / DIVE.melt : n.fixed ? 0.86 : Math.min(n.d / DIVE.line, 0.86)); // 아무리 느려도 카드가 화면을 덮기 전에 끝남
  const gone = (t) => Math.max(0, Math.min(1, (t - LINE) / took()));
  const before = keys([0, 1], [0.5, 0.45]);
  return {
    ...base,
    no: n.no,
    id: n.id,
    g: n.g,
    name: n.name,
    note: n.note,
    k: (t) =>
      t < SWAP
        ? mix(
            before(t) + (n.hit ?? 0) * S(0.25, 0.62, gone(t)),
            0.12,
            n.sec ? S(0.15, 0.36, t - LINE) : S(0.55, 1.05, gone(t)),
          ) + (n.glint?.(t - LINE) ?? 0)
        : base.k(t),
    // uX: [줄의 위 끝 y, 사라진 정도, 켜진 정도, 0] · 카드에서 나오는 빛은 31번과 같음
    x: (t) => (t < SWAP ? [top(t), gone(t), S(0.1, 0.5, t), 0] : base.x(t)),
    // uZ: [사라지는 높이, 아래 끝과 왕관 사이의 거리]. 한 줄로 모이는 동안 아래 끝이 왕관에서 떨어짐
    ends: n.ends ?? ((t) => [DIVE.stop, DIVE.gap * S(0.28, 0.6, t)]),
    draw: `if(uX.w<.5){float u=uX.y,y=sc.y,x=S.x,c=uJ.x,a=uX.x,m0=ss(a-40.,a+40.,y)*(1.-ss(c-4.,c+30.,y)),m=m0,b=1.,w=1.,dx=0.,kp=-1.,mg=-1.,X=0.;
 {${n.draw}}
 if(mg<0.)mg=m*b;if(kp<0.)kp=mg;kp*=1.-ss(.9,1.,u);L*=mix(1.,kp,ss(.45,.6,T));A*=mix(1.,.3,ss(.1,.5,T))*(1.-ss(.95,1.32,T));
 L+=uCB*uX.z*(X+m*b*1.05*exp(-abs(x-dx)/(1.5*w))+mg*.24*exp(-abs(x-dx)/(12.*w)))*(1.-ss(.97,1.,u));}
 ${CARD_DRAW}`,
  };
};
export const ENDS = ENDS_RAW.map((n, i) => makeEnd({ ...n, no: i + 1, id: 'e' + (i + 1), g: Math.floor(i / 5) }));
