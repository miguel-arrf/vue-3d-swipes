import {
  smooth,
  group,
  mesh,
  ball,
  material,
  shader,
  tray,
  coat,
  custom,
  randomSource,
  loft,
  hermite,
  multi,
  T,
  TAU,
  vertexHead,
  vertexEnd,
  baseVertex,
  PI,
  sin,
  cos,
  abs,
  sqrt,
  min,
  max,
  pow,
  exp
} from '../graphics.js'
// Alternating radii make the rear of the float kick upward in one smooth
// continuous surface. A second swept section molds the raised wing.
function bathDuck(root, state, small = false) {
  const duck = group(root)
  const shell = custom(
    state,
    `
 void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   float h=.46+.47*N.y;
   vec3 gold=mix(vec3(.923,.418,.016),vec3(1.,.914,.168),smoothstep(-.4,.85,h));
   vec3 c=rubber(gold,N,V,.20,.132);
   c.r+=.115*(1.-N.y);
   c*=1.-.38*oval(vLocal.yz-vec2(5.,8.),vec2(6.7,18.));
   c*=1.-.46*oval(vLocal.yz-vec2(-13.,1.),vec2(9.,16.))*smoothstep(8.,20.,abs(vLocal.x));
   c+=vec3(.035,.06,.12)*max(0.,-N.y);
   float waterLine=vLocal.y+24.57+sin(vLocal.z*.21+uTime*4.)*(.99+.76*abs(uSpeed));
   c=mix(c,vec3(.271,.781,.854),.95*(1.-smoothstep(-2.,.96,waterLine)));
   c=mix(c,vec3(.827,1.,1.),gaussian(waterLine,.64)*.78);
   gl_FragColor=vec4(c,1.);
 }`
  )
  const shape = [
    [-38, 3, 0.05, 0.05],
    [-37, 3, 4, 3.8],
    [-33, -1, 9, 7],
    [-26, -8, 15.8, 12.5],
    [-14, -11, 21, 15.5],
    [1, -11, 23, 17.4],
    [14, -10, 20.8, 15.8],
    [23, -10, 15, 12],
    [28, -11, 8, 7.3],
    [29.5, -11, 0.01, 0.01]
  ]
  const sweep = (profile, r = 58) =>
    loft(
      r,
      small ? 24 : 56,
      (t, a) => {
        const [z, y, w, h] = hermite(profile, t)
        return [cos(a) * w, y + sin(a) * h, z]
      },
      true
    )
  mesh(duck, sweep(shape), shell)
  const crest = custom(
    state,
    `
  void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    float t=vLocal.z,y=vLocal.y;
    float feather=gaussian(y+.23*t+.02*t*t,.53)*gaussian(t+7.,5.7)+gaussian(y+3.+.24*t+.013*t*t,.63)*gaussian(t+4.,5.7);
    vec3 c=rubber(vec3(1.,.817,.103),n,v,.213,.16);
    c.r+=.14*(1.-n.y);
    c.g-=.053*max(0.,-n.y);
    c-=vec3(.08,.117,.02)*feather;
    gl_FragColor=vec4(c,1.);
  }`
  )
  const goldWing = coat('#ffb018', 'satin', 0.46, 0.24)
  const wing = group(duck, -22.1, -11, 2)
  const fin = sweep(
    [
      [-18, 5, 0.01, 0.01],
      [-16, 4, 3.2, 2.8],
      [-11, 1.55, 5.6, 6.5],
      [0, 0.3, 7.2, 9.54],
      [8, 0.3, 6.1, 8.64],
      [13, 1, 4, 5.72],
      [15, 1.5, 0.01, 0.01]
    ],
    30
  )
  mesh(wing, fin, goldWing)
  mesh(wing, fin, crest, -0.86, 0.85, 0.1).scale.set(0.98, 0.95, 0.98)
  wing.rotation.y = 0.23
  const head = group(duck, 0, 11.4, 9.1)
  const yellow = custom(
    state,
    `
 void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   vec3 p=vLocal;
   vec3 base=mix(vec3(1.,.57,.013),vec3(1.,.825,.103),smoothstep(-1.,.55,N.y+.17));
   vec2 blush=vec2(p.z-10.4,p.y+4.36);
   float cheek=oval(blush,vec2(5.3,3.12));
   base=mix(base,vec3(1.,.408,.284),.84*cheek+.11*smoothstep(.43,.69,cheek));
   vec3 c=rubber(base,N,V,.175,.183);
   c+=vec3(.093,.002,.0)*(1.-N.y);
   c*=1.-.2*oval(vec2(abs(p.x)-14.46,p.y-.91),vec2(4.2,5.1))*smoothstep(9.,14.,p.z);
   c+=vec3(.039,.032,.006)*oval(vec2(abs(p.x)-14.1,p.y-4.9),vec2(4.9,2.4))*smoothstep(9.,14.,p.z);
   c*=1.-.23*oval(p.xy-vec2(0.,-5.),vec2(10.,6.))*smoothstep(12.,18.,p.z);
   c*=1.-.27*smoothstep(11.,21.,-p.y);
   gl_FragColor=vec4(c,1.);
 }`
  )
  mesh(
    head,
    loft(small ? 22 : 54, small ? 32 : 68, (t, a) => {
      const y = -cos(t * PI),
        r = sin(t * PI) * (1 - 0.065 * y + 0.046 * exp(-((y + 0.22) ** 2) * 14))
      return [r * cos(a) * 21.6, y * 21.1, r * sin(a) * 20.9 - 0.81 * y]
    }),
    yellow
  )
  const eyes = []
  // A dark glass iris with warm low reflections below the pupil.
  const ink = custom(
    state,
    `
  void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   vec2 p=vLocal.xy;
   float iris=smoothstep(.41,.72,length(p-vec2(.02,.16)))*(1.-smoothstep(.76,.994,length(p)));
   float bounce=iris*smoothstep(-.17,.73,-p.y);
   vec3 c=mix(vec3(.113,.052,.045),vec3(.54,.249,.087),bounce);
   c+=.091*softbox(reflect(-V,N),.099);
   c+=vec3(.12,.066,.049)*pow(1.-sat(dot(N,V)),2.);
   gl_FragColor=vec4(c,1.);
  }`
  )
  const glint = coat('#fffef6')
  for (const s of [-1, 1]) {
    const eye = group(head, 14.37 * s, 1.48, 15.72)
    eye.rotation.y = 0.754 * s
    ball(eye, ink, 0, 0, 0, 3.98, 4.41, 1.84, small ? 24 : 44)
    ball(eye, glint, -1.08, 1.51, 1.62, 1.29, 1.32, 0.42, 24)
    if (!small) ball(eye, glint, 0.91, -0.77, 1.79, 0.57, 0.58, 0.21, 16)
    eyes.push(eye)
  }
  const jaw = group(head, 0, -6.15, 16)
  const bill = group(head, 0, -4.1, 16)
  const upper = custom(
    state,
    `
  void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    vec3 c=rubber(vec3(1.,.453,.047),n,v,.236,.13);
    vec2 d=vec2(abs(vLocal.x)-6.3,vLocal.z-7.5);
    float well=oval(d,vec2(.92,1.17))*smoothstep(.7,1.56,vLocal.y);
    c*=1.-.46*well;
    c+=.082*gaussian(well-.25,.128);
    c+=vec3(.126,.03,0.)*(1.-n.y);
    gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(
    bill,
    sweep(
      [
        [-2, 0.4, 1, 0.1],
        [0.3, 1.1, 7, 3.2],
        [4, 1.04, 11.53, 3.22],
        [8, -0.22, 11.72, 3.19],
        [12.9, -0.16, 10.82, 2.62],
        [16.2, 0.68, 6.55, 2.08],
        [17.55, 0.98, 0.01, 0.01]
      ],
      36
    ),
    upper
  )
  mesh(
    jaw,
    sweep(
      [
        [0, -0.8, 1, 0.05],
        [3, 0.12, 9.43, 2.28],
        [8, -1.88, 10.53, 2.24],
        [12.8, -1.49, 9.02, 2.09],
        [15.5, -0.51, 5.38, 1.53],
        [16.26, 0.04, 0.01, 0.01]
      ],
      32
    ),
    coat('#ff5711', 'satin', 0.33, 0.28)
  )
  mesh(
    jaw,
    sweep(
      [
        [0, 1, 0.01, 0.01],
        [3, 1.82, 10.69, 0.95],
        [4.3, 1.31, 11.43, 0.97],
        [8, -0.29, 11.34, 0.83],
        [13, -0.28, 9.95, 0.73],
        [15.7, 0.43, 5.54, 0.59],
        [16.34, 0.74, 0.01, 0.01]
      ],
      24
    ),
    coat('#942607', 'satin', 0.5, 0.04)
  )
  return { duck, head, wing, jaw, eyes }
}

function soap(state, milk) {
  return custom(
    state,
    `
 void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   vec3 R=reflect(-V,N);
   float ndv=sat(dot(N,V));
   float edge=pow(1.-ndv,1.7);
   float rim=pow(1.-ndv,4.);
   float glint=spot(N,vec3(-.44,.55,.72),.007)*1.5+.96*spot(N,vec3(-.17,.69,.74),.0027);
   float sheen=gaussian(ndv-.49,.135)*smoothstep(.21,.76,N.y-N.x*.43);
   float inner=gaussian(ndv-.61,.174)*smoothstep(.1,.77,-N.y+.68*N.x);
   float flake=windowLight(R,vec2(.73,.32),vec2(.061,.155),.08);
   vec3 film=.74+.25*cos(10.*ndv+N.y*3.1+N.x*2.7+vec3(0.,-2.,-4.1));
   vec3 c=mix(vec3(.47,.834,.94),vec3(.96,.982,1.),.43+.4*N.y);
   float a=.26+ .26*edge+.08*N.y;
   c-=vec3(.35,.22,.115)*gaussian(ndv-.72,.225);
   c=mix(c,film,.49*edge+.33);
   c+=.41*rim+glint+sheen*.73+inner*.61+.22*flake;
   a+=.89*glint+.62*inner+.63*sheen+.6*rim+.29*flake;
   #ifdef MILK
   c=mix(vec3(.414,.708,.832),vec3(.963,.995,1.),sat(.45+.49*N.y-.21*N.x+ndv*.23));
   c+=.23*glint+.085*inner+.08*rim;
   a=.83+.17*ndv;
   #endif
   gl_FragColor=vec4(c,min(1.,a));
 }`,
    baseVertex,
    { transparent: !milk, depthWrite: milk, defines: milk ? { MILK: 1 } : {} }
  )
}

function bath(root, state) {
  const porcelain = material('#d4f5f7', 0.51, 0.22)
  tray(root, porcelain)
  // Six wavefronts stay in pool coordinates. When a pointer reverses, the
  // previous waves keep spreading from the positions at which they were made.
  const wakes = Array.from({ length: 6 }, () => new T.Vector4(0, 0, -10, 0))
  state.uWake = { value: wakes }
  let cursor = 0,
    lastX = -195
  const rippleCode = `
   uniform vec4 uWake[6];
   float wakesAt(vec2 xy){
    float amount=0.;
    for(int i=0;i<6;i++){
      vec4 w=uWake[i];
      float age=uTime-w.z;
      if(age>.88||w.w<.01)continue;
      float d=length((xy-w.xy)*vec2(.73,1.));
      float a=d-10.-age*34.+.81*sin(xy.x*.18+w.z*5.+xy.y*.06);
      float amp=w.w*(1.-smoothstep(.0,.81,age))*smoothstep(.12,.79,abs(xy.y-w.y)/max(1.,d));
      amount+=amp*(exp(-.43*a*a)-.48*exp(-.19*(a+3.2)*(a+3.2)));
    }
    return amount;
   }
 `
  const waterVertex =
    vertexHead +
    rippleCode +
    `
 float heightAt(vec2 p){
   float d=length((p-vec2(uX,-18.))*vec2(.65,1.));
   return .18*sin(p.y*.24+p.x*.107+uTime*2.1)+.2*cos(p.x*.132-p.y*.115-uTime)
    + (.35+.97*abs(uSpeed))*sin(.64*d-uTime*5.)*exp(-d*.034);
 }
 void main(){
  vec3 pos=position,n=normal;
  pos.z+=heightAt(pos.xy);
  n=normalize(vec3(pos.z-heightAt(pos.xy+vec2(1.,0.)),pos.z-heightAt(pos.xy+vec2(0.,1.)),1.));
  pos.z+=.93*wakesAt(pos.xy);
 ` +
    vertexEnd
  const water = shader(
    state,
    rippleCode +
      `
   vec2 seed2(vec2 uv){return vec2(rnd(uv),rnd(uv+74.));}
   float pool(vec2 uv){
     uv+=.15*sin(uv.yx*2.6+uTime*.62)+.047*cos(uv.yx*7.9+uTime*.48);
     uv+=.146*vec2(valueNoise(uv*3.1),valueNoise(uv.yx*2.9));
     vec2 cell=floor(uv), within=fract(uv);
     float one=4.,two=4.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
       vec2 o=vec2(float(i),float(j));
       vec2 delta=o+.15+.7*seed2(cell+o)-within;
       float d=dot(delta,delta);
       two=min(two,max(one,d));one=min(one,d);
     }
     float gap=sqrt(two)-sqrt(one);
     return (gaussian(gap,.056)+.56*gaussian(gap,.14))*min(1.,.18+one*1.25);
   }
   void main(){
     vec2 p=vWorld.xy;
     float wall=37.7-pill(p,206.);
     if(wall<0.)discard;
     vec2 q=p-vec2(uX,-19.);
     float d=length(q*vec2(.61,1.));
     vec3 n=normalize(vNormal);
     float caustic=pool(p/vec2(32.,19.)+n.xy*.57)*(.43+valueNoise(p*.061))
       +.49*pool(p/vec2(45.,26.)-n.xy*.64+5.33);
     float glow=valueNoise(p/vec2(32.,19.)+.2*sin(uTime*.76));
     vec3 water=mix(vec3(.045,.613,.812),vec3(.392,.911,.938),sat(.57-p.y*.011));
     water+=(glow-.5)*vec3(.112,.051,.035);
     water+=vec3(.113,.105,.086)*caustic*(.55+.45*smoothstep(58.,190.,abs(p.x)));
     water+=.08*gaussian(wall-5.,2.2);
     water*=1.-gaussian(wall,4.2)*(.21+.105*n.y+.09*sat(.5+p.y*.03));
     vec2 bend=n.xy*(2.5+11.*abs(uSpeed)*gaussian(d,33.));
     float text=mix(title(p+bend,false)*smoothstep(uX-6.,uX+4.,p.x),title(p+bend,true),uFinish);
     water=mix(water,vec3(.016,.185,.31),text);
     water*=1.-.37*gaussian(length((q-vec2(1.,3.))*vec2(.51,1.)),21.);
     water=mix(water,vec3(.08,.414,.495),.58*gaussian(length(q*vec2(.46,1.)),11.));
     float lather=max((1.-smoothstep(113.,187.,uX))*gaussian(length((p-vec2(208.,0.))*vec2(.68,1.)),22.),gaussian(length(p-vec2(-213.,17.)),13.));
     float froth=clamp(lather*(1.63+.62*valueNoise(p*.36)+.74*valueNoise(p*.79))-.43,0.,1.);
     water*=1.-.24*lather;
     water=mix(water,vec3(.792,.935,.997)+.047*valueNoise(p*.62),.82*froth);
     float ripple=gaussian(d-17.-sin(uTime*3.)*1.15,1.12)+.43*gaussian(d-20.-sin(uTime*3.)*1.5,.68);
     float highlight=pow(sat(dot(normalize(vec3(-.2,.25,1.)),n)),50.);
     water+=vec3( .31,.21,.17)*(ripple*.78+highlight*.39);
     water+=.27*gaussian(wall-2.1,.4);
     float wake=wakesAt(p);
     water+=vec3(.168,.126,.081)*wake*smoothstep(.6,6.,wall);
     for(int i=0;i<2;i++){
       vec2 v=p-vec2(-193.+float(i)*45.,-17.+17.*float(i));
       float ds=length(v*vec2(.5,1.));
       water-=uFinish*.195*gaussian(ds,7.6);
       water+=uFinish*.15*gaussian(ds-10.-sin(uTime*4.),.64);
     }
     gl_FragColor=vec4(water,1.);
   }`,
    waterVertex
  )
  mesh(root, new T.PlaneGeometry(491, 76, 160, 29), water)
  const big = bathDuck(root, state),
    kids = [bathDuck(root, state, true), bathDuck(root, state, true)]
  const r = randomSource(65)
  const pearl = multi(root, new T.SphereGeometry(1, 20, 16), soap(state, true), 190)
  const film = multi(root, new T.SphereGeometry(1, 36, 22), soap(state, false), 80)
  const clouds = []
  // Pack a bank of lather against the wall, then cap it with thinner soap film.
  for (const [x, y, size, n] of [
    [212, 3, 23, 52],
    [194, -12, 16, 24],
    [187, 15, 12, 16],
    [161, -21, 6, 6],
    [230, 1, 6, 7],
    [-211, 15, 16, 24],
    [-178, -23, 8, 7]
  ]) {
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        d = sqrt(r()),
        s = 1.1 + pow(r(), 2.4) * size * 0.31
      clouds.push([x + cos(a) * d * size * 1.12, y + sin(a) * d * size, 4 + (1 - d) * size * 0.53 + s, s, a])
    }
  }
  clouds.sort((a, b) => a[2] - b[2])
  const orbs = [
    [142, 12, 6.6],
    [163, 23, 3.8],
    [154, -14, 3],
    [174, -5, 10.4],
    [193, 15, 14.7],
    [218, -7, 11.3],
    [180, -21, 5.3],
    [229, 12, 4.6],
    [-131, 18, 6.2],
    [-125, -6, 3.1],
    [-156, 9, 2.4]
  ]
  const crown = Array.from({ length: 25 }, (_, i) => [r() * 13 - 7, r() * 3 - 1, r() * 10 - 4, 1 + r() * 3.5])
  const spray = Array.from({ length: 18 }, () => [r(), r(), r(), r()])
  return ({ x, p, hover, grab, tilt, time, speed, finish, burst, reduce, returning }) => {
    const moving = abs(speed)
    const bob = sin(time * 5.7) * (0.48 * hover + 1.23 * moving)
    const centerY = -6.1 + tilt * 4.4 + bob
    if (abs(x - lastX) > 12 && !reduce) {
      wakes[cursor].set(x - Math.sign(speed) * 7, centerY - 10, time, min(1.7, 0.34 + moving * 2.7))
      cursor = (cursor + 1) % 6
      lastX = x
    }
    const joy = burst >= 0 && burst < 0.77 && !reduce ? sin((burst * PI) / 0.77) ** 2 : 0
    big.duck.position.set(0.972 * x - 1 - 6 * finish, centerY + 6 * joy, 36)
    big.duck.rotation.set(
      -0.054 + tilt * 0.115 + 0.18 * finish,
      1.28 - 0.21 * hover + 0.132 * speed - 0.61 * finish,
      0.045 + bob * 0.034 + speed * 0.19 + 0.16 * joy,
      'ZXY'
    )
    big.head.rotation.set(0.04 * sin(time * 12) * moving - 0.21 * joy, -0.28 * finish + 0.14 * hover, 0.02)
    big.jaw.rotation.x = 0.018 + 0.073 * hover + 0.19 * joy
    big.wing.rotation.x = 0.024 + moving * 0.26 * sin(24 * time) + 0.45 * joy
    for (const eye of big.eyes) eye.scale.y = 1 - 0.91 * joy
    big.eyes[1].visible = finish > 0.26
    kids.forEach(({ duck }, i) => {
      const k = smooth(0.28 + i * 0.16, 0.51 + i * 0.16, p)
      duck.visible = k > 0
      duck.position.set(-201 + i * 45 + k * 8, -10 + sin(7 * time + i) * moving * 5 + 17 * i, 16)
      duck.scale.setScalar(k * (0.43 + 0.06 * i))
      duck.rotation.set(0.08, 1.18, 0.18 * speed)
    })
    for (const [a, b, z, s, phase] of clouds) {
      const dist = x - a
      const shove = smooth(-89, -23, dist) * (1 - smooth(-8, 26, dist))
      const yy = b + (b < 0 ? -1 : 1) * shove * (max(0, 26 - abs(b)) * 0.86)
      const xx = a + min(222 - a, shove * 14) + cos(phase + time * 3) * moving * 1.7
      pearl.put(xx, yy, z + shove * 4, 0, 0, 0, s * (1 - 0.25 * shove))
    }
    for (const [a, b, z, s] of crown)
      pearl.put(
        (x - 2 + a - joy * 2 - 6 * finish) * 0.974,
        centerY + 31 + b + sin(a * 0.22) + joy * 6,
        41 + z,
        0,
        0,
        0,
        s
      )
    for (const [a, b, rad] of orbs) {
      const push = smooth(-68, -29, x - a) * (1 - smooth(-14, 28, x - a))
      const pop = a > 0 ? smooth(a - 47, a - 34, x) : 0
      const y = b + (b > 0 ? 1 : -1) * push * 11 + sin(a + time * 2) * hover * 1.55
      const xx = a + min(229 - a, 16 * push)
      film.put(xx * 0.98, y, 32, 0, 0, 0, rad * (1 - pop ** 4) * (1 + 0.37 * pop))
      if (pop > 0 && pop < 1)
        for (let k = 0; k < 6; k++) {
          film.put(
            xx + cos((k * TAU) / 6) * rad * pop * 1.86,
            y + sin((k * TAU) / 6) * rad * pop * 1.86,
            33,
            0,
            0,
            0,
            rad * 0.16 * (1 - pop)
          )
        }
    }
    for (const [a, b, c, d] of spray) {
      if (reduce) break
      const t = (a + time * 1.58) % 1
      const r = (0.96 + c * 4.8) * min(1, moving * 2.7) * sin(PI * t)
      const xx = x - (speed > 0 ? 1 : -1) * (19 + 44 * t * b)
      const yy = -19 + sin(PI * t) * (14 + 29 * d) - 11 * b
      if (r > 0.1) film.put(xx * 0.964, yy, 56, 0, 0, 0, r)
    }
    // Glossy suds perched on the little cap.
    film.put((x + 1 - 6 * finish) * 0.964, centerY + 34 + joy * 6, 56, 0, 0, 0, 5.8)
    film.put((x - 6 - 6 * finish) * 0.964, centerY + 33 + joy * 6, 56, 0, 0, 0, 3.8)
    for (let i = 0; i < 18; i++) {
      const a = sin(212 * i),
        b = sin(136 * i),
        d = cos(17 * i)
      const w = i < 12 ? -20 : 15
      pearl.put(
        (x + w + a * 8 - 6 * finish) * 0.955,
        -32.5 + 2.7 * b + a * a * 1.42 + bob,
        64,
        0,
        0,
        0,
        1.8 + 1.21 * d
      )
    }
    pearl.flush()
    film.flush()
  }
}

export { bath }
