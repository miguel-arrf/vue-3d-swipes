import {
  smooth,
  group,
  mesh,
  ball,
  box,
  tube,
  bevel,
  buffer,
  rail,
  plate,
  coat,
  custom,
  randomSource,
  drum,
  torus,
  multi,
  T,
  TAU,
  clip,
  mix,
  vertexHead,
  vertexEnd,
  baseVertex,
  PI,
  sin,
  abs,
  min,
  max,
  hypot
} from '../graphics.js'
// A workboat in miniature, built from nested hull contours. The fenders,
// wheelhouse, smoke stack and life ring all move with the deck.
function workboat(root, state) {
  const hull = group(root)
  const navy = coat('#142844', 'satin', 0.48, 0.19)
  const red = coat('#f03823', 'satin', 0.38, 0.26)
  const gold = coat('#ffb825', 'satin', 0.4, 0.29)
  const ivory = coat('#fff6de', 'satin', 0.56, 0.127)
  const silver = coat('#e8e4d8', 'metal', 0.56)
  const tires = coat('#272533', 'satin', 0.67, 0.07)
  const hullShape = new T.Shape()
  hullShape.moveTo(-37, 0)
  hullShape.bezierCurveTo(-37, -18, -32, -21, -17, -21.5)
  hullShape.bezierCurveTo(8, -22.3, 25, -20.3, 39, -6)
  hullShape.bezierCurveTo(43, -2, 43.5, 2, 39, 6)
  hullShape.bezierCurveTo(25, 20.3, 8, 22.3, -17, 21.5)
  hullShape.bezierCurveTo(-32, 21, -37, 18, -37, 0)
  const skin = (m, s, z, d, r) => bevel(hull, m, hullShape, d, r, 0, 0, z).scale.set(s, s, 1)
  skin(navy, 0.981, -2.62, 3.8, 2.7)
  skin(red, 1, 1.3, 4.6, 2.34)
  skin(ivory, 0.99, 5.6, 1.69, 1.46)
  skin(navy, 0.985, 7.27, 1.43, 1.37)
  skin(red, 0.948, 8.48, 1.53, 1.04)
  const deck = custom(
    state,
    `
  void main(){
   vec2 p=vLocal.xy;
   float gap=abs(mod(p.y+3.,6.)-3.);
   float grain=valueNoise(p*vec2(.132,1.41));
   vec3 c=vec3(.866,.525,.268)+.14*(grain-.5);
   c*=1.-.24*gaussian(gap,.41);
   c+=.116*gaussian(gap-.58,.27);
   c*=1.-.48*oval(p-vec2(4.,-3.),vec2(22.,20.));
   c*=1.-.38*oval(p-vec2(-21.,-4.),vec2(10.,10.));
   gl_FragColor=vec4(c,1.);
  }`
  )
  skin(deck, 0.857, 10.03, 0.82, 0.39)
  for (const s of [-1, 1]) {
    for (const x of [-21, 15]) {
      const bumper = torus(hull, tires, x, 22.8 * s, 6.42, 4.03, 1.62)
      bumper.rotation.x = 0.37 * s
      tube(
        hull,
        ivory,
        [
          [x - 3, 18 * s, 10],
          [x - 3, 20 * s, 10.9],
          [x - 1, 24 * s, 8.4]
        ],
        0.69,
        10
      )
    }
    for (const [x, y] of [
      [-29, 11],
      [24, 11.44]
    ]) {
      drum(hull, navy, x, s * y, 12.4, 1.7, 3)
      drum(hull, silver, x, s * y, 13.58, 2.11, 1.28)
    }
    tube(
      hull,
      ivory,
      [
        [15, s * 16, 13.46],
        [23, s * 13.72, 13.46],
        [30, s * 10, 13.46],
        [36, s * 4.29, 13.46],
        [38, 0, 13.46]
      ],
      0.67
    )
    for (const [x, y] of [
      [16, 16],
      [29, 10.8],
      [36, 4.2]
    ])
      drum(hull, silver, x, s * y, 11.86, 0.51, 3.8)
  }
  const glass = custom(
    state,
    `
 void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    vec3 c=rubber(vec3(.073,.193,.268),n,v,.28,.184);
    c+=vec3(.072,.186,.206)*gaussian(vLocal.x+vLocal.y*.55-1.,2.8);
    gl_FragColor=vec4(c,1.);
 }`
  )
  box(hull, navy, 3, 0, 12, 28, 33, 4, 2)
  box(hull, ivory, 4, 0, 15, 27, 32, 8, 3.5)
  box(hull, glass, 4, 0, 19.5, 26.85, 31.12, 8.6, 3)
  for (const s of [-1, 1]) {
    for (const x of [-5, 4, 13]) box(hull, ivory, x, 15.46 * s, 19.52, 1.46, 1.41, 8.6, 0.47)
    box(hull, ivory, 17.34, s * 5.2, 19.58, 1.64, 1.52, 8.08, 0.46)
  }
  box(hull, ivory, 3, 0, 24, 27.56, 32.4, 2.44, 1.16)
  box(hull, red, 2, 0, 26, 27.17, 31.17, 3.11, 1.46)
  box(hull, red, 1.6, 0, 27.27, 23.93, 28.22, 2.45, 1.19)
  // Four white bindings cross the enamel ring on the roof.
  torus(hull, coat('#ac260c', 'satin', 0.66, 0.067), 2, -1.13, 28.82, 7.23, 2.89)
  torus(hull, ivory, 2, 0, 29.3, 7.2, 2.74)
  for (let i = 0; i < 4; i++) {
    const a = (TAU * i) / 4 + 0.47
    mesh(hull, new T.TorusGeometry(7.21, 2.86, 14, 16, 0.784), red, 2, 0, 29.3).rotation.z = a
  }
  box(hull, navy, -14, 0, 15, 11.7, 16, 7.16, 2.38)
  drum(hull, navy, -14.5, 0, 20, 6.16, 10.6)
  drum(hull, gold, -14.5, 0, 24.3, 6.29, 6)
  drum(hull, navy, -14.5, 0, 28.4, 6.65, 2.9)
  torus(hull, tires, -14.5, 0, 30, 5.34, 1.06)
  drum(hull, coat('#0e0b15', 'satin', 0.67, 0.012), -14.5, 0, 30.23, 4.26, 0.5)
  // Safety light at the tip of the bow.
  drum(hull, navy, 28.7, 0, 12, 3.32, 3.1)
  ball(hull, gold, 28.7, 0, 14.4, 2.82, 2.79, 3.3, 25)
  box(hull, ivory, -29.4, 0, 12, 5.72, 14.62, 2.1, 1)
  for (let i = 0; i < 3; i++) box(hull, red, -29.4, i * 4.4, 13.16, 3.62, 2.06, 1.18, 0.44)
  return hull
}

