import * as THREE from 'three';

// 트로피 외곽선까지의 거리 지도. 화면 1배 크기로 네 번만 그려서 가벼움
// r: 안쪽에서 외곽선까지, g: 바깥에서 외곽선까지, b: 장식 사이 틈을 메운 큰 외곽선까지 (모두 px)
const R = 18,
  FILL = 4.7;
export function makeRimField() {
  const make = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const T = [make(), make(), make(), make()];
  const mat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    uniforms: { src: { value: null }, old: { value: null }, d: { value: new THREE.Vector2() }, step: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 vUv;uniform sampler2D src,old;uniform vec2 d;uniform float step;
      float far(float f,float k){return k<.5?f:(f<=.5?k+f:sqrt(k*k+f*f));}
      void main(){
        vec2 m=vec2(${R + 2}.);
        for(int i=-${R};i<=${R};i++){
          float k=abs(float(i));vec4 t=texture2D(src,vUv+d*float(i));
          if(step<.5||(step>1.5&&step<2.5)){
            float a=step<.5?t.a:clamp(${FILL}-t.g+.5,0.,1.);
            if(a<.95)m.x=min(m.x,k+a-.5);
            if(a>.05)m.y=min(m.y,k+.5-a);
          }else m=min(m,vec2(far(t.r,k),far(t.g,k)));
        }
        gl_FragColor=step>2.5?vec4(texture2D(old,vUv).rg,m.x-${FILL},1.):vec4(m,0.,1.);
      }`,
  });
  const scene = new THREE.Scene(),
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat),
    cam = new THREE.Camera();
  quad.frustumCulled = false;
  scene.add(quad);
  return {
    texture: T[3].texture,
    draw(renderer, map, w, h, low, high) {
      const from = Math.max(0, Math.floor(low * h)),
        tall = Math.min(h, Math.ceil(high * h)) - from;
      if (tall < 2) return;
      const u = mat.uniforms;
      T.forEach((t, i) => {
        if (t.width !== w || t.height !== h) t.setSize(w, h);
        t.scissorTest = true;
        t.scissor.set(0, from, w, tall);
        u.step.value = i;
        u.src.value = i ? T[i - 1].texture : map;
        u.old.value = i === 3 ? T[1].texture : null;
        i % 2 ? u.d.value.set(0, 1 / h) : u.d.value.set(1 / w, 0);
        renderer.setRenderTarget(t);
        renderer.render(scene, cam);
      });
    },
  };
}
