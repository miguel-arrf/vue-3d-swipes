import {
  smooth,
  group,
  mesh,
  ball,
  box,
  tube,
  bevel,
  rail,
  plate,
  heartPath,
  coat,
  custom,
  randomSource,
  drum,
  torus,
  revolve,
  multi,
  T,
  RoundedBoxGeometry,
  TAU,
  vertexHead,
  vertexEnd,
  baseVertex,
  PI,
  sin,
  cos,
  abs,
  min,
  max,
  hypot
} from '../graphics.js'
// The axle travels one wheel circumference per revolution. The handles,
// tread and cooling slots are separate from the floating enamel deck.
function motor(root, state) {
  const mower = group(root)
  const chrome = coat('#edf3f2', 'metal', 0.34)
  const rubber = coat('#27242a', 'satin', 0.79, 0.084)
  const black = coat('#150f14', 'satin', 0.74, 0.013)
  const cream = coat('#ffedc8', 'satin', 0.55, 0.14)
  const cherry = coat('#f13524', 'satin', 0.39, 0.31)
  const rim = coat('#a2130e', 'satin', 0.5, 0.1)
  const wheels = []
  for (const x of [-21, 22]) {
    const axle = drum(mower, black, x, 0, 9, 2, 58)
    axle.rotation.x = 0
    for (const s of [-1, 1]) {
      const radius = x < 0 ? 11.2 : 9.6
      const wheel = group(mower, x, s * 29, 10.6)
      const wheelGeo = revolve([
        [0, 5],
        [radius - 2, 5],
        [radius - 1, 4.7],
        [radius, 3.8],
        [radius, -3.8],
        [radius - 1, -4.7],
        [radius - 2, -5],
        [0, -5]
      ])
      mesh(wheel, wheelGeo, rubber).rotation.x = PI / 2
      const tread = multi(
        wheel,
        new RoundedBoxGeometry(1.95, 8.7, 1.18, 1, 0.41),
        coat('#39353a', 'satin', 0.72, 0.083),
        19
      )
      for (let i = 0; i < 18; i++) {
        const a = (TAU * i) / 18
        tread.put(sin(a) * radius, 0, cos(a) * radius, 0, a, 0.11)
      }
      tread.flush()
      wheels.push({ wheel, radius })
      for (const [r, m] of [
        [6.05, chrome],
        [4.3, rim],
        [2.5, cream]
      ]) {
        drum(mower, m, x, s * (34.2 + (6 - r) * 0.18), 10.6, r, 1.28).rotation.x = 0
      }
    }
  }
  box(mower, rim, 1, 0, 8, 66, 47, 10, 5)
  box(mower, cherry, 1, 0, 12, 65, 46.2, 12.5, 6.1)
  box(mower, cherry, 0.5, 0, 16, 56, 44, 9, 4.5)
  box(mower, rim, 28, 0, 17.1, 8.5, 31, 3, 1.45)
  for (let i = -3; i <= 3; i++) box(mower, cherry, 28.5, i * 4.12, 18.3, 7.6, 2.4, 2.1, 1)
  for (const s of [-1, 1]) {
    tube(
      mower,
      chrome,
      [
        [-13, s * 19.1, 16],
        [-24, s * 17.6, 20],
        [-36, s * 16, 31],
        [-42, s * 14, 36],
        [-42, s * 10, 37]
      ],
      1.57
    )
    ball(mower, chrome, -14, s * 19.5, 17.3, 2.35)
    drum(mower, chrome, 21, s * 17.4, 20, 1.94, 1.4, 6)
  }
  tube(
    mower,
    rubber,
    [
      [-42, -13, 36],
      [-42, -11, 37],
      [-42, 11, 37],
      [-42, 13, 36]
    ],
    2.96
  )
  box(mower, black, -20, 0, 21, 12, 29, 9, 3)
  for (let i = -3; i <= 3; i++) box(mower, chrome, -20, i * 3.48, 25.9, 10, 1.32, 1.75, 0.65)
  const engine = group(mower, 3, 0.4, 20.5)
  drum(engine, black, 0, 0, 1.6, 18.95, 4)
  torus(engine, chrome, 0, 0, 3.6, 17.7, 0.98)
  drum(engine, rubber, 0, 0, 5, 16.9, 5)
  torus(engine, black, 0, 0, 7, 15.17, 1.3)
  const vent = multi(
    engine,
    new RoundedBoxGeometry(5.85, 1.47, 1.4, 2, 0.65),
    coat('#4c4645', 'satin', 0.54, 0.074),
    25
  )
  for (let i = 0; i < 24; i++) {
    const a = (TAU * i) / 24
    vent.put(11.6 * cos(a), 11.6 * sin(a), 7.92, 0, 0, a - 0.29)
  }
  vent.flush()
  torus(engine, chrome, 0, 0, 8.1, 8.14, 0.86)
  drum(engine, cherry, 0, 0, 8.4, 7.76, 1.62)
  bevel(engine, cream, heartPath(3.55), 0.3, 0.28, 0, 0, 9.3).rotation.z = -0.12
  const tank = group(mower, -17, -12, 25)
  drum(tank, black, 0, 0, 0, 5.6, 6)
  drum(tank, chrome, 0, 0, 3.2, 4.7, 1.1)
  box(tank, rubber, 0, 0, 4, 7.83, 1.63, 1.2, 0.6).rotation.z = -0.48
  return { mower, engine, wheels }
}

