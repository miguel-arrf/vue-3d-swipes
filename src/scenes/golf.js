import {
  smooth,
  group,
  mesh,
  ball,
  box,
  rail,
  plate,
  coat,
  custom,
  randomSource,
  drum,
  torus,
  revolve,
  multi,
  rod,
  gleams,
  softPatch,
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
  abs
} from '../graphics.js'
function putter(root) {
  const club = group(root)
  const steel = coat('#d7e0f0', 'metal', 0.27)
  const blade = coat('#a6b0bd', 'metal', 0.45)
  const black = coat('#283040', 'satin', 0.48, 0.21)
  const red = coat('#f43b23', 'satin', 0.29, 0.34)
  const white = coat('#fffceb', 'satin', 0.37, 0.14)
  // Forged, heel-shafted mallet. The striking face is the positive x edge.
  box(club, blade, -7, 0, 0, 22, 47, 12, 5.6)
  box(club, steel, -1, 0, 1.3, 5.8, 46.6, 13, 2.1)
  box(club, black, -10, 0, 5, 12.6, 32, 3.8, 1.7)
  for (const s of [-1, 1]) {
    box(club, steel, -11, s * 19.4, 2.9, 19, 10.5, 11, 4.4)
    drum(club, black, -15, s * 19.2, 8.48, 2.75, 0.71)
    drum(club, red, -15, s * 19.2, 8.9, 1.92, 0.36)
    box(club, white, -9, s * 4, 7.23, 9, 0.78, 0.74, 0.28)
  }
  box(club, red, -9, 0, 7.17, 11, 1.56, 1.13, 0.37)
  for (let j = 0; j < 12; j++) box(club, blade, -0.83, j * 3 - 16.5, 7.96, 2.45, 0.37, 0.31, 0.13)
  const neck = [-6, 16, 6.8],
    end = [-50, 48, 54]
  const at = (f) => neck.map((v, i) => mix(v, end[i], f))
  rod(club, steel, neck, at(0.72), 2.75, 1.92)
  rod(club, black, at(0.066), at(0.126), 3.1)
  rod(club, red, at(0.12), at(0.154), 2.88)
  rod(club, black, at(0.62), end, 3.36, 5)
  rod(club, red, at(0.653), at(0.916), 3.71, 4.82)
  for (let i = 0; i < 8; i++) {
    const k = 0.66 + 0.032 * i
    rod(club, i === 0 || i === 7 ? white : red, at(k), at(k + 0.009), 3.95 + i * 0.147)
  }
  ball(club, black, ...end, 4.88, 4.88, 4.82)
  return club
}