function passenger(root) {
  const bird = group(root)
  const coal = coat('#1d2439', 'satin', 0.55, 0.14)
  const white = coat('#fffaf0', 'satin', 0.66, 0.088)
  const gold = coat('#ffad1b', 'satin', 0.47, 0.19)
  const pink = coat('#ff9186', 'satin', 0.76, 0.054)
  const ink = coat('#100d1c', 'satin', 0.72, 0.015)
  const scarf = coat('#f13a40', 'velvet')
  const wings = [],
    feet = []
  for (const s of [-1, 1]) {
    feet.push(ball(bird, gold, 5.52 * s, -12.3, 1, 5.33, 2.81, 3.58, 24))
    const wing = group(bird, 10.34 * s, -1, 0)
    ball(wing, coal, 0, -4, 0, 3.31, 7.37, 3.84, 20)
    wings.push(wing)
  }
  ball(bird, coal, 0, -2.48, 0, 12.39, 11.98, 9.23)
  ball(bird, white, 0, -5, 2.1, 10.16, 9.04, 8.46)
  const head = group(bird, 0, 7, 0)
  ball(head, coal, 0, 0, 0, 12.94, 12.3, 9.66)
  for (const s of [-1, 1]) {
    ball(head, white, 4.63 * s, -2.1, 3.2, 6.56, 7.97, 7.32)
    ball(head, ink, 5.1 * s, -0.46, 10.22, 1.39, 1.78, 1.04, 22)
    ball(head, white, 5.1 * s - 0.38, 0.14, 11.16, 0.41, 0.42, 0.3, 14)
    ball(head, pink, 7.5 * s, -3.38, 9.62, 1.72, 0.91, 0.47, 17)
  }
  ball(head, gold, 0, -3.26, 9.82, 2.96, 1.72, 2.3, 25)
  const neck = torus(bird, scarf, 0, -1.43, 1.6, 9.79, 1.84)
  neck.rotation.x = 1.36
  box(bird, scarf, 4.47, -5.7, 11, 3.86, 8, 1.46, 0.65).rotation.z = 0.34
  return { bird, wings, head, feet }
}

