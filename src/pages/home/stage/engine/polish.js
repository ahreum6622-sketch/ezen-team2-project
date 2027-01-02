// 트로피의 금속과 사파이어가 주광 하나를 함께 받는 계산 (studio.js가 주광의 자리를 정함)
export const POLISH = { glint: 1 }; // 보석 반사의 세기 0.1~2
// 보석 안쪽을 채우는 넓고 부드러운 빛: 위쪽 세기 · 왼쪽 앞 세기 · 위쪽 빛이 시작되는 높이 · 겉면 흰 반사의 세기(유리면은 정면에서 약 8%만 반사하므로 7이어야 희게 보임)
export const SOFT = [0.75, 0.6, 0.18, 7];
// 작은 보석 조명(gemStudio)을 되살리는 정도(안쪽 · 겉면) · 안쪽을 고르게 채우는 빛(낮을수록 어두운 면이 깊어져 반짝임이 또렷함) · 안쪽 색의 진하기
export const PRISM = [1.5, 3, 0.12, 1];
const smooth = (v) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};
/** 트로피를 그릴 때마다. out = (폭 배율, 세기 배율, 금속 적용량, 사파이어 적용량). S: 카메라 기준 원래 조명, t: 등장 뒤 시간(초) */
export function writePolish(out, S, t) {
  if (!S?.box?.[0] || !Number.isFinite(t)) return out.set(1, 1, 0, 0);
  const w = smooth((t - 1.75) / 0.8) * Math.min(1, Math.max(0, (S.on ?? 1) * (window.flowLight.k ?? 0)));
  return out.set(1, 1, w, w);
}

