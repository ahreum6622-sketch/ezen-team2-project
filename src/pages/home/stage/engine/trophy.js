// 3D 트로피. 모델은 public/assets/model에 있습니다.
// trophy-light.glb(가벼운 것)를 먼저 보여 주고, trophy-full.glb(약 72만 면, 질감 2048px)가 준비되면 바꿉니다.
import * as THREE from 'three';
import { asset } from '../asset.js';
import { CROWN_RIM } from '../data/trophy-light.js';
import { makeRimField } from './rimField.js';
import { POLISH, POLISHBOX, POLISHGEM, POLISHROOM, PRISM, SOFT, writePolish } from './polish.js';
import { STUDIO } from './studioState.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const decode = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
// 모델과 질감이 있는 폴더 (public/assets/model)
const MODEL = asset('model/');
export async function fetchModel(name) {
  const r = await fetch(`${MODEL}${name}.glb`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return r.arrayBuffer();
}

// 금속에 비치는 조명. Sketchfab 원본 화면의 픽셀에서 거꾸로 계산한 값입니다(trophy-light.json).
// 구 전체를 rows×cols 칸으로 나눈 부드러운 빛의 세기(RGB)이고, 여기서 펼쳐 환경 조명으로 씁니다.
export function lightMap({ rows, cols, spread, rgb }, W = 1024) {
  const H = W / 2,
    px = new Float32Array(W * H * 4),
    dirs = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const t = (Math.PI * (r + 0.5)) / rows,
        p = (2 * Math.PI * (c + 0.5)) / cols;
      dirs.push([Math.sin(t) * Math.sin(p), Math.cos(t), Math.sin(t) * Math.cos(p)]);
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W,
        v = (y + 0.5) / H; // three.js 등장방형 좌표
      const el = Math.PI * (v - 0.5),
        az = 2 * Math.PI * (u - 0.5);
      const d = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
      let R = 0,
        G = 0,
        B = 0,
        S = 0;
      for (let k = 0; k < dirs.length; k++) {
        const q = d[0] * dirs[k][0] + d[1] * dirs[k][1] + d[2] * dirs[k][2];
        if (q < 0.94) continue;
        const w = Math.exp((q - 1) * spread);
        S += w;
        R += w * rgb[k * 3];
        G += w * rgb[k * 3 + 1];
        B += w * rgb[k * 3 + 2];
      }
      const o = (y * W + x) * 4;
      px[o] = R / S;
      px[o + 1] = G / S;
      px[o + 2] = B / S;
      px[o + 3] = 1;
    }
  const tex = new THREE.DataTexture(px, W, H, THREE.RGBAFormat, THREE.FloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}
// 미리 계산해 둔 틈새 그늘(trophy-ao.txt, 꼭짓점마다 1바이트)을 재질에 얹습니다.
const SHADE_MIN = 0.1;
export function addShade(root) {
  root.traverse((m) => {
    if (!m.isMesh) return;
    m.geometry.setAttribute('shade', m.geometry.attributes._shade); // 모델 안에 함께 저장된 그늘 값
    m.material.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float shade;varying float vShade;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade=shade;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vShade;')
        .replace(
          '#include <aomap_fragment>',
          `
        float ao=mix(${SHADE_MIN.toFixed(2)},1.,clamp(vShade,0.,1.));
        reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;reflectedLight.directSpecular*=ao*ao;reflectedLight.directDiffuse*=ao;`,
        );
    };
  });
}

// 마무리 단계: 원본 뷰어처럼 대비·선명도를 주고 가장자리 색을 아주 약하게 번지게 합니다.
function makeFinish(light) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    uniforms: {
      map: { value: target.texture },
      px: { value: new THREE.Vector2() },
      lift: { value: new THREE.Vector3(...light.lift) },
      floorY: { value: 0.17 },
      mid: { value: new THREE.Vector2(0.5, 0.35) },
      vel: { value: new THREE.Vector2() },
      rim: { value: new THREE.Vector4() }, // 왕관 가장자리 팀 색 (rgb, 세기). 하이라이트에서만
      rimY: { value: new THREE.Vector3() }, // 시작되는 높이 2 · 보석 빼는 정도
      rimMap: { value: null },
    },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 vUv;uniform sampler2D map;uniform vec2 px;uniform vec3 lift;uniform float floorY;uniform vec2 mid,vel;uniform vec4 rim;uniform vec3 rimY;uniform sampler2D rimMap;
      vec3 tone(vec3 c){
        c*=${light.gain.toFixed(3)}*pow((c.r+c.g+c.b)/3.,${(light.contrast - 1).toFixed(3)});c=clamp(c,0.,1.);
        return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
      }
      vec4 at(vec2 p){
        vec4 t=texture2D(map,p);if(t.a<.003)return vec4(0.);
        vec3 c=max(t.rgb/t.a+lift,1e-5);
        c*=${light.gain.toFixed(3)}*pow((c.r+c.g+c.b)/3.,${(light.contrast - 1).toFixed(3)});
        c=clamp(c,0.,1.);
        c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
        return vec4(c*t.a,t.a);
      }
      void main(){
        vec2 o=(vUv-mid)*FRINGE*smoothstep(floorY,floorY+.0364,vUv.y);   // 색 번짐(가장자리의 빨강·초록)은 끔: FRINGE 0
        vec4 g=at(vUv),r=at(vUv-o),b=at(vUv+o);
        vec4 c=vec4(r.r,g.g,b.b,max(g.a,max(r.a,b.a)));
        vec4 n=(at(vUv+vec2(px.x,0.))+at(vUv-vec2(px.x,0.))+at(vUv+vec2(0.,px.y))+at(vUv-vec2(0.,px.y)))*.25;
        c.rgb=clamp(c.rgb+(g.rgb-n.rgb)*SHARP*step(.98,n.a),0.,c.a);
        // 움직임 잔상: 이동 방향으로 여러 번 겹쳐 찍음 (멈추면 계산하지 않음)
        if(dot(vel,vel)>1e-7){vec2 w=vel*smoothstep(floorY+.01,floorY+.07,vUv.y);vec4 m=vec4(0.);for(int i=0;i<12;i++)m+=at(vUv+w*(float(i)/11.-.5));c=mix(c,m/12.,smoothstep(0.,.006,length(w)));}
        // 파란 보석 위쪽: 아래쪽처럼 외곽선에서 밝게 빛나고 안쪽으로 금방 사라지는 팀 색
        float ry=rim.w*smoothstep(rimY.x,rimY.y,vUv.y);
        if(ry>.001){
          vec4 f=texture2D(rimMap,vUv);
          if(f.r<17.&&c.a>.01){
            vec2 st=px*5.;vec4 f1=texture2D(rimMap,vUv+vec2(st.x,0.)),f2=texture2D(rimMap,vUv-vec2(st.x,0.)),f3=texture2D(rimMap,vUv+vec2(0.,st.y)),f4=texture2D(rimMap,vUv-vec2(0.,st.y));
            vec2 n=c.a>.5?vec2(f2.b-f1.b,f4.b-f3.b):vec2(f1.g-f2.g,f3.g-f4.g);   // 외곽선이 바라보는 쪽
            vec3 m=c.rgb/c.a,col=tone(rim.rgb*.62);float lu=dot(m,vec3(.3,.55,.15));
            float stone=1.-.9*rimY.z*smoothstep(.05,.2,m.b-max(m.r,m.g)*1.25),gold=1.-.35*smoothstep(.12,.3,m.r-m.b);
            float k=RIMK*exp(-max(f.r-.9,0.)/RIMW*1.3)*(1.-smoothstep(2.5,7.,f.b-f.r))*ry*mix(1.,RIMTOP,smoothstep(.35,.9,n.y/(length(n)+.01)))*stone*gold;
            c.rgb=mix(m,min(col*(.95+.2*lu),vec3(1.)),k*.97)*c.a;
          }
        }
        gl_FragColor=c;
      }`,
    defines: {
      FRINGE: '0.',
      SHARP: '.55',
      RIMW: CROWN_RIM.width.toFixed(3),
      RIMK: CROWN_RIM.power.toFixed(3),
      RIMTOP: CROWN_RIM.top.toFixed(3),
    },
  });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);
  return { target, material, scene, camera: new THREE.Camera() };
}

// 단상. 트로피와 같은 장면·조명 안에 있어 서로 비칩니다. (트로피 높이 = 1)
const SINK0 = new THREE.Vector3(0.019, 0.0076, 0.0472),
  SINK = SINK0.clone(); // 마무리 단계의 바탕 빛을 단상에서 미리 빼는 값
// 첨부 파일(LCK-home)의 3단 팔각 단상. 치수는 그대로, 겉면은 블렌더로 구운 원본처럼 결이 있는 어두운 강철. 스스로 빛나는 곳이 없음
function steelStand() {
  const group = new THREE.Group(),
    tiers = [0, 1, 2].map(() => {
      const t = new THREE.Group();
      group.add(t);
      return t;
    });
  const make = (color, rough, metal, tone = 1, steel = [0.5, 0.24, 1]) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: THREE.DoubleSide });
    mat.userData.cap = { value: 99 };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, STANDLIT, { steel: { value: new THREE.Vector3(...steel) } });
      sh.vertexShader =
        'varying vec3 localP;varying float upF;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nlocalP=position;upF=abs(normal.y);',
        );
      sh.uniforms.sink = { value: SINK };
      sh.uniforms.cap = mat.userData.cap;
      sh.uniforms.tone = { value: tone };
      sh.fragmentShader =
        `varying vec3 localP;varying float upF;uniform vec3 sink,steel;uniform float cap,tone,uAz;uniform vec4 uRim;uniform vec3 uRimB,uTex,uSoft,uTopSC,uStC;uniform vec2 uTopS;uniform vec4 uSt;uniform mat3 normalMatrix;
 float sh1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1.,0.)),f.x),mix(sh1(i+vec2(0.,1.)),sh1(i+vec2(1.,1.)),f.x),f.y);}
 ` +
        sh.fragmentShader
          .replace('#include <envmap_physical_pars_fragment>', LITENV)
          .replace(
            '#include <metalnessmap_fragment>',
            `#include <metalnessmap_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.93,1.)*steel.x,uLit);metalnessFactor=mix(metalnessFactor,1.,uLit);
 roughnessFactor=mix(roughnessFactor,clamp(steel.y+uTex.z+(sn(localP.xz*vec2(16.,16.)+localP.y*40.)-.5)*.1,.05,1.),uLit);`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `#include <normal_fragment_maps>
 {   // 면을 아주 살짝 볼록하게 읽어, 평평한 면에도 빛이 트로피처럼 흐르며 맺힘 (모양은 그대로)
 float an=atan(localP.x,localP.z),sec=mod(an+.392699,.785398)-.392699,c0=an-sec,side=1.-smoothstep(.6,.9,upF),v=1.-2.*fract(-localP.y/.068+.0001),u=tan(sec)/.41421;
 vec3 bend=vec3(cos(c0),0.,-sin(c0))*u*.24+vec3(0.,1.,0.)*(v*abs(v)*.35+v*.42);
 vec3 flow=vec3(sin(an),0.,cos(an))*(sn(localP.xz*7.)-.5)*.1;
 normal=normalize(normal+normalize(normalMatrix*vec3(0.,1.,0.))*0.+normalMatrix*mix(flow,bend,side)*uLit*steel.z);
 }`,
          )
          .replace(
            '#include <lights_fragment_end>',
            '#include <lights_fragment_end>\nreflectedLight.directSpecular*=1.-uLit;reflectedLight.directDiffuse*=1.-uLit;',
          )
          .replace(
            '#include <opaque_fragment>',
            `
 float lane=length(localP.xz),ang=atan(localP.x,localP.z),top=smoothstep(.6,.9,upF),along=ang*lane;
 // 가늘고 곧은 금속 결. 화면에서 점보다 가늘어지면 서서히 사라지게 해서 움직일 때 지글거리지 않음
 float a1=mix(localP.y*270.,lane*230.,top),a2=mix(localP.y*520.+11.,lane*470.+11.,top),l1=mix(along*1.6,ang*1.3,top),l2=mix(along*3.1+7.,ang*2.6+3.,top);
 float grain=(sn(vec2(l1,a1))-.5)*.6*(1.-smoothstep(.7,2.4,fwidth(a1)))+(sn(vec2(l2,a2))-.5)*.4*(1.-smoothstep(.7,2.4,fwidth(a2))),f=fract(-localP.y/.068+.0001);
 float shade=mix(mix(1.06,.62,smoothstep(.25,1.,f)),1.,top);                                    // 옆면은 아래로 갈수록 어두움
 // 단상 질감: 트로피(갈아 낸 은)와 다르게, 결 없이 모래처럼 고운 무광 건메탈. 화면에서 점보다 작아지면 사라져 지글거리지 않음
 vec2 sp=mix(vec2(along,localP.y),localP.xz,top);float sw=length(fwidth(sp));
 float sand=(sn(sp*150.)-.5)*.62*(1.-smoothstep(.5,1.6,sw*150.))+(sn(sp*310.+9.)-.5)*.7*(1.-smoothstep(.5,1.7,sw*310.));
 float cloud=sn(sp*9.+4.)*.6+sn(sp*21.)*.4-.5;grain=sand;
 vec3 lit=outgoingLight*vec3(.95,.98,1.04)*max(0.,1.+(sand*.34+cloud*.14)*uTex.x)*mix(mix(1.,.45,smoothstep(.5,1.,f)),1.,top);
 {float w=0.;for(int i=0;i<2;i++){float c=cos(ang-.3447-radians(uBox[i].x));w+=uBoxI[i].x*(pow(max(c,0.),22.)+.4*pow(max(-c,0.),30.))*step(uBox[i].z,200.)*step(uBox[i].x,uBox[i].x+1.);}
 lit+=diffuseColor.rgb*top*min(w,14.)*.055*uTex.y*.7*vec3(.95,.98,1.04)*(1.+grain*.7);}   // 둥글게 갈아 낸 금속 윗면에 빛 쪽으로 퍼지는 결
 if(uRim.x>.001&&steel.x>.05){   // 외곽 반사광: 각 단의 바깥 모서리를 따라 맺히는 빛
  float sec=mod(ang+.392699,.785398)-.392699,ti=floor(-localP.y/.068+mix(.002,.5,top)),R=(.407+.119*ti)*.92388,d=mix(fract(-localP.y/.068+.002)*.068,max(0.,R-lane*cos(sec)),top);
  float wa=degrees(ang-.3447),da=abs(mod(wa-uRim.z+540.,360.)-180.),g=exp(-da*da/(uRim.w*uRim.w));
  float db=abs(mod(wa-(2.*uAz-uRim.z)+540.,360.)-180.);g=max(g,uRimB.x*exp(-db*db/(uRim.w*uRim.w)));g=mix(g,1.,smoothstep(300.,400.,uRim.w));
  // 면마다 세기가 다르고 한쪽으로 스러져서, 켜진 띠가 아니라 금속에 비친 빛으로 보임
  float fa=ang-sec,u1=tan(sec)/.41421,tilt=sin(fa*3.+1.1+ti*1.7),face=(.5+.5*(.5+.5*cos(fa*2.+.7+ti*.9)))*mix(1.,smoothstep(-1.5,.9,u1*sign(tilt)),.55+.25*abs(tilt));
  float px=max(uRim.y,fwidth(d)*.9),line=exp(-d*d/(px*px))*min(1.,uRim.y/px+.35)+uRimB.z*.3*exp(-d/(uRim.y*3.2));
  lit+=vec3(.95,.97,1.)*uRim.x*g*line*mix(1.,step(1.5,ti),uRimB.y)*(1.+grain*.6)*face;}
 {   // 조명 반대쪽(왼쪽 뒤) 윗면의 빛은 옅어지고, 빛은 윗단에서 아랫단으로 갈수록 연해짐. 어두운 바탕은 조금만 어두워짐
  float da=abs(mod(degrees(ang-.3447)-uAz+112.+540.,360.)-180.);lit*=1.-uSoft.x*top*(1.-smoothstep(28.,96.,da));
  float ti=floor(-localP.y/.068+mix(.002,.5,top)),k=ti<.5?1.:ti<1.5?uSoft.y:uSoft.z,b=max(lit.r,max(lit.g,lit.b));lit*=mix(mix(1.,k,.45),k,smoothstep(.03,.3,b));}
 outgoingLight=outgoingLight*(1.+grain*.8)*shade*tone;
 outgoingLight+=diffuseColor.rgb*top*pow(max(cos(ang-.95),0.),14.)*.5*(1.+grain*.8);outgoingLight=mix(outgoingLight,lit,uLit);
 outgoingLight*=min(1.,cap/max(max(outgoingLight.r,outgoingLight.g),max(outgoingLight.b,1e-4)));
 if(uTopS.x>.001&&steel.x>.05){   // 배경 조명이 위에서 닿는 빛: 윗면에 고이고, 트로피에서 멀어질수록 옅어짐. 옆면은 윗부분에만 스침
  float R=.44*uTopS.y,fr=cos(ang-.3447-radians(uAz)),fall=exp(-lane*lane/(R*R)),front=smoothstep(-.2,1.,fr),foot=smoothstep(.15,.34,lane),k=uTopS.x*fall;
  // 어두운 금속 그대로: 원래 반사를 키우고, 윗면에는 앞쪽으로 흐르는 옅은 반사만 더함
  float sheen=top*foot*(.25+.75*pow(max(fr,0.),3.))+(1.-top)*.42*front*pow(1.-f,2.2);
  outgoingLight=outgoingLight*(1.+1.9*k*mix(front*(1.-.6*f),foot,top))+uTopSC*k*sheen*.085*max(0.,1.+sand*.7+cloud*.5);
  float rimW=exp(-f*16.)*(1.-top)+top*smoothstep(.022,.0,max(0.,(.407+.119*floor(-localP.y/.068+.5))*.92388-lane*cos(mod(ang+.392699,.785398)-.392699)));
  outgoingLight+=uTopSC*k*rimW*front*.16;}   // 단마다 모서리에 맺히는 가는 빛
 if(max(uSt.x,max(uSt.y,uSt.z))>.001&&steel.x>.05){   // 팀 색 반사광: 트로피 뒤의 빛이 단상에 비침. 트로피에서 멀어질수록 옅고, 어두운 금속은 그대로 남음
  float fr=cos(ang-.3447-radians(uAz)),R=mix(.1,.62,uSt.w),away=max(0.,lane-.17),fall=exp(-away*away/(R*R)),turn=smoothstep(.2,1.,sqrt(max(0.,1.-fr*fr)));
  float tier=floor(-localP.y/.068+.5),grit=max(0.,1.+sand*.7+cloud*.6);
  float a=uSt.x*top*fall*smoothstep(.13,.25,lane)*(.55+.45*turn);                       // 윗면: 트로피 둘레에 고임
  float b=uSt.y*(1.-top)*fall*(.3+.7*turn)*(.35+.65*pow(1.-f,1.4));                     // 옆면: 옆으로 돌아선 면일수록, 위쪽일수록 진함
  float c=uSt.z*fall*(.45+.55*turn)*(exp(-f*15.)*(1.-top)+top*smoothstep(.02,.0,max(0.,(.407+.119*tier)*.92388-lane*cos(mod(ang+.392699,.785398)-.392699))));
  outgoingLight=outgoingLight*mix(vec3(1.),uStC*1.2+.05,min((a+b+c)*.85,.88))+uStC*grit*(a*.1+b*.075+c*.17);}
 outgoingLight-=sink;
 #include <opaque_fragment>`,
          );
    };
    return mat;
  };
  const body = make(0x534d61, 0.46, 0.72, 1.2, [0.34, 0.4, 1]),
    lid = make(0x534d61, 0.56, 0.72, 0.18, [0.24, 0.48, 1]),
    edge = make(0x534d61, 0.6, 0.72, 0.14, [0.5, 0.2, 0]),
    gap = make(0x08090b, 0.7, 0.3, 0.02, [0.01, 0.6, 0]);
  let cur = tiers[0];
  const part = (geo, mat) => {
    const o = new THREE.Mesh(geo, mat);
    cur.add(o);
    return o;
  };
  const band = (profile, mat) => {
    const geo = new THREE.LatheGeometry(
        profile.map((a) => new THREE.Vector2(...a)),
        8,
        Math.PI / 8,
      ),
      f = geo.toNonIndexed();
    f.computeVertexNormals();
    part(f, mat);
    geo.dispose();
  };
  for (let i = 0; i < 3; i++) {
    cur = tiers[i];
    const r = [0.407, 0.526, 0.645][i],
      y = -i * 0.068,
      inner = i ? [0.404, 0.523][i - 1] : 0.0001;
    band(
      [
        [r - 0.012, y - 0.068],
        [r - 0.012, y - 0.064],
        [r, y - 0.064],
      ],
      gap,
    ); // 아랫단과 만나는 어두운 틈
    band(
      [
        [r, y - 0.064],
        [r, y - 0.003],
      ],
      body,
    ); // 옆면
    band(
      [
        [r, y - 0.003],
        [r - 0.003, y],
      ],
      edge,
    ); // 모서리(빛나지 않음, 살짝 깎인 면)
    band(
      [
        [r - 0.003, y],
        [inner, y],
      ],
      lid,
    ); // 윗면
    if (i)
      band(
        [
          [inner + 0.012, y + 0.0008],
          [inner, y + 0.0008],
        ],
        gap,
      );
  }
  const shade = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 v;uniform float k;void main(){float d=length(v-.5);gl_FragColor=vec4(0.,0.,0.,k*.94*(1.-smoothstep(.17,.46,d)));}',
  });
  cur = tiers[0];
  const contact = part(new THREE.CircleGeometry(0.34, 80), shade);
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.0012;
  return { group, tiers, contact, trims: [], body: [body, lid, edge, gap], glow0: 0, paint() {}, reflect: 0 };
}
function metalStand(k) {
  const group = new THREE.Group(),
    tiers = [0, 1, 2].map(() => {
      const t = new THREE.Group();
      group.add(t);
      return t;
    }),
    polygon = k === 4 ? 6 : k === 5 ? 8 : 0,
    round = k === 6 || k === 7;
  const make = (color, r, m) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, side: THREE.DoubleSide });
    mat.userData.cap = { value: 99 };
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader =
        'varying vec3 localP;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalP=position;');
      sh.uniforms.sink = { value: SINK };
      sh.uniforms.cap = mat.userData.cap;
      sh.fragmentShader =
        'varying vec3 localP;uniform vec3 sink;uniform float cap;\n' +
        sh.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 float lane=length(localP.xz);
 float grain=mix(localP.y,lane,abs(normal.y));
 float brush=sin(grain*1590.)*.045+sin(grain*3203.)*.035;
 float ao=mix(.46,1.,smoothstep(.145,.325,lane));
 float strip=pow(.5+.5*cos(normal.x*15.+.65),6.); outgoingLight=(outgoingLight*(1.04+brush)+diffuseColor.rgb*(.08+strip*.32)*(1.-abs(normal.y)))*ao;outgoingLight*=min(1.,cap/max(max(outgoingLight.r,outgoingLight.g),max(outgoingLight.b,1e-4)));outgoingLight-=sink;
 #include <opaque_fragment>`,
        );
    };
    return mat;
  };
  const metal = make(
    k === 3 ? 0xe6b45e : [2, 4, 6, 9, 10].includes(k) ? 0x454552 : 0xaaaab7,
    k === 9 ? 0.095 : 0.27,
    0.89,
  );
  const trims = [0, 1, 2].map(() => make([2, 3, 4, 6, 10].includes(k) ? 0xffcd75 : 0xe6e8f2, 0.16, 0.94)); // 단마다 따로 켜지도록 테두리 재질을 3개로
  const gap = make(0x12121c, 0.36, 0.55),
    top = make(k === 3 ? 0xe6bc83 : 0xb1afad, 0.28, 0.84);
  if (![2, 3, 4, 6, 10].includes(k)) {
    // 은색 단상: 몸체는 어두운 광택 금속, 윗면은 검은 거울돌, 테두리만 차가운 빛으로 빛남
    metal.color.set(0x2a2c34);
    metal.roughness = 0.22;
    top.color.set(0x15161b);
    top.roughness = 0.12;
    top.metalness = 0.6;
    trims.forEach((t) => {
      t.emissive.set(0xb8d2ff);
      t.emissiveIntensity = 0.38;
    });
  } else
    trims.forEach((t) => {
      t.emissive.set(0xffcd75);
      t.emissiveIntensity = 0;
    });
  const glow0 = trims[0].emissiveIntensity;
  let cur = tiers[0];
  function part(geo, mat) {
    const o = new THREE.Mesh(geo, mat);
    cur.add(o);
    return o;
  }
  function band(profile, mat, split = false) {
    const count = split ? 16 : 1,
      arc = (2 * Math.PI) / count;
    const geo = new THREE.LatheGeometry(
      profile.map((a) => new THREE.Vector2(...a)),
      split ? 10 : polygon || 128,
      polygon === 8 ? Math.PI / 8 : 0,
      arc - (split ? 0.027 : 0),
    );
    if (polygon) {
      const f = geo.toNonIndexed();
      f.computeVertexNormals();
      part(f, mat);
      geo.dispose();
      return;
    }
    for (let i = 0; i < count; i++) part(geo, mat).rotation.y = i * arc;
  }
  for (let i = 0; i < 3; i++) {
    const trim = trims[i];
    cur = tiers[i];
    const r = [0.407, 0.526, 0.645][i] * (polygon === 6 ? 1.065 : 1),
      y = -i * 0.068,
      inner = i ? [0.404, 0.523][i - 1] * (polygon === 6 ? 1.065 : 1) : 0.0001;
    const split = k === 10 && i > 0;
    band(
      [
        [r - 0.023, y - 0.068],
        [r - 0.023, y - 0.056],
        [r - 0.01, y - 0.056],
      ],
      gap,
    );
    band(
      [
        [r - 0.012, y - 0.063],
        [r, y - 0.057],
        [r, y - 0.053],
      ],
      trim,
      split,
    );
    band(
      round
        ? [
            [r, y - 0.053],
            [r - 0.018, y - 0.046],
            [r - 0.025, y - 0.035],
            [r - 0.025, y - 0.023],
            [r - 0.015, y - 0.017],
            [r, y - 0.012],
          ]
        : [
            [r, y - 0.053],
            [r, y - 0.012],
          ],
      metal,
      split,
    );
    band(
      [
        [r, y - 0.012],
        [r - 0.002, y - 0.006],
        [r - 0.008, y - 0.001],
        [r - 0.012, y],
      ],
      trim,
      split,
    );
    if (split)
      band(
        [
          [r - 0.004, y - 0.011],
          [inner, y - 0.011],
        ],
        gap,
      );
    band(
      [
        [r - 0.012, y],
        [inner, y],
      ],
      i ? metal : top,
      split,
    );
    if (i)
      band(
        [
          [inner + 0.02, y + 0.001],
          [inner, y + 0.001],
        ],
        gap,
        split,
      );
    if (k === 8 || k === 9) {
      const n = k === 8 ? 148 : 24,
        bar = new THREE.InstancedMesh(new THREE.BoxGeometry(k === 8 ? 0.006 : 0.012, 0.041, 0.005), trim, n);
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n;
        bar.setMatrixAt(
          j,
          new THREE.Matrix4().makeRotationY(a).setPosition(r * Math.sin(a), y - 0.032, r * Math.cos(a)),
        );
      }
      cur.add(bar);
    }
  }
  const shade = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 v;uniform float k;void main(){float d=length(v-.5);gl_FragColor=vec4(0.,0.,0.,k*.94*(1.-smoothstep(.17,.5,d)));}',
  });
  cur = tiers[0];
  const contact = part(new THREE.CircleGeometry(0.34, 80), shade);
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.001;
  return { group, tiers, contact, trims, body: [metal, top, gap], glow0, paint() {}, reflect: 0 };
}