function lawn(root, state) {
  const rng = randomSource(33)
  mesh(
    root,
    rail([
      [42, -6],
      [43.9, -4],
      [44, -1],
      [43.8, 1],
      [41.7, 2.45],
      [39, 1],
      [38, -1]
    ]),
    coat('#286535', 'satin', 0.82, 0.07)
  )
  // The footprint is fixed to the lawn. The wheels part the tufts on
  // either side of the shorter cutting deck without shearing them away.
  const path = `
   float bladePath(vec2 p){
     float y=abs(p.y);
     float phase=p.x+31.*sign(p.y);
     float reach=33.2-.89*step(0.,p.y)+1.15*sin(phase*.098)+.91*sin(.29*phase)+.47*cos(phase*.53);
     float margin=reach-y;
     float leading=uPose.x-p.x-4.*pow(min(1.,y/34.),4.);
     return min(margin,leading);
   }
 `
  const grass =
    path +
    `
   vec3 turf(vec2 p,float cut,float leaf){
     float clump=valueNoise(p*.068+vec2(4,0));
     float moss=valueNoise(p*.36);
     float vein=rnd(floor(p*1.73));
     float grain=.14*(moss-.5)+.086*(vein-.5);
     float edge=44.-pill(p,206.);
     float stripe=.5+.5*cos(p.x*.122+sin(p.y*.026)*.42);
     vec3 lime=mix(vec3(.114,.334,.127),vec3(.39,.636,.146),clump*.73+.27*moss);
     vec3 cutGrass=mix(vec3(.41,.679,.191),vec3(.569,.763,.252),smoothstep(.31,.67,stripe));
     cutGrass+=.069*(moss-.5);
     cutGrass*=1.-.16*gaussian(bladePath(p)-.42,2.1);
     float wind=sin(p.x*.095+p.y*.034-uTime*3.1)+.52*cos(p.y*.135+.051*p.x-uTime*2.7);
     lime+=vec3(.035,.047,.012)*wind*uPose.y;
     cutGrass*=1.-.154*gaussian(abs(p.y)-29.,4.46);
     vec3 color=mix(lime,cutGrass,cut)+grain*.87;
     color+=vec3(.208,.248,.041)*leaf;
     color*=1.-.47*gaussian(edge,5.1);
     color*=1.-.18*oval(p,vec2(150.,34.));
     vec2 local=p-vec2(uX+3.,-4.);
     float shadow=oval(local,vec2(35.,24.));
     color*=1.-.72*shadow;
     color*=1.-.42*oval(vec2(abs(local.x)-21.,abs(local.y)-29.),vec2(11.,6.));
     color*=1.-.36*oval(local-vec2(-41.,-4.),vec2(5.,16.));
     return color;
   }
 `
  const ground = custom(
    state,
    grass +
      `
  void main(){
    vec2 p=vWorld.xy;
    float cut=smoothstep(-1.48,1.48,bladePath(p));
    gl_FragColor=vec4(turf(p,cut,-.19),1.);
  }`
  )
  mesh(root, plate(42.89), ground, 0, 0, 1.8)
  // Each blade bends away from the deck just before it passes the cutting edge.
  const verts = [],
    triangles = [],
    details = [],
    stalks = []
  function blade(x, y, h, a, r, tuft = 0) {
    const j = verts.length / 3
    const lean = tuft ? 0 : 0.56 * sin(x * 0.05 + y * 0.034)
    // Each leaf has a fixed root, a flexible middle and a tapered tip.
    for (const [w, t] of [
      [-1, 0],
      [1, 0],
      [-0.64, 0.52],
      [0.64, 0.52],
      [0, 1]
    ]) {
      verts.push(x, y, 1.84)
      details.push(cos(a) * w * r, sin(a) * w * r, t, a + lean)
      stalks.push(h, tuft)
    }
    triangles.push(j, j + 1, j + 2, j + 2, j + 1, j + 3, j + 2, j + 3, j + 4)
  }
  for (let i = 0; i < 21100; i++) {
    const x = rng() * 500 - 250,
      y = rng() * 86 - 43,
      dist = hypot(max(0, abs(x) - 206), y)
    if (dist > 42.5) continue
    const h = (3.3 + 6.6 * rng()) * min(1, (46 - dist) / 9)
    blade(x, y, h, rng() * TAU, 0.36 + rng() * 0.54)
  }
  // Irregular fans of longer blades grow inward from the two verges.
  for (const side of [-1, 1])
    for (let x = -218; x < 220; x += 4 + rng() * 9) {
      const y = side * (35.5 + rng() * 4.1)
      const reach = 7.6 + rng() * 5.6 + (side > 0 ? 1.32 : 0)
      for (let j = 0; j < 10; j++) {
        const a = (side > 0 ? PI : 0) + (rng() - 0.5) * 2.34
        blade(x + 2 * rng() - 1, y + rng() - 0.5, reach * (0.62 + rng() * 0.52), a, 0.53 + 0.4 * rng(), 1)
      }
    }
  const blades = new T.BufferGeometry()
  blades.setIndex(triangles)
  blades.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  blades.setAttribute('blade', new T.Float32BufferAttribute(details, 4))
  blades.setAttribute('stalk', new T.Float32BufferAttribute(stalks, 2))
  const grassVertex =
    vertexHead +
    `
   attribute vec4 blade;
   attribute vec2 stalk;
   uniform vec4 uPose;
   ` +
    path +
    `
   varying float shade,level;
   void main(){
    vec3 n=vec3(0.,0.,1.),pos=position;
    float t=blade.z;
    vec2 p=position.xy;
    float side=sign(p.y);
    float dx=p.x-uX;
    float phase=blade.w+p.x*.15;
    float speed=min(1.,2.34*abs(uSpeed));
    float pathDistance=bladePath(p)+(abs(p.y)>28.?1.55:.64)*sin(phase*17.);
    level=smoothstep(-.86,.86,pathDistance)*(1.-stalk.y);
    float height=stalk.x*(1.-level*.84);
    vec2 dir=vec2(-sin(blade.w),cos(blade.w));
    vec2 wind=vec2(.115,.104);
    float gust=sin(.095*p.x+.034*p.y-uTime*3.1)+.53*cos(.135*p.y+.051*p.x-uTime*2.7);
    wind+=uPose.y*vec2(.236*gust+.097*sin(phase*2.+uTime*4.8),.137*cos(phase+uTime*3.));
    float wheel=gaussian(abs(dx)-21.,10.)*gaussian(abs(p.y)-31.,6.);
    float blow=gaussian(dx-32.*sign(uSpeed),16.)*speed;
    float rebound=gaussian(dx+42.*sign(uSpeed),31.)*speed;
    wind+=vec2(.66*sign(uSpeed),.41*side)*blow;
    wind+=vec2(.23*cos(phase+uTime*10.),.42*side*sin(dx*.19+side))*rebound;
    wind+=vec2(.37*sign(uSpeed),.48*side)*wheel;
    pos.xy+=blade.xy+height*t*((.32+.17*t+.18*stalk.y)*dir+wind*t);
    pos.z+=height*t*(.71-.44*wheel-.29*blow);
    shade=(t*(stalk.x*.104+(.23+.23*step(0.,p.y))*stalk.y)-.19+cos(blade.w)*.29+.08*gust*uPose.y)*(1.-level*.74);
    shade-=.38*wheel;
   ` +
    vertexEnd
  const bladesMat = custom(
    state,
    grass +
      `
   varying float shade,level;
   void main(){
      gl_FragColor=vec4(turf(vWorld.xy,level,shade),1.);
   }`,
    grassVertex,
    { side: T.DoubleSide }
  )
  mesh(root, blades, bladesMat)
  const words = custom(
    state,
    `
   void main(){
    vec2 p=vWorld.xy;
    bool shortGrass=p.x<uPose.x;
    float sharp=title(p,shortGrass);
    float shadow=title(p+vec2(-.38,1.4),shortGrass);
    float flicker=rnd(floor(p*2.7));
    vec3 text=vec3(1.,.992,.836)+.08*(flicker-.5);
    float opacity=sharp+shadow*.68*(1.-sharp);
    gl_FragColor=vec4(mix(vec3(.07,.18,.018),text,sharp),opacity);
   }`,
    baseVertex,
    { transparent: true, depthWrite: false }
  )
  mesh(root, new T.PlaneGeometry(268, 47), words, 0, -1.37, 11)
  const { mower, engine, wheels } = motor(root, state)
  const blossoms = []
  for (const [x, y, size] of [
    [206, 10, 12],
    [176, -13, 8.3],
    [222, -12, 6],
    [186, 21, 4.5],
    [156, 15, 4],
    [143, -21, 4.5],
    [90, 28, 3.66],
    [-99, -25, 3],
    [-134, 18, 4],
    [-162, 36, 3.8],
    [-82, -36, 3.3],
    [54, 36, 3.1],
    [138, -36, 3.75]
  ]) {
    const flower = group(root, x, y, abs(y) > 32 ? 11.8 : 10.35)
    const petals = multi(flower, new T.SphereGeometry(1, 16, 10), coat('#fffaf0', 'satin', 0.65, 0.057), 10)
    for (let j = 0; j < 9; j++) {
      const a = (TAU * j) / 9 + size
      petals.put(
        0.56 * size * cos(a),
        0.56 * size * sin(a),
        0,
        0,
        -0.17,
        a,
        0.5 * size,
        0.192 * size,
        0.166 * size
      )
    }
    petals.flush()
    ball(
      flower,
      coat('#ffbb18', 'satin', 0.66, 0.08),
      0,
      0,
      1.7,
      0.363 * size,
      0.363 * size,
      0.245 * size,
      22
    )
    blossoms.push(flower)
  }
  const clippings = [0, 1, 2].map((i) =>
    multi(
      root,
      new T.SphereGeometry(1, 8, 5),
      coat(['#86c32d', '#3d8825', '#fff5dc'][i], 'satin', 0.75, 0.07),
      120
    )
  )
  let history = -195
  const debris = []
  return ({ x, p, peak, hover, grab, speed, tilt, time, burst, reduce, returning, dt }) => {
    const front = -248 + peak * 390 + 75 * smooth(0, 0.085, peak) + 35 * smooth(0.95, 1, peak)
    const rev = abs(speed)
    const breeze = reduce ? 0 : max(grab, hover * 0.86, min(1, rev * 3))
    state.uPose.value.set(front, breeze, 0, 0)
    mower.position.set(0.987 * x, tilt * 2 + sin(time * 65) * rev * 0.65, 0.2 + hover * 2)
    mower.rotation.set(0.113 + tilt * 0.125, -0.07 - speed * 0.093, -0.064 + 0.064 * grab + 0.13 * tilt)
    engine.rotation.z = rev * sin(time * 40) * 0.28
    for (const { wheel, radius } of wheels) wheel.rotation.y = (x + 195) / radius
    const fresh = max(0, front - history)
    if (!returning && !reduce && fresh > 0.2 && history > -180) {
      for (let j = 0; j < min(16, Math.ceil(fresh * 0.62)); j++) {
        const y = rng() > 0.5 ? 1 : -1
        debris.push({
          x: x - 13,
          y: y * (18 + rng() * 12),
          a: rng() * 6,
          t: 0,
          vx: -65 - rng() * 96,
          vy: y * (17 + rng() * 42),
          type: rng() > 0.57 ? 1 : 0
        })
      }
    }
    for (const flower of blossoms) {
      const { x: fx, y: fy } = flower.position
      const sway = breeze * sin(fx * 0.095 + fy * 0.034 - time * 3.1)
      const sweep = 1 - smooth(12, 52, abs(x - fx))
      if (abs(fy) > 32) {
        flower.position.z = 11.8 - sweep * 6
        flower.rotation.set(0.24 * sway, -0.79 * sweep + 0.18 * sway, 0.26 * sway)
        flower.scale.setScalar(1 - 0.26 * sweep)
        continue
      }
      if (history < fx && fx <= front && !reduce && !returning)
        for (let k = 0; k < 8; k++) {
          debris.push({
            x: fx,
            y: fy,
            a: rng() * 6,
            t: 0,
            vx: (rng() - 0.75) * 208,
            vy: (rng() - 0.5) * 122,
            type: 2
          })
        }
      const size = 1 - smooth(fx - 9, fx, front)
      flower.visible = size > 0.01
      flower.scale.setScalar(size)
      flower.rotation.set(0.168 * sway, -smooth(fx - 24, fx, front) * 0.98 + 0.24 * sway, 0.21 * sway)
    }
    history = front
    for (let j = debris.length - 1; j >= 0; j--) {
      const f = debris[j]
      f.t += dt
      const t = f.t / 0.47
      if (t >= 1) {
        debris.splice(j, 1)
        continue
      }
      const k = 1 - t ** 3,
        y = f.y + f.vy * f.t
      clippings[f.type].put(
        f.x + f.vx * f.t,
        y,
        10 + sin(PI * t) * 46,
        f.a + t * 7,
        f.a,
        t * 9 + f.a,
        k * 3.9,
        k * (f.type === 2 ? 1.67 : 0.89),
        k * 0.54
      )
    }
    for (const batch of clippings) batch.flush()
  }
}

export { lawn }