// 조명판 계산. 첫 번째 판(주광)만 폭과 세기를 바꿀 수 있음
export const POLISHBOX = `float litBoxScaled(vec3 R, float rough, vec2 scale0) {
    float el=degrees(asin(clamp(R.y,-1.,1.))), az=degrees(atan(R.x,R.z));
    float ce=max(.18,cos(radians(el))), blur=rough*62., v=0.;
    for(int i=0;i<4;i++){
        if(uBoxI[i].x<.001) continue;
        vec4 B=uBox[i];
        float intensity=uBoxI[i].x;
        if(i==0){ B.z*=scale0.x; intensity*=scale0.y; }
        float f=length(vec2(uBoxI[i].y,blur));
        vec2 q=vec2(abs(mod(az-B.x+540.,360.)-180.)*ce-B.z*.5,abs(el-B.y)-B.w*.5);
        float d=length(max(q,0.))+min(max(q.x,q.y),0.);
        float m=min(B.z,B.w);
        v+=intensity*(1.-smoothstep(-f,f,d))*(m/(m+.5*max(0.,f-uBoxI[i].y)));
    }
    return v;
}
float litBox(vec3 R,float rough){ return litBoxScaled(R,rough,vec2(1.)); }`;
// 금속: 컵 위쪽에만. 받침과 금색, 보석은 원래 빛
export const POLISHROOM = `uniform vec4 uPolish;
vec3 polishedRoom(vec3 R,float rough) {
    float mask=smoothstep(.56,.63,vL.y)*(1.-goldMask)*(1.-gemMask);
    vec2 k=mix(vec2(1.),uPolish.xy,uPolish.z*mask);
    return (vec3(litBoxScaled(R,rough,k))+litFill(R,rough))*uGain;
}`;
// 사파이어: 첫 표면 반사와 안쪽 색을 따로 계산
export const POLISHGEM = `uniform vec4 uPolishS;
uniform float uPrism;
uniform vec4 uPrismK;
vec3 polishedRay(vec3 localRay){
    return normalize(mat3(uSpin)*(gemAxis*localRay));
}
// 주광의 접평면에 반사 벡터를 투영. 가로폭은 각도별 조명 설정을 따라간다.
vec2 panelUV(vec3 ray){
    vec2 a=radians(uBox[0].xy);
    vec3 L=vec3(sin(a.x)*cos(a.y), sin(a.y), cos(a.x)*cos(a.y));
    vec3 T=vec3(cos(a.x),0.,-sin(a.x)), B=cross(L,T);
    float f=dot(ray,L);
    vec2 p=abs(vec2(dot(ray,T),dot(ray,B)))/max(f,.001);
    if(uPrism>0.) p.x/=max(.05,uBox[0].z/44.);
    return f>.001?p:vec2(100.);
}
float prismSource(){
    return clamp(uPrism,.1,2.)*min(1.45,uBoxI[0].x*uGain*.266*uPolish.y);
}
// ANGLE의 분기별 반환값 경고를 피하기 위해 초기화한 결과 하나만 반환한다.
vec3 firstEnv(vec3 d){
    float w=uPolish.w;
    vec3 result=vec3(0.);
    if(w<1.) result=gemEnv(d);
    if(w>0.){
        vec3 r=polishedRay(d);
        vec3 broad=min(litRoom(r,.14),vec3(3.))*.34;
        bool center=!gemNeck && abs(gemCen.y-.7614)<.001;
        if((center || uPrism>0.) && uBoxI[0].x>.001){
            vec2 p=panelUV(r);
            vec2 v=1.-smoothstep(vec2(.03492077,.08748866),vec2(.14054083,.21255656),p);
            float k=mix(1.,uPolish.y,uPolish.z);
            float src=uPolishS.w*min(1.,uBoxI[0].x*uGain*k*.244);
            if(uPrism>0.){
                // 좁은 백색 코어와 넓은 청백색 반사. 위치와 세기는 시간 대신 반사각에 종속.
                float core=1.-smoothstep(.012,.079,length(p*vec2(1.,.54)));
                float edge=1.-smoothstep(.035,.26,length(p*vec2(1.,.64)));
                float scale=prismSource()*(center?1.:(gemNeck?.44:.75));
                broad+=vec3(.9,.96,1.)*max(gemStudio(r)-2.7,0.)*uPrismK.y*uPrism;
                broad+=scale*(vec3(.80,.91,1.)*edge*2.4+vec3(5.8*v.x*v.y+8.6*core));
            }else{
                broad=mix(broad,max(broad,vec3(src)),v.x*v.y);
            }
        }
        result=mix(result,broad,w);
    }
    return result;
}
float softSky(vec3 r){
    vec3 v=normalize((viewMatrix*vec4(r,0.)).xyz);
    return .02+uPolishS.x*smoothstep(uPolishS.z,1.,v.y)+uPolishS.y*smoothstep(.3,1.,dot(v,vec3(-.62,.30,.725)));
}
vec3 innerEnv(vec3 d){
    float w=uPolish.w;
    vec3 result=vec3(0.);
    if(w<1.) result=gemEnv(d);
    if(w>0.){
        vec3 r=polishedRay(d);
        vec3 room=clamp(litRoom(r,.26)-.05,0.,3.)*.6+softSky(r)*(uPrism>0.?uPrismK.z:1.);
        if(uPrism>0. && uBoxI[0].x>.001){
            // 굴절 및 내부 반사를 거쳐 같은 조명판으로 향한 광선만 증폭.
            // 1안의 작은 조명들을 안쪽에만 조금 되살림. 컵이 돌 때 면마다 밝기가 갈려 깊은 청색 사이에서 반짝임
            room+=vec3(.86,.94,1.)*max(gemStudio(r)-.1,0.)*uPrismK.x*uPrism;
            float flash=1.-smoothstep(.018,.165,length(panelUV(r)*vec2(1.,.52)));
            room=room*.84+vec3(2.15*flash*prismSource());
        }
        result=mix(result,room,w);
    }
    return result;
}
vec3 finishGem(vec3 surface,vec3 through){
    float k=gemNeck?1.35:1.;
    if(uPolish.w<=0.) return (surface+through)*k+uGemB;
    vec3 body=through*k+uGemB;
    float Y=dot(body,vec3(.2126,.7152,.0722));
    body=mix(body,vec3(Y),(uPrism>0.?1.-uPrismK.w:.20)*uPolish.w);
    return surface*k+body;
}`;