function makeStand(kind) {
  const g = new THREE.Group(),
    team = [];
  const lathe = (pts, mat) => {
    const m = new THREE.Mesh(
      new THREE.LatheGeometry(
        pts.map((p) => new THREE.Vector2(...p)),
        160,
      ),
      mat,
    );
    g.add(m);
    return m;
  };
  const tier = (R, top, h, mat, b = 0.012) =>
    lathe(
      [
        [R - b * 0.2, top - h],
        [R, top - h + b * 0.5],
        [R, top - b],
        [R - b * 0.3, top - b * 0.3],
        [R - b, top],
      ],
      mat,
    );
  const lid = (R, y, mat) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(R, 160), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    g.add(m);
    return m;
  };
  const glow = (R, y, h) => {
    const m = new THREE.MeshBasicMaterial();
    team.push(m);
    lathe(
      [
        [R, y - h],
        [R, y],
      ],
      m,
    );
  };
  const stone = new THREE.MeshPhysicalMaterial({
    color: 0x050507,
    roughness: 0.32,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: 0x55545f,
    roughness: 0.2,
    metalness: 1,
    side: THREE.DoubleSide,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xb08a45,
    roughness: 0.2,
    metalness: 1,
    side: THREE.DoubleSide,
  });
  const mirror = (color, opacity) =>
    keepBlack(
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.3,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity,
      }),
    );
  // 마무리 단계에서 전체에 더해지는 남보라 빛을 단상에서는 미리 빼서 검은색을 지킵니다.
  const keepBlack = (m) => {
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight=max(outgoingLight*.8-vec3(.0190,.0076,.0472),vec3(-.0190,-.0076,-.0472));\n#include <opaque_fragment>',
      );
    };
    return m;
  };
  [stone, steel, gold].forEach(keepBlack);
  let reflect = 0.3;
  if (kind === 'stone') {
    // 윗단은 트로피가 비치는 광택 돌
    tier(0.315, 0, 0.055, stone, 0.009);
    lid(0.306, 0, mirror(0x050507, 0.72));
    tier(0.43, -0.055, 0.069, stone, 0.009);
    lid(0.421, -0.055, stone);
  } else if (kind === 'metal') {
    tier(0.31, 0, 0.05, steel);
    lid(0.299, 0, mirror(0x0a0a10, 0.8));
    tier(0.318, -0.05, 0.014, gold, 0.006);
    lathe(
      [
        [0.4, -0.15],
        [0.395, -0.13],
        [0.35, -0.095],
        [0.325, -0.064],
      ],
      steel,
    );
    tier(0.408, -0.15, 0.014, gold, 0.006);
    tier(0.43, -0.164, 0.06, steel);
  } else reflect = 0.42;
  // 트로피 바닥의 접촉 그림자
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const x = cv.getContext('2d'),
    gr = x.createRadialGradient(128, 128, 60, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.95)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  if (kind !== 'floor') {
    const c = lid(0.29, 0.0015, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    c.renderOrder = 3;
  }
  return {
    group: g,
    reflect,
    paint: (rgb) =>
      team.forEach((m) => m.color.setRGB(...rgb.map((v) => (v / 255) * 0.8 + 0.02), THREE.SRGBColorSpace)),
  };
}

