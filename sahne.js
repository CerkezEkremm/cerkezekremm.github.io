"use strict";
// Sıvı küre, dev isim ve parçacıklar. WebGL2 yoksa null döner, sayfa düz yazıyla çalışır.
window.sahneKur = (cv, az) => {
  const g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!g) return null;

  const TAM = `#version 300 es
in vec2 q;void main(){gl_Position=vec4(q,0,1);}`;

  const GURULTU = `float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*ns(p)+.25*ns(p*2.03)+.125*ns(p*4.1); }
mat2 don(float a){ return mat2(cos(a),-sin(a),sin(a),cos(a)); }
`;

  const HARF = `float harf(vec2 f){
  vec2 u=((f-res*.5)/buyut+res*.5)/res;
  float a=texture(isim,vec2(u.x,1.-u.y)).r;
  float l=length(f-ctr)/length(res);
  return a*smoothstep(ac*1.25,ac*1.25-.22,l)*yazi;
}
`;

  const KURE = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res, ctr, fare;
uniform float R, t, rot, amp, ses, yan, ust, kati, ic, yazi, buyut, ac, kaide, kay, tunel, S, ayri, dam;
uniform vec2 mrk;
uniform vec3 c1, c2, c3;
uniform sampler2D isim, kod;

${GURULTU}
vec4 D0, D1, D2;   // küreden kopup geri karışan damlalar
float kaynas(float a, float b){ float h=max(.3-abs(a-b),0.)/.3; return min(a,b)-h*h*.075; }
float map(vec3 p){
  vec3 n=normalize(p), d=n; d.xz*=don(rot);
  float w=sin(3.1*d.x+t*1.7)*sin(2.7*d.y-t*1.3)*sin(2.9*d.z+t*1.1);
  w+=.22*sin(4.3*d.x-t*2.1+2.*d.y)*sin(3.9*d.y+t*1.9);
  w+=ses*.3*sin(6.*d.y+t*8.)*sin(5.*d.x-t*6.);
  float cek=max(dot(n,normalize(vec3(fare,.9))),0.);
  float k=length(p)-(1.+amp*w+.09*ust*cek*cek*cek*cek);
  if(dam>0.){ k=kaynas(k,length(p-D0.xyz)-D0.w); k=kaynas(k,length(p-D1.xyz)-D1.w); k=kaynas(k,length(p-D2.xyz)-D2.w); }
  return k;
}
vec3 oda(vec3 r){
  r.xy*=don(.5);
  float a=smoothstep(.55,.75,r.y)*smoothstep(.75,.2,abs(r.x));
  float b=smoothstep(.06,.0,abs(r.x+.55))*smoothstep(-.7,.4,r.y);
  return vec3(1.,.96,1.)*a*2.4+mix(c3,vec3(1),.5)*b*1.8+c2*smoothstep(-.3,-1.,r.y)*.9+c1*.12;
}
${HARF}void main(){
  vec2 f=gl_FragCoord.xy, d=(f-ctr)/R;
  float L=length(d);
  vec3 col=vec3(.022,.011,.095);
  col+=mix(c1,c2,exp(-L*1.1))*exp(-L*1.25)*.42*yan;
  if(kaide>0.){
    vec2 k=vec2(d.x,(d.y+1.42)*4.6); float s=length(k);
    float halka=exp(-abs(s-1.25)*26.)+.55*exp(-abs(s-.86)*34.)+.3*exp(-abs(s-1.62)*40.);
    col+=(mix(c1,c3,.6)*halka*.9+c2*.32*smoothstep(1.25,.0,s))*kaide;
  }
  float T=harf(f)*(1.-ayri), acik=1.;   // acik: arkadaki ismin ne kadarı görünür
  col=mix(col,vec3(.965,.95,1.)*mix(.88,1.,exp(-L*.35)),T);

  float sinir=1.5;
  if(dam>0.){
    float a=t*.55, b=-t*.38+2., e=t*.47+4.;
    D0=vec4(vec3(cos(a),.42*sin(a*1.3),sin(a))*(1.22+.2*sin(t*.7)),.2*dam);
    D1=vec4(vec3(cos(b)*.8,sin(b),.45*sin(b*.7))*(1.2+.2*sin(t*.53+1.)),.135*dam);
    D2=vec4(vec3(cos(e),-.75*cos(e*.8),sin(e))*(1.12+.2*sin(t*.9+3.)),.09*dam);
    sinir=1.85;
  }
  if(L<sinir && kati*yan>.001){
    vec3 ro=vec3(d,3.), rd=vec3(0,0,-1); float s=dam>0.?1.15:1.5, vur=0., yakin=9.;
    for(int i=0;i<48;i++){ float k=map(ro+rd*s); yakin=min(yakin,k); if(k<.003){vur=1.;break;} s+=k*.65; if(s>3.6)break; }
    if(vur>.5){
      vec3 P=ro+rd*s; vec2 e=vec2(.005,0); float k=map(P);
      vec3 N=normalize(vec3(map(P+e.xyy),map(P+e.yxy),map(P+e.yyx))-k);
      float fr=pow(1.-max(0.,N.z),2.4);
      vec3 q=P*1.15; q.xz*=don(rot*.6);
      float a=fbm(q+vec3(0,t*.22,0)), b=fbm(q*1.6+a*2.4-vec3(t*.18));
      vec3 bz=mix(c1*.32,c1*.8,smoothstep(.22,.55,a+.18*N.x));
      bz=mix(bz,c2,smoothstep(.34,.62,b+.22*N.y));
      vec3 c=bz*(.4+.6*max(0.,dot(N,normalize(vec3(-.4,.8,.6)))));
      // arkadaki isim sıvının içinden kırılarak görünür
      vec2 kir=f-N.xy*R*(.18+.5*fr);
      float g0=harf(kir), gr=harf(kir+N.xy*R*.025), gb=harf(kir-N.xy*R*.025);
      c=mix(c,mix(vec3(gr,g0,gb),bz+.5,.3),max(g0,max(gr,gb))*.62*(1.-fr));
      c+=bz*ses*.5+oda(reflect(rd,N))*(.08+.6*fr)+fr*mix(c1,c3,.5+.5*N.x)*.75;
      // farenin altında kürenin içindeki kod
      float m=ust*smoothstep(.56,.52,length(P.xy-fare)+.22*(ns(vec3(P.xy*2.4,t*.5))-.5));
      if(m>0.){
        vec2 ku=P.xy*(1.-.16*fr)-N.xy*.1;
        float y=texture(kod,vec2(ku.x*.42+.5,-ku.y*.3+.35+t*.012)).r;
        c=mix(c,vec3(.02,.01,.07)+mix(c3,vec3(1),.45)*y*1.5+fr*c2*.6,m);
        c+=mix(c3,vec3(1),.3)*smoothstep(.0,.5,m)*smoothstep(1.,.5,m)*.9;
      }
      c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(.72));
      float er=ns(P*7.+t*.2)*.7+ns(P*17.)*.3, al=smoothstep(er-.03,er+.03,kati*1.12-.04);
      c+=c3*smoothstep(.12,.0,abs(er-kati*1.12+.04))*step(.01,1.-kati)*1.2;
      col=mix(col,c,al*yan); acik=1.-al*yan;
    } else {
      float h=exp(-max(yakin,0.)*34.); h*=.8*kati*yan; col=mix(col,mix(c2,c3,.55),h); acik=1.-h;
    }
  }
  if(ic>0.){
    vec2 p=(f-res*.5)/res.y; float r=length(p)+.02, a=atan(p.y,p.x);
    float n=fbm(vec3(p*1.7,kay*.8+t*.05)), m=fbm(vec3(p*2.6+n*2.,t*.07-kay));
    vec3 s=mix(vec3(.02,.01,.08),c1*.34,smoothstep(.3,.65,n));
    s=mix(s,c2*.42,smoothstep(.42,.7,m)*smoothstep(.1,.9,r));
    float y=texture(kod,vec2(a/6.28318*3.,.22/r+kay*.7+t*.01)).r;
    s+=mix(c1,c3,.7)*y*.34*tunel*smoothstep(.22,.75,r);
    s*=mix(.42,1.,tunel); s+=mix(c1,c2,.35)*.26*(1.-tunel)*exp(-pow(length(f-mrk)/(S*1.25),2.));
    col=mix(col,s,ic); acik*=1.-ic;
  }
  col+=(h1(vec3(f,fract(t)))-.5)/160.;
  o=vec4(col,acik);
}`;

  // Küre ayrı çözünürlükteyken: büyütür, ismi ekranın kendi çözünürlüğünde üstüne basar.
  const BIRLES = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res, ctr; uniform float R, yazi, buyut, ac;
uniform sampler2D isim, arka;
${HARF}
void main(){
  vec2 f=gl_FragCoord.xy; vec4 a=texture(arka,f/res);
  o=vec4(mix(a.rgb,vec3(.965,.95,1.)*mix(.88,1.,exp(-length(f-ctr)/R*.35)),harf(f)*a.a),1.);
}`;

  // Final: küre kara deliğe çöker. Işınlar kütleçekimle adım adım bükülür (birim: Schwarzschild yarıçapı).
  const DELIK = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res, mer; uniform float U, S, t, kd, yat, egim, flas;
