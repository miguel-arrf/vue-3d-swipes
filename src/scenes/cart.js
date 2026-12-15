import {
  smooth,
  group,
  mesh,
  box,
  tube,
  rail,
  plate,
  coat,
  custom,
  drum,
  torus,
  multi,
  gleams,
  softPatch,
  sqNum,
  T,
  TAU,
  clip,
  mix,
  xyz,
  printOnSurface,
  PI,
  sin,
  cos,
  exp
} from '../graphics.js'
function trolley(root) {
  const vehicle = group(root)
  const deck = group(vehicle)
  const chrome = coat('#d7e3ed', 'metal', 0.29)
  const nickel = coat('#a0a9ba', 'metal', 0.63)
  const rubber = coat('#212431', 'satin', 0.61, 0.086)
  const red = coat('#fc4027', 'satin', 0.32, 0.37)
  const yellow = coat('#ffb325', 'satin', 0.43, 0.26)
  const wheels = []
  for (const s of [-1, 1]) {
    for (const side of [-1, 1]) {
      const x = s * 30.4,
        z = side * 10.6
      const fork = group(vehicle, x, -30, z)
      const wheel = group(fork)
      wheels.push(wheel)
      box(fork, nickel, 1, 6.6, 0, 9, 10, 5.67, 1.66)
      box(fork, rubber, 1, 8.4, 0, 15, 2.4, 11.1, 0.79)
      drum(wheel, rubber, 0, 0, 0, 8.45, 6.55)
      for (const i of [-1, 1]) torus(wheel, rubber, 0, 0, i * 2.9, 7.36, 1.8)
      drum(wheel, nickel, 0, 0, 3.8, 5.75, 1.58)
      torus(wheel, chrome, 0, 0, 4.52, 5.33, 0.79)
      drum(wheel, red, 0, 0, 4.97, 3.71, 1.02)
      drum(wheel, chrome, 0, 0, 5.67, 1.94, 0.76, 6)
      for (let j = 0; j < 4; j++)
        drum(wheel, rubber, cos(1.57 * j) * 4.57, sin(1.57 * j) * 4.57, 4.67, 0.66, 0.48, 10)
    }
  }
  box(deck, rubber, 0, -18.68, 0, 93, 7.2, 33.3, 2.86)
  box(deck, chrome, 0, -18.2, 0, 91, 6.74, 33.75, 2.67)
  box(deck, nickel, 0, -15.21, 0, 86, 2.05, 29.9, 0.98)
  for (let j = 0; j < 14; j++) {
    box(deck, chrome, -39 + 6 * j, -14.2, 0, 3.43, 1.52, 28.6, 0.68)
  }
  for (const s of [-1, 1]) {
    box(deck, red, 43 * s, -18.64, 0, 8.33, 7.43, 34.2, 2.56)
    box(deck, yellow, 42.68 * s, -18.44, 17.1, 4.96, 2.8, 0.76, 0.32)
    for (const dx of [21, 34]) drum(deck, rubber, dx * s, -18.2, 17, 0.92, 0.35)
  }
  box(deck, rubber, 0, -18, 16.98, 29, 4.2, 0.56, 0.27)
  for (let i = 0; i < 5; i++) {
    const line = box(deck, yellow, i * 5.57 - 11, -18, 17.34, 2.81, 4.23, 0.41, 0.19)
    line.rotation.z = -0.49
  }
  for (const s of [-1, 1]) {
    const z = s * 12
    tube(
      deck,
      chrome,
      [
        [-40, -15, z],
        [-40, -5, z],
        [-42, 20, z],
        [-44, 26, z],
        [-49, 29, z],
        [-53, 29, z]
      ],
      2.42,
      32
    )
    box(deck, red, -40, -10, z, 7.79, 11, 7.76, 2.71)
    drum(deck, chrome, -40, -9, z + 3.99, 1.79, 1.4)
  }
  tube(
    deck,
    chrome,
    [
      [-51, 29, 12],
      [-55, 29, 11.6],
      [-56.8, 29, 8.24],
      [-56.8, 29, -8.24],
      [-55, 29, -11.6],
      [-51, 29, -12]
    ],
    2.42
  )
  drum(deck, red, -56.8, 29, 0, 3.95, 21.94)
  for (let i = 0; i < 7; i++) torus(deck, red, -56.8, 29, i * 2.7 - 8.1, 3.78, 0.44)
  box(deck, nickel, -41, 6, 0, 3.12, 5.28, 24.3, 1.49)
  return { vehicle, deck, wheels }
}
function cardboard(root, i, w, h, d) {
  const sizes = { value: xyz(w, h, d) }
  const paint = { value: new T.Color(['#f8ac52', '#ce793d', '#e59044', '#ffbd64'][i]).convertLinearToSRGB() }
  const tape = { value: new T.Color(['#fadc98', '#fff1cb', '#f84b2a', '#ffde93'][i]).convertLinearToSRGB() }
  const mat = custom(
    { sizes, paint, tape },
    `
   uniform vec3 sizes,paint,tape;
   void main(){
     vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
     vec3 p=vLocal/sizes;
     float grain=(rnd(floor(vLocal.xy*3.+vLocal.z*.91))-.5)*.084;
     float top=smoothstep(.42,.48,p.y);
     float ends=smoothstep(.40,.44,abs(p.z));
     float split=abs(p.x);
     float band=max(top,ends*smoothstep(.13+.014*sin(p.x*200.),.145,p.y));
     vec3 base=mix(paint,tape,band*(1.-smoothstep(.102,.115,split)));
     base*=1.-.21*gaussian(p.x,.011)*top;
     base*=1.-.16*gaussian(p.y+.458,.052);
     base+=grain+.016*sin(p.x*180.);
     vec3 c=rubber(base,n,v,.086,.34);
     c*=.81+.19*smoothstep(-.5,-.31,p.y);
     gl_FragColor=vec4(c,1.);
   }`
  )
  const parcel = group(root)
  box(parcel, mat, 0, 0, 0, w, h, d, 1.19)
  const paper = coat('#fff7e0', 'satin', 0.7, 0.101)
  const ink = coat('#38241d', 'satin', 0.65, 0.027)
  const label = group(parcel, w * 0.193, -h * 0.106, d / 2 + 0.11)
  label.rotation.z = 0.05 * (i % 2 ? -1 : 1)
  box(label, paper, 0, 0, 0, 12.54, 8.61, 0.32, 0.151)
  for (let j = 0; j < 10; j++)
    box(label, ink, -4.91 + 1.05 * j, 0.72, 0.19, j % 3 === 0 ? 0.81 : 0.39, 4.27, 0.13, 0.048)
  for (const a of [-1, 1]) {
    box(label, ink, a * 2.5, -2.36, 0.18, 4.1, 0.65, 0.14, 0.047)
    const stamp = group(parcel, -w * 0.261 + a * 1.56, -h * 0.247, d / 2 + 0.094)
    box(stamp, ink, 0, 0, 0, 1.04, 4.51, 0.22, 0.07)
    for (const b of [-1, 1]) box(stamp, ink, 0.68 * b, 1.43, 0, 0.92, 2.77, 0.25, 0.07).rotation.z = b * 0.73
  }
  box(parcel, ink, -w * 0.261, -h * 0.247 - 2.85, d / 2 + 0.12, 7, 0.89, 0.21, 0.08)
  return parcel
}
function warehouse(root, state) {
  const chrome = coat('#b0bbc7', 'metal', 0.55)
  mesh(
    root,
    rail([
      [40, -4],
      [43, -2],
      [44, 0.57],
      [43.9, 2.7],
      [42.62, 3.85],
      [41, 4.01],
      [39.22, 2.1]
    ]),
    chrome
  )
  const belt = custom(
    state,
    printOnSurface +
      `
  void main(){
    vec2 p=vWorld.xy;
    float r=pill(p,206.);
    float x=p.x+uP*28.;
    float seam=abs(mod(x,23.)-11.5);
    float grain=(rnd(floor(p*vec2(.4,3.8)))-.5)*.075;
    float bevel=.063*gaussian(seam-2.,1.12)-.161*gaussian(seam,.85);
    float a=abs(p.y);
    float mid=1.-smoothstep(24.,38.,a);
    vec3 c=vec3(.243,.28,.326)*(.79+.19*gaussian(p.y-19.,26.));
    c+=grain+bevel*(1.-.65*mid)+.031*sin(floor((x+11.5)/23.)*3.13);
    c+=.053*(1.-smoothstep(.47,.82,abs(mod(p.y,3.4)-1.7)))*(1.-mid*.86);
    float stripe=smoothstep(0.,1.2,sin((p.x+.65*r)*.404)*4.);
    float rim=r-37.;
    vec3 guard=mix(vec3(.09,.101,.125),vec3(.984,.626,.08),stripe)+grain;
    c*=1.-.71*gaussian(r-35.,2.8)-.25*gaussian(r-40.,9.);
    c=mix(c,guard,smoothstep(35.24,36.,r));
    c+=.17*gaussian(r-36.,.58);
    c=letteringAt(c,p,vec3(1.,.992,.921),vec3(.049,.059,.085),1.-smoothstep(.076,.29,uP),smoothstep(.72,.93,uP));
    vec2 q=p-vec2(uPose.x,-23.);
    c*=1.-.73*oval(q,vec2(46.,18.))-.27*oval(q+vec2(4.,-15.),vec2(33.,22.));
    gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(root, plate(41), belt, 0, 0, 2.21)
  const fasteners = multi(root, new T.CylinderGeometry(1.28, 1.28, 0.75, 12), coat('#e1e2df', 'metal'), 40)
  for (const s of [-1, 1]) for (let i = -6; i <= 6; i++) fasteners.put(i * 33.3, s * 41.7, 4.07, PI / 2, 0, 0)
  fasteners.flush()
  const chevrons = coat('#ffc43a', 'satin', 0.59, 0.18)
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) {
      const mark = box(root, chevrons, 185 + 11 * i, s * 5.3, 2.54, 4.65, 14.24, 0.57, 0.28)
      mark.rotation.z = s * 0.614
    }
  const { vehicle, deck, wheels } = trolley(root)
  const stack = group(deck)
  // Origins on the moving belt, landing coordinates on the platform,
  // dimensions, then the swipe interval occupied by each jump.
  const plan = [
    [-114, 23, -16, 0, 34, 26, 24, 0.024, 0.218],
    [-32, -30, 18, 0, 32, 24, 24, 0.237, 0.391],
    [56, 28.5, -16, 26, 27, 21, 21, 0.438, 0.644],
    [140, -21, 18, 24, 29, 24, 22, 0.653, 0.852]
  ]
  const packages = plan.map(([from, lane, to, base, w, h, d, start, end], i) => ({
    body: cardboard(root, i, w, h, d),
    shadow: softPatch(root, '#0d0710'),
    from,
    lane,
    to,
    y: base + h / 2 - 13.31,
    w,
    h,
    d,
    start,
    end
  }))
  const stars = gleams(root)
  const target = xyz()
  const endRotation = new T.Quaternion(),
    airRotation = new T.Quaternion()
  return ({ p, reduce, tilt, hover, burst, speed }) => {
    const cx = -179 + 357 * p
    let compression = 0,
      rock = 0
    for (const [i, b] of packages.entries()) {
      const f = clip((p - b.end) / 0.064)
      const impulse = sin(TAU * f) * (1 - f)
      if (!reduce) {
        compression += impulse * 2.62
        rock += impulse * (i % 2 ? -0.044 : 0.044)
      }
    }
    vehicle.position.set(cx, -0.4 + 1.03 * hover, 34)
    vehicle.rotation.set(0.403 + 0.077 * tilt, -0.254 + 0.068 * speed, 0.014 * speed)
    deck.position.y = -compression
    deck.rotation.z = rock
    stack.rotation.z = -speed * 0.044
    for (const wheel of wheels) wheel.rotation.z = (-p * 385) / 9
    state.uPose.value.x = cx
    stack.updateWorldMatrix(true, false)
    stack.getWorldQuaternion(endRotation)
    for (const [i, b] of packages.entries()) {
      const f = clip((p - b.start) / (b.end - b.start))
      const q = smooth(0, 1, f)
      const jump = reduce ? 0 : 4 * f * (1 - f)
      const floor = b.from - 28 * p
      const s = i % 2 ? 1 : -1
      target.set(b.to, b.y, 0).applyMatrix4(stack.matrixWorld)
      const floorY = b.lane
      const peak = [23, 40, 11, 35][i]
      const z = 23
      b.body.position.set(
        mix(floor, target.x, q) - jump * 8,
        mix(floorY, target.y, f) + peak * jump,
        mix(z, target.z, q) + jump * 42
      )
      airRotation.setFromEuler(new T.Euler(0.44, 0.28 * s, -0.126 * s, 'XYZ'))
      b.body.quaternion.copy(airRotation).slerp(endRotation, q)
      b.body.rotateZ(s * 0.43 * jump)
      b.body.rotateY(0.38 * jump)
      const press = reduce
        ? 0
        : exp(-sqNum((p - b.start) / 0.019)) * 0.076 + exp(-sqNum((p - b.end) / 0.019)) * 0.068
      b.body.scale
        .set(1 + 0.64 * press, 1 - press, 1)
        .multiplyScalar(mix([0.94, 0.76, 0.84, 0.96][i], 1, smooth(0, 0.39, f)))
      b.shadow(floor + 2, floorY - 6, 2.63, 28 + 9 * jump, 18 + 9 * jump, (1 - q) * (0.71 - 0.41 * jump))
    }
    stars(cx, 15, reduce ? -1 : burst, 56, 40)
  }
}

export { warehouse }