// ══ 등장 동작 30가지 ══ t: 무대가 시작된 뒤 흐른 시간(초), land: 트로피가 단상에 자리 잡는 시각
// 길이 단위는 트로피 키(=1), 단상 윗면이 y=0. 끝나면 모든 값이 REST와 같아져 확정한 화면이 그대로 나옵니다.
const REST = {
  x: 0,
  y: 0,
  z: 0,
  turn: 0,
  tilt: 0,
  roll: 0,
  size: 1,
  pivot: 0,
  show: true, // 트로피
  near: 1,
  drop: 0,
  pan: 0,
  sheen: 0,
  kick: 0,
  bg: null,
  standY: 0,
  dip: 0,
  tierY: [0, 0, 0],
  tierTurn: [0, 0, 0], // 단상 (안쪽 단부터)
  az: 0,
  el: 0,
  zoom: 1,
  dolly: 1,
  px: 0,
  py: 0,
  bank: 0,
  focus: null, // 카메라 (az: 좌우로 도는 각도, el: 위아래)
  env: 1,
  spot: 1,
  rim: 1,
  tier: [1, 1, 1],
  hit: [0, 0, 0],
  shadow: 1,
  spread: 1, // 빛
  clip: -99,
  clipGlow: 0,
  scan: 99,
  diss: 0,
  cut: null,
  fx: {}, // 모습 만들기 · 효과
};
const sat = (v) => Math.min(1, Math.max(0, v)),
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2;
const ss = (v, a, b) => {
  const t = sat((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}; // 부드럽게 출발·정지
const s5 = (v, a, b) => {
  const t = sat((v - a) / (b - a));
  return t * t * t * (t * (6 * t - 15) + 10);
}; // 더 부드럽게
const away = (d, k = 2.3) => (1 - sat(d)) ** k; // 남은 거리 1→0 (길게 감속)
const pulse = (v, a, b, c, d) => ss(v, a, b) * (1 - ss(v, c, d));
const bez = (t, ...p) => {
  const u = 1 - t;
  return [0, 1, 2].map(
    (i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i],
  );
};
// 모든 시안이 함께 쓰는 빛: 어둡게 시작 → 자리 잡으며 완성, 단상 테두리는 바깥→안쪽으로 켜짐
const light = (d, h) => {
  const hit = (i) => {
    const q = h + 0.14 - i * 0.09;
    return q > 0 ? ss(q, 0, 0.24) * Math.exp(-Math.max(0, q - 0.24) * 3) * (1 - ss(h, 0.9, 1.25)) : 0;
  };
  return {
    env: 0.4 + 0.6 * ss(d, 0.25, 1),
    spot: ss(d, 0.25, 0.95),
    rim: 1.35 - 0.35 * ss(d, 0.6, 1),
    tier: [0.42, 0.23, 0.04].map((a, i) => 0.3 * ss(d, a, a + 0.24) + 0.7 * ss(h, i * 0.09 - 0.3, i * 0.09 + 0.15)),
    hit: [hit(0), hit(1), hit(2)],
  };
};
const over = (y) => ({ shadow: (1 - sat(y / 0.55)) ** 2, spread: 1 + Math.max(0, y) * 0.9 }); // 단상 위 그림자
const lift = (d, a = 0.16, b = 0.86, deep = 1.12) => -deep * (1 - s5(d, a, b)); // 단상 속에서 올라오는 높이
const hatch = (d, o = 1) => ({
  open: ss(d, 0, 0.2) * (1 - ss(d, 0.8, 0.98)),
  a: ss(d, 0, 0.05) * (1 - ss(d, 0.93, 1)),
  glow: o,
});
const near = (d, k = 0.1) => 1 - k * (1 - s5(d, 0, 1));

// 기본 동작 = 시안 37: 위에서 돌며 내려와 앉음. SPEED 값으로 빠르기를 바꿈
const DEPTH = 1100; // 히어로에서 단상까지 떨어지는 거리 (크기 1배일 때의 화면 px)
let SPEED = { pow: 2.3, spin: 300, push: 0, blur: 0, touch: 1 };
// 히어로에 떠 있는 자세 (화면 px): foot 안착 자리보다 위 · zoom 크기
const FLOAT = { foot: 125, zoom: 1.5, px: 0, el: 0, roll: 0, turn: 0, k: null, at: 0, snap: true }; // turn: 떠 있는 동안의 회전 → 하강이 그대로 이어받음
// 시안이 바뀌면 트로피가 새 자리로 부드럽게 이동
let lastCup = null;
const settle = (d, still) => {
  const to = window.heroLook?.cup;
  if (!to) return;
  if (to !== lastCup) {
    lastCup = to;
    FLOAT.snap = true;
  }
  const now = performance.now(),
    k = still || FLOAT.snap || d < 0.3 ? 1 : 1 - Math.exp(-Math.min(1.5, (now - FLOAT.at) / 1000) * 6);
  for (const n of ['foot', 'zoom', 'px', 'el', 'roll']) {
    FLOAT[n] += (to[n] - FLOAT[n]) * k;
    if (Math.abs(to[n] - FLOAT[n]) < 0.002) FLOAT[n] = to[n];
  }
  FLOAT.at = now;
  FLOAT.snap = false;
};
// ── 시안 59: 구간별 디테일 ── window.flowNow = { slow, orbit, low | link, weight | lift | soft, press }. 모두 0이면 시안 57과 같은 움직임
const FLOW0 = { slow: 0, orbit: 0, low: 0, link: 0, weight: 0, lift: 0, soft: 0, press: 0 };
const flowNow = () => window.flowNow ?? FLOW0;
const soft = (s, k) => (s <= 0 ? 0 : ((k * s) / 2) ** 2 * Math.exp(2 - k * s)); // 부드럽게 밀렸다 돌아옴 (가장 클 때 1, 2/k초 뒤)
const softSum = (s, k) => (s <= 0 ? 0 : (Math.E ** 2 / 4) * (2 / k - Math.exp(-k * s) * (k * s * s + 2 * s + 2 / k))); // soft를 시간으로 더한 값
// 확대 속도의 강약: 파란 보석(.19)과 왕관(.45)을 지날 때 느려지고 나머지에서 만회. 전체 시간은 같음
const bell = (v, c, w) => (1 + Math.tanh((v - c) / w)) / 2,
  bells = (d) => 0.058 * bell(d, 0.19, 0.058) + 0.072 * bell(d, 0.45, 0.072);
const pace59 = (d, a) => (a ? (d - 2 * a * (bells(d) - bells(0))) / (1 - 2 * a * (bells(1) - bells(0))) : d);
// 떠 있는 동안의 회전. link: 훑던 방향 그대로 이어짐 (0이면 시안 57처럼 반대쪽으로 천천히 돌기 시작)
let calm = 1e9; // 느린 기기: 이 시각부터 회전이 서서히 잦아듦 (갑자기 멈추지 않게)
const floatTurn = (t, len, f) => {
  if (t > calm) return floatTurn(calm, len, f) + ((f.link ? -1 : 1) * 11 * (1 - Math.exp(-1.4 * (t - calm)))) / 1.4;
  if (f.more) return moreTurn(t, len, f.more);
  if (!f.link) {
    const x = Math.max(0, t - len * 0.75);
    return 11 * (x - 1 + Math.exp(-x));
  }
  const x = Math.max(0, t - len * (f.path ? 0.82 : 0.55));
  return -11 * (x - (1 - Math.exp(-4 * x)) / 4) - 16 * f.weight * softSum(t - len * 0.8, 3);
};
// 묵직하게 멈춤: 자리를 아주 조금 지나쳤다가 돌아옴 (화면 px · 크기 비율 · 기울기)
const heavy = (t, len, f) => {
  if (f.more) {
    const o = morePath(t, len, f.more);
    return { drop: o.drop - FLOAT.foot, zoom: o.z / FLOAT.zoom, tilt: 0, az: o.az, el: o.el - FLOAT.el };
  } // 다 멈추기 전에 내려도 이어지게
  if (f.path) {
    const o = onRoad(t, len, f);
    return {
      drop: o.drop - road.foot,
      zoom: o.zoom / road.zoom,
      tilt: o.tilt,
      az: o.az,
      el: o.lean + o.el - road.tip,
      roll: o.roll,
      px: o.px,
    };
  }
  const b = f.weight * soft(t - len * 0.8, 5);
  return { drop: -7 * b, zoom: 1 - 0.028 * b, tilt: -0.9 * b };
};
// 빛 켜기/끄기: 끄면(0) 트로피 형태가 보이는 기본 밝기만, 켜면(1) 시안 57 조명
const lamp = (p, g = 1) => {
  // g: 빛이 켜진 정도(시안 2에서 물러나는 동안 0 → 1)
  p.lw = g;
  p.ll ??= 0;
  if (p.fx?.down) p.fx = { ...p.fx, down: { a: 0 } };
  const k = (window.lightK ?? 1) * g;
  if (k >= 1) return p;
  for (const n of ['env', 'spot', 'rim']) p[n] = mix(1, p[n], k);
  p.kick *= k;
  p.sheen *= k;
  p.tier = p.tier.map((v) => mix(1, v, k));
  p.hit = p.hit.map((v) => v * k);
  if (p.bg) p.bg = [p.bg[0] * k, p.bg[1], p.bg[2]];
  if (p.fx?.down) p.fx = { ...p.fx, down: { a: p.fx.down.a * k } };
  return p;
};
// ── 시안 62: 등장 길 ── flowNow.path(F) = { T 보통 속도로 걸리는 초, end 디테일이 끝나고 물러나기 시작하는 지점, az 회전, h 보여 줄 트로피 높이(0 받침~1 왕관), z 크기, e 위아래 각도, r 기울기, x 좌우(px), v 속도(1 보통) }
//   길과 속도를 따로 정함: 길은 한 방향으로만 가고, v가 낮은 곳에서 회전까지 모두 함께 느려짐 (영상의 속도 조절과 같은 방식)
//   값은 [시각(0~1), 값] 목록. 지점 사이를 멈춤 없이 잇고(pchip) 한 번 더 부드럽게 섞어(가우스) 속도가 꺾이는 곳이 없음
const track = (keys, w = 0.036) => {
  const X = keys.map((k) => k[0]),
    Y = keys.map((k) => k[1]),
    n = X.length,
    D = X.slice(1).map((v, i) => (Y[i + 1] - Y[i]) / (v - X[i]));
  const M = X.map((_, i) =>
    i === 0
      ? D[0]
      : i === n - 1
        ? 0
        : D[i - 1] * D[i] <= 0
          ? 0
          : 3 /
            ((2 * (X[i + 1] - X[i]) + X[i] - X[i - 1]) / (X[i + 1] - X[i - 1]) / D[i - 1] +
              (X[i + 1] - X[i] + 2 * (X[i] - X[i - 1])) / (X[i + 1] - X[i - 1]) / D[i]),
  );
  const at = (v) => {
    if (v >= X[n - 1]) return Y[n - 1];
    if (v <= X[0]) return Y[0] + M[0] * (v - X[0]);
    let i = 0;
    while (v > X[i + 1]) i++;
    const H = X[i + 1] - X[i],
      p = (v - X[i]) / H,
      q = 1 - p;
    return (
      Y[i] * (1 + 2 * p) * q * q + H * M[i] * p * q * q + Y[i + 1] * p * p * (3 - 2 * p) - H * M[i + 1] * p * p * q
    );
  };
  return (v) => {
    if (v > X[n - 1] + 3 * w) return Y[n - 1];
    let a = 0,
      b = 0;
    for (let k = -12; k <= 12; k++) {
      const g = Math.exp(-((k / 4) ** 2) / 2);
      a += g;
      b += g * at(v + (k / 4) * w);
    }
    return b / a;
  };
};
const flat = (el) => Math.cos(((4.6 + el) * Math.PI) / 180) / Math.cos((4.6 * Math.PI) / 180); // 위·아래에서 볼수록 화면에서 키가 짧아지는 만큼
let road = null;
const MID = 420; // 디테일이 놓이는 화면 높이(px)
export const roadOf = (f, c = window.heroLook?.cup ?? FLOAT, slow = window.slowK ?? 1) => {
  if (road?.path === f.path && road.zoom === c.zoom && road.foot === c.foot && road.slow === slow) return road;
  const big = c.zoom > 2,
    F = { z: c.zoom, big, k: big ? 1.1 : 1 },
    k = f.path(F),
    O = [
      [0, 0],
      [1, 0],
    ],
    ln = Math.log;
  const lz = track(k.z.map(([p, z]) => [p, ln(z)])),
    v0 = track(k.v, 0.022),
    v = (p) => {
      const a = Math.max(0.05, v0(p));
      return a < 1 ? Math.max(0.05, a ** slow) : a;
    };
  const N = 480,
    at = [0];
  for (let i = 1; i <= N; i++) at.push(at[i - 1] + 1 / N / v((i - 0.5) / N)); // 지점까지 걸리는 시간
  const all = at[N],
    place = (d) => {
      if (d >= 1) return 1 + (d - 1) * all * v(1);
      const t = Math.max(0, d) * all;
      let a = 0,
        b = N;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        at[m] <= t ? (a = m) : (b = m);
      }
      return (a + (t - at[a]) / (at[b] - at[a])) / N;
    };
  return (road = {
    path: f.path,
    zoom: c.zoom,
    foot: c.foot,
    tip: c.el || 0,
    slow,
    end: k.end,
    secs: k.T * all,
    place,
    v,
    when: (p) => at[Math.round(sat(p) * N)] / all,
    lz,
    z1: lz(k.end),
    zf: ln(c.zoom),
    h: track(k.h),
    az: track(k.az),
    e: track(k.e ?? O),
    r: track(k.r ?? O),
    x: track(k.x ?? O),
  });
};
// 길 위의 한 순간. 디테일을 화면 가운데에 두고, 물러날 때는 그 자리를 붙잡은 채 작아지며 히어로 자리로 감
const onRoad = (t, len, f) => {
  const R = roadOf(f),
    p = R.place(t / len),
    lz = R.lz(p),
    zoom = Math.exp(lz),
    el = R.e(p),
    rr = R.r(p),
    az = R.az(p),
    c = (az * Math.PI) / 180,
    h = R.h(p);
  const m = sat((R.z1 - lz) / (R.z1 - R.zf)),
    lean = R.tip * s5(p, R.end - 0.04, 1.02),
    tall = h * 203 * zoom * flat(lean + el);
  const Y = mix(MID, 711 - R.foot - h * 203 * R.zoom * flat(R.tip), m);
  return {
    p,
    zoom,
    drop: 711 - Y - tall,
    az,
    lean,
    el,
    tilt: rr * Math.sin(c),
    roll: rr * Math.cos(c),
    px: R.x(p) + tall * Math.sin((rr * Math.PI) / 180),
  };
};
// ── 한 바퀴 더 ── flowNow.more = { base: 원래 등장 길이(초), turn: 더 도는 각도, from·top: 더 도는 회전이 시작되고 가장 빨라지는 시각(초) }
//   원래 등장(확대 훑기, 165° 회전)은 그대로 두고 그 위에 회전을 더함. 끝은 떠 있는 회전 속도(초당 11°)로 바로 이어져 멈추는 순간이 없음
const sumSS = (x) => {
  x = sat(x);
  return x * x * x - x ** 4 / 2;
}; // 부드러운 출발(ss)을 시간으로 더한 값
const riseTime = (t, m) => {
  t -= m.late * ss(t, 0, 0.9);
  const x = t - m.rise,
    w = 0.15;
  return x <= 0 ? t : t + (m.fast - 1) * (x < w ? (x * x) / 2 / w : x - w / 2);
}; // 가장 낮은 순간부터 올라오는 속도를 fast배로
const fastTurn = (t, len, m) => {
  // 빨라지는 동안의 회전 (t: 원래 시각)
  len = m.len;
  const idle = m.idle / m.fast; // idle: 히어로에서 계속 도는 속도(초당 °)
  const v = (m.turn - (idle / 2) * (len - m.top)) / ((len - m.from) / 2); // 가장 빠를 때의 속도(초당 °)
  return -(
    v * (m.top - m.from) * sumSS((t - m.from) / (m.top - m.from)) +
    v * Math.max(0, Math.min(t, len) - m.top) -
    (v - idle) * (len - m.top) * sumSS((t - m.top) / (len - m.top)) +
    idle * Math.max(0, t - len)
  );
};
// 느려지는 동안의 회전: 가장 빠른 순간(peak)부터 팽이가 풀리듯 길게 느려져 잔잔한 회전(idle)으로 이어짐. 속도가 꺾이는 곳이 없음
const swing = (t, m) => 165 * s5(sat(t / m.base), 0, 1); // 등장할 때 카메라가 도는 각도
let slowNow = null;
const slowing = (m) => {
  if (slowNow?.m === m && slowNow.key === [m.soft, m.fast, m.lag].join()) return slowNow;
  const lag = m.lag ?? 1,
    all = (t) => lag * (swing(t / lag, m) - fastTurn(t / lag, m.len, m)),
    idle = m.idle / m.fast;
  let peak = 0,
    top = 0;
  for (let t = 0.8; t < m.top * lag; t += 0.002) {
    const v = (all(t + 0.001) - all(t - 0.001)) / 0.002;
    if (v > top) {
      top = v;
      peak = t;
    }
  }
  const at = all(peak),
    rot = (t) => {
      const x = (t - peak) / m.soft;
      return at + idle * (t - peak) + (top - idle) * m.soft * (2 - (2 + x) * Math.exp(-x));
    };
  let calmAt = peak;
  while (((x) => (1 + x) * Math.exp(-x))((calmAt - peak) / m.soft) * (top - idle) + idle > 48 / m.fast) calmAt += 0.01; // 거의 다 풀린 순간(초당 48°)
  const turn = (v) => ((((v + 36) % 72) + 72) % 72) - 36; // 장식이 72°마다 반복되므로 가장 가까운 자리로만 맞춤
  return (slowNow = {
    m,
    key: [m.soft, m.fast, m.lag].join(),
    peak,
    rot,
    all,
    lag,
    calmAt,
    shift: turn(3 - (rot(calmAt) - 165)),
  }); // 거의 다 풀렸을 때 보이는 쪽을 이전과 같게
};
const moreTurn = (t, len, m) => {
  t = riseTime(t, m);
  const k = slowing(m);
  return (
    -(m.face || 0) -
    k.shift +
    (t <= k.peak ? (k.lag === 1 ? fastTurn(t, len, m) : swing(t, m) - k.all(t)) : swing(t, m) - k.rot(t))
  );
};
// 시안 2: 히어로를 지나 16번 자리까지 더 물러난 정도(0~1). 앞 구간이 다 멈추기 전에 시작해 이어짐
const goOn = (t, m) => (m.via ? ss(t, ...m.leg) : 1),
  gateOf = (t, m) => (m?.via ? ss(goOn(t, m), 0.3, 1) : 1);
const morePath = (t, len, m) => {
  const F = m.via ?? FLOAT,
    go = goOn(t, m);
  t = riseTime(t, m);
  len = m.len;
  const u = sat(t / m.base),
    a = m.pull,
    w = (v) => Math.sqrt(v + 0.03) - Math.sqrt(0.03),
    q = s5(w(sat((t - a) / (len - a))) / w(1), 0, 1); // q: 물러난 정도. 끝까지 멈춤 없이 작아짐
  const z =
      mix(Math.max(3.5, F.zoom + 0.5), F.zoom, q) *
      (1 - 0.17 * (1 - sat(u / 0.4)) ** 3) *
      (1 + m.grow * ss(t, 0, 0.62) * (1 - ss(t, 0.62, 1.55))),
    h = 0.1 + 0.72 * s5(u, -0.14, 0.7); // grow: 떨어지며 더 커지는 정도
  const o = {
    u,
    q,
    z,
    drop: mix(268 - h * 203 * z, F.foot, q) - m.deep * ss(t, 0.3, 1.05) * (1 - ss(t, 1.05, 2.9)),
    az: -165 * (1 - s5(u, 0, 1)),
    el: F.el * q,
  };
  if (m.via) {
    o.z *= (FLOAT.zoom / F.zoom) ** go;
    o.drop += (FLOAT.foot - F.foot) * go;
    o.el += (FLOAT.el - F.el) * go;
  }
  window.heroGo = go;
  window.heroGate = m.via ? ss(go, 0.3, 1) : 1;
  return o;
};
// 구간별 조명(window.flowLight): 자세마다 그 순간의 빛을 붙임
let litAt = [9, 0],
  litLand = 1,
  litSec = 99; // litLand: 단상에 내려앉는 정도(0~1)
const lit = (p, t, e) => {
  const F = window.flowLight;
  if (F) {
    litAt = [t, e];
    p.sw = F.at(t, e, e > 0 ? litSec : 99);
    p.lw = 0;
  }
  return p;
};
export function heroPose(t, len, still) {
  return lit(heroPose0(t, len, still), still ? 2.6 : t, 0);
}
function heroPose0(t, len, still) {
  const g = still ? FLOW0 : flowNow();
  if (g.more) {
    settle(sat(t / len), still);
    FLOAT.turn = floatTurn(t, len, g);
    FLOAT.k = null;
    const m = g.more,
      { u, q, z, drop, az, el } = morePath(t, len, m),
      k = window.heroLook ?? {};
    return lamp(
      {
        ...REST,
        zoom: z,
        drop,
        pan: DEPTH * z,
        az,
        turn: FLOAT.turn,
        sheen: 150 * (1 - s5(u, 0, 0.95)),
        env: mix(0.5 + 0.5 * ss(u, 0.4, 1), k.env ?? 1, q),
        spot: ss(u, 0.1, 0.8),
        rim: (1.8 - 0.5 * q) * mix(1, k.rim ?? 1, q),
        kick: (k.kick ?? 0) * q,
        px: FLOAT.px * q,
        el,
        roll: FLOAT.roll * q,
        bg: [ss(u, 0.3, 0.95), 0, ss(riseTime(t, m), ...m.text)],
        tier: [0, 0, 0],
        shadow: 0,
        fx: { follow: true, down: { a: 0.8 * (k.down ?? 1) * ss(u, 0.55, 1) } },
      },
      gateOf(t, m),
    );
  }
  if (g.path) {
    settle(sat(t / len), still);
    FLOAT.turn = floatTurn(t, len, g);
    FLOAT.k = null;
    const o = onRoad(t, len, g),
      p = o.p,
      q = s5(p, road.end, 1),
      k = window.heroLook ?? {};
    return lamp({
      ...REST,
      zoom: o.zoom,
      drop: o.drop,
      pan: DEPTH * o.zoom,
      az: o.az,
      turn: FLOAT.turn,
      tilt: o.tilt,
      roll: o.roll,
      px: o.px,
      el: o.lean + o.el,
      sheen: 150 * (1 - s5(p, 0, 1)),
      env: mix(0.62 + 0.38 * ss(p, 0.3, 1), k.env ?? 1, q),
      spot: ss(p, 0, 0.5),
      rim: (1.8 - 0.5 * q) * mix(1, k.rim ?? 1, q),
      kick: (k.kick ?? 0) * q,
      bg: [ss(p, road.end, 0.98), 0, ss(p, 0.84, 1) * (1 - ss(Math.log(o.zoom / road.zoom), 0.05, 0.17))],
      tier: [0, 0, 0],
      shadow: 0,
      fx: { follow: true, down: { a: 0.8 * (k.down ?? 1) * ss(p, 0.6, 1) } },
    });
  }
  // 스크린으로 들어온 전진을 이어받아 더 다가간 뒤, 받침→왕관을 훑고 떠 있는 크기까지 물러남
  settle(sat(t / len), still);
  const f = still ? FLOW0 : flowNow(),
    d = sat(t / len),
    u = pace59(d, f.slow),
    o = heavy(t, len, f);
  const q = s5(u, 0.28, 1),
    z = mix(Math.max(3.5, FLOAT.zoom + 0.5), FLOAT.zoom, q) * (1 - 0.17 * (1 - sat(u / 0.4)) ** 3) * o.zoom,
    h = 0.1 + 0.72 * s5(u, -0.14, 0.7);
  const k = window.heroLook ?? {}; // 고른 배경에 맞춘 트로피 조명
  FLOAT.turn = still ? 0 : floatTurn(t, len, f);
  FLOAT.k = null;
  return lamp({
    ...REST,
    zoom: z,
    drop: mix(268 - h * 203 * z, FLOAT.foot, q) + o.drop,
    pan: DEPTH * z,
    az: -(165 + f.orbit) * (1 - s5(u, 0, 1)),
    turn: FLOAT.turn,
    tilt: o.tilt,
    sheen: 150 * (1 - s5(d, 0, 0.95)),
    env: mix(0.5 + 0.5 * ss(d, 0.4, 1), k.env ?? 1, q),
    spot: ss(d, 0.1, 0.8),
    rim: (1.8 - 0.5 * q) * mix(1, k.rim ?? 1, q),
    kick: (k.kick ?? 0) * q,
    px: FLOAT.px * q,
    el: FLOAT.el * q - f.low * (1 - s5(u, 0, 0.85)),
    roll: FLOAT.roll * q,
    bg: [ss(d, 0.3, 0.95), 0, still ? 1 : ss(d, 0.78, 1)],
    tier: [0, 0, 0],
    shadow: 0,
    fx: { follow: true, down: { a: 0.8 * (k.down ?? 1) * ss(d, 0.55, 1) } },
  });
}
// 하강: 떠 있던 자세 그대로 놓여 떨어지기 시작(처음 속도 0) → 카메라가 물러나며 따라 내려감 → 도는 카드 사이 단상에 안착
//   ht·hlen: 히어로 시계. 하강 중에도 흘러서, 언제 내리거나 되돌려도 떠 있던 회전과 이어짐
const BASE = (d, h, t, land, ht, hlen) => {
  const f = flowNow(),
    pow = SPEED.pow + 0.5 * f.soft,
    fall = (v) => 1 - (1 - sat(v) ** (1.5 + 0.8 * Math.min(1, f.lift * 1.6))) ** pow;
  const e = fall(d),
    rest = 1 - e,
    left = DEPTH * rest,
    h2 = t - land * SPEED.touch,
    o = heavy(ht, hlen, f),
    up = f.lift * soft(t, 8);
  const v = f.dive,
    dive = v ? v.px * soft(t, 2 / v.at) * (1 - ss(d, 0.45, 1)) : 0; // 화면에서 실제로 떨어지는 거리
  const zoom = 1 + (FLOAT.zoom * o.zoom - 1) * rest ** (v ? 0.85 : 1.2),
    down = rest * (FLOAT.foot + o.drop - 70 * Math.sin(Math.PI * e)) - dive;
  // 회전: 정한 바퀴 수만큼 돌아 정면에 온 뒤, 멈추지 않고 아주 느린 회전으로 이어짐 (landTurn)
  const way = f.link ? -1 : 1;
  if (motionOn(ht)) FLOAT.turn = floatTurn(ht, hlen, f);
  if (FLOAT.k === null) FLOAT.k = Math.round((FLOAT.turn + way * SPEED.spin) / 360);
  // 눌림: 닿는 순간 트로피와 단상 안쪽 단이 함께 살짝 내려갔다가 돌아옴
  const dip = -0.021 * f.press * soft(t - land * 0.945, 10);
  const k = window.heroLook ?? {},
    w = 1 - ss(e, 0.05, 0.6); // 떨어지는 동안 배경은 위로 사라지고 조명은 원래대로
  return {
    ...light(1, h2),
    env: mix(1, k.env ?? 1, w),
    kick: (k.kick ?? 0) * w,
    px: (FLOAT.px + (o.px ?? 0)) * rest,
    el: (FLOAT.el + (o.el ?? 0)) * rest,
    roll: (FLOAT.roll + (o.roll ?? 0)) * rest,
    az: (o.az ?? 0) * rest,
    bg: [1 - ss(e, 0.06, 0.34), e, f.lift ? 1 - ss(e, 0.002, 0.042) : 1 - ss(e, 0.002, 0.16)],
    ll: ss(e, 0.3, 0.95),
    tier: light(sat((d - 0.5) / 0.5), h2).tier,
    rim: (1 + 0.3 * rest) * mix(1, k.rim ?? 1, w),
    zoom,
    drop: down + 17 * up,
    pan: left * zoom - down,
    turn: motionOn(ht) ? landTurn(t, land, leftTurn()) : 0,
    tilt: 5 * Math.sin(Math.PI * e) + o.tilt * rest - 1.4 * up,
    ...over(left / 203),
    dip,
    tierY: [0, -0.3 * dip, -0.6 * dip],
    fx: { follow: true, down: { a: 0.8 * mix(1, k.down ?? 1, w) * (1 - ss(e, 0.55, 0.85)) } },
  };
};
// 착지 회전: 가장 빠른 순간부터 팽이가 풀리듯 힘이 서서히 빠지고, 멈추지 않은 채 아주 느린 회전(초당 DRIFT°)으로 이어짐.
//   앞부분은 원래 하강 곡선 그대로이고, 속도와 가속도가 꺾이는 곳이 없음. A: 정면까지 남은 각도
export const DRIFT = 6;
const landTurn = (t, land, A) => {
  const a = 1.5,
    p = SPEED.pow,
    v = ((a - 1) / (p * a - 1)) ** (1 / a), // 하강이 가장 빠른 순간
    tp = v * land,
    q0 = (1 - v ** a) ** p,
    w0 = (p * a * v ** (a - 1) * (1 - v ** a) ** (p - 1)) / land,
    tau = q0 / (2 * w0),
    x = (t - tp) / tau,
    g = t < tp ? (1 - sat(t / land) ** a) ** p : w0 * tau * (2 + x) * Math.exp(-x),
    D = (s) => ((s = Math.max(0, s - tp)), s - 0.5 * (1 - Math.exp(-s / 0.5)));
  return A * g + DRIFT * (D(land + 1.3) * (1 - g) - D(t));
};
const leftTurn = () => FLOAT.turn - 360 * (FLOAT.k ?? 0);
const motionOn = (ht) => Number.isFinite(ht) && ht < 90; // 움직임 줄이기에서는 회전 없음
const MOTION = [
  // ── 단상에서 솟기 ──
  /* 1 리프트 + 카메라 한 바퀴 */ (d, h) => {
    const q = s5(d, 0, 1),
      y = lift(d);
    return {
      y,
      clip: 0,
      clipGlow: 1 - ss(d, 0.8, 0.95),
      turn: -90 * away(d),
      az: -360 * (1 - q),
      el: 9 * (1 - q),
      zoom: 1 + 0.22 * Math.sin(Math.PI * q),
      shadow: ss(d, 0.9, 1),
      fx: {
        hatch: hatch(d),
        up: { a: 0.55 * pulse(d, 0.04, 0.25, 0.55, 0.95), h: 1.7 },
        dust: { mode: 1, a: 0.8 * pulse(d, 0.1, 0.3, 0.7, 1), p: d },
      },
    };
  },
  /* 2 리프트 + 낮은 카메라 반 바퀴 */ (d) => {
    const q = s5(d, 0, 1),
      y = lift(d, 0.08, 0.82);
    return {
      y,
      clip: 0,
      clipGlow: 1 - ss(d, 0.8, 0.95),
      turn: 60 * away(d),
      az: 170 * (1 - q),
      el: -17 * (1 - q),
      zoom: 1.45 - 0.45 * q,
      rim: 1.9 - 0.9 * q,
      shadow: ss(d, 0.9, 1),
      fx: { hatch: hatch(d), up: { a: 0.5 * pulse(d, 0.02, 0.2, 0.5, 0.9), h: 2 } },
    };
  },
  /* 3 나선 상승 */ (d) => {
    const y = lift(d, 0.1, 0.95);
    return {
      y,
      clip: 0,
      clipGlow: 1 - ss(d, 0.85, 0.98),
      turn: -900 * away(d, 1.7),
      az: 150 * (1 - s5(d, 0, 1)),
      el: 14 * (1 - s5(d, 0, 1)),
      tierTurn: [90 * away(d), -90 * away(d), 45 * away(d)],
      shadow: ss(d, 0.9, 1),
      fx: { hatch: hatch(d), dust: { mode: 2, a: pulse(d, 0.05, 0.25, 0.75, 1), p: d } },
    };
  },
  /* 4 빛기둥 상승 */ (d) => {
    const y = lift(d, 0.22, 0.9);
    return {
      y,
      clip: 0,
      clipGlow: 1.4 * (1 - ss(d, 0.82, 0.96)),
      turn: -120 * away(d),
      az: -40 * (1 - s5(d, 0, 1)),
      zoom: 1.12 - 0.12 * s5(d, 0, 1),
      env: 0.08 + 0.92 * ss(d, 0.66, 1),
      spot: ss(d, 0.7, 1),
      rim: 2 - ss(d, 0.7, 1),
      shadow: ss(d, 0.92, 1),
      fx: {
        hatch: hatch(d, 1.6),
        up: { a: 1.15 * pulse(d, 0.05, 0.3, 0.62, 1), h: 3.4 },
        dust: { mode: 1, a: pulse(d, 0.1, 0.3, 0.75, 1), p: d },
      },
    };
  },
  /* 5 단상 층별 조립 */ (d) => {
    const p = [0.38, 0.19, 0].map((a) => 1 - (1 - sat((d - a) / 0.36)) ** 3),
      ty = p.map((v) => -1.5 * (1 - v)),
      y = lift(d, 0.56, 0.98);
    return {
      y: y + ty[0],
      show: d > 0.5,
      clip: ty[0],
      clipGlow: 1 - ss(d, 0.88, 0.99),
      tierY: ty,
      tierTurn: [135 * (1 - p[0]), -135 * (1 - p[1]), 90 * (1 - p[2])],
      turn: -60 * away(d),
      az: 55 * (1 - s5(d, 0, 1)),
      el: 12 * (1 - s5(d, 0, 1)),
      tier: p.map((v) => 0.35 * v + 0.65 * ss(d, 0.6, 1)),
      shadow: ss(d, 0.92, 1),
      fx: {
        hatch: { open: pulse(d, 0.5, 0.64, 0.88, 0.99), a: pulse(d, 0.48, 0.52, 0.94, 1), glow: 1 },
        up: { a: 0.6 * pulse(d, 0.54, 0.68, 0.8, 1), h: 1.8 },
      },
    };
  },
  /* 6 단상째 솟기 */ (d) => {
    const y = -2.0 * away(d, 2.6);
    return {
      y,
      standY: y,
      turn: -70 * away(d),
      az: -120 * (1 - s5(d, 0, 1)),
      el: 10 * (1 - s5(d, 0, 1)),
      zoom: 1.18 - 0.18 * s5(d, 0, 1),
      tier: [0.7, 0.7, 0.7].map((v, i) => v * ss(d, 0.05, 0.3) + 0.3 * ss(d, 0.8, 1)),
      env: 0.15 + 0.85 * ss(d, 0.4, 1),
      rim: 1.8 - 0.8 * ss(d, 0.5, 1),
      fx: { dust: { mode: 1, a: 0.9 * pulse(d, 0.1, 0.3, 0.7, 1), p: d } },
    };
  },
  // ── 카메라가 주인공 ──
  /* 7 초근접 훑기 */ (d) => {
    const q = s5(d, 0.3, 1),
      r = s5(d, 0, 0.72);
    return {
      az: -165 * (1 - s5(d, 0, 1)),
      zoom: 1 + 2.5 * (1 - q),
      focus: { h: 0.1 + 0.72 * r, at: 400, w: 1 - q },
      env: 0.5 + 0.5 * ss(d, 0.4, 1),
      rim: 1.8 - 0.8 * q,
      spot: ss(d, 0.1, 0.8),
    };
  },
  /* 8 탑뷰 크레인 */ (d) => {
    const q = s5(d, 0.05, 1),
      y = 1.25 * away(d, 2);
    return {
      y,
      ...over(y),
      turn: -150 * away(d),
      az: -110 * (1 - q),
      el: 74 * (1 - q),
      zoom: 1.35 - 0.35 * q,
      focus: { h: 0.3, at: 400, w: 1 - q },
      near: 1,
      tier: [0, 1, 2].map((i) => 0.75 * ss(d, 0.02 + i * 0.06, 0.3 + i * 0.06) + 0.25 * ss(d, 0.8, 1)),
    };
  },
  /* 9 로우앵글 반 바퀴 */ (d) => {
    const q = s5(d, 0, 1);
    return {
      az: 185 * (1 - q),
      el: -21 * (1 - q),
      zoom: 2 - q,
      focus: { h: 0.5, at: 440, w: 1 - q },
      bank: -7 * (1 - q),
      env: 0.25 + 0.75 * ss(d, 0.35, 1),
      rim: 2.2 - 1.2 * q,
      fx: { up: { a: 0.22 * pulse(d, 0, 0.2, 0.5, 1), h: 2.6 } },
    };
  },
  /* 10 어둠 속 360° */ (d) => {
    const q = s5(d, 0, 1);
    return {
      az: -400 * (1 - q),
      el: 6 * (1 - q),
      zoom: 1.28 - 0.28 * q,
      env: 0.03 + 0.97 * ss(d, 0.6, 1),
      spot: ss(d, 0.68, 1),
      rim: 2.6 * ss(d, 0, 0.15) - 1.6 * ss(d, 0.6, 1),
      tier: [0.62, 0.5, 0.38].map((a) => 0.35 * ss(d, a, a + 0.15) + 0.65 * ss(d, 0.82, 1)),
    };
  },
  /* 11 돌리 줌 */ (d) => {
    const q = s5(d, 0.05, 1),
      y = 0.3 * away(d, 2);
    return {
      y,
      ...over(y),
      dolly: 0.36 + 0.64 * q,
      zoom: (0.36 + 0.64 * q) * (1.38 - 0.38 * q),
      el: -9 * (1 - q),
      az: 28 * (1 - q),
      turn: -80 * away(d),
      focus: { h: 0.5, at: 430, w: 1 - q },
    };
  },
  /* 12 고속 턴테이블 */ (d) => {
    const up = s5(d, 0, 0.42),
      r = away(d, 2.1);
    return {
      y: -1.7 * (1 - up),
      standY: -1.7 * (1 - up),
      turn: -1800 * r,
      tierTurn: [-900 * r, 640 * r, -420 * r],
      el: 9 * (1 - s5(d, 0, 1)),
      zoom: 1.24 - 0.24 * s5(d, 0.3, 1),
      rim: 1.7 - 0.7 * ss(d, 0.6, 1),
      fx: { halo: { y: 0.02, r: 0.46 + 0.1 * r, a: 0.8 * pulse(d, 0.2, 0.4, 0.6, 0.95) } },
    };
  },
  // ── 하늘에서 ──
  /* 13 회오리 하강 */ (d) => {
    const r = away(d, 1.7),
      a = (-760 * r * Math.PI) / 180,
      y = 1.75 * away(d, 1.9);
    return {
      x: 0.62 * r * Math.sin(a),
      z: 0.62 * r * Math.cos(a),
      y,
      ...over(y),
      turn: -620 * r,
      roll: -16 * r * Math.cos(a),
      tilt: 14 * r * Math.sin(a),
      near: near(d),
      fx: { dust: { mode: 2, a: pulse(d, 0.05, 0.3, 0.7, 1), p: 1 - d } },
    };
  },
  /* 14 깃털 하강 */ (d) => {
    const w = d * Math.PI * 3.1,
      k = (1 - d) ** 0.85 * ss(d, 0, 0.1),
      y = 2.1 * away(d, 1.45);
    return {
      x: 0.4 * Math.sin(w) * k,
      y,
      ...over(y),
      roll: 21 * Math.cos(w) * k * (1 - ss(d, 0.85, 1)),
      tilt: 8 * Math.sin(w * 0.5) * k,
      turn: -140 * away(d, 1.4),
      pivot: 0.55,
      near: near(d),
    };
  },
  /* 15 유성 낙하 */ (d, h) => {
    const y = 3 * (1 - d ** 1.9),
      k = h > 0 ? Math.exp(-h * 7) : 0;
    return {
      y,
      ...over(y),
      turn: -240 * (1 - d),
      dip: h > 0 ? -0.05 * Math.exp(-h * 6) * Math.sin(h * 17) : 0,
      px: 5 * k * Math.sin(h * 70),
      py: 9 * k * Math.cos(h * 58),
      rim: 1.6 - 0.6 * ss(h, -0.1, 0.4),
      zoom: 1 + 0.06 * k,
      fx: {
        up: { a: 1.2 * (h > 0 ? Math.exp(-h * 6) : ss(d, 0, 0.1)), h: 2.6, y: y + 0.1, r: 1.05, soft: 1 },
        shock: { p: sat(h / 0.75), a: h > 0 ? 1.2 * (1 - sat(h / 0.75)) : 0 },
        dust: { mode: 3, a: h > 0 ? 1 - ss(h, 0.3, 1.1) : 0, p: sat(h / 1.1) },
      },
    };
  },
  /* 16 무중력 부유 */ (d) => {
    const q = s5(d, 0.08, 0.74),
      y = mix(1.1, 0.42, s5(d, 0, 0.6)) * (1 - s5(d, 0.62, 1)) + 0.05 * Math.sin(d * 9) * (1 - ss(d, 0.5, 0.8));
    return {
      x: -1.25 * (1 - s5(d, 0, 0.5)),
      y,
      ...over(y),
      pivot: 0.5,
      roll: 215 * (1 - q),
      tilt: 95 * (1 - q),
      turn: -200 * (1 - s5(d, 0, 1)),
      near: near(d),
      fx: { dust: { mode: 0, a: 0.5 * pulse(d, 0.05, 0.25, 0.6, 0.95), p: 0.15 + 0.2 * d } },
    };
  },
  /* 17 스포트라이트 하강 */ (d) => {
    const y = 1.9 * away(d, 1.8);
    return {
      y,
      ...over(y),
      turn: -110 * away(d),
      env: 0.12 + 0.88 * ss(d, 0.7, 1),
      spot: 1.6 * ss(d, 0, 0.2) - 0.6 * ss(d, 0.75, 1),
      rim: 1.1 - 0.1 * ss(d, 0.7, 1),
      near: near(d),
      fx: {
        down: { a: 0.62 * pulse(d, 0, 0.2, 0.62, 1) },
        dust: { mode: 1, a: 0.6 * pulse(d, 0.1, 0.3, 0.7, 1), p: d * 0.5 },
      },
    };
  },
  /* 18 공중제비 */ (d) => {
    const y = 2.0 * away(d, 1.7) + 0.3 * Math.sin(Math.PI * sat(d * 1.15)) * (1 - d);
    return {
      y,
      ...over(y),
      pivot: 0.5,
      tilt: 540 * away(d, 1.75),
      turn: -160 * away(d),
      z: 0.7 * away(d, 2),
      near: near(d),
    };
  },
  // ── 공간을 가로질러 ──
  /* 19 깊은 곳에서 돌진 */ (d) => {
    const q = 1 - (1 - sat(d / 0.66)) ** 3,
      y = 0.62 * (1 - s5(d, 0.58, 1));
    return {
      z: -6.4 * (1 - q) + 0.35 * Math.sin(Math.PI * ss(d, 0.4, 1)),
      y: y + 0.5 * (1 - q),
      ...over(y),
      size: 0.12 + 0.88 * q,
      turn: -480 * away(d, 2),
      rim: 1.7 - 0.7 * ss(d, 0.6, 1),
      near: near(d),
      fx: { dust: { mode: 4, a: pulse(d, 0, 0.12, 0.4, 0.68), p: d } },
    };
  },
  /* 20 카메라 옆 스침 */ (d) => {
    const e = 1 - (1 - d) ** 1.9,
      [x, y, z] = bez(e, [-1.15, -0.35, 2.9], [1.25, 0.75, 1.7], [0.25, 1.35, -0.5], [0, 0, 0]);
    return {
      x,
      y,
      z,
      ...over(y),
      roll: 26 * away(d, 1.5),
      tilt: -22 * away(d, 1.5),
      turn: -330 * away(d, 1.8),
      pivot: 0.5,
      near: near(d),
    };
  },
  /* 21 카드 길 활공 */ (d) => {
    const e = 1 - (1 - d) ** 1.8,
      [x, y, z] = bez(e, [1.9, 1.55, -0.4], [-1.9, 2.0, 0.7], [-0.1, 1.35, 0.3], [0, 0, 0]),
      k = away(d, 1.4);
    return { x, y, z, ...over(y), roll: 24 * k * Math.cos(d * 5), turn: 420 * away(d, 1.8), pivot: 0.5, near: near(d) };
  },
  /* 22 자이로 링 */ (d) => {
    const q = s5(d, 0.52, 0.96),
      k = 1 - s5(d, 0.1, 0.86),
      y = 0.55 * (1 - s5(d, 0.55, 1)) + 1.6 * (1 - s5(d, 0, 0.4));
    return {
      y,
      ...over(y),
      turn: -260 * away(d),
      near: 1,
      fx: { gyro: { a: ss(d, 0.02, 0.16) * (1 - ss(d, 0.94, 1.0)), q, k, y } },
    };
  },
  // ── 모습이 만들어지며 ──
  /* 23 빛 입자 집결 */ (d) => {
    const y = 0.32 * (1 - s5(d, 0.66, 1));
    return {
      y,
      ...over(y),
      diss: 1 - ss(d, 0.46, 0.8),
      show: d > 0.45,
      turn: -150 * away(d),
      az: -50 * (1 - s5(d, 0, 1)),
      fx: { dust: { mode: 0, a: 1.7 * pulse(d, 0, 0.15, 0.72, 0.95), p: s5(d, 0.02, 0.66) } },
    };
  },
  /* 24 스캔 생성 */ (d) => {
    const s = 1.04 * s5(d, 0.1, 0.84);
    return {
      scan: d >= 0.86 ? 99 : s,
      show: d > 0.1,
      az: -170 * (1 - s5(d, 0, 1)),
      el: 7 * (1 - s5(d, 0, 1)),
      zoom: 1.2 - 0.2 * s5(d, 0, 1),
      shadow: ss(d, 0.1, 0.3),
      fx: {
        halo: { y: s, r: 0.37, a: 1.2 * pulse(d, 0.05, 0.14, 0.8, 0.9) },
        up: { a: 0.28 * pulse(d, 0.05, 0.2, 0.7, 0.95), h: 1.35, r: 1.15 },
      },
    };
  },
  /* 25 조각 조립 */ (d) => {
    const from = [
      [-1.6, 0.1, 0.2],
      [1.6, 0.25, 0.1],
      [-1.3, 0.8, -0.5],
      [1.4, 0.9, 0.5],
      [0, 1.6, 0],
    ];
    const cut = from.map((v, i) => {
      const r = 1 - (1 - (1 - sat((d - i * 0.125) / 0.48)) ** 3);
      return [v[0] * r, v[1] * r, v[2] * r, (i % 2 ? 2.6 : -2.6) * r];
    });
    return {
      cut,
      shadow: ss(d, 0.3, 0.5),
      az: 45 * (1 - s5(d, 0, 1)),
      el: 6 * (1 - s5(d, 0, 1)),
      zoom: 1.1 - 0.1 * s5(d, 0, 1),
    };
  },
  /* 26 층층이 회전 잠금 */ (d) => {
    const cut = [0, 1, 2, 3, 4].map((i) => {
      const r = 1 - s5(d, 0.16 + i * 0.13, 0.46 + i * 0.13);
      return [0, i * 0.085 * (1 - s5(d, 0.3 + i * 0.08, 0.94)), 0, (i % 2 ? 1 : -1) * (3.3 + i * 0.5) * r];
    });
    const y = 1.7 * (1 - s5(d, 0, 0.36)) + 0.1 * (1 - s5(d, 0.7, 1));
    return { cut, y, ...over(y), zoom: 1.12 - 0.12 * s5(d, 0.4, 1), rim: 1.6 - 0.6 * ss(d, 0.6, 1), near: near(d) };
  },
  /* 27 디졸브 점화 */ (d) => {
    const y = 0.22 * (1 - s5(d, 0.6, 1));
    return {
      y,
      ...over(y),
      show: d > 0.04,
      diss: 1 - ss(d, 0.04, 0.82),
      turn: 60 * away(d),
      az: 80 * (1 - s5(d, 0, 1)),
      env: 0.2 + 0.8 * ss(d, 0.5, 1),
      fx: { dust: { mode: 5, a: pulse(d, 0.08, 0.25, 0.6, 0.92), p: d } },
    };
  },
  /* 28 유리 파편 개봉 */ (d, h, t, land) => {
    const p = sat((t - land * 0.5) / (land * 0.5 + 0.5));
    return {
      turn: -70 * away(d),
      az: -65 * (1 - s5(d, 0, 1)),
      zoom: 1.25 - 0.25 * s5(d, 0.4, 1),
      env: 0.3 + 0.7 * ss(d, 0.5, 0.9),
      rim: 1.8 - 0.8 * ss(d, 0.5, 1),
      px: 4 * Math.sin(t * 80) * pulse(d, 0.36, 0.46, 0.5, 0.56),
      fx: {
        glass: { p, a: 1 - ss(p, 0.55, 1), crack: ss(d, 0.2, 0.5) },
        flash: { a: 0.8 * pulse(d, 0.48, 0.52, 0.53, 0.7) },
        dust: { mode: 6, a: pulse(d, 0.48, 0.53, 0.7, 1), p },
      },
    };
  },
  /* 29 꽃잎 케이스 개봉 */ (d) => {
    const o = s5(d, 0.16, 0.78);
    return {
      turn: -130 * away(d),
      az: 60 * (1 - s5(d, 0, 1)),
      el: 16 * (1 - s5(d, 0.1, 1)),
      zoom: 1.12 - 0.12 * s5(d, 0, 1),
      env: 0.3 + 0.7 * ss(d, 0.4, 1),
      fx: {
        petals: { open: o, fold: s5(d, 0.5, 1), a: 1 - ss(d, 0.97, 1) },
        up: { a: 0.7 * pulse(d, 0.16, 0.36, 0.55, 0.95), h: 2.2 },
      },
    };
  },
  /* 30 분신 합체 */ (d) => {
    const r = 1 - s5(d, 0.04, 0.64),
      y = 0.4 * (1 - s5(d, 0.62, 1));
    return {
      y,
      ...over(y),
      show: d > 0.6,
      turn: -260 * (1 - s5(d, 0, 1)),
      near: near(d),
      fx: {
        ghosts: { r: 1.02 * r, spin: 250 * (1 - s5(d, 0, 0.7)), y: y + 0.5 * r, a: d < 0.635 ? 1 : 0 },
        flash: { a: 0.85 * pulse(d, 0.57, 0.635, 0.645, 0.8) },
        dust: { mode: 6, a: pulse(d, 0.6, 0.66, 0.75, 1), p: sat((d - 0.6) / 0.4) },
      },
    };
  },
];
export function introPose(t, land, n = 0, ht = 99, hlen = 2) {
  const d = sat(t / land),
    h = t - land;
  const p = { ...REST, ...light(d, h), ...(n < 0 ? BASE : MOTION[n])(d, h, t, land, ht, hlen) };
  // 끝나는 순간 확정값과 정확히 이어지도록, 마지막에는 빛 배율을 1로 모음
  const e = ss(h, 0.1, 1.2);
  for (const k of ['env', 'spot', 'rim', 'shadow', 'spread', 'near']) p[k] = mix(p[k], 1, e);
  p.tier = p.tier.map((v) => mix(v, 1, e));
  const m = window.flowNow?.more;
  if (n < 0 && m && p.bg) p.bg[2] *= ss(riseTime(Math.max(0, ht - t), m), ...m.text); // 로고가 다 나오기 전에 내리면 그때 밝기에서 사라짐
  litSec = t - land;
  litLand = sat((t - land * 0.86) / (land * 0.14 + 1.25));
  return lit(lamp(p, n < 0 ? gateOf(ht, m) : 1), ht, p.bg?.[1] ?? 1);
}

// ── 트로피 재질에 얹는 기능: 단상 아래 숨김(clip) · 아래→위 생성(scan) · 흩어짐(diss) · 5조각 분해(cut) ──
const CUP = {
  uInv: { value: new THREE.Matrix4() },
  uSpin: { value: new THREE.Matrix4() },
  uClip: { value: -99 },
  uClipGlow: { value: 0 },
  uScan: { value: 99 },
  uDiss: { value: 0 },
  uCut: { value: 0 },
  uSl: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) },
  uGold: { value: new THREE.Vector4() },
  uGoldK: { value: new THREE.Vector3() },
  uGoldY: { value: 9 },
  uGemOn: { value: 0 },
  uGemA: { value: new THREE.Vector3() },
  uGemB: { value: new THREE.Vector3() },
  uGemK: { value: new THREE.Vector2() },
  uPrism: { value: 0 }, // 6안 프리즘의 보석 반짝임. 0이면 꺼짐
  uPrismK: { value: new THREE.Vector4(...PRISM) },
  uPolishS: { value: new THREE.Vector4(...SOFT) }, // 별도 시안: 보석 안쪽을 채우는 넓은 빛
  uPolish: { value: new THREE.Vector4(1, 1, 0, 0) }, // 별도 시안(polish.js): 주광 폭 · 세기 · 금속 적용량 · 사파이어 적용량
  uGemP: { value: Array.from({ length: 35 }, () => new THREE.Vector4(0, 0, 1, 9)) },
  uNekP: { value: Array.from({ length: 35 }, () => new THREE.Vector4(0, 0, 1, 9)) },
  uFa: { value: new THREE.Vector4(1, 0, 0, 0) },
  uFb: { value: new THREE.Vector4(0, 0, 1, 0) },
  uFz: { value: 0 },
  uFc: { value: new THREE.Vector2(0, 0.31) },
  uTop: { value: new THREE.Vector4() },
  uTopP: { value: new THREE.Vector3() },
  uTopC: { value: new THREE.Vector3(1, 1, 1) },
  uRf: { value: new THREE.Vector4(0, 0.4, 0, 1) }, // 팀 색 반사광: 컵 세기 · 넓이 · 쪽(-1 왼쪽, 1 오른쪽) · 길이
  uRfC: { value: new THREE.Vector3(1, 1, 1) },
  uGlow: { value: 0 }, // 팀 조명 색이 은색에 비치는 반사광의 세기
  uEdge: { value: new THREE.Vector3(1, 1, 1) }, // 반사광의 팀 색
  uRfW: { value: new THREE.Vector3(0, 0.78, 0.6) }, // 왕관: 세기 · 아래 경계 · 넓이
  uRfS: { value: new THREE.Vector2(0, 0.55) }, // 기둥과 받침 세기 · 컵과 기둥이 나뉘는 높이(받침 0, 왕관 끝 1)
  uRfB: { value: new THREE.Vector2(0, 1) }, // 카메라가 있는 쪽(좌우 각도)
  uLit: { value: 0 },
  uGain: { value: 0.289 },
  uFill: { value: 1 },
  uBox: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
  uBoxI: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) },
};
// 금속에 비치는 조명판 네 장(uBox: 각도·높이·너비·길이, uBoxI: 세기·번짐)과 둘레를 두르는 은은한 띠(uFill). uLit 0이면 원래 반사
const LITGLSL = `uniform float uLit,uGain,uFill;uniform vec4 uBox[4];uniform vec2 uBoxI[4];
float litBand(float el,float c,float h,float f){return 1.-smoothstep(-f,f,abs(el-c)-h*.5);}
${POLISHBOX}
vec3 litFill(vec3 R,float rough){float el=degrees(asin(clamp(R.y,-1.,1.))),blur=rough*62.;
  float g=sqrt(196.+blur*blur),b=(.66*litBand(el,52.,34.,g)+.24*litBand(el,4.,16.,g)+.46*litBand(el,-38.,26.,g))*uFill;
  return b*vec3(.9,.95,1.)+vec3(.05,.055,.07);}
vec3 litRoom(vec3 R,float rough){return (vec3(litBox(R,rough))+litFill(R,rough))*uGain;}`;
const LITENV =
  '#ifdef USE_ENVMAP\n' +
  LITGLSL +
  '\n#endif\n' +
  THREE.ShaderChunk.envmap_physical_pars_fragment
    .replace(
      'return PI * envMapColor.rgb * envMapIntensity;',
      'return PI*mix(envMapColor.rgb*envMapIntensity,litRoom(worldNormal,1.),uLit);',
    )
    .replace(
      'return envMapColor.rgb * envMapIntensity;',
      'return mix(envMapColor.rgb*envMapIntensity,litRoom(reflectVec,roughness),uLit);',
    );