uniform vec3 c1, c2, c3;
${GURULTU}
float serit(vec3 q, float rr, float a, float z){
  a+=z*3.4/pow(rr,1.5);
  float n=ns(vec3(rr*3.1,cos(a)*2.2,sin(a)*2.2))*.6+ns(vec3(rr*8.5,cos(a)*4.,sin(a)*4.+7.))*.4;
  return smoothstep(.22,.78,n);
}
vec4 disk(vec3 q, vec3 v){
  float rr=length(q.xz); if(rr<2.4||rr>9.6) return vec4(0);
  float a=atan(q.z,q.x), f1=fract(t*.045), f2=fract(t*.045+.5);
  float n=mix(serit(q,rr,a,f1*22.),serit(q,rr,a,f2*22.+3.),abs(f1*2.-1.));
  float x=(rr-2.4)/7.2;
  vec3 tan0=normalize(vec3(q.z,0.,-q.x));
  float dop=1.+.95/sqrt(rr)*dot(tan0,-normalize(v));
  vec3 c=mix(mix(vec3(1.,.93,.86),c2,smoothstep(.0,.34,x)),mix(c1,c2,.2),smoothstep(.3,.95,x));
  float kenar=smoothstep(0.,.05,x)*smoothstep(1.,.45,x);
  return vec4(c*(.08+1.75*n*n)*(1.55*pow(1.-x,2.2)+.24)*dop*dop*dop, kenar*(.35+.65*n));
}
void main(){
  vec2 f=gl_FragCoord.xy, p=(f-mer)/U; float b=length(p); p*=don(yat);
  const float D=15.;
  vec3 x=vec3(0,0,D), v=normalize(vec3(p,-D)); x.yz*=don(egim); v.yz*=don(egim);
  vec3 col=vec3(0); float al=0., yut=0., enk=99.;
  float bb=dot(x,v), kk=bb*bb-dot(x,x)+121.;
  if(kk>0.){
    x+=v*max(0.,-bb-sqrt(kk));
    vec3 h=cross(x,v); float h2=dot(h,h);
    for(int i=0;i<70;i++){
      float r=length(x); enk=min(enk,r);
      if(r<1.01){ yut=1.; break; }
      if(r>11.2&&dot(x,v)>0.) break;
      float dt=clamp((r-.75)*.2,.055,1.2);
      v-=1.5*h2*x/(r*r*r*r*r)*dt;
      vec3 y=x+v*dt;
      if(y.y*x.y<0.){ vec4 k=disk(mix(x,y,x.y/(x.y-y.y)),v); col+=(1.-al)*k.a*k.rgb; al+=(1.-al)*k.a; if(al>.97) break; }
      x=y;
    }
  }
  vec3 yon=normalize(v), ar=vec3(.022,.011,.095);
  float n=fbm(yon*2.6+3.);
  ar+=c1*.2*smoothstep(.38,.72,n)+c2*.16*smoothstep(.42,.75,fbm(yon*3.3-5.));
  ar+=mix(c2,c3,.4)*.55*exp(-max(enk-1.5,0.)*7.)*(1.-yut);
  col+=(1.-al)*(1.-yut)*ar;
  col+=mix(c1,c2,.55)*.32*exp(-b*.34)*(1.-yut*(1.-al));
  col=1.-exp(-col*1.25);
  vec2 pf=(f-mer)/S; float bf=length(pf);   // çöküş anındaki patlama
  float pat=flas*(exp(-bf*5.)*1.8+.9*exp(-abs(pf.y)*26.-abs(pf.x)*1.1)); col=col*kd+mix(c3,vec3(1),.55)*pat;
  col+=(h1(vec3(f,fract(t)))-.5)/160.;
  o=vec4(col,kd);
}`;

  // Son dokunuş: parlak yerlerin ışıması ve kenar karartması
  const ISIMA = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 res; uniform sampler2D kucuk;
vec3 al(vec2 u,float l){ vec2 e=exp2(l)/(res*2.);   // res: çeyrek boy, kucuk: yarı boy
  vec3 c=textureLod(kucuk,u,l).rgb*.4;
  c+=(textureLod(kucuk,u+e*vec2(.7,.7),l).rgb+textureLod(kucuk,u+e*vec2(-.7,.7),l).rgb+textureLod(kucuk,u+e*vec2(.7,-.7),l).rgb+textureLod(kucuk,u-e*.7,l).rgb)*.15; return c; }
void main(){
  vec2 u=gl_FragCoord.xy/res;
  vec3 a=al(u,2.), b=al(u,3.6), c=al(u,5.2);
  vec3 s=a*a*.55+b*b*.9+c*c*1.1;
  o=vec4(s,1.);
}`;
  const SON = `#version 300 es
precision mediump float;
out vec4 o; uniform highp vec2 res; uniform float isik, kar; uniform sampler2D parilti;
void main(){ highp vec2 u=gl_FragCoord.xy/res; vec2 d=u-.5;
  o=vec4(texture(parilti,u).rgb*isik, 1.-kar*smoothstep(.12,.62,dot(d,d)*1.25)); }`;

  const TOZ_V = `#version 300 es
in vec4 s, p1, p2, p3, p4; in vec3 y;
uniform vec2 res, ctr, mrk, bak, imlec; uniform float R,S,t,rot,amp,ses,top,kay,oran,sakin,sekil,az,derin,net,ucus,acil,tur,son,U,yat,egim;
uniform vec2 mer; uniform vec4 dalga;
out float sert; out float al; out float ton; out float isk;
mat2 don(float a){ return mat2(cos(a),-sin(a),sin(a),cos(a)); }
struct Nk { vec2 v; float a, tn, b, z; };
Nk ucan(){
  float z=fract(s.z-kay*.8-t*.012); z=mix(1.,.06,z);
  return Nk(res*.5+(s.xy-.5)*res*.55/z, smoothstep(1.,.8,z)*smoothstep(.06,.16,z)*.75, step(.62,s.x), clamp(.9/z,1.,7.), -9.);
}
Nk sek(int i){
  if(i==0) return ucan();
  vec4 a=i==1?p1:i==2?p2:i==3?p3:p4; vec3 p=a.xyz; float tn=floor(a.w)/10., b=fract(a.w), on=1.;
  if(i==1){ p=p*.84+vec3(0,.02,0); }
  else if(i==2){
    if(tn>.8){   // tomurcuk: önce dış yapraklar, sonra içtekiler açılır
      float rr=length(p.xz), h=p.y+.42, k=smoothstep(.55-rr*.5,1.05-rr*.5,acil);
      p.xz*=mix(.3,1.,k)*don((1.-k)*1.5); p.y=-.42+h*mix(1.25,1.,k)+(1.-k)*rr*.62; b*=mix(.62,1.,k);
    }
    p.xz*=don(t*.32); p.yz*=don(.66+bak.y*.2); p.xy*=don(.2); p=p*.95+vec3(0,.24,0); }
  else if(i==3){
    if(tn>.95){  // su sarmal çizerek türbine akar
      float rr=length(p.xy), u=clamp((rr-1.1)/.66,0.,1.), z=fract(u-t*.2*(1.-sakin*.8)-s.z), a=atan(p.y,p.x)+(z-u)*5.2;
      p=vec3(vec2(cos(a),sin(a))*(1.08+z*.95+(s.y-.5)*.1),p.z+(s.x-.5)*.1); b=smoothstep(1.,.6,z)*smoothstep(0.,.08,z)*(.35+.6*s.x);
    } else p.xy*=don(tur); p.yz*=don(.38+bak.y*.2); p.xz*=don(-.62-bak.x*.35); p*=.86; }
  else { float bant=p.y>.26||p.y<-.26?1.:-1.; p.xz*=don(bant*t*.24+(p.y<-.26?1.:0.)); on=mix(.09,1.,smoothstep(-.15,.45,p.z)); p.xy*=don(.1); p.yz*=don(.2+bak.y*.2); p*=.92; }
  float pr=3.6/(3.6-p.z);
  float der=i==1?1.-.25*net:mix(.45,1.15,smoothstep(-1.,1.,p.z));
  return Nk(mrk+p.xy*S*pr, b*on*der, tn, (1.1+1.*s.x+(i==2?1.3:.7)*b)*pr*az, i==1||i==4||(i==3&&tn>.95)?-9.:p.z);
}
void main(){
  isk=0.; sert=0.;
  float k0=floor(sekil), e=smoothstep(s.w*.45,s.w*.45+.55,sekil-k0);
  Nk A=sek(int(k0)), B=A; if(e>0.) B=sek(int(min(k0+1.,4.)));
  // geçişte girdap ve dağılma
  float ara=sin(3.14159*e)*(1.-sakin), don1=ara*(1.1+1.3*s.x);
  vec2 v=mix(A.v,B.v,e)-mrk; v=don(-don1)*v*(1.+ara*.45*s.y); v+=vec2(sin(s.x*40.+t),cos(s.y*40.+t))*ara*S*.12;
  float al0=mix(A.a,B.a,e), tn=mix(A.tn,B.tn,e), by=mix(A.b,B.b,e);
  // bir kısmı hep toz olarak uçar
  if(s.w>ucus && s.y>.35){ Nk U=ucan(); v=U.v-mrk; al0=U.a; tn=U.tn; by=U.b; }
  vec2 X=mrk+v, d=X-imlec; float l=length(d)+.001, it=smoothstep(S*.34,0.,l)*(1.-top);
  float sa=s.x*6.28+t*.6; X+=vec2(cos(sa),sin(sa))*it*it*S*(.05+.3*s.y*s.w);
  // M.I.R.A. küresi
  vec3 q=y; float w=sin(3.1*q.x+t*1.7)*sin(2.7*q.y-t*1.3)*sin(2.9*q.z+t*1.1)+ses*1.2*sin(6.*q.y+t*8.)*sin(5.*q.x-t*6.);
  vec3 p=q*(1.05+.12*s.w*s.w+amp*w); p.xz*=don(-rot);
  float g=smoothstep(s.w*.5,s.w*.5+.5,top);
  vec2 V=mix(X-ctr,p.xy*R*3./(3.4-p.z),g);
  V=don(-sin(3.14159*g)*(2.4+1.4*s.x)*(1.-sakin))*V;
  // kara deliğin çevresindeki yörünge
  float g2=0., alD=0., byD=1.;
  if(son>0.){
    g2=smoothstep(s.w*.35,s.w*.35+.6,son); vec2 Q; float lens;
    if(s.w>.72){   // uzak yıldızlar, ışıkları bükülür
      vec2 e=(don(t*.006)*((s.xy-.5)*length(res)*1.1))/U; float b=length(e); Q=e/b*(b+sqrt(b*b+11.))*.5*U;
      alD=.25+.6*s.z*s.z; byD=1.+1.6*s.z*s.z*s.z;
    } else {
      float z=fract(s.z-t*.012), r=2.7+9.5*pow(z,1.35), a=s.y*6.28318-t*2.2/pow(r,1.5)-(1.-z)*5.;
      vec3 w=vec3(cos(a)*r,(s.x-.5)*.05*r*(1.+2.*z*step(.8,s.x)),sin(a)*r);
      w.yz*=don(-egim); float b=length(w.xy)+.001, dz=max(-w.z,0.), bl=(b+sqrt(b*b+8.*dz*15./(15.+dz)))*.5;
      Q=w.xy/b*(w.z<0.?bl:b)*15./(15.-w.z); Q=don(yat)*Q*U;
      alD=smoothstep(1.,.75,z)*smoothstep(0.,.1,z)*(.18+.4*s.x)*(w.z<0.?smoothstep(2.6,2.9,bl):1.); byD=1.+1.*s.x;
    }
    vec2 K=mix(V,Q+mer-ctr,g2); K=don(sin(3.14159*g2)*(1.6+s.x)*(1.-sakin))*(K-(mer-ctr)*g2)*(1.-.75*sin(3.14159*g2))+(mer-ctr)*g2; V=K;
  }
  // dokunuşun şok dalgası
  if(dalga.w>0.){ vec2 e=ctr+V-dalga.xy; float l=length(e)+.001, c=(l-dalga.z*S*3.4)/(S*.3); V+=e/l*exp(-c*c)*dalga.w*S*.3*(.4+s.y); }
  float yk=abs(sekil-floor(sekil+.5)), kap=(1.-smoothstep(.0,.2,yk))*(1.-smoothstep(0.,.1,top)), zz=e<.5?A.z:B.z;
  bool tz=s.w>ucus&&s.y>.35;
  float der=zz<-5.||tz||kap<=0.?-.9:-zz*.35;
  gl_Position=vec4((ctr+V)/res*2.-1.,der,1);
  if(derin>.5){
    if(der<-.8){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; return; }
    gl_Position.z=der+.03; gl_PointSize=S*.028*kap+1.; al=kap; ton=tn; isk=clamp(al0,.02,1.); return;
  }
  gl_PointSize=mix(by,(1.4+1.1*s.x+.6*p.z)*(1.-.25*net),g)*oran; sert=net*smoothstep(5.,2.5,by);   // iri tozlar yumuşak kalır
  al=mix(mix(al0,(.35+.4*max(p.z,0.))*(1.-.5*net),g),alD,g2)*(1.-.65*sin(3.14159*g2)); ton=mix(tn,step(.62,s.x),g); gl_PointSize=mix(gl_PointSize,byD*oran,g2);
}`;
  const TOZ_F = `#version 300 es
precision mediump float; in float al,ton,isk,sert; out vec4 o; uniform float gor; uniform highp float derin; uniform vec3 c1,c2,c3;
void main(){ float r=length(gl_PointCoord-.5)*2.; if(derin>.5){ if(r>1.) discard; vec3 k=mix(mix(c1,c3,.25),c2,ton); o=vec4(k*(.05+.5*min(isk,.62)*min(isk,.62))*al,al); return; } float a=smoothstep(1.,mix(.1,.5,sert),r)*al*gor;
 o=vec4(mix(mix(c1,c3,.6),c2,ton)*1.15*a,a); }`;

  function program(vs, fs, attrs) {
    const p = g.createProgram();
    for (const [tur, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
      const s = g.createShader(tur); g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s));
      g.attachShader(p, s);
    }
    attrs.forEach((a, i) => g.bindAttribLocation(p, i, a));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    const u = {};
    for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) {
      const b = g.getActiveUniform(p, i); u[b.name] = [g.getUniformLocation(p, b.name), b.type];
    }
    return { p, u };
  }
  function ver(pr, d) {
    for (const k in pr.u) {
      const [l, tip] = pr.u[k], v = d[k];
      if (tip === g.FLOAT) g.uniform1f(l, v);
      else if (tip === g.FLOAT_VEC2) g.uniform2f(l, v[0], v[1]);
      else if (tip === g.FLOAT_VEC3) g.uniform3f(l, v[0], v[1], v[2]);
      else if (tip === g.FLOAT_VEC4) g.uniform4f(l, v[0], v[1], v[2], v[3]);
      else g.uniform1i(l, v);
    }
  }
  function doku(birim, kaynak, tekrar) {
    const tx = g.createTexture(); g.activeTexture(g.TEXTURE0 + birim); g.bindTexture(g.TEXTURE_2D, tx);
    const w = tekrar ? g.REPEAT : g.CLAMP_TO_EDGE;
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, tekrar ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
    return () => {
      g.activeTexture(g.TEXTURE0 + birim); g.bindTexture(g.TEXTURE_2D, tx);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, kaynak);
      if (tekrar) g.generateMipmap(g.TEXTURE_2D);
    };
  }

  const kure = program(TAM, KURE, ["q"]), birles = program(TAM, BIRLES, ["q"]), delik = program(TAM, DELIK, ["q"]), isima = program(TAM, ISIMA, ["q"]), bitir = program(TAM, SON, ["q"]), toz = program(TOZ_V, TOZ_F, ["s", "y", "p1", "p2", "p3", "p4"]);
  if (!kure || !birles || !delik || !isima || !bitir || !toz) return null;

  const vKure = g.createVertexArray(); g.bindVertexArray(vKure);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);

  const N = az ? 45000 : 60000, veri = new Float32Array(N * 7);
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    veri.set([Math.random(), Math.random(), Math.random(), Math.random(), r * Math.cos(a), y, r * Math.sin(a)], i * 7);
  }
  const vToz = g.createVertexArray(); g.bindVertexArray(vToz);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, veri, g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 28, 0);
  g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 28, 16);

  const cek = [0, 1, 2, 3].map(() => g.createBuffer());
  function sekilYukle() {
    g.bindVertexArray(vToz);
    window.sekillerKur(N).forEach((d, i) => {
      g.bindBuffer(g.ARRAY_BUFFER, cek[i]); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW);
      g.enableVertexAttribArray(i + 2); g.vertexAttribPointer(i + 2, 4, g.FLOAT, false, 0, 0);
    });
  }

  const kc = document.createElement("canvas"); kc.width = kc.height = 1024;
  const kx = kc.getContext("2d"); kx.fillRect(0, 0, 1024, 1024);
  kx.fillStyle = "#fff"; kx.font = "600 21px Consolas, Menlo, monospace";
  const metin = KURE.slice(KURE.indexOf("float map")).replace(/\/\/.*/g, "").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, "");
  for (let i = 0; i < 36; i++) { const b = i * 87 % (metin.length - 87); kx.fillText(metin.slice(b, b + 87), 6, 22 + i * 28.44); }
  doku(1, kc, true)();

  const ic = document.createElement("canvas"), ix = ic.getContext("2d"), isimYukle = doku(0, ic, false);

  // Küre pahalı, noktalar ucuz: çözünürlükleri ayrı. Eşitlerse küre doğrudan ekrana çizilir.
  const taban = Math.min(devicePixelRatio || 1, 1.5);
  const kalite = { kure: taban, nokta: 9 };
  const arka = g.createTexture(), tampon = g.createFramebuffer();
  const kucuk = g.createTexture(), kTampon = g.createFramebuffer(), parilti = g.createTexture(), pTampon = g.createFramebuffer();   // ışıma için yarı boy kopya
  let kw = 0, kh = 0, iw = 0, ih = 0, pw = 0, ph = 0;
  function isimCiz() {
    const w = ic.width = cv.width, h = ic.height = cv.height, dik = h > w * 1.25;   // site.js: iki
    ix.fillStyle = "#000"; ix.fillRect(0, 0, w, h);
    ix.fillStyle = "#fff"; ix.textAlign = "center"; ix.textBaseline = "alphabetic";
    const sat = dik ? ["EK", "REM"] : ["EKREM"];
    const boylar = sat.map(s => { ix.font = "900 100px Unbounded, 'Arial Black'"; ix.letterSpacing = "-2px"; const m = ix.measureText(s); return Math.min(100 * w * .93 / m.width, h * .8); });
    const yuk = boylar.map((b, i) => { ix.font = `900 ${b}px Unbounded, 'Arial Black'`; ix.letterSpacing = b * -.02 + "px"; return ix.measureText(sat[i]).actualBoundingBoxAscent; });
    const ara = w * .04, tum = yuk.reduce((a, b) => a + b, 0) + ara * (sat.length - 1);
    let y = (h - tum) / 2 - (dik ? h * .025 : 0);
    sat.forEach((s, i) => { ix.font = `900 ${boylar[i]}px Unbounded, 'Arial Black'`; ix.letterSpacing = boylar[i] * -.02 + "px"; y += yuk[i]; ix.fillText(s, w / 2, y); y += ara; });
    isimYukle();
  }
  function boyut() {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    // Büyük ekranda piksel sayısı 4,5 milyonla sınırlı, ama eski 1,5 katın altına inmez.
    const n = Math.min(kalite.nokta, Math.max(taban, Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(4.5e6 / (W * H)))));
    const w = Math.round(W * n), h = Math.round(H * n);
    if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; }
    kalite.nokta = n;
    const o = Math.min(1, kalite.kure / n); kw = Math.round(w * o); kh = Math.round(h * o);
    if (o < 1) {
      g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, arka);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, kw, kh, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
      g.bindFramebuffer(g.FRAMEBUFFER, tampon);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, arka, 0);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    iw = Math.max(1, w >> 1); ih = Math.max(1, h >> 1);
    g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, kucuk);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, iw, ih, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
    g.bindFramebuffer(g.FRAMEBUFFER, kTampon);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, kucuk, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    pw = Math.max(1, iw >> 1); ph = Math.max(1, ih >> 1);
    g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, parilti);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, pw, ph, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
    g.bindFramebuffer(g.FRAMEBUFFER, pTampon);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, parilti, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    isimCiz();
  }
  // Çözünürlüğü yalnızca gerçekten hız kazandırıyorsa düşürür (30 kareye kilitli ekranlarda dokunmaz).
  // Noktaların göründüğü sahnede noktaları, diğerlerinde küreyi ayarlar.
  const enAz = { kure: .55, nokta: Math.min(taban, 1.5) }, kilit = {};
  let top = 0, say = -60, onceki = 0, ne = "kure";
  function olc(dt, noktali) {
    const yeni = noktali ? "nokta" : "kure";
    if (yeni !== ne) { ne = yeni; top = onceki = 0; say = -20; }
    if (kilit[ne] || dt > .2) return;
    if (++say <= 0) return;                   // açılıştaki ve sahne değişimindeki takılmalar sayılmaz
    top += dt; if (say < 45) return;
    const ort = top / say; top = 0; say = -5;
    if (onceki && ort > onceki * .88) { kalite[ne] = eskiKalite; kilit[ne] = true; boyut(); return; }
    if (ort > .024 && kalite[ne] > enAz[ne]) { onceki = ort; eskiKalite = kalite[ne]; kalite[ne] = Math.max(enAz[ne], kalite[ne] * .75); boyut(); } else onceki = 0;
  }
  let eskiKalite = 0;

  // d: css piksel cinsinden ctr/R ve sahne değerleri
  function ciz(d) {
    const olcekle = (w, h) => {
      const k = w / cv.clientWidth;
      return { ...d, res: [w, h], ctr: [d.ctr[0] * k, h - d.ctr[1] * k], R: d.R * k, S: d.S * k, mrk: [d.mrk[0] * k, h - d.mrk[1] * k], imlec: [d.imlec[0] * k, h - d.imlec[1] * k], oran: k, U: d.U * k, mer: [d.mer[0] * k, h - d.mer[1] * k], isim: 0, kod: 1, arka: 2, kucuk: 3, parilti: 4 };
    };
    // Çözünürlük arttıkça noktalar küçülür ve kenarı sertleşir; düşükte eski hâli.
    const v = olcekle(cv.width, cv.height), ayri = kw < cv.width ? 1 : 0;
    v.dalga = [d.dalga[0] * v.oran, cv.height - d.dalga[1] * v.oran, d.dalga[2], d.dalga[3]];
    v.net = Math.min(1, Math.max(0, v.oran - 1.5)); v.az = (az ? 1.15 : 1) * (1 - .48 * v.net); v.ucus = az ? .93 : .88;
    g.disable(g.BLEND); g.bindVertexArray(vKure);
    if (ayri) g.bindFramebuffer(g.FRAMEBUFFER, tampon);
    g.viewport(0, 0, kw, kh);
    const vk = { ...(ayri ? olcekle(kw, kh) : v), ayri };
    if (d.kd < .999) { g.useProgram(kure.p); ver(kure, vk); g.drawArrays(g.TRIANGLES, 0, 3); }
    if (d.kd > 0 || d.flas > .004) {
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.useProgram(delik.p); ver(delik, vk); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
    }
    if (ayri) {
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height);
      g.useProgram(birles.p); ver(birles, v); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    if (d.gor > .003) {
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      g.useProgram(toz.p); g.bindVertexArray(vToz);
      // önce yalnız derinlik: öndeki yüzey arkadakini kapatsın
      g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); ver(toz, { ...v, derin: 1 }); g.drawArrays(g.POINTS, 0, N);
      g.blendFunc(g.ONE, g.ONE); g.depthMask(false); ver(toz, { ...v, derin: 0 }); g.drawArrays(g.POINTS, 0, N);
      g.disable(g.DEPTH_TEST);
    }
    // ışıma: ekranın yarı boy kopyasının bulanık katları üstüne eklenir
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER, kTampon);
    g.blitFramebuffer(0, 0, cv.width, cv.height, 0, 0, iw, ih, g.COLOR_BUFFER_BIT, g.LINEAR);
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER, null);
    g.activeTexture(g.TEXTURE3); g.generateMipmap(g.TEXTURE_2D);
    g.disable(g.BLEND); g.bindVertexArray(vKure);
    g.bindFramebuffer(g.FRAMEBUFFER, pTampon); g.viewport(0, 0, pw, ph);
    g.useProgram(isima.p); ver(isima, { res: [pw, ph], kucuk: 3 }); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.SRC_ALPHA);
    g.useProgram(bitir.p); ver(bitir, v); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  return { ciz, boyut, olc, sekilYukle, get kalite() { return kalite; } };
};
