// 立体の雲。光の通りかたを計算した空の絵を裏で少しずつ描きため、前の絵となめらかに入れかえる
// 絵の中身: r=太陽の光, g=空の光, b=遠くのかすみ, a=雲のこさ。色は LIB の sky() がその時の光でつける
'use strict';
{
  const NS = 96, W = coarse ? 2048 : 4096, H = W / 4, PERIOD = 13;
  // ---- つなぎ目のない3D模様 ----
  const n3 = new THREE.WebGL3DRenderTarget(NS, NS, NS, { depthBuffer: false }); Object.assign(n3.texture, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, generateMipmaps: false });
  const noiseM = new THREE.ShaderMaterial({ depthTest: false, uniforms: { z: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 u;uniform float z;
vec3 h3(ivec3 c,int n){uvec3 v=uvec3((c%n+n)%n)+uvec3(n*31,n*17,n*7);v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return vec3(v&65535u)/65535.;}
float wo(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){ivec3 o=ivec3(x,y,k);vec3 q=vec3(o)+h3(i+o,n)-f;d=min(d,dot(q,q));}return 1.-min(sqrt(d),1.);}
float gd(ivec3 c,vec3 f,int n){return dot(h3(c,n)*2.-1.,f);}
float pe(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p),w=f*f*f*(f*(f*6.-15.)+10.);ivec2 o=ivec2(0,1);return mix(mix(mix(gd(i,f,n),gd(i+o.yxx,f-vec3(1,0,0),n),w.x),mix(gd(i+o.xyx,f-vec3(0,1,0),n),gd(i+o.yyx,f-vec3(1,1,0),n),w.x),w.y),mix(mix(gd(i+o.xxy,f-vec3(0,0,1),n),gd(i+o.yxy,f-vec3(1,0,1),n),w.x),mix(gd(i+o.xyy,f-vec3(0,1,1),n),gd(i+o.yyy,f-1.,n),w.x),w.y),w.z);}
void main(){vec3 p=vec3(u,z);float a=.5+.75*(pe(p,4)*.55+pe(p,8)*.28+pe(p,16)*.15+pe(p,32)*.08);float w1=wo(p,4)*.62+wo(p,8)*.26+wo(p,16)*.12,w2=wo(p,8)*.6+wo(p,16)*.28+wo(p,32)*.12;gl_FragColor=vec4(clamp((a-(w1-1.)*.55)/(1.+(1.-w1)*.55)*1.0,0.,1.),w1,w2,clamp(a,0.,1.));}` });
  U.n3.value = n3.texture;
  for (let i = 0; i < NS; i++) { noiseM.uniforms.z.value = (i + .5) / NS; fsQ.material = noiseM; renderer.setRenderTarget(n3, i); renderer.render(fsS, fsC); }

  // ---- 雲の種類 ----
  // S: 並びの細かさ, 出はじめ, 出きり, 厚み / V: 高さの下限, 高さの差, かたさ, こさ / M: うね雲の量, 細かさ, のび, すじ雲の量 / X: 頭上のあき(km), けずり, 暗さ, 底の高さ
  const KIND = [
    { n: 'わた雲', S: [1.75, .45, .72, 1.5], V: [.4, .75, 5.5, 26], M: [0, 1, 1, .5], X: [3.2, .86, 0, .95], ray: .35 },
    { n: '大きな雲', S: [.95, .4, .7, 2.3], V: [.42, .8, 5, 22], M: [.25, .7, 1.4, .3], X: [0, .8, .08, 1.1], ray: .5 },
    { n: 'うね雲', S: [1.5, .58, .82, .9], V: [.4, .5, 4, 16], M: [1, 1, 2.6, .4], X: [4, .86, .2, 1.1], ray: .8 },
    { n: 'あつい雲と光', S: [.9, .36, .64, 2.3], V: [.3, .66, 6.5, 32], M: [.16, .8, 2.4, .3], X: [0, .78, .5, 1.0], B: .34, ray: 1.7 },
    { n: '入道雲', S: [1.05, .47, .72, 4.2], V: [.22, 1.05, 6, 26], M: [0, 1, 1, .45], X: [6, .8, .05, .85], ray: .3 },
    { n: 'うろこ雲', S: [1.75, .7, .95, 1.2], V: [.4, .5, 5.5, 22], M: [0, 1, 1, .25], X: [5, .86, 0, .95], Y: [1, 0, 0, 0], ray: .3 },
    { n: 'ひつじ雲', S: [1.75, .72, .97, 1.2], V: [.4, .5, 5.5, 22], M: [0, 1, 1, .2], X: [5, .86, .05, .95], Y: [0, 1, 0, 0], ray: .5 },
    { n: 'すじ雲', S: [1.75, .74, 1, 1], V: [.4, .5, 5.5, 22], M: [0, 1, 1, 1.9], X: [6, .86, 0, .95], ray: .2 },
    { n: 'うす雲と光の輪', S: [1.75, .7, .98, 1.1], V: [.4, .5, 5.5, 22], M: [0, 1, 1, .5], X: [6, .86, 0, .95], Y: [0, 0, 1, 0], ray: .2 },
    { n: 'かさ雲', S: [1.75, .6, .88, 1.2], V: [.4, .6, 5.5, 24], M: [0, 1, 1, .5], X: [5, .86, 0, .95], Y: [0, 0, 0, 1], ray: .3 },
    { n: 'にわか雨', S: [.95, .2, .55, 2.6], V: [.5, .5, 7, 34], M: [.3, .9, 2.2, .1], X: [0, .74, .6, .8], B: .3, ray: .2, rain: true },
    { n: '南国の雲', S: [.72, .37, .68, 4.3], V: [.24, .95, 6, 26], M: [0, .8, 1.6, .42], X: [2.6, .8, .05, .95], ray: .5 }];
  let sel = null;
  // おまかせ：1日のあいだに雲が育って、くずれていく。模様の細かさ(S[0],M[1],M[2],X[2])はずっと同じにして、量・高さ・かたさだけを少しずつ変える
  const K = (S, V, M, X, B, dark, ray) => ({ S: [.95, ...S], V, M: [M[0], .9, 2.2, M[1]], X: [X[0], X[1], .05, X[2]], Y: [0, 0, 0, 0], B, dark, ray });
  // 高い空の雲は、日によってちがう。季節で出やすい物も変わる
  let fl = 0, fh = -1; const FLV = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0], [.55, 0, 0, .8]], FW = [[1, 1.5, 3, 1.5, 1.5, 1], [.6, .8, .5, 1.5, 3, .8], [4, 3.5, 1, 1, .8, 1.5], [.8, 1, 2, 3, 2, 1]], roll0 = () => { const w = FW[SEASON.q]; let r = Math.random() * w.reduce((a, b) => a + b, 0); fl = 0; while (fl < 5 && (r -= w[fl]) > 0) fl++; }, ENV = h => ss(4, 6, h) * ss(10.5, 8.5, h) + ss(13.5, 15.5, h) * ss(21, 19.5, h) + .45 * ss(8.5, 10.5, h) * ss(15.5, 13.5, h);
  const wata = K([.46, .7, 1.7], [.38, .75, 5.5, 26], [.08, .5], [2.6, .84, .95], 0, 0, .35), une = K([.56, .8, 1.0], [.4, .6, 5, 22], [1, .4], [3, .86, 1.05], 0, .1, .8), nan = K([.4, .69, 3.5], [.24, .95, 6, 26], [0, .45], [2.4, .8, .95], 0, .05, .5), tower = K([.43, .69, 4.4], [.22, 1.05, 6, 26], [0, .45], [3.4, .8, .9], 0, .05, .3), yoru = K([.57, .84, 1.4], [.36, .7, 5.5, 26], [.03, .16], [2.6, .84, .95], 0, 0, .2), atsui = K([.37, .64, 2.4], [.3, .66, 6.5, 32], [.16, .3], [1, .78, 1.0], .34, .5, 1.6);
  const PLAN = [[0, yoru], [2.3, yoru], [3.8, une], [5.4, une], [7.5, wata], [10.5, nan], [13, nan], [15.3, tower], [18, atsui], [19.6, atsui], [21.2, yoru], [24, yoru]];
  const AME = K([.2, .55, 2.6], [.5, .5, 7, 34], [.3, .1], [0, .74, .8], .3, .8, .2); const spec0 = h => { const o = spec1(h), w = GAME.rain ? Math.min(1, GAME.rain.w) : 0; if (!(w > .01) || KIND[sel]?.rain) return o; const q = { ...o, Y: o.Y || [0, 0, 0, 0] }, A = sel === null ? AME : { ...AME, S: [o.S[0], ...AME.S.slice(1)] }, z = {}; for (const n of ['S', 'V', 'M', 'X', 'Y']) z[n] = q[n].map((v, j) => lerp(v, A[n][j], w)); for (const n of ['B', 'dark', 'ray']) z[n] = lerp(q[n] ?? (n === 'dark' ? q.X[2] : 0), A[n], w); return z; }, spec = h => spec0(h), spec1 = h => { if (sel !== null) return KIND[sel]; h = SEASON.cn(h); let i = 0; while (PLAN[i + 1][0] < h) i++; const [a, A] = PLAN[i], [b, Q] = PLAN[i + 1], k = ss(a, b, h), o = {}; { const e = ENV(h); o.Y = FLV[fl].map((v, j) => v * (j === 2 ? Math.min(1, e * 1.6) : j === 3 ? Math.min(1, e * 1.3) : e)); } for (const n of ['S', 'V', 'M', 'X']) o[n] = A[n].map((v, j) => lerp(v, Q[n][j], k)); for (const n of ['B', 'dark', 'ray']) o[n] = lerp(A[n], Q[n], k); return o; };
  const HPS = 24 / DAY_SEC, soon = s => DAY.h + (DAY.run ? s * HPS : 0);

  // ---- 空の絵 ----
  const bakeM = new THREE.ShaderMaterial({ depthTest: false, uniforms: { n3: { value: n3.texture }, dir: { value: new V3() }, T: { value: 0 }, S: { value: new THREE.Vector4() }, V: { value: new THREE.Vector4() }, M: { value: new THREE.Vector4() }, X: { value: new THREE.Vector4() }, B: { value: 0 }, Y: { value: new THREE.Vector4() } }, vertexShader: VS, fragmentShader: `precision highp sampler3D;varying vec2 u;uniform sampler3D n3;uniform vec3 dir;uniform vec4 S,V,M,X,Y;uniform float T,B;
const float R=6371.;
// ループの中で texture() を使うと Intel の GPU で雲が消えるので、必ず textureLod を使う
vec4 tx(vec3 p){return textureLod(n3,p,0.);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float shell(float y,float h){float b=R*y;return sqrt(b*b+2.*R*h+h*h)-b;}
float alt(vec3 p){return (p.y+dot(p.xz,p.xz)/(2.*R)-X.w)/S.w;}
// どこに雲があるか。高さごとに位置をずらして、柱のようにまっすぐ立つのをふせぐ
float cover(vec3 p,float h){float near=X.x>0.?smoothstep(X.x*.6,X.x*1.5,length(p.xz)):1.;vec3 w=p;w.xz-=vec2(${WIND})*T;vec2 q=w.xz+(tx(w*vec3(.11,.16,.11)+vec3(.21,.21-T*.0012,.21)).ra-.5)*(.7+1.7*h);q=q*S.x*mix(vec2(1.),vec2(.62,1.35),X.z);float c=tx(vec3(q*.026,.37+T*.0011)).a*.6+tx(vec3(q*.071+.4,.71-T*.002)).a*.4;return smoothstep(S.y,S.z,c)*near;}
// 底は雲ごとに高さがちがい、ふちほど高い。上はドーム形。大中小のこぶでけずる。うすい所ほどけずりを弱め、粒にちぎれず、うすい布のように消えていく
float dens(vec3 p,float h,float c,float lod){vec3 q=p;q.xz-=vec2(${WIND})*T;float lo=0.;
  // あつい雲の底：なべ底のように平らにせず、たれ下がるこぶと切れこみをつける
  if(B>0.&&h<B+.1){vec3 g=tx(vec3(q.xz*.17,.57+T*.002)).gba,k=tx(vec3(q.xz*.5+.2,.21)).gba;lo=B*clamp((1.-g.x)*1.1+(1.-k.x)*.55-.35,0.,1.);if(h<lo)return 0.;}
  float z0=min(.56/S.w,.1+.075*S.w)*max(1.-B*3.2,0.),wb=.07+B*.25;
  if(z0>.01&&h<lo+z0*1.5+.12){float g0=tx(vec3(q.xz*.062+.31,.27)).a,g1=tx(vec3(q.xz*.23+.1,.47+T*.0016)).g,g2=lod<1.5?tx(q*vec3(.62,.5,.62)+vec3(.1,-T*.003,.7)).b:.55;
    lo+=z0*clamp((1.-c)*.5+(g0-.5)*1.5+(.62-g1)*1.15+(.55-g2)*.75+.12,0.,1.45);wb+=z0*(.12+.5*(1.-c));if(h<lo)return 0.;}
  float bs=smoothstep(lo,lo+wb,h);float top=V.x+V.y*smoothstep(.34,.7,tx(vec3(q.xz*.085*S.x,.13+T*.0012)).a);
  float f=c*1.25-pow(h/top,2.)*(.4+.6*c);if(f<=0.)return 0.;
  float body=smoothstep(.28,.72,f),a=tx(q*vec3(.21,.25,.21)-vec3(0.,T*.0022,0.)).g;f-=(1.-a)*X.y;if(f<=0.)return 0.;
  if(lod>1.5)return clamp((f-X.y*.13)*V.z,0.,1.)*body*bs;
  float up=smoothstep(.02,.3,h),b=tx(q*.52+vec3(.3,-T*.0045,.1)).b;f-=(1.-b)*X.y*.46*clamp(f*4.,0.,1.)*(1.-.45*smoothstep(.45,.95,h/top));
  if(lod<.75){float e=tx(q*1.45+vec3(0.,-T*.011,0.)).b;f-=(1.-mix(1.-e,e,up))*.17*clamp(f*7.+.1,0.,1.);
    if(lod<.25){float g=tx(q*4.3+vec3(.1,-T*.03,.6)).b;f-=(1.-mix(1.-g,g,up))*.075*clamp(f*12.,0.,1.);}}
  return clamp(f*V.z,0.,1.)*body*bs*(.6+.4*smoothstep(0.,.5,h));}
float sun(vec3 p){float od=0.,l=.04,q=0.;for(int j=0;j<6;j++){vec3 a=p+dir*(q+l*.5);float h=alt(a);if(h>1.05)break;if(h>0.){float c=cover(a,h);if(c>.01)od+=dens(a,h,c,j<1?.5:j<3?1.:2.)*l;}q+=l;l*=2.;}return od;}
// 真上にどれだけ雲がのっているか。空の光がとどきにくい底ほど暗くなる
float roof(vec3 p){float od=0.;for(int j=0;j<3;j++){float y=.12+float(j)*float(j)*.22+float(j)*.1;vec3 a=p+vec3(0.,y,0.);float h=alt(a);if(h>1.)break;float c=cover(a,h);if(c>.01)od+=dens(a,h,c,2.)*(.18+.26*float(j));}return od;}
// うね雲：高い所にうすく広がり、帯になってうねる
float roll(vec2 p){p-=vec2(${WIND})*T;p=mat2(.94,.34,-.34,.94)*p*M.y;vec2 w=vec2(tx(vec3(p*.018,.23)).a,tx(vec3(p*.018,.63)).a)-.5;p+=w*11.;float big=tx(vec3(p*vec2(.012,.02),.4)).a,a=tx(vec3(p.x*.045/M.z,p.y*.075,.15)).a,b=tx(vec3(p.x*.12/M.z,p.y*.21,.55)).a,c=tx(vec3(p.x*.3/sqrt(M.z),p.y*.46,.85)).a,k=tx(vec3(p*.17,.31)).g;return smoothstep(.44,.70,big*.34+a*.34+b*.2+c*.12+(k-.45)*.13+M.x*.03);}
// うろこ雲・ひつじ雲：小さな粒が、群れになって並ぶ
float fleck(vec2 p,float s,float w){p-=vec2(${WIND})*T;p=mat2(.8,.6,-.6,.8)*p;float pa=tx(vec3(p*.02+.17,.44)).a*.65+tx(vec3(p*.055+.5,.81)).a*.35;float m=smoothstep(.5-w*.12,.64-w*.06,pa);if(m<.01)return 0.;vec2 q=p+(tx(vec3(p*.09,.27)).ra-.5)*2.2;float b=tx(vec3(q*s,.4)).b*.62+tx(vec3(mat2(.6,.8,-.8,.6)*q*s*.73+.3,.77)).b*.38;b+=.05*sin(dot(q,vec2(.5,1.))*s*34.);return smoothstep(.47,.68,b+(m-1.)*.22)*m;}
void main(){float az=(u.x-.5)*6.2831853,el=pow(u.y,1./.55)*1.5707963;vec3 rd=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
  float t0=shell(rd.y,X.w),t1=min(shell(rd.y,X.w+S.w),t0+20.),tr=1.,j=hs(gl_FragCoord.xy*.731);vec3 o=vec3(0.);
  if(t0<75.){float t=t0+.05*j,am=1.,ro=0.,od=0.;int miss=9,k=0;for(int i=0;i<200;i++){if(t>t1)break;float fs=clamp(t*.0055,.016,.15),cs=fs*3.6;if(i==0)t=t0+cs*j;vec3 p=rd*t;float h=alt(p),c=h>0.&&h<1.?cover(p,h):0.,d=c>.01?dens(p,h,c,t>34.?1.:t>14.?.5:0.):0.;
    if(d>.002){if(miss>6){miss=0;t-=cs*.8;continue;}if(miss>0)k=0;miss=0;if(k%2==0)od=sun(p);if(k%5==0)ro=roof(p);k++;
      // 光が中で何度もはね返る分を、弱い吸収で足して近づける
      float li=.74*exp(-od*V.w*.62)+.2*exp(-od*V.w*.17)+.06*exp(-od*V.w*.04);li*=1.-.42*exp(-d*7.);
      am=(.2+.8*exp(-ro*V.w*.16))*mix(.62,1.,smoothstep(0.,.55,h))*(1.-.3*d);
      float a=1.-exp(-d*fs*V.w),fz=1.-exp(-t*.026);o+=tr*a*vec3(li,am,fz);tr*=1.-a;if(tr<.02){tr=0.;break;}}else miss++;
    t+=miss>6?cs:fs;}}
  float fade=1.-smoothstep(50.,75.,t0);o*=fade;tr=1.-(1.-tr)*fade;
  if(M.x>0.&&rd.y>.012&&tr>.01){float t=shell(rd.y,3.6);vec2 p=rd.xz*t;float d=roll(p);if(d>.003){vec2 l=dir.xz/max(dir.y,.22);float od=d*.55+roll(p+l*.16)*.5+roll(p+l*.5)*.6;float li=.6*exp(-od*2.6)+.4*exp(-od*.8),a=(1.-exp(-d*3.4))*min(M.x*1.1,1.)*smoothstep(.012,.05,rd.y),fz=1.-exp(-t*.022);o+=tr*a*vec3(li,.95-.5*d,fz);tr*=1.-a;}}
  // ひつじ雲（低いほう）と、うろこ雲（高いほう）
  for(int q=0;q<2;q++){float w=q==0?Y.y:Y.x;if(w<.01||rd.y<.03||tr<.01)continue;float H=q==0?4.:7.2,s=q==0?.17:.42,t=shell(rd.y,H);vec2 p=rd.xz*t;float d=fleck(p,s,w)*w;if(d>.004){vec2 l=dir.xz/max(dir.y,.3);float o1=q==0?.16:.07,od=d*.5+fleck(p+l*o1,s,w)*.7+fleck(p+l*o1*2.4,s,w)*.5;float li=.62*exp(-od*(q==0?1.9:1.))+.38*exp(-od*.45),a=(1.-exp(-d*(q==0?2.6:1.25)))*smoothstep(.03,.1,rd.y),fz=min(1.-exp(-t*.02),.45);o+=tr*a*vec3(li,.95-.3*d,fz);tr*=1.-a;}}
  // うす雲：空ぜんたいの白いベールと、太陽のまわりの光の輪（22度）
  if(Y.z>.01&&rd.y>.02&&tr>.01){vec2 p=rd.xz*shell(rd.y,9.)-vec2(${WIND})*T;float n=tx(vec3(p*.012,.3)).a*.6+tx(vec3(p.x*.03,p.y*.09,.6)).a*.4,an=acos(clamp(dot(rd,dir),-1.,1.));float hl=exp(-pow((an-.392)/.012,2.))+.45*smoothstep(.392,.41,an)*exp(-max(an-.41,0.)*9.);float a=Y.z*(.1+.24*smoothstep(.3,.7,n))*smoothstep(.02,.16,rd.y)*(1.-.35*smoothstep(.385,.36,an)*smoothstep(.1,.3,an)),k=tr*min(a+hl*.085*Y.z,.8);o+=vec3(.6+.55*hl*Y.z,.95,.12)*k;tr-=k;}
  // かさ雲：島の風下に、つるんとしたレンズが重なる
  if(Y.w>.01&&tr>.01){for(int q=0;q<3;q++){float fq=float(q),da=az+1.1-.02*fq;da-=6.2831853*floor(da/6.2831853+.5);vec2 e=vec2(da/(.2-.045*fq),(el-.125-.042*fq)/(.024-.004*fq));e.y+=.35*e.x*e.x;float n=tx(vec3(e.x*.12+T*.0012,e.y*.05,.2+fq*.3)).a-.5,d=1.-e.x*e.x-(e.y>0.?e.y*e.y:e.y*e.y*3.2)+n*.35;if(d<0.)continue;float a=smoothstep(0.,.3,d)*Y.w*.98,s0=clamp(.5+.5*(e.y*.55+e.x*sign(sin(atan(dir.z,dir.x)+1.1))*.4),0.,1.);o+=tr*a*vec3(mix(.16,.72,s0)*(.9+.2*sin(e.y*9.+n*6.)),.8,.3);tr*=1.-a;}}
  // 高い空のうすいすじ雲
  if(rd.y>.05&&tr>.01){vec2 p=rd.xz*shell(rd.y,8.5)-vec2(${WIND})*T;p=mat2(.88,.47,-.47,.88)*p;vec2 wq=vec2(tx(vec3(p*.02,.2)).a,tx(vec3(p*.02,.8)).a)-.5;p+=wq*9.;float c=tx(vec3(p.x*.011,p.y*.034,.5)).a*.55+tx(vec3(p.x*.03,p.y*.15,.1)).a*.28+tx(vec3(p.x*.08,p.y*.42,.9)).a*.17;c*=smoothstep(.42,.62,tx(vec3(p*.009+.3,.6)).a);c=smoothstep(.3,.72,c)*.5*smoothstep(.05,.22,rd.y);float k=tr*c*M.w;o+=vec3(.8,.9,min(1.-exp(-shell(rd.y,8.5)*.026),.26))*k;tr-=k;}
  gl_FragColor=clamp(vec4(o,1.-tr),0.,1.);}` });
  let tick = 0, first = true; const rt = [0, 1, 2].map(() => { const r = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, type: THREE.HalfFloatType }); r.texture.wrapS = THREE.RepeatWrapping; r.scissorTest = true; r.t = 0; return r; });
  // 海にうつす用の、小さくぼかした絵
  const refl = new THREE.WebGLRenderTarget(512, 128, { depthBuffer: false, type: THREE.HalfFloatType }); refl.texture.wrapS = THREE.RepeatWrapping; U.cR.value = refl.texture;
  const reflM = new THREE.ShaderMaterial({ depthTest: false, uniforms: { cA: U.cA, cB: U.cB, cK: U.cK }, vertexShader: VS, fragmentShader: `uniform sampler2D cA,cB;uniform vec3 cK;varying vec2 u;
vec2 uvOf(vec3 s){s=normalize(s);return vec2(atan(s.z,s.x)*.15915494+.5,pow(asin(clamp(s.y,.0005,1.))*.63661977,.55));}
vec4 flow(sampler2D t,vec3 d,float age){float l=min(2.2/max(d.y,.03),60.);vec3 w=vec3(${WIND.replace(',', ',0.,')})*age;vec4 r=vec4(0.);for(int i=0;i<2;i++){r=textureLod(t,uvOf(d*l-w),0.);if(r.a>.05)l=mix(l,-log(1.-clamp(r.b/r.a,0.,.96))/.026,.8);}return r;}
void main(){vec4 q=vec4(0.);for(int j=0;j<5;j++)for(int i=0;i<3;i++){vec2 p=u+vec2((float(i)-1.)*.0022,(float(j)-2.)*.018);p.y=clamp(p.y,.02,.99);float az=(p.x-.5)*6.2831853,el=pow(p.y,1./.55)*1.5707963;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));q+=mix(flow(cA,d,cK.y),flow(cB,d,cK.z),cK.x);}gl_FragColor=q/15.;}` });
  // 太陽から広がる光のすじ：雲のすきまを、太陽の方へたどって調べる
  const rays = new THREE.WebGLRenderTarget(384, 128, { depthBuffer: false }); rays.texture.wrapS = THREE.RepeatWrapping; U.cS.value = rays.texture;
  const raysM = new THREE.ShaderMaterial({ depthTest: false, uniforms: { cR: U.cR, dir: U.dir }, vertexShader: VS, fragmentShader: 'uniform sampler2D cR;uniform vec3 dir;varying vec2 u;void main(){float az=(u.x-.5)*6.2831853,el=pow(u.y,1./.55)*1.5707963;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));float s=0.,w=0.;for(int i=0;i<28;i++){float f=(float(i)+.5)/28.;vec3 e=normalize(mix(d,dir,f));float a=texture2D(cR,vec2(atan(e.z,e.x)*.15915494+.5,pow(asin(clamp(e.y,.02,1.))*.63661977,.55))).a,k=.35+f;s+=(1.-a)*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}' });
  // sT,sL=いま見せている入れかえの開始と長さ / bT,bL=裏で描いている絵の開始と長さ
  let hh = H, key2 = null, hB = 0, old = 0, cur = 0, wip = 1, row = 0, sT = 0, sL = PERIOD, bT = 0, bL = PERIOD;
  const draw = (r, a, b) => { if (b <= a) return; r.scissor.set(0, a, r.width, b - a); pass(bakeM, r); };
  // 1日の流れでは光がどんどん動くので、その絵がいちばん濃く見える「少し先」の光で描いておく
  const aim = (t, ahead = 0) => { const L = lightAt(soon(ahead)), el = Math.max(L.el, -.06), az = L.az; const q = bakeM.uniforms; q.dir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); const k = spec(soon(ahead)); for (const n of ['S', 'V', 'M', 'X']) q[n].value.set(...k[n]); q.B.value = k.B || 0; q.Y.value.set(...(k.Y || [0, 0, 0, 0])); q.T.value = t; };
  const show = () => { const t = U.uT.value; U.cA.value = rt[old].texture; U.cB.value = rt[cur].texture; U.cK.value.set(old === cur ? 1 : ss(0, 1, (t - sT) / sL), t - rt[old].t, t - rt[cur].t); if (first || !(tick++ % 4)) pass(reflM, refl); if (first || tick % 4 === 2) pass(raysM, rays); // ゆっくり動くので、4コマに1回で足りる
    const k = spec(DAY.h); U.cX.value.lerp(new V3(k.ray, (k.dark ?? k.X[2]) * (.2 + .8 * ss(.08, .55, DAY.el)), 0), first ? 1 : .03); first = false; key.intensity = Math.max(...M.sun) * .95 * (1 - .5 * U.cX.value.y); };
  let bM = 26; const start = (len, most = hq ? 18 : 15) => { bM = most; const t = U.uT.value; hh = coarse ? H * 3 / 4 : hq ? H * 3 / 4 : H * 5 / 8; if (rt[wip].height !== hh) rt[wip].setSize(hh * 4, hh); key2 = sel; hB = SEASON.cn(DAY.h); aim(t + len * 2, len * 2); rt[wip].t = t + len * 2; bT = t; bL = len; row = 0; }; // 描きおわるまでの長さ
  const full = () => { const t = U.uT.value; aim(t); rt[0].t = t; rt[0].setSize(W / 4, H / 4); for (let y = 0; y < H / 4; y += 32) draw(rt[0], y, Math.min(H / 4, y + 32)); // 最初は4分の1の細かさですぐ見せて、すぐ後に本番の絵へ入れかえる
    old = cur = 0; wip = 1; first = true; start(8, 14); show(); };
  const label = () => { $('cloud').textContent = '雲：' + (sel === null ? 'おまかせ' : KIND[sel].n); };
  roll0(); GAME.clouds = { KIND, full, label, set flav(v) { fl = v; }, get flav() { return fl; }, next() { sel = sel === null ? 0 : sel + 1 < KIND.length ? sel + 1 : null; label(); if (GAME.rain) GAME.rain.force = !!KIND[sel]?.rain; }, set(i) { sel = i; label(); if (GAME.rain) GAME.rain.force = !!KIND[sel]?.rain; }, step() {
    if (DAY.h < fh - 12) roll0(); fh = DAY.h; const t = U.uT.value; const jump = Math.abs((SEASON.cn(DAY.h) - hB + 36) % 24 - 12) > 2.2; if (sel !== key2 || jump) start(8, 10); // 時間帯が変わったら、新しい光で描きなおす
    if (ft > 21 && bL < bM) bL *= 1.012; // 重い機械では、描くペースを自動で落とす
    // 急に止まった後でも、1回に描く量はおさえる
    const to = Math.min(hh, Math.ceil((t - bT) / bL * hh), row + hh / 24 | 0); draw(rt[wip], row, to); row = Math.max(row, to);
    if (row >= hh && (old === cur || t - sT >= sL)) { old = cur; cur = wip; wip = [0, 1, 2].find(i => i !== old && i !== cur); sT = t; sL = bL; start(clamp(t - bT, 10, 18)); /* 実際にかかった長さを、次の絵の見こみに使う */ } show();
  } }; full(); label(); $('cloud').onclick = e => { GAME.clouds.next(); e.target.blur(); };
}