const STANDLIT = {
  uTopS: { value: new THREE.Vector2(0, 1) }, // 배경 조명이 단상에 닿는 빛: 세기 · 범위
  uTopSC: { value: new THREE.Vector3(1, 1, 1) },
  uSt: { value: new THREE.Vector4(0, 0, 0, 0.5) }, // 단상의 팀 색 반사광: 윗면 · 옆면 · 모서리 · 넓이
  uStC: { value: new THREE.Vector3(1, 1, 1) },
  uSoft: { value: new THREE.Vector3(0, 1, 1) },
  uTex: { value: new THREE.Vector3(1, 1, 0) },
  uRim: { value: new THREE.Vector4() },
  uRimB: { value: new THREE.Vector3() },
  uAz: { value: 0 },
  uLit: { value: 0 },
  uGain: { value: 0.289 },
  uFill: { value: 1 },
  uBox: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
  uBoxI: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) },
}; // 단상에 비치는 조명
// ── 보석 ── 깎인 면(평면) 목록. 앞(z)이 바깥을 향하는 보석과, 기둥을 두르는 팔각 보석(y가 위)
const DEG = Math.PI / 180;
const cutPlanes = (kind) => {
  const P = [],
    ring = (n, tilt, d, off = 0) => {
      const a = tilt * DEG;
      for (let i = 0; i < n; i++) {
        const f = (2 * Math.PI * (i + off)) / n;
        P.push([Math.cos(f) * Math.sin(a), Math.sin(f) * Math.sin(a), Math.cos(a), d]);
      }
    };
  if (kind === 1) {
    P.push([0, 0, 1, 0.5]);
    ring(8, 28, 0.72);
    ring(8, 52, 0.93);
    ring(8, 128, 0.9);
    ring(8, 152, 0.78);
  } // 에메랄드(계단) 컷
  else if (kind === 2) {
    P.push([0, 0, 1, 0.62]);
    ring(8, 24, 0.74, 0.5);
    ring(8, 42, 0.89);
    ring(8, 132, 0.9, 0.5);
    ring(8, 144, 0.8);
  } // 잔 커팅
  else {
    P.push([0, 0, 1, 0.56]);
    ring(8, 24, 0.72, 0.5);
    ring(8, 37, 0.8);
    ring(8, 136, 0.83);
    ring(8, 139, 0.86, 0.5);
  } // 라운드
  return P;
};
const neckPlanes = (kind) => {
  const P = [
      [0, 1, 0, 0.4],
      [0, -1, 0, 0.311],
    ],
    ring = (nr, ny, d, off, n = 8) => {
      for (let i = 0; i < n; i++) {
        const f = 31.5 * DEG + (2 * Math.PI * (i + off)) / n;
        P.push([Math.sin(f) * nr, ny, Math.cos(f) * nr, d]);
      }
    };
  ring(0.656, 0.755, 0.623, 0);
  ring(0.887, -0.461, 0.833, 0);
  if (kind === 1) {
    ring(0.82, 0.572, 0.735, 0);
  } else if (kind === 2) {
    ring(0.72, 0.694, 0.672, 0.5, 16);
  } else {
    ring(0.7, 0.714, 0.668, 0.5);
    ring(0.86, -0.51, 0.845, 0.5);
  }
  return P;
};
let gemKind = -1;
const setLook = () => {
  const { gold: g, gem: j } = window.cupLook ?? {};
  if (!g) return;
  const c = new THREE.Color(g.c);
  CUP.uGold.value.set(c.r, c.g, c.b, g.on === 0 ? 0 : 1);
  CUP.uGoldK.value.set(g.k ?? 1, g.p ?? 1, g.r ?? 0);
  CUP.uGoldY.value = window.cupLook.split ?? 9;
  CUP.uGemOn.value = j.on === 0 ? 0 : 1;
  if (j.on === 0) return;
  CUP.uGemA.value.set(...j.a);
  CUP.uGemB.value.set(...j.b);
  CUP.uGemK.value.set(j.g, j.w);
  if (gemKind !== j.cut) {
    gemKind = j.cut;
    for (const [u, P] of [
      [CUP.uGemP, cutPlanes(j.cut)],
      [CUP.uNekP, neckPlanes(j.cut)],
    ])
      u.value.forEach((v, i) => (P[i] ? v.set(...P[i]) : v.set(0, 0, 1, 99)));
  }
};
// 시선이 깎인 면에서 꺾여 들어가 안쪽 면에 두세 번 반사된 뒤 나와 닿는 빛을 더함. 지나온 길이만큼 색이 짙어짐
const FOOTGLSL = `uniform vec4 uFa,uFb;uniform float uFz;uniform vec2 uFc;
${POLISHROOM}
vec3 footRoom(vec3 R,float rough){   // 받침만 따로 비추는 빛. 받침 위쪽은 원래 빛 그대로
  vec3 L=polishedRoom(R,rough);float w=1.-smoothstep(uFc.y-.038,uFc.y,vL.y);if(w<.002)return L;
  float y=clamp(vL.y/.3,0.,1.),id=floor(vL.y/.043),a=radians(uFa.z*(y-.5)+uFc.x*((2.*y-1.)*(2.*y-1.)-.33)+uFb.w*(fract(sin(id*12.99)*43758.5)-.5)),c=cos(a),s=sin(a);
  float el=degrees(asin(clamp(R.y,-1.,1.))),az=degrees(atan(R.x,R.z)),v=litBox(vec3(c*R.x+s*R.z,R.y,c*R.z-s*R.x),min(1.,rough+uFa.y))*uFa.x;
  float lead=cos(radians(az-uBox[0].x)),cam=abs(mod(az-uFz+540.,360.)-180.);
  v+=uFa.w*6.5*(1.-smoothstep(8.,30.,abs(el-37.)))*(.22+.78*smoothstep(-.7,.95,lead));                       // 가로 결: 위에서 내려와 마디마다 가로로 맺힘
  float ca=(cam-124.)/20.;v+=uFb.y*7.*exp(-ca*ca)*(1.-smoothstep(30.,62.,abs(el-8.)));                                // 양쪽 가장자리
  v*=uFb.x>=0.?mix(1.,smoothstep(.05,1.,y),uFb.x):mix(1.,1.-smoothstep(.12,.8,y),-uFb.x);
  return mix(L,(vec3(v)+litFill(R,min(1.,rough+uFa.y*.5))*uFb.z)*uGain,w);}`;
