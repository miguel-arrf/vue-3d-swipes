import {
  smooth,
  group,
  mesh,
  ball,
  tube,
  rail,
  plate,
  coat,
  custom,
  drum,
  torus,
  rod,
  gleams,
  sqNum,
  T,
  TAU,
  clip,
  mix,
  vertexHead,
  vertexEnd,
  baseVertex,
  printOnSurface,
  PI,
  sin,
  cos,
  hypot,
  exp
} from '../graphics.js'
function padelRacket(root) {
  const racket = group(root)
  const graphite = coat('#1e2335', 'satin', 0.38, 0.18)
  const mango = coat('#ff6513', 'satin', 0.35, 0.41)
  const cream = coat('#fffbdc', 'velvet')
  // The head and the open bridge share one continuous carbon rim.
  const head = new T.Shape()
  head.moveTo(-34, -6.3)
  head.bezierCurveTo(-26, -6.6, -21, -17, -12, -21.6)
  head.bezierCurveTo(9, -32.8, 28, -19, 28, 0)
  head.bezierCurveTo(28, 19, 9, 32.8, -12, 21.6)
  head.bezierCurveTo(-21, 17, -26, 6.6, -34, 6.3)
  head.closePath()
  const bridge = new T.Path()
  bridge.moveTo(-31, 0)
  bridge.quadraticCurveTo(-28, 3.8, -18, 8.6)
  bridge.quadraticCurveTo(-15, 8.7, -16, 5.4)
  bridge.quadraticCurveTo(-17, 0, -16, -5.4)
  bridge.quadraticCurveTo(-15, -8.7, -18, -8.6)
  bridge.quadraticCurveTo(-28, -3.8, -31, 0)
  head.holes.push(bridge)
  for (let row = -3; row <= 3; row++) {
    for (let i = -3; i <= 3; i++) {
      const x = 4.5 + 5.42 * (i + 0.5 * (row & 1)),
        y = row * 5.31
      if (hypot(x - 4.1, y) > 18.2) continue
      const hole = new T.Path()
      hole.absarc(x, y, 1.96, 0, TAU, true)
      head.holes.push(hole)
    }
  }
  const carbon = custom(
    {},
    `
  void main(){
   vec2 p=vLocal.xy;
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   float weft=.045*sin(3.2*(p.x+p.y))*sin(3.2*(p.x-p.y));
   float r=length(vec2(p.x-3.,p.y));
   float slash=abs(p.y)-p.x*.76;
   vec3 c=vec3(.113,.125,.186)+weft;
   float fire=smoothstep(-1.,-.6,slash)*(1.-smoothstep(8.,8.42,slash));
   c=mix(c,vec3(1.,.303,.042),fire);
   c=mix(c,vec3(1.,.77,.091),smoothstep(12.,12.45,slash));
   c=mix(c,vec3(1.,.938,.828),1.-smoothstep(.76,1.16,abs(slash+3.46)));
   c=mix(c,vec3(1.,.354,.037),smoothstep(21.3,21.95,r));
   c=mix(c,vec3(.122,.134,.18),1.-smoothstep(-2.,-1.,p.x+21.));
   c=mix(vec3(.048,.059,.11),c,smoothstep(.22,.91,N.z));
   c=rubber(c,N,V,.48,.098);
   c+=.16*gaussian(r-21.7,1.8)*smoothstep(.0,.8,N.z);
   c+=.189*gaussian(p.x+.41*p.y+11.,6.)*smoothstep(.56,.95,N.z);
   c+=.072*gaussian(p.x+.41*p.y-16.,3.);
   gl_FragColor=vec4(c,1.);
  }`
  )
  const g = new T.ExtrudeGeometry(head, {
    depth: 5.7,
    bevelEnabled: true,
    bevelThickness: 0.71,
    bevelSize: 0.53,
    bevelSegments: 3,
    curveSegments: 9
  })
  mesh(racket, g, carbon, 0, 0, -2.85)
  const rim = Array.from({ length: 29 }, (_, i) => {
    const a = (i / 28 - 0.5) * 3.96
    return [3.1 + 25.75 * cos(a), 25.18 * sin(a), 0]
  })
  tube(racket, graphite, rim, 1.97, 62)
  tube(
    racket,
    mango,
    rim.map(([x, y]) => [x, y, 1.63]),
    0.76,
    64
  )
  const along = (x, end, r, m) => rod(racket, m, [x, 0, 0], [end, 0, 0], r)
  along(-37, -31, 5.21, graphite)
  along(-62, -37, 4.76, cream)
  for (let i = 0; i < 7; i++) {
    const ring = torus(racket, coat('#e8e2d9', 'velvet'), -38.2 - 3.63 * i, 0, 0, 4.52, 0.52)
    ring.rotation.y = 1.38
  }
  along(-39, -35, 5.24, mango)
  along(-64, -60.4, 5.88, graphite)
  along(-65, -63.7, 5.34, mango)
  tube(
    racket,
    graphite,
    [
      [-64, 1, 0],
      [-71, 3.2, -1],
      [-78, 0, -3],
      [-76, -6.2, -3],
      [-69, -6.5, -1],
      [-64, -1, 0]
    ],
    1.21
  )
  return racket
}