// Clip a convex polygon by the perpendicular bisector of two sites.
// Adjacent cells share their outline until the bow forces them apart.
function packIce(root, state, rng) {
  const sites = []
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 5; j++) {
      sites.push([-246 + 21.4 * i + 15 * (rng() - 0.5), -35.4 + 17.7 * j + 14 * (rng() - 0.5)])
    }
  const positions = [],
    pivot = [],
    seams = [],
    index = []
  const append = (x, y, z, cx, cy, phase, edge) => {
    positions.push(x, y, z)
    pivot.push(cx, cy, phase)
    seams.push(edge)
  }
  for (const [x, y] of sites) {
    let poly = [
      [-247, -41],
      [247, -41],
      [247, 41],
      [-247, 41]
    ]
    for (const [a, b] of sites) {
      if ((a === x && b === y) || hypot(a - x, b - y) > 66) continue
      const f = ([i, j]) => (i - (a + x) * 0.5) * (a - x) + (j - (b + y) * 0.5) * (b - y)
      const next = []
      for (let k = 0; k < poly.length; k++) {
        const p = poly[k],
          q = poly[(k + 1) % poly.length]
        const u = f(p),
          v = f(q)
        if (u <= 0) next.push(p)
        if ((u < 0 && v > 0) || (u > 0 && v < 0)) {
          const h = u / (u - v)
          next.push([mix(p[0], q[0], h), mix(p[1], q[1], h)])
        }
      }
      poly = next
    }
    const phase = rng() * TAU
    const center = positions.length / 3,
      m = poly.length
    append(x, y, 5.21, x, y, phase, 1)
    for (const [r, z, d] of [
      [0.913, 5.18, 0.12],
      [0.988, 4.88, 0.0],
      [1, 4.22, -0.12],
      [1, -0.28, -1]
    ]) {
      for (const [i, j] of poly) append(mix(x, i, r), mix(y, j, r), z, x, y, phase, d)
    }
    for (let j = 0; j < m; j++) {
      const a = center + 1 + j,
        b = center + 1 + ((j + 1) % m)
      index.push(center, a, b)
      for (let row = 0; row < 3; row++) {
        const k = a + row * m,
          l = b + row * m
        index.push(k, k + m, l, l, k + m, l + m)
      }
    }
  }
  const geo = buffer(positions, index)
  geo.setAttribute('pivot', new T.Float32BufferAttribute(pivot, 3))
  geo.setAttribute('lip', new T.Float32BufferAttribute(seams, 1))
  const iceVertex =
    vertexHead +
    `
  uniform vec4 uPose;
  attribute vec3 pivot;
  attribute float lip;
  varying float edge,split,shift;
  varying vec2 uvIce;
  void main(){
    vec3 n=normal,pos=position;
    vec2 c=pivot.xy;
    float phase=pivot.z;
    float side=sign(c.y);
    float extent=abs(c.y);
    float distance=uPose.x-c.x-.022*c.y*c.y;
    split=smoothstep(-58.,-4.,distance);
    float push=smoothstep(-12.,48.,distance)*(1.-smoothstep(196.,210.,c.x));
    float outer=smoothstep(20.,34.,extent);
    float settle=smoothstep(26.,109.,distance);
    float shrink=mix(.32+.16*sin(phase),.063,outer);
    float scale=1.-split*.043-shrink*push;
    float across=side*(mix(34.1+sin(phase)*4.,40.2,outer)-extent);
    float bob=(.44+.56*uTravel)*sin(uTime*3.1+phase);
    float theta=push*(.47*sin(phase)+.093*bob)+split*.017;
    mat2 spin=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
    vec2 offset=spin*((position.xy-c)*scale);
    float angle=side*(sin(push*3.14159)*.67+push*(.2*sin(phase)+bob*.078));
    float heave=sin(push*3.14159)*5.3+push*bob*.94;
    float sink=settle*(1.-outer)*(1.+sin(phase*1.6))*3.4;
    pos.xy=c+vec2(offset.x+push*(7.*cos(phase)+3.*bob),offset.y*cos(angle)+across*push);
    pos.z+=heave+offset.y*sin(angle)-sink;
    n=vec3(normal.x,normal.y*cos(angle)-normal.z*sin(angle),normal.z*cos(angle)+normal.y*sin(angle));
    edge=lip;
    uvIce=position.xy;
    shift=push;
  ` +
    vertexEnd
  const surface = custom(
    state,
    `
  varying float edge,split,shift;
  varying vec2 uvIce;
  void main(){
    vec2 p=vWorld.xy;
    float gap=40.-pill(p,206.);
    if(gap<0.)discard;
    vec2 q=uvIce;
    vec3 n=normalize(vNormal);
    float grain=rnd(floor(q*2.7))-.5;
    float cloudy=valueNoise(q*.071)+.37*valueNoise(q*.34);
    vec3 c=mix(vec3(.459,.741,.913),vec3(.941,.987,1.),sat(.22+.597*cloudy));
    c+=grain*.07;
    c+=.041*sin(p.x*.054+p.y*.13);
    c+=.12*gaussian(gap-4.,5.);
    float hair=1.-smoothstep(.0,.11,abs(edge));
    c+=mix(.047,.23,split)*hair;
    c-=vec3(.113,.087,.048)*gaussian(edge-.131,.125)*(.28+.82*split);
    float wall=smoothstep(.04,.31,-edge);
    c=mix(c,vec3(.223,.573,.832)+.19*n.x+.054*grain,wall);
    c+=.16*max(0.,n.y)+.04*shift;
    float dash=smoothstep(.662,.757,valueNoise(vec2(q.x*.09,(q.y+.18*q.x)*1.25)));
    c+=.047*dash;
    c=mix(c,vec3(.055,.175,.342),title(q,false)*(1.-smoothstep(.01,.58,shift)));
    c*=1.-.18*gaussian(gap,2.7);
    c*=1.-.42*oval(p-vec2(uPose.z+3.,-4.),vec2(40.,22.));
    c*=1.-.46*oval(p-vec2(220.,-9.),vec2(16.,7.))*(1.-uPose.y);
    gl_FragColor=vec4(c,1.);
  }`,
    iceVertex,
    { side: T.DoubleSide }
  )
  mesh(root, geo, surface)
}

