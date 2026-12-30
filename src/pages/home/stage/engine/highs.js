// 하이라이트에 도착했을 때의 빛 30가지. 큰 카드 뒤의 한 점에서 빛이 시작됩니다.
//   내려가는 동안의 빛(ends.js 25번)이 사라진 뒤, 카드가 지나간 순간부터 이어받아 계속 그립니다.
//   draw: 셰이더 조각. 여기서 쓰는 것
//     q 빛이 시작되는 점에서의 거리(px, 아래가 +) · yb 큰 카드 아래 끝에서의 거리 · O 켜진 정도 0~1 · T 카드가 지나간 뒤(초) · uT 계속 흐르는 시간
//     바꿀 수 있는 것: H 더할 빛 · kb 저장본 빛줄기를 남기는 정도 · ka 연기를 남기는 정도 · fr 위에서 아래로 열리는 정도 · up 카드 옆 틈으로 새는 정도
import { FALLS } from './falls.js';

export const HIGH_AT = 1.42; // 하강이 시작된 뒤 이 순간부터(초). 화면이 가장 어두울 때
const UP = 68; // 저장본보다 이만큼 위(px). 큰 카드 아래 끝에서 50px 위, 카드 뒤

export const HIGH_GROUPS = [
  '은은하게 번짐',
  '빛줄기',
  '카드 모양을 따라',
  '트로피로 이어짐',
  '연기와 공기',
  '움직이는 빛',
];