const GEMGLSL = `uniform float uGemOn;uniform vec3 uGemA,uGemB;uniform vec2 uGemK;uniform vec4 uGemP[35],uNekP[35];uniform mat4 uInv,uSpin;
vec3 gemCen=vec3(0.);float gemRad=1.;mat3 gemAxis=mat3(1.);bool gemNeck=false;
vec4 gemPl(int i){return gemNeck?uNekP[i]:uGemP[i];}
float gemStudio(vec3 w){   // 보석 전용 작은 등: 카메라 기준으로 고정돼 있어 트로피가 돌면 면마다 번쩍임
  vec3 v=normalize((viewMatrix*vec4(w,0.)).xyz);float s=.012+.13*smoothstep(.1,1.,v.y);
  s+=2.6*smoothstep(.86,.93,dot(v,vec3(-.52,.62,.587)))+5.*smoothstep(.975,.992,dot(v,vec3(.6,.35,.72)))+3.4*smoothstep(.965,.985,dot(v,vec3(-.15,-.45,.88)))+2.*smoothstep(.9,.95,dot(v,vec3(.2,.93,.3)))+3.*smoothstep(.95,.98,dot(v,vec3(-.9,.05,.43)))+1.1*smoothstep(.9,.96,dot(v,vec3(.93,-.2,.3)))+4.*smoothstep(.98,.993,dot(v,vec3(.28,-.75,.6)));
  return s;}
vec3 gemEnv(vec3 d){vec3 w=normalize(mat3(uSpin)*(gemAxis*d));return min(max(litRoom(w,.05)-.05,0.),vec3(3.))*.6+gemStudio(w)*.7;}
${POLISHGEM}
vec3 gemTrace(vec3 p,vec3 d){
  float tn=-1e3,tf=1e3,far=-1e3;vec3 n=-d,nb=-d;
  for(int i=0;i<35;i++){vec4 P=gemPl(i);if(P.w>9.)break;float k=dot(P.xyz,d),h=P.w-dot(P.xyz,p),t=h/(abs(k)<1e-7?(k<0.?-1e-7:1e-7):k);if(k<0.){if(t>tn){tn=t;n=P.xyz;}}else tf=min(tf,t);if(-h>far){far=-h;nb=P.xyz;}}
  if(tn>=tf){n=nb;tn=0.;}
  p+=d*tn;float c=max(0.,-dot(n,d)),F=.077+.923*pow(1.-c,5.);
  vec3 surface=firstEnv(reflect(d,n))*F*uGemK.y,col=vec3(0.),T=vec3(1.-F),e=refract(d,n,1./1.76);p-=n*1e-3;
  for(int b=0;b<4;b++){
    float t=1e3;vec3 m=vec3(0.,0.,1.);for(int i=0;i<35;i++){vec4 P=gemPl(i);if(P.w>9.)break;float k=dot(P.xyz,e);if(k>1e-4){float u=(P.w-dot(P.xyz,p))/k;if(u<t&&u>-.02){t=u;m=P.xyz;}}}
    if(t>50.)break;t=max(t,0.);p+=e*t;T*=exp(-uGemA*t);
    vec3 o=refract(e,-m,1.76);float R=1.;if(dot(o,o)>.01){float q=max(0.,dot(o,m));R=.077+.923*pow(1.-q,5.);col+=T*(1.-R)*innerEnv(o)*uGemK.x;}
    T*=R;if(b==3||max(T.b,T.g)<.02){col+=T*innerEnv(e)*.55*uGemK.x;break;}
    e=reflect(e,m);p-=m*1e-3;}
  return finishGem(surface,col);}
bool gemFind(vec3 L){   // 어느 보석인지 높이와 방향으로 찾음
  vec2 q=L.xz-vec2(-.0017,-.0005);float a=atan(q.x,q.y),st,of,rr;gemNeck=false;
  if(L.y>.9){st=1.256637;of=.5986;rr=.2352;gemCen.y=.9355;gemRad=.0141;}
  else if(L.y>.7){st=1.256637;of=.6056;rr=.2912;gemCen.y=.7614;gemRad=.0291;}
  else if(L.y<.3345&&length(q)>.088){st=1.047198;of=.5236;rr=.1018;gemCen.y=.3215;gemRad=.0121;}
  else{gemNeck=true;gemCen=vec3(-.0017,.3625,-.0005);gemRad=.0915;gemAxis=mat3(1.);return true;}
  a=floor((a-of)/st+.5)*st+of;vec3 z=vec3(sin(a),0.,cos(a));gemCen.xz=z.xz*rr+vec2(-.0017,-.0005);gemAxis=mat3(vec3(z.z,0.,-z.x),vec3(0.,1.,0.),z);return true;}
vec3 gemColor(vec3 L){
  gemFind(L);
  vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz,p=transpose(gemAxis)*(L-gemCen)/gemRad,o=transpose(gemAxis)*(cam-gemCen)/gemRad;
  vec3 dx=dFdx(L),dy=dFdy(L);dx=transpose(gemAxis)*dx/gemRad;dy=transpose(gemAxis)*dy/gemRad;
  float px=max(length(dx),length(dy));int N=px>.05?4:2;vec3 c=vec3(0.);
  for(int i=0;i<N;i++){vec2 j=N==2?(i==0?vec2(-.25,-.25):vec2(.25,.25)):(i==0?vec2(-.125,-.375):i==1?vec2(.375,-.125):i==2?vec2(.125,.375):vec2(-.375,.125));vec3 q=p+clamp(dx,-.3,.3)*j.x+clamp(dy,-.3,.3)*j.y;vec3 g=gemTrace(q,normalize(q-o));c+=g/(1.+max(g.r,max(g.g,g.b))*.18);}
  return c/float(N);}`;
