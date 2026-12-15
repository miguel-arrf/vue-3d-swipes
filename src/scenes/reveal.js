import {
  smooth,
  group,
  mesh,
  bevel,
  rail,
  plate,
  coat,
  custom,
  randomSource,
  torus,
  revolve,
  multi,
  star,
  T,
  RoundedBoxGeometry,
  TAU,
  clip,
  PI,
  sin,
  cos,
  abs,
  min
} from '../graphics.js'
function luckyCoin(root, state) {
  const token = group(root)
  const alloy = coat('#f8ac3d', 'metal', 0.26)
  const gold = coat('#ffcd56', 'metal', 0.31)
  const bright = coat('#ffe680', 'metal', 0.35)
  const copper = coat('#a44f12', 'metal', 0.45)
  const milled = revolve(
    [
      [0, 4.1],
      [29, 4.1],
      [30.4, 4.9],
      [31.7, 5.4],
      [32.9, 5.4],
      [33.9, 5],
      [34.6, 4.2],
      [34.6, -4.2],
      [33.9, -5],
      [32.9, -5.4],
      [31.7, -5.4],
      [30.4, -4.9],
      [29, -4.1],
      [0, -4.1]
    ],
    124
  )
  mesh(token, milled, alloy)
  const ribs = multi(token, new T.CylinderGeometry(0.65, 0.65, 7.44, 6), coat('#ffcc64', 'metal', 0.37), 112)
  for (let i = 0; i < 112; i++) {
    const a = (TAU * i) / 112
    ribs.put(cos(a) * 34.58, sin(a) * 34.58, 0, PI / 2, 0, a)
  }
  ribs.flush()
  const beads = multi(token, new T.SphereGeometry(0.83, 10, 7), coat('#ffdf73', 'metal', 0.34), 112)
  const die = custom(
    state,
    `
  void main(){
   vec2 p=vLocal.xy;
   float radius=length(p);
   float grating=cos(radius*11.)*.035+(rnd(floor(p*2.7))-.5)*.084;
   vec3 n=normalize(vNormal+vec3(p*.008,0.)),v=normalize(cameraPosition-vWorld);
   float reflection=sin(uP*13.+p.x*.114-p.y*.065);
   float shine=gaussian(reflection-.21,.61);
   vec3 c=vec3(1.,.616,.121)*(.865+.175*shine+grating+.09*reflection)+.072*shine;
   c-=vec3(.2,.15,.06)*gaussian(radius-24.,1.4);
   c+=.086*gaussian(radius-26.,2.2);
   c+=.167*softbox(reflect(-v,n),.09);
   gl_FragColor=vec4(c,1.);
  }`
  )
  const seven = new T.Shape()
  seven.moveTo(-10, 12.5)
  seven.lineTo(11.5, 12.5)
  seven.lineTo(11.5, 8.5)
  seven.bezierCurveTo(6, 2.4, 2, -4, 1.44, -13.1)
  seven.lineTo(-7.3, -13.1)
  seven.bezierCurveTo(-6.4, -4.8, -1.4, 2.5, 4.1, 6.6)
  seven.lineTo(-5.4, 6.6)
  seven.lineTo(-5.86, 3.8)
  seven.lineTo(-10, 3.8)
  seven.closePath()
  for (const s of [-1, 1]) {
    const face = group(token)
    if (s === -1) face.rotation.y = PI
    mesh(face, new T.CircleGeometry(30.04, 92), die, 0, 0, 4.22)
    torus(face, bright, 0, 0, 5.06, 32, 1.01)
    torus(face, copper, 0, 0, 4.29, 29.28, 0.44)
    torus(face, gold, 0, 0, 4.66, 23.3, 0.81)
    torus(face, bright, 0, 0, 4.38, 21.8, 0.33)
    for (let j = 0; j < 56; j++) {
      const a = (TAU * j) / 56
      beads.put(cos(a) * 26.68, sin(a) * 26.68, 4.43 * s, 0, 0, 0)
    }
    bevel(face, copper, seven, 1.16, 1.64, 0.18, -1.12, 4.5)
    bevel(face, bright, seven, 1.5, 1.13, 0, 0, 5.73)
    for (const side of [-1, 1]) star(face, gold, 3.27, side * 16, -0.6, 5.24, 0.23 * side)
  }
  beads.flush()
  return token
}
function lottery(root, state) {
  const random = randomSource(102)
  const edge = coat('#9a337c', 'satin', 0.48, 0.145)
  mesh(
    root,
    rail([
      [40, -6],
      [43, -4],
      [44, -2],
      [44, 1],
      [43.86, 2.2],
      [43.44, 3.66],
      [42.62, 4.42],
      [40.6, 4.2],
      [39, 3],
      [37, 2]
    ]),
    edge
  )
  const rule = coat('#ffda79', 'metal', 0.48)
  mesh(
    root,
    rail([
      [41.84, 4.2],
      [41.45, 4.81],
      [40.88, 5.08],
      [40.08, 4.88],
      [39.74, 4.01]
    ]),
    rule
  )
  const paper = custom(
    state,
    `
  float sparkle(vec2 p,float width){
    vec2 k=abs(p)/width;
    float d=pow(k.x,.57)+pow(k.y,.57);
    return 1.-smoothstep(.85,1.13,d);
  }
  void main(){
    vec2 p=vWorld.xy;
    float gap=40.-pill(p,206.);
    float ray=cos(27.*atan(p.y*1.93,p.x+23.)+.025*length(p));
    float speck=rnd(floor(p*2.9))-.5;
    vec3 card=mix(vec3(.348,.084,.331),vec3(.789,.169,.453),sat(.87+.016*p.y-.000019*p.x*p.x));
    card+=.051*smoothstep(-.05,.05,ray)*smoothstep(27.,124.,length(p));
    card+=.074*speck;
    float star=sparkle(mod(p+vec2(23.,17.),vec2(44.,33.))-vec2(22.,16.5),4.);
    card+=.29*star;
    card*=1.-.49*gaussian(gap-1.,2.4);
    float letters=title(p,true);
    card=mix(card,vec3(.36,.059,.186),title(p+vec2(0.,2.2),true));
    card=mix(card,vec3(1.,.903+.006*p.y,.524+.017*p.y),letters);
    card*=1.-.77*oval(p-vec2(uX+uPose.y+3.,-4.),vec2(26.,23.));
    gl_FragColor=vec4(card,1.);
  }`
  )
  mesh(root, plate(40.98), paper, 0, 0, 3.79)
  const foil = custom(
    state,
    `
   float icon(vec2 p){
     vec2 id=floor(p/22.);
     vec2 q=mod(p,22.)-11.;
     q.x+=sin(id.y*6.28)*3.;
     float d=length(q)*(1.-.31*cos(5.*atan(q.x,q.y)));
     return .72*gaussian(d-5.3,.51)+.38*step(d,5.3);
   }
   void main(){
    vec2 p=vWorld.xy;
    float a=length(p);
    float granule=rnd(floor(p*2.8));
    float scratch=valueNoise(vec2(p.x*.081,p.y*1.32));
    float fleck=valueNoise(p*.64);
    float d=p.x-uPose.x+sq(p.y/8.9)+11.*(scratch-.51)+4.*(fleck-.5)+3.*granule;
    float gap=35.5-pill(p,206.);
    float ragged=d+23.*pow(scratch,3.)+8.*pow(fleck,4.)+4.*(granule-.5);
    float residue=pow(fleck,2.)*pow(granule,2.);
    if(ragged<1. && (residue<.131||d< -37.-8.*granule||fleck<.71))discard;
    if(d<0.&&uFinish>.45)discard;
    float sheen=(p.x*.085-p.y*.047)-uHover*.48+uP*4.4;
    float shine=.65*cos(sheen)+.21*cos(sheen*2.4)+.09*sin(p.x*1.1+p.y*.33);
    vec3 pearl=.5+.5*cos(vec3(.7,3.1,5.3)+p.x*.032+p.y*.081+1.6*shine+uP*6.);
    vec3 c=vec3(.782,.782,.847)+.14*shine+.187*(pearl-.5);
    c+=.064*(fleck-.5)+.192*(granule-.5)+.061*scratch;
    c+=.09*gaussian(mod(p.x-.49*p.y+uP*148.,56.)-20.,6.);
    c+=.198*icon(p-vec2(4.,11.));
    c-=.16*icon(p-vec2(3.35,10.4));
    c*=1.-.21*gaussian(gap,1.19)-.18*gaussian(d,2.);
    c+=.16*gaussian(gap-1.42,.77)+.31*gaussian(d-1.18,.79);
    float stamp=smoothstep(119.,152.,abs(p.x));
    float path=abs(length(vec2(p.x-193.,p.y))-21.);
    float pressed=gaussian(path,.85)+icon((p-vec2(193.,0.))*.44+vec2(11.))*(1.-smoothstep(18.,24.,length(vec2(p.x-193.,p.y))));
    c+=.042*stamp*icon(p*.82)-.108*pressed;
    float ink=title(p,false);
    c=mix(c,vec3(1.,1.,1.),title(p+vec2(.1,.77),false)*.61);
    c=mix(c,vec3(.234,.105,.311),ink);
    vec2 q=p-vec2(uX+uPose.y+3.,-4.);
    c*=1.-.48*oval(q,vec2(28.,28.))-.28*oval(q-vec2(11.,-.6),vec2(18.,19.));
    gl_FragColor=vec4(c,1.);
   }`
  )
  mesh(root, plate(35.5), foil, 0, 0, 4.7)
  const coin = luckyCoin(root, state)
  const prizes = []
  for (const [x, y, r] of [
    [-196, 0, 15],
    [-166, 16, 6],
    [-160, -12, 8],
    [143, 4, 9],
    [127, 19, 4.5],
    [129, -14, 5.1]
  ]) {
    prizes.push(star(root, coat('#ffda57', 'metal', 0.54), r, x, y, 10, 0.33 * sin(y)))
  }
  const flakes = multi(root, new RoundedBoxGeometry(1, 1, 1, 1, 0.21), coat('#dedaf5', 'metal', 0.63), 190)
  const colors = ['#ffc125', '#f75b84', '#67f2be', '#fff5d5'].map((c) =>
    multi(root, new RoundedBoxGeometry(1, 1, 1, 1, 0.12), coat(c, 'satin', 0.43, 0.12), 18)
  )
  const confetti = Array.from({ length: 56 }, (_, i) => [
    i % 4,
    random() * 2 - 1,
    random(),
    random(),
    random(),
    random()
  ])
  const debris = []
  let last = -250
  return ({ x, p, peak, grab, hover, time, tilt, speed, burst, reduce, returning, dt }) => {
    const t = burst < 0 || reduce ? 1 : clip(burst / 0.79)
    const bounce = sin(t * PI) ** 1.37
    const press = grab * 0.98
    const reach = -301 + smooth(0, 0.098, peak) * 103 + peak * 390 + 72 * smooth(0.965, 1, peak)
    const yaw = 0.39 + press * 0.72 + hover * 0.089 - 0.14 * speed
    const z = 11 + 34.8 * abs(sin(yaw)) + 44 * bounce
    state.uPose.value.set(reach, -5 * press, 0, 0)
    coin.position.set((x - 5 * press) * (1 - z / 1550), -z * 0.092 + tilt * 7 + 6 * bounce, z)
    coin.rotation.set(
      0.195 + 0.15 * tilt + TAU * smooth(0, 1, t),
      yaw - 0.24 * bounce,
      -0.23 + p * 0.63 + speed * 0.28,
      'ZXY'
    )
    for (const prize of prizes) {
      const u = smooth(prize.position.x, prize.position.x + 22, reach)
      prize.visible = u > 0.001
      prize.scale.setScalar(u)
    }
    if (!returning && !reduce && reach > last && last > -249)
      for (let k = 0; k < min(18, Math.ceil((reach - last) * 0.8)); k++) {
        const y = (random() - 0.5) * 61
        debris.push({
          x: reach - random() * 9 - (y * y) / 100,
          y,
          z: 13,
          t: 0,
          vx: -random() * 145 - 18,
          vy: (random() - 0.5) * 70,
          rot: random() * 5,
          scale: 0.75 + random() * 1.14
        })
      }
    last = reach
    for (let i = debris.length - 1; i >= 0; i--) {
      const chip = debris[i]
      chip.t += dt * 1.8
      if (chip.t >= 1) {
        debris.splice(i, 1)
        continue
      }
      const u = chip.t,
        r = chip.scale * (1 - u * u)
      flakes.put(
        chip.x + chip.vx * u * 0.72,
        chip.y + chip.vy * u * 0.67,
        8 + 38 * sin(u * PI),
        u * 9 + chip.rot,
        u * 3,
        chip.rot + u * 5,
        4.1 * r,
        1.92 * r,
        0.54 * r
      )
    }
    flakes.flush()
    if (!reduce && burst >= 0 && burst < 1.26)
      for (const [index, a, b, c, d, e] of confetti) {
        const u = clip((burst - b * 0.17) / 1.07),
          r = sin(PI * u) ** 0.52
        const xx = (a < 0 ? -1 : 1) * (91 + 52 * b + 92 * u * d)
        const yy = sin(PI * u) * (109 * c - 38) - 34 * u
        colors[index].put(xx, yy, 23 + e * 16, u * 7 + a, b + u * 5, u * 4 + c * 7, 6 * r, 3.1 * r, 0.87 * r)
      }
    for (const palette of colors) palette.flush()
  }
}

export { lottery }