const LIST = [
  // ── 은은하게 번짐
  {
    name: '지금 빛, 자리만 위로',
    note: '지금 빛은 그대로 두고 시작하는 자리만 카드 뒤로 올립니다.',
    draw: `kb=1.15;`,
  },
  {
    name: '카드 뒤 후광',
    note: '카드 뒤에 둥근 빛이 있는 것처럼 부드럽게 번집니다.',
    draw: `H=.95*g2(q,vec2(118.,112.));`,
  },
  {
    name: '좁고 깊은 빛',
    note: '좁은 빛이 카드 뒤에서 왕관까지 곧게 이어집니다.',
    draw: `H=1.35*g1(q.x,13.+.075*q.y)*exp(-q.y/330.)+.42*g1(q.x,30.+.13*q.y)*exp(-q.y/220.)*(.6+.6*sm);`,
  },
  {
    name: '카드 폭만큼 넓게',
    note: '카드 아래 끝 전체에서 짧고 고르게 새어 나옵니다.',
    draw: `H=.72*wide(12.,60.)*exp(-max(yb,0.)/48.);`,
  },
  {
    name: '두 겹 빛',
    note: '밝은 가운데 빛을 넓고 옅은 빛이 감쌉니다.',
    draw: `H=.95*g1(q.x,17.+.05*q.y)*exp(-q.y/170.)+.5*g1(q.x,92.+.3*q.y)*exp(-q.y/150.)*(.65+.5*sm);`,
  },
  // ── 빛줄기
  {
    name: '부채 빛살',
    note: '카드 뒤 한 점에서 빛살이 부채처럼 퍼집니다.',
    draw: `float a=atan(q.x,max(q.y,1.)),r=length(q);H=(.25+.95*pow(.5+.5*cos(a*17.),2.5))*(1.-ss(.75,1.15,abs(a)))*exp(-r/165.)*1.25*(.6+.55*sm);`,
  },
  {
    name: '세 줄기',
    note: '가운데와 양옆, 세 줄기 조명이 트로피를 비춥니다.',
    draw: `H=(.95*cone(q,0.,.12)+.8*(cone(q,-.62,.1)+cone(q,.62,.1)))*exp(-length(q)/230.)*(.7+.4*sm);`,
  },
  {
    name: '다섯 줄기',
    note: 'PENTA의 다섯처럼 빛 다섯 줄기가 가운데부터 펼쳐집니다.',
    draw: `for(int i=-2;i<=2;i++){float f=float(i),o=ss(.12*abs(f),.12*abs(f)+.4,T);H+=cone(q,f*.42*mix(.4,1.,o),.062)*o;}H*=1.05*exp(-length(q)/215.)*(.7+.4*sm);`,
  },
  {
    name: '벌어지는 두 줄기',
    note: '두 줄기가 트로피 양옆으로 갈라져 내려옵니다.',
    draw: `H=(cone(q,-.5,.1)+cone(q,.5,.1))*exp(-length(q)/290.)*(.7+.4*sm)+.3*g2(q,vec2(80.,80.));`,
  },
  {
    name: '가는 빛살',
    note: '가늘고 불규칙한 빛살이 천천히 바뀝니다.',
    draw: `float a=atan(q.x,max(q.y,1.)),r=length(q),z=n2(vec2(a*19.+4.,uT*.16))*.65+n2(vec2(a*43.,uT*.22+9.))*.45;H=ss(.35,.95,z)*(1.-ss(.8,1.25,abs(a)))*exp(-r/170.)*2.1;`,
  },
  // ── 카드 모양을 따라
  {
    name: '카드 아래 테두리',
    note: '카드 아래 끝이 가는 선으로 빛나고 그 밑으로 번집니다.',
    draw: `float w=g1(q.x,88.*mix(.2,1.,O));H=(1.9*exp(-abs(yb-2.5)/1.6)+.62*exp(-max(yb,0.)/30.))*w*ss(-6.,0.,yb);`,
  },
  {
    name: '카드 전체 후광',
    note: '카드 둘레를 따라 빛이 새어 나옵니다. 옆 틈에서도 보입니다.',
    draw: `vec2 b=abs(vec2(S.x,sc.y-E+176.))-vec2(120.,168.);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-8.;H=.95*exp(-max(d,0.)/26.)*mix(1.,.62+.38*g1(q.x,90.),ss(-10.,30.,yb));up=1.;`,
  },
  {
    name: '양쪽 모서리에서',
    note: '카드 양쪽 아래 모서리에서 두 빛이 트로피로 모입니다.',
    draw: `for(int i=0;i<2;i++){float s0=i==0?-1.:1.;vec2 c=vec2(S.x-s0*118.,yb+16.);H+=cone(c,-s0*.86,.2)*exp(-length(c)/120.)*1.15+.35*g2(c,vec2(46.,40.));}H*=.75+.35*sm;`,
  },
  {
    name: '빛 커튼',
    note: '세로 주름이 있는 빛이 카드 아래로 드리웁니다.',
    draw: `float z=n2(vec2(q.x*.085,uT*.18))*.6+n2(vec2(q.x*.21+7.,uT*.25))*.4;H=wide(4.,34.)*(.12+1.25*ss(.25,.85,z))*exp(-max(yb,0.)/(50.+90.*z))*.95;`,
  },
  {
    name: '문틈처럼 열림',
    note: '가운데 틈이 양옆으로 열리며 빛이 단상까지 내려옵니다.',
    draw: `float w=mix(3.,62.,ss(0.,.85,O))+max(yb,0.)*.16;H=(1.-ss(w-7.,w+9.,abs(q.x)))*(.62*exp(-max(yb,0.)/170.)+.25*exp(-max(yb,0.)/24.));fr=1.;`,
  },
  // ── 트로피로 이어짐
  {
    name: '왕관으로 모이는 빛',
    note: '넓게 나온 빛이 왕관으로 좁아지며 모입니다.',
    draw: `float w=mix(138.,26.,ss(-14.,74.,yb));H=mix(.62,1.25,ss(0.,60.,yb))*g1(q.x,w)*exp(-max(yb,0.)/210.)*(.75+.35*sm);`,
  },
  {
    name: '트로피를 감싸는 빛',
    note: '빛이 둘로 갈라져 트로피 둘레를 감싸고 내려갑니다.',
    draw: `float v=clamp(yb/285.,0.,1.),c=16.+82.*sin(3.1416*pow(v,.62)),d=abs(abs(q.x)-c);H=(1.1*exp(-d/4.)+.42*exp(-d/20.))*(1.-ss(.35,1.,v))+.42*g2(q,vec2(70.,84.));`,
  },
  {
    name: '단상에 고이는 빛',
    note: '내려온 빛이 단상 둘레 바닥에 둥글게 고입니다.',
    draw: `float o=ss(.35,1.,O);H=.7*g1(q.x,34.+.24*q.y)*exp(-q.y/260.)*(.7+.4*sm)+1.05*o*g2(vec2(q.x,sc.y-738.),vec2(168.,34.));pool=1.;`,
  },
  {
    name: '퍼지는 고리',
    note: '둥근 고리 두 개가 카드 뒤에서 퍼져 트로피 뒤에 머뭅니다.',
    draw: `float r=length(q),R=mix(30.,118.,ss(0.,1.,O)),d=abs(r-R),d2=abs(r-R*1.5);H=1.05*exp(-d/2.6)+.3*exp(-d/17.)+.42*exp(-d2/2.4)+.36*g2(q,vec2(84.,84.));H*=.75+.35*sm;fr=1.;`,
  },
  {
    name: '단상까지 넓은 원뿔',
    note: '무대 조명처럼 넓은 빛이 단상까지 한 번에 비춥니다.',
    draw: `float w=20.+.5*q.y;H=(1.-ss(w*.72,w*1.08,abs(q.x)))*.6*exp(-q.y/300.)*(.7+.42*sm)+.4*g1(q.x,w*.45)*exp(-q.y/170.)+.45*ss(.4,1.,O)*g2(vec2(q.x,sc.y-738.),vec2(160.,30.));pool=.7;`,
  },
  // ── 연기와 공기
  {
    name: '연기 속 빛',
    note: '짙은 연기가 카드 뒤 빛을 받아 결이 보입니다.',
    draw: `H=1.5*g2(q,vec2(150.,135.))*pow(sm,1.3)+.22*g2(q,vec2(90.,90.));ka=1.6;`,
  },
  {
    name: '흘러내리는 연기',
    note: '빛나는 연기가 카드 아래로 천천히 흘러내립니다.',
    draw: `float z=fbm(vec2(q.x*.034,yb*.0095-uT*.11)+vec2(0.,3.))+.35*fbm(vec2(q.x*.055,yb*.02-uT*.2));H=1.35*ss(.4,1.,z)*wide(8.,50.)*exp(-max(yb,0.)/92.)+.2*g2(q,vec2(110.,80.));ka=.6;`,
  },
  {
    name: '떠다니는 빛 먼지',
    note: '은은한 빛 속에 작은 빛 먼지가 떠다닙니다.',
    draw: `H=.6*g2(q,vec2(112.,115.))*(.7+.4*sm);for(int i=0;i<3;i++){float f=float(i),c=20.+f*9.;vec2 m0=(S+vec2(f*31.+sin(uT*.3+f)*8.,uT*(5.+3.*f)))/c,id=floor(m0),r=vec2(h2(id+f*7.),h2(id+31.+f));float on=step(.55,h2(id+77.))*(.45+.55*sin(uT*(.7+r.x)+r.y*6.3));H+=max(on,0.)*exp(-length((fract(m0)-.2-.6*r)*c)/(1.+.35*f))*1.5*g2(q-vec2(0.,40.),vec2(150.,170.));}`,
  },
  {
    name: '갈라지는 연기',
    note: '연기가 가운데 빛에서 양옆으로 흘러 나갑니다.',
    draw: `float ax=abs(q.x),z=fbm(vec2(ax*.017-uT*.13,yb*.03+ax*.004)+vec2(q.x>0.?5.:0.,2.));z=mix(sm,z,ss(0.,26.,ax));H=1.35*ss(.3,.85,z)*exp(-ax/105.)*g1(yb-ax*.12,64.)+.5*g1(q.x,30.+.1*q.y)*exp(-q.y/140.);ka=.5;`,
  },
  {
    name: '구름 사이 빛',
    note: '구름 가장자리가 빛나고 틈으로 빛이 내려옵니다.',
    draw: `float z=fbm(q*.017+vec2(uT*.03,uT*-.015)+vec2(3.,8.)),gl=g2(q,vec2(142.,120.));H=(1.15*ss(.34,.5,z)*(1.-ss(.5,.72,z))+.16)*gl*1.3+.6*(1.-ss(.36,.52,z))*g1(q.x,34.+.2*q.y)*exp(-q.y/210.);ka=.7;`,
  },
  // ── 움직이는 빛
  {
    name: '숨 쉬는 빛',
    note: '빛이 5초에 한 번 천천히 커졌다 작아집니다.',
    draw: `float z=.5-.5*cos((T-1.)*1.257);z=T<1.?0.:z;z=1.-z;H=mix(.42,1.05,z)*g2(q,vec2(118.)*mix(.78,1.08,z))*(.8+.3*sm);`,
  },
  {
    name: '천천히 오가는 빛',
    note: '한 줄기 조명이 좌우로 천천히 움직입니다.',
    draw: `float a=.5*sin(max(T-.6,0.)*.62);H=1.1*cone(q,a,.15)*exp(-length(q)/235.)*(.7+.4*sm)+.26*g2(q,vec2(92.,88.));`,
  },
  {
    name: '빛의 물결',
    note: '둥근 물결이 카드 뒤에서 아래로 계속 퍼집니다.',
    draw: `float r=length(q*vec2(.9,1.)),z=.5+.5*cos((r-T*26.)*.128);H=(.3+1.*pow(z,3.))*exp(-r/112.)*1.2;`,
  },
  {
    name: '하나씩 켜지는 다섯',
    note: '카드 뒤 작은 조명 다섯 개가 왼쪽부터 차례로 켜집니다.',
    draw: `for(int i=0;i<5;i++){float f=float(i),o=ss(.13*f,.13*f+.12,T);vec2 c=vec2(q.x-(f-2.)*46.,yb+12.);H+=o*(cone(c,0.,.1)*exp(-c.y/62.)*1.15+.35*g2(c,vec2(17.,24.)));}fr=1.;`,
  },
  {
    name: '비추며 지나가 멈춤',
    note: '빛이 왼쪽에서 오른쪽으로 훑고 비스듬히 멈춥니다.',
    draw: `float a=mix(-1.1,.42,1.-pow(1.-clamp(T/1.25,0.,1.),3.));H=1.2*cone(q,a,.15)*exp(-length(q)/270.)*(.7+.4*sm)+.3*g2(q,vec2(90.,84.));fr=1.;`,
  },
  // ── 3번을 넓힌 것 (확정). uF.x(외곽 퍼지게)는 폭을 줄이지 않고 경계를 바깥으로 번지게 함(반 밝기인 자리는 그대로). uF.z(양옆 퍼짐 줄이기)는 카드 바로 아래는 두고 트로피 양옆으로 번진 빛과 연기만 옅게 함. uF.w(트로피 양쪽 빛 줄이기)는 왕관 높이부터 아래의 빛만 옅게 함(연기는 그대로). uW.w는 가운데 밝은 기둥의 넓이. uF.y(윗부분 연하게)는 40%까지 카드 뒤의 빛을, 그 위로는 카드 아래쪽까지 옅게 함. 폭과 옅어지는 정도는 light4.js의 '하이라이트' 값(uW)을 따름
  {
    name: '넓어지며 옅어지는 빛',
    note: '카드 뒤에서 나온 빛이 단상까지 넓어지며 점점 옅어집니다.',
    draw: `float d=yb/276.,w=max(mix(uW.x,uW.y,d),5.),e=abs(q.x)/w,z=clamp(d,0.,1.2);float c0=w*.77,s0=(28.+.32*w)*max(uF.x,.02),bl=(1.+exp(-min(c0/s0,40.)))/(1.+exp(min((abs(q.x)-c0)/s0,40.)));cw=w+70.*uF.x;
 H=(.7*mix(.45,1.,clamp((uW.w-.3)/.7,0.,1.))*mix(1.-ss(.4,1.13,e),bl,ss(0.,.18,uF.x))+.6*exp(-e*e*6.5/((1.+.5*uF.x)*uW.w*uW.w)))*mix(.92,.74+.38*sm,uQ.x)*exp(-pow(z,1.25)*(.1+3.4*uW.z))*(1.-uF.w*ss(26.,88.,yb));
 sd=1.-uF.z*ss(w*.5,w*.5+54.,abs(q.x))*ss(-6.,46.,yb);
 float u0=ss(0.,.4,uF.y),u1=ss(.4,1.,uF.y);tp=ss(mix(-160.,-14.,u0),mix(mix(-105.,8.,u0),130.,u1),yb);`,
  },
];