function putting(root, state) {
  const rng = randomSource(33),
    cup = 206
  const field = custom(
    state,
    printOnSurface +
      `
  float bunker(vec2 q){
    float angle=atan(q.y,q.x);
    float shape=1.+.128*sin(3.*angle+.62)+.082*cos(4.*angle-.6);
    return (length(q)-shape)*13.;
  }
  void main(){
   vec2 p=vWorld.xy;
   float r=pill(p,206.);
   float d=distance(p,vec2(206.,0.));
   if(d<18.9)discard;
   float speckle=rnd(floor(p*vec2(2.78,2.45)))-.5;
   float tufts=valueNoise(p*vec2(2.18,.939))-.5;
   float v=sin(.047*p.x+.32)*2.+sin(.099*p.x)*1.53+sin(.031*p.x+p.y*.075)*1.8;
   float fringe=r-(34.+v+tufts*2.7);
   float stripe=smoothstep(-.12,.12,sin((p.x+.41*p.y)*.105));
   float grid=smoothstep(-.2,.2,cos((p.y-.38*p.x)*.104));
   vec3 fair=mix(vec3(.33,.664,.145),vec3(.445,.758,.194),stripe*.67+grid*.33);
   float grain=speckle*.163+tufts*.136+(valueNoise(.12*p)-.5)*.045;
   vec3 rough=mix(vec3(.059,.313,.087),vec3(.343,.594,.074),.46+.33*valueNoise(.46*p)+tufts);
   vec3 c=mix(fair,rough,smoothstep(-.5,1.2,fringe))+grain;
   c-=.094*gaussian(fringe+.35,1.7);
   float sand=min(bunker((p-vec2(-118.,34.5))/vec2(34.,11.3)),bunker((p-vec2(119.,-34.))/vec2(31.,11.8)));
   vec3 tan=mix(vec3(.927,.725,.413),vec3(1.,.876,.569),.56+tufts);
   tan+=grain*.63+.035*cos(sand*3.);
   tan*=1.-.39*gaussian(sand+.27,2.49);
   c=mix(tan,c,smoothstep(-.21,.6,sand+.38*tufts));
   c+=.094*gaussian(sand-.86,.68);
   c*=1.-.25*gaussian(r-44.,2.74)-.125*gaussian(d-18.93,2.2);
   c+=.116*gaussian(d-19.71,.56);
   c=letteringAt(c,p,vec3(1.,1.,.94),vec3(.06,.269,.051),1.-smoothstep(.08,.38,uP),smoothstep(.76,.97,uP));
   vec2 q=p-uPose.xy;
   c*=1.-.52*oval(q-vec2(3.1,-3.3),vec2(13.8,11.43))-.26*oval(q,vec2(9.,9.));
   vec2 k=p-vec2(uPose.z,uPose.w);
   float shadow=boxDistance(k+vec2(6.,4.),vec2(11.,23.),6.);
   c*=1.-.48*gaussian(max(shadow,0.),6.);
   gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(root, plate(43.7), field, 0, 0, 2.2)
  mesh(
    root,
    rail([
      [41, -6],
      [43.68, -3],
      [44, 0.87],
      [43.51, 2.1],
      [42.96, 2.2]
    ]),
    coat('#43752c', 'velvet')
  )
  // The ball can descend below the turf, past the white liner into the cup.
  const liner = custom(
    state,
    `
  void main(){
    float z=vWorld.z;
    vec3 c=mix(vec3(.045,.075,.038),vec3(.28,.306,.19),smoothstep(-35.,0.,z));
    c=mix(c,vec3(.945,.951,.899),smoothstep(-5.3,-4.7,z));
    c*=.81+.22*normalize(vNormal).y;
    gl_FragColor=vec4(c,1.);
  }`,
    baseVertex,
    { side: T.DoubleSide }
  )
  mesh(
    root,
    revolve([
      [19.37, 2.28],
      [18.44, 2.41],
      [17.88, 0.97],
      [17.8, -42]
    ]),
    liner,
    cup,
    0,
    0
  )
  torus(root, coat('#f6f7ed'), cup, 0, 2.34, 18.48, 0.94)
  drum(root, coat('#102613', 'satin', 0.9, 0.005), cup, 0, -42, 18.9, 1)
  // Individual blades of rough, with a handful of tiny clover flowers.
  const blades = [0x88cc34, 0x68a31a, 0x347927, 0xb7d935].map((c) =>
    multi(root, new T.ConeGeometry(1, 1, 5), coat(c, 'velvet'), 650)
  )
  for (let i = 0; i < 1240; i++) {
    const s = rng() > 0.5 ? 1 : -1,
      r = 36 + rng() * 7.45
    let x = rng() * 412 - 206,
      y = s * r
    if (i % 4 === 0) {
      const a = (rng() - 0.5) * PI
      x = s * (206 + cos(a) * r)
      y = sin(a) * r
    }
    if ((y > 0 && abs(x + 118) < 35) || (y < 0 && abs(x - 119) < 35)) continue
    blades[i % 4].put(
      x,
      y,
      3.52,
      0.55 + rng() * 0.91,
      0,
      rng() * TAU,
      0.42 + rng() * 0.69,
      3.41 + 4.5 * rng(),
      0.66
    )
  }
  for (const b of blades) b.flush()
  const petal = multi(root, new T.SphereGeometry(1, 10, 8), coat('#fffdea'), 100)
  const pollen = multi(root, new T.SphereGeometry(1, 10, 8), coat('#ffb723'), 20)
  for (const [x, y] of [
    [-201, -33],
    [-212, -37],
    [-79, -34],
    [-71, -38],
    [-53, 37],
    [59, 36],
    [69, 32],
    [77, 39],
    [151, 31],
    [170, -36],
    [177, -33],
    [232, -22],
    [-13, -34]
  ]) {
    const f = 0.58 + rng() * 0.57
    for (let j = 0; j < 6; j++) {
      const a = (TAU * j) / 6
      petal.put(x + 1.81 * f * cos(a), y + 1.81 * f * sin(a), 6.49, 0, 0.26, a, 1.57 * f, 0.89 * f, 0.81 * f)
    }
    pollen.put(x, y, 7.03, 0, 0, 0, 1.38 * f, 1.38 * f, 1.21 * f)
  }
  petal.flush()
  pollen.flush()
  const pin = group(root, cup, 0, 2.5)
  const ivory = coat('#fffbdd'),
    scarlet = coat('#f12826', 'satin', 0.49, 0.18)
  for (let i = 0; i < 8; i++)
    rod(pin, i % 2 ? ivory : scarlet, [0, 6 * i, 4.2 * i], [0, (i + 1) * 6, 4.2 * (i + 1)], 1.46)
  ball(pin, coat('#ffc737', 'metal'), 0, 48, 33.6, 2.48)
  const flag = custom(
    state,
    `
  void main(){
   vec2 q=vLocal.xy+vec2(14.,9.);
   float check=mod(floor(q.x/7.)+floor(q.y/6.),2.);
   vec3 c=mix(vec3(.984,.125,.116),vec3(1.,.986,.889),check);
   c*=.93+.092*sin(q.x*.353+uTime*4.)+.06*normalize(vNormal).x;
   c+=fabric(q);
   gl_FragColor=vec4(c,1.);
  }`,
    vertexHead +
      `
   void main(){
    vec3 pos=position,n=normal;
    float f=(14.-pos.x)/28.;
    pos.y+=f*2.*sin(f*6.+4.*uTime)-2.*f;
    pos.z+=pos.y*.7+f*3.86*cos(f*8.+4.*uTime);
   ` +
      vertexEnd,
    { side: T.DoubleSide }
  )
  mesh(pin, new T.PlaneGeometry(28, 18, 26, 8), flag, -14, 37.5, 26.6)
  const dimples = custom(
    state,
    `
  void main(){
   vec3 l=normalize(vLocal),n=normalize(vNormal);
   float row=acos(clamp(l.y,-1.,1.))*17./3.141593;
   float j=floor(row+.5);
   float slots=max(1.,floor(34.*sin(j*3.141593/17.)+.5));
   float x=fract(atan(l.x,l.z)*slots/6.283185+.5*mod(j,2.)+.5)-.5;
   vec2 cell=vec2(x,row-j);
   float d=length(cell);
   float dim=1.-smoothstep(.31,.484,d);
   vec3 v=normalize(cameraPosition-vWorld);
   vec3 c=rubber(vec3(.968,.979,1.),n,v,.13,.19);
   c+=dim*(.31*(cell.y-.6*cell.x)-.109);
   c+=.054*gaussian(d-.435,.05);
   c*=mix(vec3(.26,.281,.33),vec3(1.),smoothstep(-13.,4.,vWorld.z));
   gl_FragColor=vec4(c,1.);
  }`
  )
  const golfBall = ball(root, dimples, 0, 0, 16.3, 14.1, 14.1, 14.1, 64)
  const club = putter(root),
    shine = gleams(root)
  const shaftShadow = softPatch(root, '#112506', 0.31)
  return ({ p, tilt, grab, hover, reduce, endTime, burst, time }) => {
    const swing = clip(p / 0.46),
      flight = clip((p - 0.46) / 0.54)
    const drop = clip(endTime / 0.25)
    const bx = 206 * flight * (1.34 - 0.34 * flight)
    const by = 3.58 * sin(flight * PI)
    const hit = sin(PI * swing)
    const x = -179 + 163 * swing - 9 * hit + 154 * flight
    const y = (-4 - tilt * 2.6) * (1 - swing) - 6.3 * sin(PI * flight)
    const lift = reduce ? 0 : hover * 1.6 + grab + 9.2 * flight * flight
    club.position.set(x, y, 10.7 + lift)
    club.rotation.set(0.052 + 0.08 * flight, 0.11 * hit - 0.16 * flight, 0.164 * (1 - swing) - 0.084 * flight)
    shaftShadow(x - 24, y + 17, 2.43, 40, 9)
    golfBall.position.set(bx, by, 16.3 - 42 * drop * drop)
    golfBall.scale.setScalar(14.1 * (1 - 0.33 * drop * drop))
    golfBall.rotation.y = bx / 14.1
    state.uPose.value.set(bx, by, x, y)
    const pull = smooth(0.68, 0.93, p)
    pin.position.set(cup + 11.5 * pull, 15.2 * pull, 2.5)
    pin.scale.y = 1 - 0.131 * pull
    pin.rotation.z = -0.106 - 0.036 * hover - 0.065 * pull + (reduce ? 0 : 0.15 * sin(drop * PI))
    shine(cup, 0, reduce ? -1 : burst - 0.11, 42, 38)
  }
}

export { putting }