export function patchCup(root, key) {
  const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || seen.has(o.material)) return;
    const m = o.material,
      before = m.onBeforeCompile;
    seen.add(m);
    m.customProgramCacheKey = () => key;
    m.onBeforeCompile = (sh, r) => {
      before.call(m, sh, r);
      Object.assign(sh.uniforms, CUP);
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform mat4 uInv,uSpin;uniform vec4 uSl[5];varying vec3 vL;varying float vWy,vS;',
        )
        .replace(
          '#include <project_vertex>',
          `
        vec3 L=(uInv*modelMatrix*vec4(transformed,1.)).xyz;vL=L;
        vS=clamp(floor(L.y*5.),0.,4.);vec4 q=uSl[int(vS)];float qc=cos(q.w),qs=sin(q.w);
        L=vec3(qc*L.x+qs*L.z,L.y,qc*L.z-qs*L.x)+q.xyz;
        vec4 wp=uSpin*vec4(L,1.);vWy=wp.y;
        vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
        #ifndef FLAT_SHADED
        if(q.w!=0.){vec3 nw=inverseTransformDirection(vNormal,viewMatrix);nw=vec3(qc*nw.x+qs*nw.z,nw.y,qc*nw.z-qs*nw.x);vNormal=normalize((viewMatrix*vec4(nw,0.)).xyz);}
        #endif`,
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
        uniform float uClip,uClipGlow,uScan,uDiss,uCut;uniform vec4 uGold;uniform vec3 uGoldK;uniform float uGoldY;uniform vec4 uTop,uRf;uniform float uGlow;uniform vec3 uEdge;uniform vec3 uTopP,uTopC,uRfC;uniform vec2 uRfB,uRfS;uniform vec3 uRfW;float gemMask=0.,goldMask=0.;varying vec3 vL;varying float vWy,vS;
        float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`,
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
        float edge=0.;
        if(vWy<uClip||vL.y>uScan)discard;
        if(uCut>.5&&abs(vS-floor(vS+.5))>.02)discard;
        if(uDiss>.001){float nz=(n3(vL*11.)*.65+n3(vL*27.)*.35)*.8+.1+(.5-vL.y)*-.12;float lim=mix(.12,.88,uDiss);if(nz<lim)discard;edge+=.75*smoothstep(.045,0.,nz-lim);}
        edge+=smoothstep(.045,0.,uScan-vL.y)+uClipGlow*.3*smoothstep(.13,0.,vWy-uClip);`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        {   // 금색과 파란 보석 자리를 표면 그림의 색으로 찾음
          vec3 c=diffuseColor.rgb;float warm=(c.r-c.b)/max(c.r,1e-4);goldMask=smoothstep(.12,.36,warm)*step(c.b,c.g)*step(vL.y,uGoldY);gemMask=smoothstep(.55,.8,(c.b-c.r)/max(c.b,1e-3))*step(.02,c.b);
          float l=pow(clamp(dot(c,vec3(.36,.5,.14))/.72,0.,1.4),uGoldK.y);diffuseColor.rgb=mix(c,min(uGold.rgb*l,vec3(1.)),goldMask*uGold.w);
        }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=min(1.,roughnessFactor+uGoldK.z*goldMask*uGold.w);',
        )
        .replace(
          '#include <envmap_physical_pars_fragment>',
          LITENV.replace('vec3 getIBLIrradiance', FOOTGLSL + '\nvec3 getIBLIrradiance')
            .replace('litRoom(reflectVec,roughness)', 'footRoom(reflectVec,roughness)') +
            '\n' +
            GEMGLSL,
        )
        .replace(
          '#include <lights_fragment_end>',
          '#include <lights_fragment_end>\n#ifdef USE_ENVMAP\nreflectedLight.directSpecular*=1.-uLit;reflectedLight.directDiffuse*=1.-uLit;\n#endif',
        )
        .replace(
          '#include <opaque_fragment>',
          `outgoingLight*=mix(1.,uGoldK.x,goldMask*uGold.w);if(uGemOn>.5&&gemMask>.01)outgoingLight=mix(outgoingLight,gemColor(vL),gemMask);
        if(uTop.x>.001){   // 배경 조명이 왕관 위에서 닿는 빛: 가까울수록 밝고, 아래로 갈수록 사라짐
          vec3 wp=(uSpin*vec4(vL,1.)).xyz,to=uTopP-wp,l=normalize(to),n=inverseTransformDirection(normal,viewMatrix),e=normalize(cameraPosition-wp);
          float up=smoothstep(1.-.36*uTop.y,1.,vL.y),k=uTop.x*up/(.55+1.5*dot(to,to))*${key === 'cup-full' ? 'mix(.25,1.,clamp(vShade,0.,1.))' : '1.'};
          float d=pow(max(dot(n,l)*.6+.4,0.),2.2),r=max(dot(reflect(-e,n),l),0.),g=pow(r,mix(26.,7.,roughnessFactor))+.35*pow(r,3.);
          vec3 base=mix(vec3(.62),diffuseColor.rgb,.55);
          // 원래 반사를 살린 채 밝히고(금속 결 유지), 빛을 향한 면에는 반사광을, 모서리 쪽에는 옅은 면빛을 더함
          outgoingLight=outgoingLight*(1.+1.5*k)+uTopC*k*(1.-.55*gemMask)*(base*g*1.25+diffuseColor.rgb*d*.62*(.45+.55*up));
        }
        if(max(max(uRf.x,uRfS.x),uRfW.x)>.001){   // 팀 색 반사광: 뒤쪽 배경 빛이 금속에 비침. 옆으로 돌아선 면과 가장자리일수록 뒤가 비쳐 팀 색이 돌고, 앞면은 은색으로 남음
          vec3 wp=(uSpin*vec4(vL,1.)).xyz,n=inverseTransformDirection(normal,viewMatrix),e=normalize(cameraPosition-wp),R=reflect(-e,n),bk=vec3(-uRfB.x,0.,-uRfB.y);
          float wide=uRf.y,soft=roughnessFactor*.5,sx=dot(n,vec3(uRfB.y,0.,-uRfB.x));
          float s=smoothstep(mix(.7,-1.5,wide)-soft,mix(1.05,.35,wide)+soft*.4,dot(R,bk));                         // 뒤를 향한 정도
          s*=.6+.9*exp(-(1.-dot(R,normalize(bk+vec3(0.,.55,0.))))*mix(5.,1.6,wide))+.25*max(-R.y,0.);                       // 빛이 맺힌 뒤쪽 위가 가장 밝고, 아래에는 연기 빛이 옅게
          float sd=mix(1.,smoothstep(-.3,.3,sx*sign(uRf.z)),abs(uRf.z)),top=smoothstep(uRfW.y-.05,uRfW.y+.07,vL.y);  // top: 왕관(뿔과 테두리). 세기를 따로 씀
          s*=sd*(1.-top)*smoothstep(.86-1.16*uRf.w,1.16-1.16*uRf.w,vL.y);
          float shade=(1.-.8*gemMask)*${key === 'cup-full' ? 'mix(.3,1.,clamp(vShade,0.,1.))' : '1.'};
          s*=mix(uRfS.x,uRf.x,smoothstep(uRfS.y-.13,uRfS.y+.13,vL.y))*shade;
          if(uRfW.x>.001&&top>.001){   // 왕관: 바로 위에 맺힌 빛을 받는 자리라, 가장자리뿐 아니라 위와 앞을 향한 면에도 팀 색이 맺힘
            vec3 l=normalize(uTopP-wp);float w=uRfW.z,g=pow(max(dot(R,l),0.),mix(9.,2.2,w)),d=smoothstep(mix(.75,-.5,w),1.,dot(n,l)),rim=smoothstep(mix(.35,-.6,w),1.,dot(R,bk));
            s+=uRfW.x*top*sd*shade*(rim+g*.85+d*w)*mix(.8,1.15,smoothstep(uRfW.y,1.,vL.y));
          }
          float hold=min(s*.9,.9);
          outgoingLight=outgoingLight*mix(vec3(1.),uRfC*1.1+.04,hold)+uRfC*mix(vec3(.8),diffuseColor.rgb,.5)*s*.3;
        }
        if(uGlow>.001){   // 팀 조명 색 반사광: 트로피 바깥 윤곽에만 걸림. 안쪽 장식과 앞면의 은색은 그대로
          vec3 wp=(uSpin*vec4(vL,1.)).xyz,v=normalize(vViewPosition),tc=uEdge.rgb/max(max(uEdge.r,max(uEdge.g,uEdge.b)),1e-3);
          vec2 rd=normalize(wp.xz+vec2(1e-4)),ed=normalize(cameraPosition.xz-wp.xz);
          float nv=max(dot(normal,v),0.),lu=dot(outgoingLight,vec3(.3,.55,.15));
          float side=smoothstep(.5,.08,dot(rd,ed)),rim=pow(1.-nv,1.7);                 // side: 카메라에서 볼 때 트로피의 옆 끝인 정도
          float k=side*smoothstep(.12,.72,rim)*(1.-.96*gemMask)*(1.-.35*goldMask);
          outgoingLight=mix(outgoingLight,tc*(lu*.9+.16+.62*rim),min(k*uGlow,.94));
        }
        outgoingLight+=vec3(.2,.42,1.)*edge*1.7;
#include <opaque_fragment>`,
        );
    };
    m.needsUpdate = true;
  });
}

