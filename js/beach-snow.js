// 冬の雪：ときどき、ちらちら舞う。たき火の上では、ふっと消える
(() => {
  const N = coarse ? 900 : 1900, g = new THREE.BufferGeometry(), a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4));
  const un = { uPx: U.uPx, sun: U.sun, amb: U.amb, fireC: U.fireC, fireP: U.fireP, c: { value: new V3() }, f: { value: 0 }, dn: { value: 0 }, wd: { value: new THREE.Vector2() }, tm: { value: 0 }, hc: U.hc, hk: U.hk };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: un, vertexShader: `attribute vec4 a;uniform float uPx,f,dn,tm;uniform vec2 wd;uniform vec3 c,fireP;varying float v,gl;
void main(){vec3 B=vec3(12.,6.,12.);vec3 p=a.xyz*B;p.y-=f*(.62+.5*a.w);p.xz+=wd*(.7+.6*a.w);p.x+=sin(tm*(.5+a.w*.7)+a.y*40.)*.32;p.z+=cos(tm*(.4+a.x*.6)+a.w*40.)*.32;p=mod(p-c+B*.5,B)-B*.5;vec3 e0=abs(p)/(B*.5);v=smoothstep(1.,.75,max(e0.x,max(e0.y,e0.z)))*step(fract(a.w*7.31+a.x*3.7),dn);vec3 P=p+c;vec3 hq=P-hc;vec2 hl=vec2(hq.x*0.98723-hq.z*0.15932,hq.x*0.15932+hq.z*0.98723);if(hk>.5&&abs(hl.x)<2.35&&hl.y>-3.35&&hl.y<1.95&&hq.y<3.3-abs(hl.x)*.5&&(hl.y>-1.8||hq.y<2.2))v=0.;
vec3 q=P-fireP;float h=length(q.xz);v*=1.-smoothstep(.95,.3,h)*smoothstep(-.4,.2,q.y)*smoothstep(3.2,1.2,q.y)*step(.0001,dot(fireC2(),vec3(1.)));gl=1./(.35+dot(q,q));
vec4 e=viewMatrix*vec4(P,1.);v*=smoothstep(.35,1.,-e.z);gl_Position=projectionMatrix*e;gl_PointSize=clamp(uPx*(.014+.015*a.x*a.x)/max(-e.z,.1),uPx*.0036,uPx*.026);}`.replace('uniform vec3 c,fireP;', 'uniform vec3 c,fireP,fireC,hc;uniform float hk;vec3 fireC2(){return fireC;}'), fragmentShader: 'uniform vec3 sun,amb,fireC;varying float v,gl;void main(){float r=length(gl_PointCoord-.5)*2.,k=smoothstep(1.,.25,r)*v*.92;if(k<.01)discard;gl_FragColor=vec4(sun*.3+amb*1.5+.06+fireC*gl*.32,k);}' })); pts.frustumCulled = false; pts.renderOrder = 8.8; pts.visible = false; scene.add(pts);
  let on = false, t = 0, k = 0, wasQ = -1, w = .5, told = false;
  const R = (a, b) => a + Math.random() * (b - a), LINE = ['雪だ。ちらちら舞ってる', '雪が降ってきたな。火があたたかい', '静かだと思ったら、雪だ'];
  GAME.snow = { get on() { return on; }, get k() { return k; }, set(v) { on = v; t = v ? R(120, 270) : R(240, 600); told = !v; } };
  const say = s => GAME.soon(() => GAME.fire?.on ? GAME.fire.tell?.(s) : GAME.lifeTell?.(s));
  GAME.snow.step = dt => {
    const q = SEASON.q; if (q !== wasQ) { wasQ = q; on = false; t = q === 3 ? R(45, 150) : 0; }
    if (q === 3 && (t -= dt) < 0) GAME.snow.set(!on);
    k += ((on && q === 3 ? 1 : 0) - k) * (1 - Math.exp(-dt / 7)); if (on && k > .35 && !told && !GAME.stars?.hold && !GAME.scope?.on) { told = true; say(LINE[Math.random() * LINE.length | 0]); }
    pts.visible = k > .01 && !GAME.sea?.under && !GAME.scope?.on; if (!pts.visible) return;
    un.f.value = (un.f.value + dt * .8) % 6500; un.tm.value += calm ? dt * .4 : dt; w += (.35 + .3 * Math.sin(un.tm.value * .11) - w) * dt * .5; un.wd.value.x += w * dt * .5; un.wd.value.y += w * dt * .28; un.dn.value = k * .9; un.c.value.copy(cam.position); un.c.value.y += .6;
  };
})();