function padel(root, state) {
  const blue = coat('#083971', 'satin', 0.3, 0.28)
  const stripe = coat('#fbf8e9', 'satin', 0.41, 0.2)
  const steel = coat('#adb5cc', 'metal', 0.37)
  const dark = coat('#1d2b45', 'satin', 0.32, 0.2)
  const court = custom(
    state,
    printOnSurface +
      `
  void main(){
   vec2 p=vWorld.xy;
   float r=pill(p,206.);
   float fuzz=rnd(floor(p*2.7))-.5;
   vec3 c=mix(vec3(.025,.34,.75),vec3(.089,.538,.897),.55+.28*p.y/44.+.12*sin(.044*p.x));
   c+=.152*fuzz+.051*(valueNoise(p*1.35)-.5);
   float x=abs(p.x),y=abs(p.y);
   float white=min(abs(y-34.9)+max(0.,x-192.),abs(x-137.)+max(0.,y-34.9));
   white=min(white,y+max(0.,x-141.));
   float paint=1.-smoothstep(.82,1.48,white);
   c=mix(c,vec3(.949,.969,1.)+fuzz*.084,paint*(.97-.945*(1.-smoothstep(110.,128.,x))*(1.-smoothstep(.08,.27,uP)+smoothstep(.845,1.,uP))*(1.-smoothstep(4.,9.,y))));
   c*=1.-.24*gaussian(r-43.,2.83)-.39*gaussian(p.x-7.,7.)-.37*gaussian(p.x-211.,7.);
   c-=vec3(.01,.123,.14)*gaussian(r-39.5,2.);
   c=letteringAt(c,p,vec3(.995,1.,1.),vec3(.018,.138,.42),1.-smoothstep(.08,.27,uP),smoothstep(.845,1.,uP));
   vec2 k=p-uPose.xy;
   c*=1.-.42*oval(k,vec2(23.,23.))-.31*oval(k+vec2(29.,28.),vec2(12.,11.));
   float alt=uPose.w;
   float lobe=10.4+alt*.18;
   c*=1.-(.56-.006*alt)*oval(p-vec2(uPose.z,-12.)-vec2(alt*.12,0.),vec2(lobe,lobe*.68));
   gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(root, plate(43), court, 0, 0, 2.1)
  mesh(
    root,
    rail([
      [41.2, -4],
      [43, -2],
      [44, 0.55],
      [43.9, 1.74],
      [42.68, 2.57],
      [42.12, 2.1]
    ]),
    blue
  )
  // A doubles net. Its white top tape bows in the middle and bends
  // in the slipstream as the ball passes over it.
  const net = group(root)
  const netGrid = custom(
    state,
    `
  void main(){
    vec2 grid=abs(fract(vLocal.xy/vec2(3.37,3.22)+.5)-.5);
    float cord=1.-smoothstep(.055,.155,min(grid.x,grid.y));
    if(cord<.1)discard;
    gl_FragColor=vec4(vec3(.02,.061,.125)+.091*cord,cord);
  }`,
    vertexHead +
      `
   void main(){
     vec3 pos=position,n=normal;
     float f=1.-pow(position.y/37.,2.);
     pos.x+=2.2*f;
     pos.z+=position.x+2.-2.4*f;
   ` +
      vertexEnd,
    { transparent: true, side: T.DoubleSide, depthWrite: false }
  )
  mesh(net, new T.PlaneGeometry(13.45, 74, 7, 32), netGrid, -1, 0, 9.3)
  for (const s of [-1, 1]) {
    drum(root, dark, 0, s * 36, 6.7, 4.35, 8.92)
    drum(root, steel, 0, s * 36, 13.66, 3.47, 11.27)
    drum(root, blue, 0, s * 36, 19.36, 3.83, 3.2)
    drum(root, steel, 0, s * 36, 21.07, 1.42, 0.51)
  }
  tube(
    net,
    stripe,
    [
      [5.6, -36, 18.3],
      [7.14, -18, 16.9],
      [7.85, 0, 15.95],
      [7.14, 18, 16.9],
      [5.6, 36, 18.3]
    ],
    1.78
  )
  tube(
    net,
    dark,
    [
      [-7.7, -36, 3.6],
      [-5.58, 0, 3.1],
      [-7.7, 36, 3.6]
    ],
    0.76
  )
  // Raked glass back wall with individual clamps, reflections and light
  // spreading from the contact point.
  const wall = group(root, 208, 0, 2.17)
  const glass = custom(
    state,
    `
  uniform float ring;
  void main(){
    vec2 q=vLocal.xy;
    float band=q.x+.54*q.y;
    float gloss=.39*gaussian(band-7.,2.09)+.26*gaussian(band-12.,.81)+.2*gaussian(band+14.,3.);
    float edge=max(smoothstep(13.,14.6,abs(q.x)),smoothstep(32.,34.,abs(q.y)));
    float halo=gaussian(length(q-vec2(0.,1.))-ring*35.,1.7)*(1.-ring);
    vec3 c=mix(vec3(.308,.854,1.),vec3(.942,1.,1.),gloss+edge+.91*halo);
    gl_FragColor=vec4(c,.32+gloss+.47*edge+halo*.75);
  }`,
    baseVertex,
    { transparent: true, side: T.DoubleSide, depthWrite: false }
  )
  glass.uniforms = { ...state, ring: { value: 1 } }
  const pane = mesh(wall, new T.PlaneGeometry(30, 68), glass, 10, 0, 11.8)
  pane.rotation.y = -0.83
  for (const y of [-34, 34]) {
    rod(wall, dark, [0, y, 0], [20.7, y, 22.89], 2.42)
    rod(wall, steel, [0, y, 1], [20.7, y, 24.09], 1.29)
    for (const f of [0.17, 0.87]) {
      drum(wall, dark, f * 20, y, f * 22 + 2.54, 2.39, 1.46)
      drum(wall, steel, f * 20, y, f * 22 + 3.31, 1.34, 0.83)
    }
  }
  rod(wall, steel, [0, -34, 1.13], [0, 34, 1.13], 1.57)
  rod(wall, blue, [20.5, -34, 22.64], [20.5, 34, 22.64], 1.41)
  rod(wall, stripe, [20.2, -34, 23.76], [20.2, 34, 23.76], 0.57)
  const racket = padelRacket(root)
  const felt = custom(
    state,
    `
   void main(){
     vec3 p=normalize(vLocal),n=normalize(vNormal);
     float fuzz=rnd(floor(vLocal.xy*247.))-.5;
     float seam=abs(p.x-.79*(p.y*p.y-p.z*p.z));
     vec3 c=mix(vec3(1.,1.,.924),vec3(.847,.994,.045),smoothstep(.075,.134,seam));
     c=velvet(c,n,normalize(cameraPosition-vWorld),vLocal.xy*23.);
     c+=.144*fuzz-.1*gaussian(seam-.11,.048);
     gl_FragColor=vec4(c,1.);
   }`
  )
  const tennis = ball(root, felt, -140, -3, 31, 11.37, 11.37, 11.37, 48)
  const impact = gleams(root)
  return ({ p, hover, tilt, grab, speed, burst, reduce, endTime }) => {
    const serve = clip(p / 0.31)
    const toss = sin(PI * serve)
    const strike = clip((p - 0.31) / 0.69)
    const hit = smooth(0.16, 0.31, p)
    const pass = smooth(0.31, 0.55, p)
    const pull = smooth(0.55, 1, p)
    const recoil = clip(endTime / 0.67)
    const rx = -190 - 6 * toss + 72 * hit + 43 * pass - 80 * pull
    const ry = 8 + 8.65 * toss - 9 * hit + 19 * pass - 9 * pull + tilt * 3 * (1 - hit + pass)
    racket.position.set(rx, ry, 23 + 5 * grab + 3.7 * hover + 11 * pass)
    racket.rotation.set(
      0.216 + 0.38 * toss - 0.36 * pass,
      0.16 - 0.46 * toss + 1.16 * hit - 0.92 * pass,
      0.727 - 0.28 * toss - 0.55 * hit + 0.59 * pass - 0.18 * pull
    )
    const wallX = 205
    let x = mix(-147, -104, serve) + (wallX + 104) * strike
    // Piecewise ballistics. The first bounce is on the far service
    // line, the second is a shorter arc off the back glass.
    const ground = 0.746
    const arc = (t, h) => 4 * clip(t) * (1 - clip(t)) * h
    const b = clip((strike - ground) / (1 - ground))
    let height =
      p <= 0.31
        ? 14 + 22 * toss
        : 14 * (1 - clip(strike / ground)) + arc(strike / ground, 39) + b * 9 + arc(b, 4.25)
    if (endTime > 0) {
      x = wallX - 84 * recoil + 6 * recoil * recoil
      const f = clip(recoil / 0.46)
      height =
        9 * (1 - f) + arc(f, 2.15) + arc((recoil - 0.46) / 0.33, 4.3) + arc((recoil - 0.79) / 0.21, 1.27)
    }
    if (reduce) height = p < 0.31 ? 12 : 0
    const y = -11 + height * 0.776 + 2.61 * sin(PI * strike)
    const squash = reduce ? 0 : exp(-sqNum((strike - ground) / 0.032)) * 0.149
    const tap = reduce || burst < 0 ? 0 : exp(-burst * 19)
    tennis.position.set(x, y, 14.18 + height)
    tennis.rotation.set(x * 0.025, 0.42 + x * 0.043, 0.6 + x * 0.069)
    tennis.scale.set(11.37 * (1 + squash - 0.12 * tap), 11.37 * (1 - squash + 0.06 * tap), 11.3)
    state.uPose.value.set(rx + 5, ry - 6, x, height)
    const breeze = (p - 0.542) * 27
    net.rotation.y = reduce ? 0 : 0.126 * exp(-breeze * breeze)
    wall.rotation.y = reduce ? 0 : tap * 0.093
    glass.uniforms.ring.value = burst < 0 || reduce ? 1 : clip(burst / 0.35)
    impact(206, 0, reduce ? -1 : burst, 35, 39)
  }
}

export { padel }