// ── 효과: 단상 뚜껑 · 빛기둥 · 충격 고리 · 입자 · 유리 · 꽃잎 케이스 · 자이로 링 · 분신 ──
export function makeFx(scene, homes) {
  const g = new THREE.Group();
  scene.add(g);
  const glowMat = (fragment, uniforms, more = {}) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms,
      vertexShader:
        'varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec2 v;varying vec3 n,e;uniform float a;' + fragment,
      ...more,
    });
  const add = (geo, mat, order = 5) => {
    const o = new THREE.Mesh(geo, mat);
    o.visible = false;
    o.renderOrder = order;
    o.frustumCulled = false;
    g.add(o);
    return o;
  };
  const cool = 'vec3 c=vec3(.26,.44,1.);',
    ice = 'vec3 c=vec3(.34,.48,.8);';
  const shaft = (top, bottom, flip) =>
    add(
      new THREE.CylinderGeometry(top, bottom, 1, 64, 1, true).translate(0, 0.5, 0),
      glowMat(
        `${cool}uniform float soft;void main(){float f=pow(abs(dot(normalize(n),e)),1.6);float y=max(0.,${flip ? 'v.y' : '1.-v.y'});float k=a*f*pow(y,${flip ? '.8' : '1.7'})*smoothstep(0.,.06,${flip ? '1.-v.y+.06' : 'v.y+.03'})*${flip ? '.34' : '.62'};k*=mix(1.,smoothstep(0.,.3,v.y),soft);gl_FragColor=vec4(mix(c*vec3(.56,.5,.62),vec3(.5,.55,.74),k*.6)*k,k);}`,
        { a: { value: 0 }, soft: { value: 0 } },
        { side: THREE.BackSide },
      ),
    );
  const up = [shaft(0.34, 0.27), shaft(0.2, 0.15)],
    down = [shaft(0.1, 0.46, true), shaft(0.05, 0.3, true)];
  const flat = (r, frag, u, y) => {
    const o = add(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), glowMat(frag, u));
    o.position.y = y;
    return o;
  };
  const halo = flat(
    1,
    `uniform float r;${ice}void main(){float q=length(v-.5)*2.;float k=a*(exp(-pow((q-r)/.012,2.))+.35*exp(-pow((q-r)/.05,2.))+.10*smoothstep(r,0.,q));gl_FragColor=vec4(c*k,min(k,1.));}`,
    { a: { value: 0 }, r: { value: 0.4 } },
    0,
  );
  const shock = flat(
    2,
    `uniform float p;${ice}void main(){float q=length(v-.5)*2.;float R=.3+.62*(1.-pow(1.-p,2.5));float k=a*(exp(-pow((q-R)/.02,2.))+.4*exp(-pow((q-R)/.07,2.))*step(q,R+.1));gl_FragColor=vec4(c*k,min(k,1.));}`,
    { a: { value: 0 }, p: { value: 0 } },
    -0.2,
  );
  const flash = add(
    new THREE.PlaneGeometry(3.4, 3.4),
    glowMat(
      `${ice}void main(){float q=length(v-.5)*2.;float k=a*(.9*exp(-q*q*26.)+.5*exp(-q*q*6.))*smoothstep(1.,.6,q);k=min(k,1.);gl_FragColor=vec4(mix(c*.8,vec3(1.),k*k*.8)*k,k);}`,
      { a: { value: 0 } },
      { depthTest: false },
    ),
    9,
  );
  // 단상 뚜껑: 8장 날개가 돌며 열리는 조리개 (열린 안쪽은 어둡고 가장자리에서 빛이 올라옴)
  const hatch = add(
    new THREE.CircleGeometry(0.31, 96).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: { a: { value: 0 }, open: { value: 0 }, glow: { value: 1 } },
      vertexShader:
        'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;uniform float a,open,glow;void main(){float m=-9.,s=-9.,id=0.;for(int i=0;i<8;i++){float t=float(i)*.785398+open*1.15;float q=dot(p,vec2(cos(t),sin(t)));if(q>m){s=m;m=q;id=float(i);}else if(q>s)s=q;}
      float R=open*.285,ins=smoothstep(.0025,-.0025,m-R),q=length(p);
      vec3 blade=vec3(.012,.014,.02)+vec3(.05,.06,.085)*pow(.5+.5*sin(id*2.4+q*9.),2.);blade+=vec3(.35,.5,.85)*(smoothstep(.006,0.,m-s)*.35*step(R,m)+smoothstep(.012,0.,abs(m-R))*open*1.2);
      vec3 hole=vec3(.25,.42,.85)*glow*(.10+.9*pow(q/.3,3.))*open;
      vec3 c=mix(blade,hole,ins);float al=a*smoothstep(.31,.3,q);gl_FragColor=vec4(c,al);}`,
    }),
    2,
  );
  hatch.position.y = 0.0022;
  // 입자 (0 모여서 트로피가 됨 · 1 솟는 먼지 · 2 나선 · 3 바닥 충격 · 4 스쳐 가는 빛줄기 · 5 떠오르는 불씨 · 6 폭발)
  const N = 7000,
    home = new Float32Array(N * 3),
    seed = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const k = Math.floor((Math.random() * homes.length) / 3) * 3;
    home.set([homes[k], homes[k + 1], homes[k + 2]], i * 3);
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(home, 3));
  pg.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const dust = new THREE.Points(
    pg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: { a: { value: 0 }, p: { value: 0 }, mode: { value: 0 }, px: { value: 2 }, uSpin: CUP.uSpin },
      vertexShader: `attribute vec4 seed;uniform float a,p,mode,px;uniform mat4 uSpin;varying float al;
      void main(){vec4 s=seed;float T=6.28318;vec3 w;float k=1.,z=1.;vec3 dir=normalize(vec3(s.x-.5,s.y-.5,s.z-.5)+.0001);
      if(mode<.5){vec3 h=(uSpin*vec4(position,1.)).xyz;float e=clamp((p*1.45-.45*s.w),0.,1.);e=e*e*(3.-2.*e);vec3 o=h+dir*(.5+1.3*s.x);float t=(1.-e)*(1.6+s.y*2.);vec3 q=mix(o,h,e);w=vec3(q.x*cos(t)+q.z*sin(t),q.y,q.z*cos(t)-q.x*sin(t));k=.35+.65*e;z=1.25-.55*e;}
      else if(mode<1.5){float f=fract(s.y+p*(.5+.7*s.z));float t=s.x*T,r=.05+.3*sqrt(s.w)+.18*f;w=vec3(r*cos(t),f*1.7,r*sin(t));k=step(s.z,.3)*sin(f*3.1416);z=1.1;}
      else if(mode<2.5){float f=fract(s.y+p*1.1);float t=f*T*2.2+floor(s.x*3.)*T/3.+p*7.+(s.z-.5)*.35,r=.46+.05*(s.w-.5);w=vec3(r*cos(t),f*1.5-.05,r*sin(t));k=step(s.z,.5)*sin(f*3.1416);}
      else if(mode<3.5){float t=s.x*T,e=1.-pow(1.-p,3.);float r=.3+(.35+1.25*s.y)*e;w=vec3(r*cos(t),.02+.5*s.z*s.z*sin(p*3.1416)-.16*step(.45,r),r*sin(t));k=step(s.w,.5);z=1.5;}
      else if(mode<4.5){float t=s.x*T,r=.35+1.2*s.y;float f=fract(s.z+p*2.6);w=vec3(r*cos(t),.55+r*sin(t),mix(-6.,3.2,f));k=step(s.w,.16)*sin(f*3.1416);z=1.2;}
      else if(mode<5.5){vec3 h=(uSpin*vec4(position,1.)).xyz;float f=fract(s.y+p*1.4);w=h+vec3((s.x-.5)*.35*f,f*.6,(s.z-.5)*.35*f);k=step(s.w,.35)*(1.-f)*step(abs(position.y-p*1.1),.32);z=1.2;}
      else if(mode>6.5){float f=fract(s.y+p*(.7+.6*s.z));float t=s.x*T,r=.32+.75*s.w;w=vec3(r*cos(t),-1.3+3.6*f,r*sin(t));k=step(fract(s.x*91.7+s.z*13.3),.045)*sin(f*3.1416);z=1.5;}
      else{vec3 h=(uSpin*vec4(position,1.)).xyz;float e=1.-pow(1.-p,3.);w=h+dir*e*(.3+1.1*s.w)-vec3(0.,.35*p*p,0.);k=step(fract(s.x*57.+s.y*31.),.45)*(1.-p);z=1.2;}
      vec4 m=viewMatrix*modelMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*z*(.8+1.5*s.w*s.w)*4.6/max(.6,-m.z);al=a*k;}`,
      fragmentShader:
        'varying float al;void main(){float q=length(gl_PointCoord-.5)*2.;float k=al*pow(max(0.,1.-q),1.6);if(k<.004)discard;k=min(k*1.5,1.);vec3 c=mix(vec3(.22,.34,.62),vec3(.95),k*k*.7);gl_FragColor=vec4(c*k,k);}',
    }),
  );
  dust.visible = false;
  dust.frustumCulled = false;
  dust.renderOrder = 6;
  g.add(dust);
  // 유리 상자 (팔각 기둥을 삼각 조각으로 나눔)
  const cells = [],
    RO = 16,
    HI = 9,
    rr = 0.43,
    hh = 1.2 / HI,
    ww = 2 * rr * Math.sin(Math.PI / RO);
  for (let i = 0; i < RO; i++)
    for (let j = 0; j < HI; j++)
      for (let k = 0; k < 2; k++)
        cells.push({
          a: ((i + 0.5) / RO) * TAU,
          y: (j + 0.5) * hh,
          k,
          s: [Math.random(), Math.random(), Math.random(), Math.random()],
        });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-ww / 2, -hh / 2, 0, ww / 2, -hh / 2, 0, -ww / 2, hh / 2, 0], 3),
  );
  tri.computeVertexNormals();
  const glass = new THREE.InstancedMesh(
    tri,
    new THREE.MeshStandardMaterial({
      color: 0xdbe7ff,
      roughness: 0.04,
      metalness: 1,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    cells.length,
  );
  glass.visible = false;
  glass.frustumCulled = false;
  glass.renderOrder = 7;
  g.add(glass);
  // 꽃잎 케이스 · 자이로 링
  const dark = new THREE.MeshStandardMaterial({
      color: 0x2a2c34,
      roughness: 0.24,
      metalness: 0.9,
      side: THREE.DoubleSide,
    }),
    lit = new THREE.MeshStandardMaterial({
      color: 0xe6e8f2,
      roughness: 0.16,
      metalness: 0.94,
      emissive: 0xb8d2ff,
      emissiveIntensity: 0.5,
    });
  const petals = Array.from({ length: 8 }, (_, i) => {
    const o = new THREE.Group(),
      w = 0.312,
      f = new THREE.Group();
    o.rotation.y = (i * TAU) / 8 + 0.05;
    f.position.z = 0.37;
    const shape = new THREE.Shape(
        [
          [-w / 2, 0],
          [w / 2, 0],
          [w / 2, 0.82],
          [0, 1.16],
          [-w / 2, 0.82],
        ].map((p) => new THREE.Vector2(...p)),
      ),
      body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }), dark);
    f.add(body);
    for (const [x1, y1, x2, y2] of [
      [-w / 2, 0, -w / 2, 0.82],
      [w / 2, 0, w / 2, 0.82],
      [-w / 2, 0.82, 0, 1.16],
      [w / 2, 0.82, 0, 1.16],
    ]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.007, Math.hypot(x2 - x1, y2 - y1), 0.02), lit);
      b.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0.006);
      b.rotation.z = -Math.atan2(x2 - x1, y2 - y1);
      f.add(b);
    }
    o.add(f);
    o.visible = false;
    g.add(o);
    return { o, f };
  });
  const gyro = [0.423, 0.546, 0.67].map((r) => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0095, 14, 160), lit);
    o.visible = false;
    g.add(o);
    return o;
  });
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    P = new THREE.Vector3(),
    S = new THREE.Vector3();
  let ghosts = null;
  return {
    addGhosts(root) {
      ghosts = Array.from({ length: 5 }, () => {
        const o = new THREE.Group();
        o.add(root.clone());
        o.visible = false;
        scene.add(o);
        return o;
      });
    },
    set(fx, yaw, px, camera, center) {
      g.position.y = fx.follow ? Math.max(0, center - 0.55) : 0; // 빛과 먼지가 트로피를 따라 내려옴
      const on = (o, a) => (o.visible = a > 0.004);
      for (const m of up)
        if (on(m, fx.up?.a ?? 0)) {
          m.material.uniforms.a.value = fx.up.a;
          m.material.uniforms.soft.value = fx.up.soft ?? 0;
          m.position.set(0, fx.up.y ?? 0, 0);
          m.scale.set(fx.up.r ?? 1, fx.up.h, fx.up.r ?? 1);
        }
      for (const m of down)
        if (on(m, fx.down?.a ?? 0)) {
          m.material.uniforms.a.value = fx.down.a;
          m.scale.set(1, 3.3, 1);
        }
      const u = (o, v, a = v?.a ?? 0) => {
        if (on(o, a)) for (const k in v) if (o.material.uniforms[k]) o.material.uniforms[k].value = v[k];
      };
      u(hatch, fx.hatch);
      u(halo, fx.halo);
      if (fx.halo) halo.position.y = fx.halo.y;
      u(shock, fx.shock);
      u(flash, fx.flash);
      flash.quaternion.copy(camera.quaternion);
      flash.position.set(0, center, 0);
      u(dust, fx.dust);
      dust.material.uniforms.px.value = px * 2.1;
      if (on(glass, fx.glass?.a ?? 0)) {
        const { p, a, crack } = fx.glass;
        glass.material.opacity = (0.26 + 0.3 * sat(p * 3)) * a;
        cells.forEach((c, i) => {
          const out = 1 - (1 - p) ** 3,
            R = rr + (0.3 + 1.5 * c.s[0]) * out + crack * 0.012 * c.s[1],
            x = c.a + (c.s[1] - 0.5) * out;
          E.set(
            (c.s[2] - 0.5) * 9 * p + crack * 0.1 * (c.s[2] - 0.5),
            x + (c.s[3] - 0.5) * 8 * p,
            (c.k ? Math.PI : 0) + (c.s[0] - 0.5) * 7 * p,
          );
          P.set(Math.sin(x) * R, c.y + (c.s[2] - 0.3) * 0.7 * out - 1.1 * p * p, Math.cos(x) * R);
          const z = (1 - 0.012 - crack * 0.05) * (1 - 0.6 * p);
          glass.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), S.set(z, z, z)));
        });
        glass.instanceMatrix.needsUpdate = true;
      }
      petals.forEach(({ o, f }, i) => {
        if (!(o.visible = (fx.petals?.a ?? 0) > 0.01)) return;
        const v = fx.petals,
          e = sat(v.open * 1.25 - (i % 2) * 0.25);
        f.rotation.x = -0.11 + 1.75 * e;
        const k = Math.max(0.001, 1 - v.fold);
        f.scale.set(0.3 + 0.7 * k, k, 1);
      });
      gyro.forEach((o, i) => {
        if (!(o.visible = (fx.gyro?.a ?? 0) > 0.01)) return;
        const { k, q, y, a } = fx.gyro,
          big = (1 + 0.38 * (1 - q)) * (0.2 + 0.8 * a);
        o.scale.setScalar(big);
        o.rotation.set(Math.PI / 2 + k * (4 + i * 2.6), k * (i % 2 ? -5 : 6), 0);
        o.position.y = mix(y + 0.5, [-0.006, -0.077, -0.148][i], q);
      });
      ghosts?.forEach((o, i) => {
        if (!(o.visible = (fx.ghosts?.a ?? 0) > 0.5)) return;
        const v = fx.ghosts,
          a = ((i * 72 + v.spin) * Math.PI) / 180;
        o.position.set(Math.sin(a) * v.r, v.y, Math.cos(a) * v.r);
        o.rotation.y = yaw + a * 0.6;
      });
    },
  };
}

// 시점: 좌우 각도·위아래 각도(도), 크기, 위치(px), 자동 회전
const HIGH = { grow: 1.16, low: 23 }; // 하이라이트의 트로피: 크기 배수 · 단상과 함께 아래로 내린 거리(px). 히어로에는 영향 없음
export const DEFAULT_VIEW = { yaw: 0, pitch: 8.8, zoom: 1, x: 0, y: 0, turn: true };
export const VIEW_RANGE = { yaw: [-180, 180], pitch: [-15, 60], zoom: [0.6, 1.8], x: [-120, 120], y: [-160, 60] };
export function cleanView(v) {
  const out = { ...DEFAULT_VIEW };
  for (const k in VIEW_RANGE)
    if (Number.isFinite(v?.[k])) out[k] = Math.min(VIEW_RANGE[k][1], Math.max(VIEW_RANGE[k][0], v[k]));
  if (typeof v?.turn === 'boolean') out.turn = v.turn;
  return out;
}

export function mountTrophy(
  box,
  {
    view: first = {},
    stand = 'stone',
    fullParts,
    lightParts,
    turnSeconds = 14,
    isActive = () => true,
    onState = () => {},
  },
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.max(2, Math.min((devicePixelRatio || 1) * 1.5, 3)); // 화면보다 촘촘하게 그려 계단 현상 제거

  const scene = new THREE.Scene();
  let finish = null;

  // 트로피 높이 = 1. 300px 상자에서 232px을 차지하고, 단상과 같은 각도로 살짝 내려다봅니다.
  // 상자는 390×640px이고 트로피 바닥은 위에서 534px. 크기 1이면 트로피 높이가 232px입니다.
  const W = 390,
    H = 640,
    HEAD = 240,
    FLOOR = 534,
    UNIT = 232,
    AIM = 0.4655,
    rad = THREE.MathUtils.degToRad;
  const dist = 300 / 232 / (2 * Math.tan(rad(8)));
  const camera = new THREE.PerspectiveCamera(
    2 * THREE.MathUtils.radToDeg(Math.atan(H / UNIT / 2 / dist)),
    W / H,
    1,
    12,
  );
  let view = { ...DEFAULT_VIEW, ...first },
    pose = REST,
    motion = -1,
    fx = null,
    side = 0, // side: 양옆으로 넓힌 폭
    grow = 1,
    low = 0;
  const marks = { floor: new THREE.Vector3(), mid: new THREE.Vector3() };
  const aimCamera = () => {
    // pose: 등장 중 카메라가 도는 각도(az·el), 다가감(zoom·dolly), 화면에서 볼 높이(focus)
    const p = rad(view.pitch + pose.el),
      az = rad(pose.az),
      z = view.zoom * pose.zoom,
      D = dist * pose.dolly;
    camera.position.set(Math.sin(az) * Math.cos(p) * D, AIM + Math.sin(p) * D, Math.cos(az) * Math.cos(p) * D);
    camera.lookAt(0, AIM, 0);
    if (pose.bank) camera.rotateZ(rad(pose.bank));
    camera.zoom = z;
    // 크기나 높이 각도를 바꿔도 바닥 위치는 그대로 두고, 옮긴 만큼만 움직입니다.
    const px = ((UNIT * z) / pose.dolly) * Math.cos(p),
      drop = AIM * px;
    let py = pose.py + low;
    if (pose.focus) py += pose.focus.w * (pose.focus.at - (204 + FLOOR + view.y - pose.focus.h * px)); // 204: 화면 위에서 상자까지
    camera.setViewOffset(
      W,
      H,
      -view.x - pose.px - side,
      H / 2 - FLOOR + drop - view.y - HEAD - py,
      W + side * 2,
      H + HEAD,
    ); // HEAD: 위로 넓힌 만큼(화면 위치는 그대로)
    camera.updateMatrixWorld();
    marks.floor.set(0, 0, 0).project(camera);
    marks.mid.set(0, 0.5, 0).project(camera);
    if (finish) {
      finish.material.uniforms.floorY.value = marks.floor.y / 2 + 0.5;
      finish.material.uniforms.mid.value.set(marks.mid.x / 2 + 0.5, marks.mid.y / 2 + 0.5);
    }
    scene.environmentRotation.y = rad(pose.sheen ?? 0);
    scene.environmentRotation.x = rad(view.pitch + 5.6); // 조명도 보는 각도만큼 따라 기울임
  };
  const stands = {};
  let base = null,
    grand = false;
  // 스포트라이트는 단상과 트로피 윗부분을 비춥니다. 웅장한 모드에서만 켜집니다.
  // 조명: 어두운 공간에 위에서 떨어지는 차가운 흰 빛 + 뒤 양옆에서 가장자리를 비추는 은빛 림 라이트
  const spot = new THREE.SpotLight(0xeef4ff, 0, 0, 0.42, 0.75, 0);
  spot.position.set(0, 4.4, 0.5);
  spot.target.position.set(0, 0.2, 0);
  const back = new THREE.DirectionalLight(0xd4e2ff, 0);
  back.position.set(-2.4, 1.6, -2.4);
  const back2 = new THREE.DirectionalLight(0xd4e2ff, 0);
  back2.position.set(2.4, 1.6, -2.4);
  const kick = [-1, 1].map((x) => {
    const l = new THREE.DirectionalLight(0xe4002b, 0);
    l.position.set(2.2 * x, -0.5, -1.5);
    scene.add(l);
    return l;
  }); // 배경 색이 금속 옆면에 묻는 빛
  const fill = new THREE.DirectionalLight(0xbfd0ff, 0);
  fill.position.set(0, 0.8, 3);
  scene.add(spot, spot.target, back, back2, fill);
  // 시안 67: 고른 조명(window.RIG)의 직접 조명 다섯 개와 반사판 지도
  const rigL = Array.from({ length: 5 }, () => {
    const l = new THREE.DirectionalLight(0xffffff, 0);
    scene.add(l);
    return l;
  });
  let rigNow = null,
    baseEnv = null,
    pm = null;
  const toWorld = (az, el) => {
    const a = rad(az),
      e = rad(el);
    return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  };
  const rigData = (S, col) => {
    const W2 = 512,
      H2 = 256,
      px = new Float32Array(W2 * H2 * 4);
    for (let y = 0; y < H2; y++)
      for (let x = 0; x < W2; x++) {
        const e = Math.PI * ((y + 0.5) / H2 - 0.5),
          a = 2 * Math.PI * ((x + 0.5) / W2 - 0.5),
          dx = Math.cos(e) * Math.cos(a),
          dy = Math.sin(e),
          dz = Math.cos(e) * Math.sin(a),
          az = (Math.atan2(dx, dz) * 180) / Math.PI,
          el = (e * 180) / Math.PI,
          o = (y * W2 + x) * 4;
        let R = 0.05,
          G = 0.055,
          B = 0.07;
        for (const [sa, se, w, h, i, c, f] of S) {
          let da = Math.abs(((az - sa + 540) % 360) - 180) * Math.max(0.18, Math.cos(e));
          const de = Math.abs(el - se),
            qx = da - w / 2,
            qy = de - h / 2,
            d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
          const v = i * (1 - ss(d, -f, f));
          if (v > 0) {
            const k = col(c);
            R += v * k[0];
            G += v * k[1];
            B += v * k[2];
          }
        }
        px[o] = R;
        px[o + 1] = G;
        px[o + 2] = B;
        px[o + 3] = 1;
      }
    return px;
  };
  const envOf = (px) => {
    const t = new THREE.DataTexture(px, 512, 256, THREE.RGBAFormat, THREE.FloatType);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    pm ??= new THREE.PMREMGenerator(renderer);
    const rt = pm.fromEquirectangular(t);
    t.dispose();
    return rt.texture;
  };
  // 원래 반사와 고른 조명의 반사를 12단계로 미리 섞어 둠 → 물러나는 동안 금속이 깜빡이지 않고 서서히 바뀜
  const STEPS = 12;
  let baseData = null;
  const blendRig = () => {
    if (!rigNow || rigNow.mix || !baseData) return;
    const { data, width: w } = baseData,
      q = w / 512,
      a = window.LIGHT.env,
      b = rigNow.env * 1.7;
    rigNow.mix = Array.from({ length: STEPS - 1 }, (_, i) => {
      const m = (i + 1) / STEPS,
        px = new Float32Array(512 * 256 * 4);
      for (let y = 0; y < 256; y++)
        for (let x = 0; x < 512; x++) {
          const o = (y * 512 + x) * 4,
            n = (Math.floor((y + 0.5) * q) * w + Math.floor((x + 0.5) * q)) * 4;
          for (let c = 0; c < 3; c++) px[o + c] = data[n + c] * a * (1 - m) + rigNow.px[o + c] * b * m;
          px[o + 3] = 1;
        }
      return envOf(px);
    });
  };
  const TINT = new THREE.Color();
  const keyOf = (R, col) => {
    const k = [0, 0, 0];
    for (const [i, c] of [...R[4].map((d) => [d[2], d[3]]), ...R[5].map((d) => [d[4] * 0.6, d[5]])])
      col(c).forEach((v, j) => {
        k[j] += v * i;
      });
    const m = Math.max(...k) || 1;
    return k.map((v) => (v / m) ** 1.7);
  };
  let rigWas = null;
  const setRig = (R, col) => {
    if (R !== rigWas) {
      rigWas = R;
      if (R) {
        const px = rigData(R[5], col);
        rigNow = { px, map: envOf(px), env: R[6], key: keyOf(R, col) };
        blendRig();
      } else rigNow = null;
    }
    rigL.forEach((l, i) => {
      const d = R?.[4][i];
      l.userData.i = d ? d[2] : 0;
      l.userData.d = d;
      if (d) {
        l.position.set(...toWorld(d[0], d[1])).multiplyScalar(4);
        l.color.setRGB(...col(d[3]), THREE.LinearSRGBColorSpace);
      }
    });
  };
  window.LIGHT = { spot: 8, rim: 6, fill: 0.3, env: 0.5 }; // 조명 세기 (조절용)
  const paint = () => base.paint(getComputedStyle(box).getPropertyValue('--rgb').split(',').map(Number));
  const setStand = (kind) => {
    if (base) scene.remove(base.group);
    base = stands[kind] ??= /^look/.test(kind)
      ? kind === 'look5'
        ? steelStand()
        : metalStand(Number(kind.slice(4)))
      : makeStand(kind);
    scene.add(base.group);
    grand = kind.startsWith('look'); // 3D 단상 10종 (트로피와 같은 장면·각도)
    const L = window.LIGHT,
      on = kind.startsWith('look');
    spot.intensity = on ? L.spot : 0;
    back.intensity = back2.intensity = on ? L.rim : 0;
    fill.intensity = on ? L.fill : 0;
    scene.environmentIntensity = on ? L.env : 1;
    paint();
  };
  setStand(stand);

  const spin = new THREE.Group();
  spin.rotation.order = 'ZXY';
  scene.add(spin);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let fit = null;
  const measure = (root) => {
    // 받침대 중심을 회전축으로
    root.updateMatrixWorld(true);
    const all = new THREE.Box3().setFromObject(root),
      base = new THREE.Box3(),
      v = new THREE.Vector3();
    const h = all.max.y - all.min.y;
    root.traverse((m) => {
      if (!m.isMesh) return;
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        if (v.y < all.min.y + h * 0.05) base.expandByPoint(v);
      }
    });
    const c = base.getCenter(v);
    return { s: 1 / h, x: c.x, y: all.min.y, z: c.z };
  };
  const load = async (name, parts) => {
    const root = (await loader.parseAsync(await fetchModel(name), MODEL)).scene;
    fit ??= measure(root);
    root.scale.multiplyScalar(fit.s);
    root.position.set(-fit.x * fit.s, -fit.y * fit.s, -fit.z * fit.s);
    const sharp = renderer.capabilities.getMaxAnisotropy();
    root.traverse((m) => {
      if (!m.isMesh) return;
      m.material.transparent = false;
      m.material.depthWrite = true;
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap'])
        if (m.material[k]) m.material[k].anisotropy = sharp;
    });
    return root;
  };

  const resize = () => {
    renderer.setPixelRatio(ratio);
    side = Math.ceil(Math.max(0, (box.parentElement.clientWidth - W) / 2));
    renderer.domElement.style.left = -side + 'px';
    renderer.domElement.style.width = W + side * 2 + 'px';
    renderer.setSize(box.clientWidth + side * 2, box.clientHeight + HEAD, false);
    if (finish) {
      const w = renderer.domElement.width,
        h = renderer.domElement.height;
      finish.target.setSize(w, h);
      finish.material.uniforms.px.value.set(ratio / w, ratio / h);
    }
  };
  let mirrorSpin = null,
    playing = false,
    onIdle = [],
    lift0,
    cupAt = { x: 0, y: 0, t: 0 };
  const applyPose = () => {
    const L = window.LIGHT;
    const sunk = pose.bg ? pose.bg[1] : 1; // 하이라이트로 내려온 정도
    grow = mix(1, HIGH.grow, sunk);
    low = HIGH.low * sunk;
    aimCamera();
    spin.visible = pose.show;
    spin.rotation.x = rad(pose.tilt);
    spin.rotation.z = rad(pose.roll);
    spin.scale.setScalar(pose.size * grow);
    if (pose.drop || pose.pan) {
      // 화면에서 정확히 drop(px)만큼 위에 오도록 높이를 구하고, 단상은 카드와 같은 거리(pan)만큼 내려 둠
      const at = (y, z) => ((1 - marks.mid.set(pose.x, y, z).project(camera).y) / 2) * (H + HEAD),
        goal = at(0, 0) - pose.drop;
      let y = pose.drop / UNIT / view.zoom / pose.zoom;
      for (let i = 0; i < 4; i++) {
        const a = at(y, pose.z),
          b = at(y + 0.01, pose.z);
        y += (goal - a) / ((b - a) / 0.01);
      }
      pose.y = y;
      pose.standY = -pose.pan / (UNIT * view.zoom * pose.zoom);
    }
    window.followCam?.(pose.zoom, pose.pan, ((1 - marks.floor.y) / 2) * (H + HEAD));
    spin.position.set(pose.x, pose.y + pose.dip, pose.z);
    if (pose.pivot) {
      const v = marks.mid.set(0, pose.pivot * pose.size, 0).applyEuler(spin.rotation);
      spin.position.sub(v);
      spin.position.y += pose.pivot;
    } // 트로피 가운데를 중심으로 회전
    // 마무리 단계의 색 번짐 중심과 바탕 빛도 움직이는 트로피를 따라감
    const u = finish.material.uniforms,
      m = marks.mid.set(pose.x, 0.5 + pose.y, pose.z).project(camera);
    u.mid.value.set(m.x / 2 + 0.5, m.y / 2 + 0.5);
    const now = performance.now(),
      gap = now - cupAt.t;
    if (gap <= 0) {
    } else if (playing && SPEED.blur && gap < 120)
      u.vel.value.set(u.mid.value.x - cupAt.x, u.mid.value.y - cupAt.y).multiplyScalar((16.7 / gap) * 0.5 * SPEED.blur);
    else u.vel.value.set(0, 0);
    cupAt = { x: u.mid.value.x, y: u.mid.value.y, t: now };
    u.lift.value.copy(lift0).multiplyScalar(pose.env);
    SINK.copy(SINK0).multiplyScalar(pose.env);
    {
      const S = STUDIO.rig(pose.sw),
        k = S ? S.on * (window.flowLight?.k ?? 0) : 0;
      CUP.uLit.value = k;
      CUP.uPrism.value = POLISH.glint;
      CUP.uPrismK.value.set(...PRISM);
      CUP.uPolishS.value.set(...SOFT);
      writePolish(CUP.uPolish.value, S, litAt[0]);

      setLook(); // 구간별 조명. 카메라가 돌아도 화면에서 같은 방향으로 비침
      if (S) {
        S.box.forEach((b, i) => {
          CUP.uBox.value[i].set(b[0] + pose.az, b[1], b[2], b[3]);
          CUP.uBoxI.value[i].set(b[4], b[5]);
        });
        CUP.uFill.value = S.fill;
        const q = window.flowLight.foot(litAt[1], litSec, litAt[0]);
        CUP.uFa.value.set(q[0], q[1], q[2], q[3]);
        CUP.uFb.value.set(q[4], q[5], q[6], q[7]);
        CUP.uFz.value = pose.az;
        CUP.uFc.value.set(q[8], q[9]);
        const f = 1 - k * (0.78 + 0.1 * ss(litAt[1], 0.1, 0.7));
        u.lift.value.multiplyScalar(f);
        SINK.multiplyScalar(f);
      }
    }
    {
      const T = window.crownLight,
        a = rad(pose.az);
      CUP.uTop.value.set(T?.k ?? 0, T?.r ?? 1, 0, 0);
      CUP.uRf.value.set(...(T?.g ?? [0, 0.4, 0, 1]));
      CUP.uRfS.value.set(...(T?.b ?? [0, 0.55]));
      CUP.uRfW.value.set(...(T?.w ?? [0, 0.78, 0.6]));
      STANDLIT.uSt.value.set(...(T?.p ?? [0, 0, 0, 0.5]));
      CUP.uRfB.value.set(Math.sin(a), Math.cos(a));
      STANDLIT.uTopS.value.set(T?.s?.[0] ?? 0, T?.s?.[1] ?? 1);
      if (T) {
        // 트로피 바로 위, 화면 쪽으로 조금 나온 자리. 카메라가 돌아도 화면에서 같은 곳
        CUP.uRfC.value.set(...T.f.map((c) => 0.06 + 0.94 * c ** 2.2)); // 화면 색 → 빛의 양. 형광처럼 튀지 않게 흰빛을 조금 섞음
        STANDLIT.uStC.value.set(...T.f.map((c) => 0.06 + 0.94 * c ** 2.2));
        CUP.uTopC.value.set(...T.c);
        STANDLIT.uTopSC.value.set(...T.c);
        CUP.uTopP.value
          .set(T.x * Math.cos(a) + 0.42 * Math.sin(a), 1.4, 0.42 * Math.cos(a) - T.x * Math.sin(a))
          .multiplyScalar(pose.size)
          .add(spin.position);
      }
    }
    {
      const F = window.flowLight,
        S = F?.stand?.(litLand, STUDIO.landed(litSec));
      STANDLIT.uLit.value = S ? S.on * F.k : 0;
      if (S) {
        S.box.forEach((b, i) => {
          STANDLIT.uBox.value[i].set(b[0] + pose.az, b[1], b[2], b[3]);
          STANDLIT.uBoxI.value[i].set(b[4], b[5]);
        });
        STANDLIT.uFill.value = S.fill;
        const q = S.rim;
        STANDLIT.uRim.value.set(q[0], q[1], q[2] + pose.az, q[3]);
        STANDLIT.uRimB.value.set(q[4], q[5], q[6]);
        STANDLIT.uAz.value = pose.az;
        STANDLIT.uTex.value.set(...S.tex);
        STANDLIT.uSoft.value.set(...F.soft(litSec));
      }
    }
    STUDIO.apply(CUP, STANDLIT);
    if (!grand) return;
    scene.environmentIntensity = L.env * pose.env;
    spot.intensity = L.spot * pose.spot;
    back.intensity = back2.intensity = L.rim * pose.rim;
    fill.intensity = L.fill * pose.env;
    if (pose.kick) {
      const c = getComputedStyle(document.getElementById('phero'))
        .getPropertyValue('--rgb')
        .split(',')
        .map((v) => +v / 255);
      kick.forEach((l) => l.color.setRGB(...c, THREE.SRGBColorSpace));
    }
    kick.forEach((l) => {
      l.intensity = L.rim * 1.05 * (pose.kick || 0);
    });
    // 고른 조명이 켜진 정도 w. 하이라이트로 내려가면서 원래 조명으로 돌아감 (물러나는 동안은 섞인 반사를 씀)
    const w = rigNow ? sat((pose.lw ?? 1) * (window.lightK ?? 1)) : 0,
      lr = (pose.lr ?? 1) * 1;
    if (baseEnv) {
      const m =
        w >= 1
          ? rigNow.map
          : w > 0 && rigNow.mix
            ? rigNow.mix[Math.max(0, Math.min(STEPS - 2, Math.round(w * STEPS) - 1))]
            : baseEnv;
      if (scene.environment !== m) scene.environment = m;
      if (base.body && !base.own) {
        base.own = true;
      }
      if (base.body) for (const b of base.body) b.envMap = w > 0 ? m : null;
    }
    if (w > 0) {
      const ll = pose.ll ?? 1,
        near = Math.min(0.42, Math.max(0.2, rigNow.env));
      scene.environmentIntensity =
        w >= 1 ? mix(rigNow.env, near, ll) * 1.7 : mix(pose.env, 1, w) * mix(1, near / rigNow.env, ll * w);
      for (const l of [spot, back, back2, fill]) l.intensity *= 1 - w * (1 - 0.34 * ll);
      for (const l of kick) l.intensity *= 1 - w;
      const lf = 1 - w * mix(0.78, 0.6, ll);
      u.lift.value.multiplyScalar(lf);
      SINK.multiplyScalar(lf);
    }
    if (w > 0.5) scene.environmentRotation.y = rad(pose.az);
    else if (!rigNow) scene.environmentRotation.y = 0;
    rigL.forEach((l) => {
      l.intensity = l.userData.i * lr * w * 1.1 || 0;
      const d = l.userData.d;
      if (d) l.position.set(...toWorld(d[0] + pose.az, d[1])).multiplyScalar(4);
    });
    base.trims.forEach((m, i) => {
      m.emissiveIntensity = base.glow0 * pose.tier[i] + 1.5 * pose.hit[i];
      m.color.copy((m.userData.c ??= m.color.clone())).multiplyScalar(pose.tier[i]);
    });
    // 단상 테두리도 고른 조명의 색을 이어받음
    base.trims.forEach((m) => {
      for (const c of [m.color, m.emissive]) {
        if (!c) continue;
        if (c === m.emissive) c.copy((m.userData.e ??= c.clone()));
        if (w > 0) {
          TINT.setRGB(...rigNow.key).multiplyScalar(Math.max(c.r, c.g, c.b));
          c.lerp(TINT, 0.85 * w);
        }
      }
    });
    for (const m of base.body ?? []) {
      m.userData.cap.value = w > 0 ? mix(0.6, 0.055, w) : 99;
      m.envMapIntensity = 1 - 0.8 * w;
      m.color.copy((m.userData.b ??= m.color.clone())).multiplyScalar(1 - 0.6 * w);
    }
    base.contact.material.uniforms.k.value = pose.shadow;
  };
  const rimAt = new THREE.Vector3(),
    rimField = makeRimField();
  let rimTop = 1;
  const draw = () => {
    if (!finish) return;
    const turned = spin.rotation.y;
    spin.rotation.y = turned + rad(pose.turn);
    applyPose();
    spin.updateMatrixWorld(true);
    CUP.uSpin.value.copy(spin.matrixWorld);
    CUP.uInv.value.copy(spin.matrixWorld).invert();
    CUP.uClip.value = pose.clip;
    CUP.uClipGlow.value = pose.clipGlow;
    CUP.uScan.value = pose.scan;
    CUP.uDiss.value = pose.diss;
    CUP.uCut.value = pose.cut ? 1 : 0;
    CUP.uSl.value.forEach((v, i) => (pose.cut ? v.set(...pose.cut[i]) : v.set(0, 0, 0, 0)));
    CUP.uGlow.value = mix(CUP.uGlow.value, STUDIO.glow, 0.25);
    {
      const u = finish.material.uniforms,
        e = CUP.uEdge.value,
        top = Math.max(e.x, e.y, e.z, 1e-3),
        at = (y) => rimAt.set(0, y, 0).applyMatrix4(spin.matrixWorld).project(camera).y / 2 + 0.5;
      u.rim.value.set(e.x / top, e.y / top, e.z / top, CUP.uGlow.value * STUDIO.sunk);
      u.rimY.value.set(at(0.38), at(0.42), STUDIO.team === 'none' ? 0.6 : 1);
      rimTop = at(1);
    }
    fx?.set(pose.fx, spin.rotation.y, renderer.getPixelRatio(), camera, pose.y + 0.55);
    render();
    spin.rotation.y = turned;
    drewAt = performance.now();
  };
  let drewAt = 0;
  const render = () => {
    if (grand) {
      // 단상: 트로피 크기와 따로, 단상 위치(--sy)에 맞춰 놓고, 단상 크기·위아래 각도를 적용
      const css = getComputedStyle(box),
        offset = (parseFloat(css.getPropertyValue('--ty')) || 0) - (parseFloat(css.getPropertyValue('--sy')) || 0);
      const scale = (1.14 / view.zoom) * (window.standScale || 1) * pose.near;
      base.group.scale.setScalar(scale);
      base.group.position.y = offset / (UNIT * view.zoom) + pose.dip + pose.standY;
      base.tiers.forEach((t, i) => {
        t.position.y = pose.tierY[i] / scale;
        t.rotation.y = rad(pose.tierTurn[i]);
      });
      // 단상은 트로피 각도와 따로: 트로피 위아래 각도만큼 되돌려 단상 자신의 각도로 보이게 하고, 좌우로는 돌지 않음
      base.group.rotation.set(rad((window.standAngle ?? 4.7) - view.pitch), rad(-19.75), 0);
      base.contact.scale.setScalar((pose.spread * grow) / scale);
    }
    if (mirrorSpin) {
      mirrorSpin.rotation.y = spin.rotation.y;
      mirrorSpin.visible = !grand;
    }
    renderer.setRenderTarget(finish.target);
    renderer.render(scene, camera);
    {
      const u = finish.material.uniforms,
        h = Math.round(H + HEAD);
      if (u.rim.value.w > 0.001) rimField.draw(renderer, finish.target.texture, Math.round(W + side * 2), h, u.rimY.value.x - 6 / h, rimTop + 60 / h);
      u.rimMap.value = rimField.texture;
    }
    renderer.setRenderTarget(null);
    renderer.render(finish.scene, finish.camera);

  };
  resize();

  // 보일 때만 그립니다. 느린 기기: 해상도 → 초당 30장 → (그래도 심하게 느릴 때만) 가벼운 모델
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lightRoot,
    fullOn = false,
    visible = false,
    raf = 0,
    last = 0,
    total = 0,
    frames = 0,
    half = false,
    odd = false;
  const showLight = () => {
    spin.clear();
    spin.add(lightRoot);
    fullOn = false;
  };
  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    if (half && (odd = !odd)) return;
    const dt = Math.min(t - last, 400);
    last = t;
    spin.rotation.y += (Math.min(dt, 100) / 1000) * ((2 * Math.PI) / turnSeconds);
    if (playing || performance.now() - heroAt < 100) {
      frames = total = 0;
      return;
    } // 등장 중이거나 히어로가 돌 때는 거기서 그림 (두 번 그리지 않음)
    draw();
    if (!fullOn) return;
    if (++frames > 20) total += dt; // 처음 20장은 준비 시간이라 제외
    if (frames < 80) return;
    const avg = total / 60;
    frames = total = 0;
    if (avg > 30 && ratio > 2) {
      ratio = 2;
      resize();
    } else if (avg > 30 && !half) half = true;
    else if (avg > 120) {
      showLight();
      onState('light-fallback');
    }
  };
  // 등장: 매 프레임 불림. 느린 기기에서는 움직이는 동안만 해상도 → 가벼운 모델 순으로 낮췄다가 안착 뒤 되돌립니다.
  let fullRoot = null,
    introLast = 0,
    slowMs = 0,
    slowN = 0,
    eased = 0,
    done = false,
    coasting = false, // 단상에 앉아 느리게 도는 중 (그동안은 여기서 그림)
    cameT = 0;
  const showFull = () => {
    spin.clear();
    spin.add(fullRoot);
    fullOn = true;
  };
  const intro = (t, land, ht, hlen) => {
    if (!finish) return;
    if (t < cameT - 0.3) FLOAT.k = null; // 처음부터 다시 내려가면 바퀴 수도 다시 고름
    cameT = t;
    if (t >= land + 1.3) {
      // 앉은 뒤에도 아주 느리게 돎. 초당 30장이면 충분하고, 느린 기기에서는 화질을 한 단계씩 낮춤
      const turn = still || motion >= 0 || !motionOn(ht) || document.body.classList.contains('editing') ? 0 : landTurn(t, land, leftTurn());
      if (done) {
        const gap = performance.now() - drewAt;
        coasting = turn !== 0;
        if (!coasting || gap < 30) return;
        pose.turn = turn;
        draw();
        if (gap < 250 && ++slowN > 20) slowMs += gap;
        if (slowN >= 80) {
          const slow = slowMs / (slowN - 20) > 48;
          slowMs = slowN = 0;
          if (slow && restLevel < 2) setRest(restLevel + 1);
        }
        return;
      }
      done = true;
      playing = false;
      slowMs = slowN = 0;
      litLand = 1;
      litSec = 99;
      pose = lit({ ...REST, turn }, ht - skew, 1);
      if (eased !== restLevel) setRest(restLevel);
      onIdle.splice(0).forEach((f) => f());
      draw();
      return;
    }
    fading?.remove(); // 내려가기 시작하면 얹어 둔 이전 모습은 바로 치움
    done = coasting = false;
    playing = t > 0;
    if (!playing) {
      introLast = slowMs = slowN = 0;
      onIdle.splice(0).forEach((f) => f());
    }
    held = false;
    pose = introPose(t, land, motion, ht - skew, hlen);
    draw();
    window.heroBg?.(pose.bg ? pose.bg[0] : 0, pose.bg ? pose.bg[1] : 1, pose.zoom, pose.bg ? pose.bg[2] : 0, pose.drop);
    if (playing) watch();
  };
  // 느리면 해상도 → 가벼운 모델 순으로 낮춤
  const watch = () => {
    const now = performance.now();
    if (introLast) {
      slowMs += now - introLast;
      slowN++;
    }
    introLast = now;
    if (slowN < 6) return;
    if (slowMs / slowN > 28 && eased < 2) {
      if (++eased === 1) {
        const keep = ratio;
        ratio = 1.25;
        resize();
        ratio = keep;
      } else if (fullOn) showLight();
      draw(); // 크기를 바꾸면 화면이 지워지므로 바로 다시 그림
    }
    slowMs = slowN = 0;
  };
  // 히어로: 훑기가 끝나면 천천히 돌며 떠 있음. 느린 기기는 또렷한 화면으로 되돌린 뒤 멈춰 둠
  let held = false,
    heldLook = null,
    heldLight = 1,
    drawnAt = 0,
    skew = 0; // skew: 멈춰 둔 동안 흐른 시간 (다시 움직일 때 회전이 튀지 않게)
  let restLevel = 0,
    rested = false,
    restLast = 0,
    restMs = 0,
    restN = 0,
    heroAt = -1e9; // restLevel: 떠서 도는 동안의 화질. 0 가장 또렷함 · 1 해상도 낮춤 · 2 가벼운 모델
  // 모델이나 해상도를 바꾸면 밝기가 조금 달라지므로, 바꾸기 직전 모습을 위에 얹고 서서히 걷어 냄
  let fading = null;
  const crossfade = (change) => {
    const now = renderer.domElement,
      old = document.createElement('canvas');
    draw();
    old.width = now.width;
    old.height = now.height;
    old.getContext('2d').drawImage(now, 0, 0);
    old.className = now.className;
    old.style.cssText = now.style.cssText;
    fading?.remove();
    fading = old;
    now.after(old);
    change();
    draw();
    old.animate({ opacity: [1, 0] }, { duration: 1400, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() =>
      old.remove(),
    );
  };
  // 트로피가 도는 동안 이전 모습을 얹으면 멈춘 그림이 겹쳐 잔상처럼 보이므로, 멈춰 있을 때만 서서히 바꾸고 도는 중에는 바로 바꿈
  const setRest = (n) => {
    if (still) return crossfade(() => applyRest(n));
    applyRest(n);
    draw(); // 크기를 바꾸면 화면이 지워지므로 바로 다시 그림
  };
  const applyRest = (n) => {
    eased = restLevel = n;
    const keep = ratio;
    if (n) ratio = Math.min(keep, 1.6);
    resize();
    ratio = keep;
    if (n < 2 && fullRoot && !fullOn) showFull();
    if (n === 2 && fullOn) showLight();
    restMs = restN = 0;
    restLast = 0;
  };
  const spinHero = (t, len) => {
    const moving = t < len + 2.6,
      now = performance.now(); // 회전이 다 풀릴 때까지는 화질·모델을 바꾸지 않음 (끊겨 보이지 않게)
    held = false;
    skew = 0;
    calm = 1e9;
    done = false;
    heroAt = now;
    playing = moving && t > 0;
    if (!playing) {
      introLast = slowMs = slowN = 0;
      onIdle.splice(0).forEach((f) => f());
    }
    if (moving) rested = false;
    else if (!rested) {
      rested = true;
      if (eased !== restLevel) setRest(restLevel);
      restLast = restMs = restN = 0;
    }
    pose = heroPose(t, len, still);
    draw();
    window.heroBg?.(pose.bg[0], 0, pose.zoom, pose.bg[2], pose.drop);
    if (playing) return watch();
    const gap = restLast ? now - restLast : 0;
    restLast = now;
    if (gap && gap < 250 && ++restN > 20) restMs += gap; // 처음 20장은 준비 시간이라 제외
    if (restN >= 60) {
      const slow = restMs / 40 > 34;
      restMs = restN = 0;
      if (slow && restLevel < 2) setRest(restLevel + 1);
    }
  };
  const hero = (t, len) => {
    if (!finish) return;
    if (window.flowNow?.more && !still) return spinHero(t, len);
    if (t < len) calm = 1e9;
    else if (eased && calm > 1e8) calm = t;
    const moving = t < len * 1.25 + 0.1 || (eased > 0 && t < calm + 3.2);
    let again = false;
    if (moving) {
      held = false;
      skew = 0;
    } else if (held) {
      // 느린 기기: 트로피는 멈춰 두고 배경만 갱신, 배경을 바꾸면 트로피 조명도 한 번 다시 그림
      if (window.heroLook === heldLook && (window.lightK ?? 1) === heldLight) {
        skew = t - drawnAt;
        window.heroBg?.(pose.bg?.[0] ?? 1, 0, pose.zoom, pose.bg?.[2] ?? 1);
        return;
      }
      again = true;
      FLOAT.snap = true;
    }
    heldLook = window.heroLook;
    heldLight = window.lightK ?? 1;
    drawnAt = t - skew;
    done = false;
    playing = moving && t > 0;
    pose = heroPose(t - skew, len, still);
    if (!playing) {
      introLast = slowMs = slowN = 0;
      onIdle.splice(0).forEach((f) => f());
    }
    if (!moving && eased) {
      eased = 0;
      resize();
      if (fullRoot && !fullOn) showFull();
      held = true;
    }
    if (again) held = true;
    heroAt = performance.now();
    draw();
    window.heroBg?.(pose.bg[0], 0, pose.zoom, pose.bg[2], pose.drop);
    if (playing) watch();
  };
  const idle = () => (playing ? new Promise((f) => onIdle.push(f)) : Promise.resolve());
  const run = () => {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden || !isActive()) return;
    if (playing || performance.now() - heroAt < 100) return; // 등장 중이거나 히어로가 도는 중에는 거기서 그림 (같은 프레임을 두 번 그리지 않음)
    if (performance.now() - drewAt < 12) return; // 이번 장면은 홈 루프가 이미 그림
    if (still || !view.turn) draw();
    else {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  {
    const o = new ResizeObserver(() => {
      resize();
      draw();
    });
    o.observe(box);
    o.observe(box.parentElement);
  }
  new IntersectionObserver((list) => {
    visible = list.at(-1).isIntersecting; // 신호가 몰려 오면 마지막 것이 지금 상태
    run();
  }).observe(box);
  document.addEventListener('visibilitychange', run);

  const ready = (async () => {
    const light = await fetch(MODEL + 'trophy-light.json').then((r) => r.json());
    {
      const t = lightMap(light);
      baseData = t.image;
      baseEnv = scene.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(t).texture;
      blendRig();
    }
    finish = makeFinish(light);
    lift0 = finish.material.uniforms.lift.value.clone();
    aimCamera();
    resize();
    lightRoot = await load('trophy-light', lightParts);
    patchCup(lightRoot, 'cup-light');
    {
      // 입자가 모일 자리: 트로피 표면의 점
      const pts = [],
        v = new THREE.Vector3();
      lightRoot.updateMatrixWorld(true);
      lightRoot.traverse((m) => {
        if (!m.isMesh) return;
        const p = m.geometry.attributes.position,
          step = Math.max(1, Math.floor(p.count / 9000));
        for (let i = 0; i < p.count; i += step) {
          v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
          pts.push(v.x, v.y, v.z);
        }
      });
      fx = makeFx(scene, pts);
      fx.addGhosts(lightRoot);
    }
    showLight();
    draw();
    box.append(renderer.domElement);
    box.classList.add('is-3d'); // 준비된 뒤에만 대기 이미지를 숨김
    renderer.compile(scene, camera); // 효과 재질을 미리 준비 (첫 재생 때 끊김 방지)
    // 바닥에 비치는 트로피: 가벼운 모델을 뒤집어 아래로 갈수록 흐려지게
    const mirror = lightRoot.clone();
    mirror.traverse((m) => {
      if (!m.isMesh) return;
      m.material = m.material.clone();
      m.material.side = THREE.DoubleSide;
      m.material.transparent = true;
      m.material.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vY;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vY;')
          .replace(
            '#include <opaque_fragment>',
            `#include <opaque_fragment>
          ${stand === 'floor' ? '' : 'if(vY<-.045)discard;'}float k=smoothstep(${stand === 'floor' ? '-.42' : '-.2'},0.,vY);gl_FragColor=${stand === 'floor' ? `vec4(gl_FragColor.rgb*.7,k*${base.reflect})` : 'vec4(gl_FragColor.rgb*k,1.)'};`,
          );
      };
    });
    const flip = new THREE.Group();
    flip.scale.y = -1;
    flip.position.y = -0.002;
    flip.add(mirror);
    flip.onBeforeRender = () => {};
    scene.add(flip);
    mirrorSpin = flip;
    onState('light');
    const full = await load('trophy-full', fullParts);
    addShade(full);
    patchCup(full, 'cup-full');
    await idle(); // 등장 도중에는 바꾸지 않음 (끊김 방지)
    await renderer.compileAsync(full, camera, scene);
    {
      // 한 번에 올리면 그 순간 화면이 멈칫하므로 나눠서 올림
      const maps = new Set();
      full.traverse((o) => {
        if (o.isMesh) for (const v of Object.values(o.material)) if (v?.isTexture) maps.add(v);
      });
      for (const map of maps) {
        await new Promise((f) => setTimeout(f, 40));
        renderer.initTexture(map);
      }
    }
    await idle();
    fullRoot = full;
    if (restLevel < 2) showFull();
    draw();
    onState('full');
  })();
  ready.catch((e) => {
    console.warn('3D 트로피를 끝까지 불러오지 못했습니다.', e);
    onState('error');
  });
  const setView = (v, redraw = true) => {
    const was = view.turn;
    view = cleanView({ ...view, ...v });
    if (!view.turn || 'yaw' in v) spin.rotation.y = rad(view.yaw);
    aimCamera();
    if (view.turn !== was) run();
    if (redraw && !view.turn) draw();
  };
  const getView = () => {
    const yaw = ((((THREE.MathUtils.radToDeg(spin.rotation.y) + 180) % 360) + 360) % 360) - 180;
    return { ...view, yaw };
  };
  spin.rotation.y = rad(view.yaw);
  aimCamera();
  return {
    setStand: (k, v) => {
      setStand(k);
      setView(v ?? {});
      draw();
    },
    setView,
    getView,
    intro,
    hero,
    setRig,
    relight: () => {
      if (window.flowLight) {
        pose.sw = window.flowLight.at(...litAt, litAt[1] > 0 ? litSec : 99);
        draw();
      }
    },
    setPace: (v) => {
      SPEED = v;
    },
    setMotion: (n) => {
      motion = n;
      done = false;
    },
    lite: () => {
      eased = 2;
      fullOn && showLight();
    },
    get coasting() {
      return coasting;
    },
    get on() {
      return box.classList.contains('is-3d');
    },
    setTeam: () => {
      paint();
      draw();
    },
    ready,
    spin,
    draw,
    refresh: run,
    renderer,
    info: renderer.info,
  };
}