const base = FALLS[30]; // 카드의 움직임과 켜지는 빠르기는 내려갈 때의 빛과 같은 값을 씀

export const HIGHS = LIST.map((n, i) => ({
  no: i + 1,
  id: 'h' + (i + 1),
  g: Math.floor(i / 5),
  name: n.name,
  note: n.note,
  high: true,
  warp: '',
  k: base.k,
  place: base.place,
  v: (t, V) => ({ hy: V.hy - UP }),
  // uX: [큰 카드의 아래 끝 y, 켜진 정도, 카드가 지나간 뒤(초), 0]
  x: (t) => {
    const [edge, , open] = base.x(t);
    return [edge, open, Math.max(0, t - 1.5), 0];
  },
  // pre, post: 도착할 때 빛이 생기는 방식(arrive.js)이 끼어드는 자리
  build: (
    pre,
    post,
  ) => `float E=uX.x,O=uX.y,H=0.,kb=0.,ka=1.,up=0.,pool=0.,cw=0.,tp=1.,sd=1.,yb=sc.y-E,fr=1.-ss(mix(-60.,400.,O)-90.,mix(-60.,400.,O),yb);
 vec2 q=vec2(S.x-uP.x*uV.z,sc.y-(uV.y-(752.-uP.y)*uV.z));
 #undef T
 #define T uX.z
 vec2 q0=q;float yb0=yb;{${pre}}
 {${n.draw}}
 q=q0;yb=yb0;
 float on=ss(0.,.45,O);L=(L*kb*max(fr,ss(.8,1.,O))+uCB*1.35*max(H,0.)*uO.z*max(fr,ss(.8,1.,O)))*on;A*=ka*on;
 float bk=mix(ss(-105.,-4.,yb),ss(-240.,-70.,yb),up);L*=bk*tp*sd;A*=ss(-60.,10.,yb)*tp*sd;
 float ax0=abs(S.x),zn=ss(478.,592.,sc.y)*(1.-ss(716.,736.,sc.y)*pool),hw=cw>0.?cw:mix(66.,118.,ss(433.,740.,sc.y)),wd=mix(1.,mix(.2,.72,1.-ss(hw,hw+58.,ax0)),zn);L*=wd;A*=wd;
 float ct=1.-ss(uQ.y-80.,uQ.y,sc.y);L*=ct;A*=ct;
 ${
   post &&
   `{float m=1.,am=-1.,X=0.;${post}
 L*=m;A*=am<0.?clamp(m,0.,1.):am;L+=uCB*1.08*uO.z*max(X,0.)*ss(-14.,4.,yb)*ct;}`
 }`, // ct: 단상 아래쪽으로는 빛이 내려가지 않게,
})).map((n) => ({ ...n, draw: n.build('', '') }));

export const HIGH_HEAD = `
float g1(float x,float w){return exp(-x*x/(w*w));}
float g2(vec2 p,vec2 w){p/=w;return exp(-dot(p,p));}
// 한 점에서 퍼지는 빛줄기. a: 기울기(라디안, +면 오른쪽 아래로) · w: 퍼지는 정도
float cone(vec2 p,float a,float w){vec2 d=vec2(sin(a),cos(a));float z=dot(p,d),e=abs(dot(p,vec2(d.y,-d.x)))/(7.+w*max(z,0.)*1.6);return exp(-e*e)*smoothstep(-12.,14.,z);}
// 카드 폭만큼 고른 빛. o: 카드 끝에서 안쪽으로 · f: 가장자리가 풀리는 거리
#define wide(o,f) (1.-smoothstep(128.-o-f,128.-o+f*.4,abs(S.x)-max(yb,0.)*.1))
`;
