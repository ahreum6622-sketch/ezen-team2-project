precision highp float;
uniform vec2 uR;uniform float uT,uH,uW,uFront;uniform vec3 uP;uniform int uM;uniform vec3 uC;
#define PI 3.14159265
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smn(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
/* 트로피 윤곽 근사 (px) */
float cup(vec2 p){p.x=abs(p.x-195.);float a=rbox(p-vec2(0,312),vec2(88,50),34.),b=rbox(p-vec2(0,430),vec2(26,60),14.);
  float k=clamp((p.y-470.)/110.,0.,1.),c=max(p.x-mix(30.,62.,k),max(470.-p.y,p.y-584.));return smn(smn(a,b,40.),c,16.);}
/* ── 8 전시실: 실제 입체로 계산 ── */
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.012;}
float map(vec3 p){float d=p.y+1.;vec3 q=vec3(abs(p.x),p.yz);
  d=min(d,bx(q-vec3(1.78,3.,1.),vec3(.5,4.,.34)));d=min(d,bx(q-vec3(1.80,3.,3.1),vec3(.44,4.,.34)));d=min(d,bx(q-vec3(1.86,3.,5.3),vec3(.42,4.,.34)));return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float shd(vec3 p,vec3 l,float m){float r=1.,t=.04;for(int i=0;i<22;i++){float h=map(p+l*t);r=min(r,7.*h/t);t+=clamp(h,.04,.35);if(r<.01||t>m)break;}return clamp(r,0.,1.);}
vec3 wall(vec3 p){float v=exp(-pow((p.y-1.05)*.40,2.))*exp(-p.x*p.x*.30);return uC*.86*v+vec3(1.,.80,.78)*.42*pow(v,5.);}
vec3 lit(vec3 p,vec3 n,vec3 rd){vec3 L=vec3(0,1.1,6.5)-p;float m=length(L);L/=m;vec3 c=uC*2.6*max(dot(n,L),0.)*shd(p+n*.01,L,m)/(1.+m*m*.16);
  vec3 K=normalize(vec3(0,3.4,1.6)-p);c+=vec3(.55,.62,.78)*.13*max(dot(n,K),0.);
  float g=.7+.3*fbm(p.xy*vec2(3.,1.2)+p.z*2.);vec3 h=normalize(L-rd);return c*.36*g+uC*.5*pow(max(dot(n,h),0.),40.)*shd(p+n*.01,L,m);}
vec3 room(vec2 q){vec3 ro=vec3(0,.12,-3.4),rd=normalize(vec3(q.x,q.y,1.55)),col=vec3(0);float t=0.,w=1.;
  for(int b=0;b<2;b++){t=.02;float hit=0.;for(int i=0;i<90;i++){float h=map(ro+rd*t);if(h<.0015){hit=1.;break;}t+=h;if(ro.z+rd.z*t>7.)break;}
    vec3 p=ro+rd*t;if(hit<.5){col+=w*wall(ro+rd*((7.-ro.z)/max(rd.z,.001)));break;}
    vec3 n=nrm(p);col+=w*lit(p,n,rd);if(n.y<.9||p.y>-.98)break;float f=.12+.7*pow(1.-max(dot(n,-rd),0.),4.);w*=f*(.8+.2*vn(p.xz*9.));ro=p+n*.01;rd=reflect(rd,normalize(n+.012*vec3(vn(p.xz*14.)-.5,0,vn(p.zx*14.+4.)-.5)));}
  return col;}
void main(){
  vec2 p=vec2(195.+(gl_FragCoord.x/uR.x-.5)*uW,(1.-gl_FragCoord.y/uR.y)*uH);p.y+=(844.-uH)*.5;
  if(uM==1||uM==4||uM==7)p=vec2(195,586)+(p-vec2(195.+uP.x,586.+uP.y))/uP.z;   /* 받침 바닥 기준 */
  vec2 c=p-vec2(195,422);vec3 o=vec3(0);vec3 W=vec3(1.,.95,.94);float r=length(c);
  if(uM==1){ /* 후광 */
    vec2 q=p-vec2(195.,392.);float R=length(q),A=atan(q.x,-q.y),dl=abs(R-137.);float br=.42+.58*pow(.5+.5*cos(A),1.4)+.10*sin(uT*.5+A*2.);
    o=W*1.25*smoothstep(2.9,.9,dl)*br+uC*(.95*exp(-dl/6.)+.46*exp(-dl/26.)+.20*exp(-dl/90.))*br;
    o+=uC*.16*exp(-R*R/19000.)+uC*.30*exp(-pow((p.y-588.)/26.,2.))*exp(-pow(c.x/120.,2.))*.5;
  }else if(uM==2){ /* 빛의 문 */
    for(int i=0;i<6;i++){float f=float(i),s=1./(1.+f*.46);vec2 q=vec2(p.x-195.,p.y-(452.-52.*(1.-s)*1.));float hw=164.*s,top=-322.*s,bot=252.*s;
      float pul=.55+.45*pow(.5+.5*sin(uT*1.1+f*.9),2.);
      for(int k=0;k<2;k++){vec2 z=q;float fade=1.;if(k==1){if(q.y<bot)continue;z.y=2.*bot-q.y;fade=.34*exp(-(q.y-bot)/(70.*s));}else if(q.y>bot+2.)continue;
        float a=abs(rbox(z-vec2(0,(top+bot)*.5+60.*s),vec2(hw,(bot-top)*.5+60.*s),58.*s));
        o+=fade*pul*(W*smoothstep(2.6*s+.7,.6*s,a)*1.15+uC*(.75*exp(-a/(7.*s+1.))+.24*exp(-a/(34.*s))))*mix(1.,.5,f/6.);}}
    o*=.92;o+=uC*.10*exp(-r/150.);
  }else if(uM==3){ /* 무대 조명 */
    float hz=.55+.75*fbm(vec2(p.x*.008+uT*.05,p.y*.006-uT*.03));
    for(int i=0;i<8;i++){float f=float(i),x=-20.+f*61.4;vec2 s=vec2(x,-34.);float side=(f-3.5)/3.5,a=-side*.42+.16*sin(uT*.32+f*1.7);
      vec2 d=p-s,ax=vec2(sin(a),cos(a));float t=dot(d,ax),w=abs(dot(d,vec2(ax.y,-ax.x)));float wd=5.+t*.052;
      float b=exp(-pow(w/wd,2.)*1.4)*smoothstep(0.,40.,t)*exp(-t/520.)*(24./(12.+wd));bool cold=i==2||i==5;
      o+=(cold?vec3(.62,.70,.86)*.42:uC*1.08+vec3(.10,.03,.03))*b*hz;}
    o*=mix(1.,.45,smoothstep(430.,760.,p.y));o+=uC*.20*exp(-pow((p.y-742.)/80.,2.))*exp(-pow(c.x/190.,2.))*hz;
  }else if(uM==4){ /* 빛 고리 */
    vec2 q=vec2(c.x,(p.y-566.)/.235);float R=length(q),A=atan(q.y,q.x);bool fr=q.y>0.;
    if((uFront>.5)==fr){for(int i=0;i<4;i++){float f=float(i),ra=112.+f*34.,dl=abs(R-ra)*mix(1.,.30,abs(sin(A)));
      float v=fract((A/PI*.5)+uT*(.10-.016*f)*(mod(f,2.)<.5?1.:-1.)+f*.31);float tr=pow(v,3.2);
      o+=(W*smoothstep(1.7,.4,dl)*(.10+1.15*tr)+uC*(.62*exp(-dl/5.)+.24*exp(-dl/20.))*(.22+tr))*(1.-f*.15);}}
    if(uFront<.5){o+=uC*.40*exp(-R/120.)+uC*.20*exp(-r/170.);}
  }else if(uM==7){ /* 거울 바닥 */
    float hz=601.;float w=exp(-pow(c.x/150.,2.));
    if(p.y<hz)o=uC*(.62*exp(-pow((p.y-hz)/118.,2.))*w+.20*exp(-pow((p.y-hz)/20.,2.))*exp(-pow(c.x/240.,2.)));
    else{float y=p.y-hz;float rp=fbm(vec2(p.x*.035,y*.16+uT*.18));o=uC*(.50*exp(-y/72.)*exp(-pow(c.x/(130.+y*.5),2.))*(.55+.8*rp)+.36*exp(-y/9.)*exp(-pow(c.x/220.,2.)));
      o+=vec3(.6,.68,.82)*.10*exp(-y/60.)*smoothstep(.52,.78,rp)*w;}
  }else if(uM==8){ /* 전시실 */
    vec2 q=vec2(c.x,-(p.y-452.))/422.;o=room(q);o=o/(1.+o*.5);
  }else if(uM==9){ /* 붉은 장막 */
    float yy=p.y/844.;float sw=.10*sin(uT*.35+yy*3.)+.05*sin(uT*.6+yy*7.);
    float x=p.x/390.+sw*.10*yy;float e=.0016;
    #define FOLD(X) (sin((X)*46.+2.2*vn(vec2((X)*7.,yy*1.3+uT*.05)))*.5+.28*sin((X)*91.+4.*vn(vec2((X)*11.,yy*2.+3.)))+.9*vn(vec2((X)*9.+3.,yy*.8)))
    float f0=FOLD(x),fx=(FOLD(x+e)-FOLD(x-e))/(2.*e)*.020;vec3 n=normalize(vec3(-fx,.05,1.));
    vec3 L=normalize(vec3((195.-p.x)/260.,.9-yy*.7,.75));float df=max(dot(n,L),0.),sh=pow(1.-n.z,1.6);
    float pool=exp(-pow(c.x/165.,2.)-pow((p.y-380.)/330.,2.));
    o=uC*(df*df*.72+sh*.28)*(.13+1.45*pool)*(.35+.65*smoothstep(-.5,1.3,f0));
    o+=vec3(1.,.72,.70)*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.)*.13*pool;
    o*=.80+.20*vn(p*vec2(1.6,.9));
  }else if(uM==10){ /* LED 월 */
    float u=c.x/195.;float cv=1.+.26*u*u;vec2 q=vec2(asin(clamp(u*.80,-1.,1.))*206.,c.y/cv);float cs=6.5;vec2 id=floor(q/cs),g=fract(q/cs)-.5;vec2 qc=(id+.5)*cs;
    float d=length(qc*vec2(1.,.78));float wv=pow(.5+.5*sin(d*.052-uT*1.25),5.)*exp(-d/310.);
    float bn=pow(.5+.5*sin(qc.x*.018+qc.y*.030+uT*.5+2.*fbm(qc*.008)),4.)*.42;float on=wv*1.2+bn+.05;on*=smoothstep(335.,215.,abs(q.y));
    float dot_=smoothstep(.40,.16,length(g));o=(mix(uC,W,clamp(wv*.75-.25,0.,.7)))*on*(dot_*1.5+.10)*(1.-.35*u*u);
    float seam=smoothstep(.0,.035,abs(fract(q.x/104.+.5)-.5))*smoothstep(.0,.035,abs(fract(q.y/104.+.5)-.5));o*=.35+.65*seam;
  }else if(uM==12){ /* 붉은 안개 */
    vec2 q=p*vec2(.0052,.0088);float sp=uFront>.5?1.5:1.;vec2 w=vec2(fbm(q*1.2+uT*.035*sp),fbm(q*1.2+5.2-uT*.03*sp));
    float f=fbm(q*(uFront>.5?1.5:1.)+1.9*w+vec2(uT*.05*sp,uFront*9.));float base=uFront>.5?smoothstep(520.,800.,p.y)*.62:smoothstep(230.,730.,p.y);
    float d=smoothstep(.30,.86,f)*base;float l=exp(-pow(c.x/185.,2.))*exp(-pow((p.y-660.)/210.,2.));
    o=uC*d*(.14+.74*l)+vec3(.80,.66,.70)*d*d*.30*l;if(uFront<.5)o+=uC*.20*exp(-r/150.);
  }
  o+=(h1(gl_FragCoord.xy+fract(uT))-.5)/170.;o=max(o,0.);float a=clamp(max(o.r,max(o.g,o.b)),0.,1.);gl_FragColor=vec4(min(o,1.),a);
}