// A fixed landing on the shore and a short telescoping boarding plank.
// One foot stays planted while the other takes the next step.
function landing(root, state) {
  const dock = group(root, 219, -7.3, 5.25)
  const slab = new T.Shape()
  const contour = [
    [-13, -7],
    [-9, -13],
    [3, -14],
    [12, -9],
    [17, -3],
    [17, 7],
    [12, 14],
    [3, 15],
    [-9, 13],
    [-13, 6]
  ]
  contour.forEach(([x, y], i) => (i ? slab.lineTo(x, y) : slab.moveTo(x, y)))
  slab.closePath()
  bevel(dock, coat('#77bfe3', 'satin', 0.48, 0.18), slab, 14.1, 1.32)
  const snow = custom(
    state,
    `
  void main(){
    vec3 n=normalize(vNormal);
    vec3 c=vec3(.895,.958,.984)+.064*n.y+.044*n.z;
    c+=.064*(rnd(vLocal.xy*2.7)-.5)-.067*valueNoise(vLocal.xy*.18);
    c*=1.-.24*oval(vWorld.xy-vec2(uPose.w,-8.),vec2(11.,4.7));
    gl_FragColor=vec4(c,1.);
  }`
  )
  bevel(dock, snow, slab, 1.11, 1.06, 0, 0, 14.8)
  const plank = group(root)
  const oak = coat('#d18139', 'satin', 0.6, 0.074)
  const trim = coat('#eed399', 'satin', 0.38, 0.13)
  const edge = coat('#68382a', 'satin', 0.56, 0.084)
  const iron = coat('#e8dbc1', 'metal', 0.55)
  const length = 38.2
  box(plank, edge, length / 2, 0, -1.34, length, 12.9, 2.06, 0.87)
  box(plank, oak, length / 2, 0, -0.52, length - 0.36, 12.72, 1.45, 0.62)
  for (let i = 0; i < 7; i++) {
    const x = 3.12 + i * 5.31
    box(plank, trim, x, 0, 0.26, 0.85, 12.23, 0.51, 0.22)
    for (const s of [-1, 1]) drum(plank, iron, x, 4.4 * s, 0.52, 0.42, 0.29, 10)
  }
  const shade = custom(
    state,
    `
  void main(){
    float occlusion=oval(vLocal.xy,vec2(9.8,3.8));
    gl_FragColor=vec4(.153,.113,.132,.38*occlusion);
  }`,
    baseVertex,
    { transparent: true, depthWrite: false }
  )
  const shadow = mesh(root, new T.PlaneGeometry(33, 14), shade)
  const stance = group(root)
  const { bird, wings, head, feet } = passenger(stance)
  bird.position.set(0, 12.3, -1)
  const slope = Math.atan2(11.57, 34.2)
  const home = 217.8,
    distance = 25.2
  return (shipX, seconds, hover, time, returning) => {
    const extend = smooth(0.03, 0.24, seconds) * (1 - smooth(0.97, 1.185, seconds))
    const stride = 5 * clip((seconds - 0.232) / 0.757)
    // Alternate support during five steps. Both feet finish together.
    const left = 0.25 * smooth(0, 1, stride) + 0.5 * smooth(2, 3, stride) + 0.25 * smooth(4, 5, stride)
    const right = 0.5 * smooth(1, 2, stride) + 0.5 * smooth(3, 4, stride)
    const progress = (left + right) * 0.5
    const waddle = sin(stride * PI)
    const across = sin(progress * PI)
    const center = home - distance * progress
    const platform = (x) => 22.86 + (222.4 - x) * Math.tan(slope)
    const y = -7.88 + 0.63 * progress
    const z = platform(center)
    const nod = sin(PI * smooth(0.012, 0.28, seconds))
    const wave = returning ? 0 : sin(PI * smooth(1.02, 1.65, seconds))
    plank.position.set(shipX + 22.55, -7.69, 34.43)
    plank.rotation.y = slope
    plank.scale.x = 0.003 + 0.997 * extend
    plank.visible = extend > 0.001
    shadow.position.set(center, y - 0.74, z + 1.25)
    shadow.rotation.y = slope
    stance.position.set(center, y + 0.89 * abs(waddle), z + 3.71)
    stance.rotation.set(0.271, -0.21 * across, -0.078 + 0.121 * progress + 0.112 * waddle)
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const step = i ? right : left
      const dx = 0.78 * distance * (progress - step)
      const lift = max(0, -side * waddle)
      feet[i].position.set(
        5.74 * side + dx,
        -13.68 - 0.71 * abs(waddle) + 2.58 * lift,
        2.47 - dx * 0.29 + lift * 0.99
      )
      feet[i].rotation.z = 0.16 * side + 0.27 * lift
    }
    head.rotation.set(0.112 * nod, 0.05 * across, 0.04 * hover * sin(time * 4) + 0.06 * waddle + 0.064 * wave)
    wings[0].rotation.z = -0.42 - 0.27 * across + 0.24 * waddle
    wings[1].rotation.z =
      1.01 -
      0.44 * progress +
      0.22 * waddle +
      0.54 * hover * sin(8 * time) * (1 - progress) +
      wave * (1.46 + 0.47 * sin(26 * seconds))
    state.uPose.value.y = progress
    state.uPose.value.w = center
  }
}

function breaker(root, state) {
  const rng = randomSource(65)
  const rim = custom(
    state,
    `
 void main(){
    vec3 n=normalize(vNormal);
    vec3 c=vec3(.754,.887,.944)*(.83+.19*n.y+.14*n.z);
    c+=.081*(rnd(vWorld.xy*2.6)-.5);
    c+=.181*gaussian(pill(vWorld.xy,206.)-40.6,1.91);
    gl_FragColor=vec4(c,1.);
 }`
  )
  mesh(
    root,
    rail([
      [40, -6],
      [43, -4],
      [44, -1],
      [43.85, 2],
      [43, 4],
      [42.08, 5.06],
      [41, 5.27],
      [39.38, 4.48],
      [38.16, 1.18],
      [37, -3]
    ]),
    rim
  )
  const sea = custom(
    state,
    `
 void main(){
   vec2 p=vWorld.xy;
   vec2 q=p-vec2(uPose.z,0.);
   float t=uTime;
   float wake=gaussian(abs(q.y)-18.+.057*(q.x+38.),5.64)*smoothstep(3.,57.,-q.x)*gaussian(q.x+66.,53.);
   float waves=sin(p.x*.146+p.y*.27+t*2.+4.7*valueNoise(p*.068))+.54*sin(p.y*.522-t*3.12+p.x*.05+6.*valueNoise(.13*p));
   vec2 distort=vec2(waves,cos(p.y*.29+t*3.2))*.67;
   float foam=valueNoise(p*.21+distort)+.51*valueNoise(p*.82+distort);
   vec3 water=mix(vec3(.027,.224,.506),vec3(.009,.663,.806),sat(.19+.021*abs(p.y)+.29*(foam-.61)));
   water+=.177*gaussian(abs(p.y)-27.,6.3);
   water*=1.-.304*gaussian(abs(p.y)-32.,5.6);
   water+=.073*gaussian(abs(waves)-1.35,.193)*foam;
   water+=.77*wake*foam*(.44+.76*abs(uSpeed));
   water=mix(water,vec3(.997,.989,.85),title(p+distort*.91,true));
   gl_FragColor=vec4(water,1.);
 }`
  )
  mesh(root, plate(39.3), sea, 0, 0, 0.03)
  packIce(root, state, rng)
  const ship = workboat(root, state)
  const board = landing(root, state)
  const spray = multi(root, new T.SphereGeometry(1, 11, 8), coat('#d7fcff', 'satin', 0.4, 0.29), 85)
  const steam = multi(
    root,
    new T.SphereGeometry(1, 16, 11),
    custom(
      state,
      `
   void main(){
     vec3 n=normalize(vNormal);
     float alpha=.49*smoothstep(.03,.81,n.z);
     vec3 c=vec3(.949,.962,.974)+.135*n.y;
     gl_FragColor=vec4(c,alpha);
   }`,
      baseVertex,
      { transparent: true, depthWrite: false }
    ),
    40
  )
  const splash = Array.from({ length: 72 }, () => [rng(), rng(), rng(), rng()])
  const shipAt = (t) => (-195 + 390 * t) * 0.981 - 25.545 * smooth(0.685, 1, t)
  return ({ p, peak, hover, tilt, time, speed, boarding, reduce, returning }) => {
    const vesselX = shipAt(p),
      x = vesselX / 0.981
    const front = shipAt(peak) + 41
    const sailing = 1 - smooth(0.863, 1, p)
    const k = abs(speed) * sailing
    const heave = k * 1.3 * sin(13 * time)
    state.uPose.value.set(front, 0, x, 0)
    ship.position.set(vesselX, 1.87 + tilt * 4 * sailing + heave, 10.3 + heave + hover * 0.88 * sailing)
    ship.rotation.set(
      0.435 + tilt * 0.154 * sailing,
      -0.15 - 0.131 * speed * sailing,
      -0.072 + (0.068 * hover + 0.069 * tilt + 0.06 * k * sin(11 * time)) * sailing
    )
    board(vesselX, boarding, hover * sailing, time, returning)
    if (!reduce) {
      for (const [a, b, c, d] of splash) {
        const u = (time * (1.73 + 0.58 * b) + a) % 1,
          r = (0.56 + 1.73 * d) * sin(PI * u) * min(1, k * 3.1)
        const s = b < 0.5 ? -1 : 1,
          stern = a < 0.57
        const px = stern ? x - 31 - u * 52 * c : x + 37 - u * (23 + c * 23)
        const py = s * (stern ? 10 + 10 * d + u * 5 : 8 + u * (16 + 14 * b))
        if (r > 0.025)
          spray.put(
            px * 0.986,
            py,
            8 + u * 3 + sin(PI * u) * (stern ? 4 : 21),
            0,
            u * 6,
            a * 7,
            r * 1.13,
            r * 0.77,
            r
          )
      }
      for (let i = 0; i < 24; i++) {
        const u = (i / 24 + time * 1.06) % 1
        const r = (2.91 + 6.6 * u) * sin(PI * u) ** 0.73 * min(1, max(k * 2.52, hover * 0.87)) * sailing
        const xx = x - 16 - u * (k * 83 + 21) + sin(i * 35.23) * 4 * u
        const yy = -4 + u * 28 + sin(i * 11.05 + time * 4) * (0.92 + 5 * u)
        if (r > 0.085) steam.put(xx * 0.964, yy, 43 + u * 20, 0, 0, 0, r)
      }
    }
    spray.flush()
    steam.flush()
  }
}

export { breaker }
