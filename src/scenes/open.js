import {
  smooth,
  group,
  mesh,
  ball,
  box,
  bevel,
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
  mix,
  xyz,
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
  hypot
} from '../graphics.js'
// Stamped ring with a rolled edge on both apertures. The small saddle under
// the rivet rides the core of the metal coil as the ring lifts.
function ringPull(root, state) {
  const hinge = group(root)
  const key = group(hinge, 0, 0, 2)
  const nickel = coat('#edf1f1', 'metal', 0.34)
  const satin = coat('#a4a8ae', 'metal', 0.58)
  const die = custom(
    state,
    `
  void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    vec2 p=vLocal.xy;
    float grain=(rnd(floor(p*vec2(1.7,4.)))-.5)*.084;
    vec3 c=brushed(vec3(.943,.938,.91),n,v,.45,grain);
    float band=.822+.21*cos(.104*p.x+.128*p.y+uP*5.)+.087*sin(.24*p.y-.05*p.x);
    c=mix(c,vec3(.959,.945,.921)*(band+grain),.8*smoothstep(.86,.995,n.z));
    c*=1.-.26*oval(p-vec2(.1,-2.),vec2(6.6,6.6));
    gl_FragColor=vec4(c,1.);
  }`
  )
  const shape = new T.Shape()
  shape.moveTo(-34, 0)
  shape.bezierCurveTo(-34, -12, -29, -17, -18, -17)
  shape.bezierCurveTo(-7, -17, -4, -14, 7, -14)
  shape.bezierCurveTo(16, -14, 20, -11, 20, -4)
  shape.lineTo(20, 4)
  shape.bezierCurveTo(20, 11, 16, 14, 7, 14)
  shape.bezierCurveTo(-4, 14, -7, 17, -18, 17)
  shape.bezierCurveTo(-29, 17, -34, 12, -34, 0)
  shape.closePath()
  const thumb = new T.Path()
  thumb.absellipse(-18.26, 0, 11.86, 12.83, 0, TAU, true)
  shape.holes.push(thumb)
  const slot = new T.Path()
  slot.moveTo(2, -10.65)
  slot.bezierCurveTo(-1, -10.3, -1, -8.7, 1, -7)
  slot.bezierCurveTo(6.9, -4.8, 6.9, 4.8, 1, 7)
  slot.bezierCurveTo(-1, 8.7, -1, 10.3, 2, 10.65)
  slot.lineTo(10, 10.65)
  slot.bezierCurveTo(15, 10.65, 16.3, 9, 16.3, 5.6)
  slot.lineTo(16.3, -5.6)
  slot.bezierCurveTo(16.3, -9, 15, -10.65, 10, -10.65)
  slot.closePath()
  shape.holes.push(slot)
  bevel(key, satin, shape, 1.3, 1.54, 0, 0, -1.84)
  bevel(key, die, shape, 1.25, 1.36, 0, 0, -0.57)
  const ridge = (path, r, h, m) => {
    const points = path.getSpacedPoints(86).map((p) => xyz(p.x, p.y, h))
    mesh(key, new T.TubeGeometry(new T.CatmullRomCurve3(points.slice(0, -1), true), 138, r, 9, true), m)
  }
  ridge(shape, 0.55, 1.78, nickel)
  ridge(thumb, 0.91, 1.86, nickel)
  ridge(slot, 0.45, 1.72, nickel)
  drum(key, satin, -0.93, 0, 1.53, 5.24, 0.98)
  torus(key, nickel, -0.93, 0, 2.1, 4.91, 0.54)
  ball(key, nickel, -0.93, 0, 2.48, 4.17, 4.17, 1.66)
  torus(key, satin, -0.93, 0, 3.8, 2.45, 0.165)
  return { hinge, key }
}

function soda(root, state) {
  const steel = coat('#d5d4cb', 'metal', 0.47)
  const rim = custom(
    state,
    `
  void main(){
   vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
   float phi=atan(n.y,n.x)+.009*vWorld.x;
   float lines=.078*(rnd(floor(vWorld.xy*vec2(.72,4.2)))-.5);
   vec3 c=brushed(vec3(.896,.91,.929),n,v,.46,lines);
   c=mix(c,vec3(.86,.854,.843)+.16*cos(phi*3.1)+lines,.33);
   c+=.16*gaussian(n.z-1.,.026);
   c*=1.-.39*gaussian(pill(vWorld.xy,206.)-38.2,1.15);
   gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(
    root,
    rail([
      [41, -6],
      [43, -4],
      [44, -1],
      [44, 4],
      [43.86, 6],
      [43.6, 7.1],
      [42.85, 7.82],
      [42.15, 8.1],
      [41.45, 7.96],
      [40.46, 7.4],
      [40.09, 6.5],
      [39.86, 5],
      [39.5, 4.5],
      [38.86, 4.12],
      [38.14, 4.2],
      [37.6, 4.72],
      [37.2, 5.65],
      [36.7, 6.07],
      [36.19, 5.98],
      [35.77, 5.4],
      [35.51, 4.2],
      [35.33, 0.1],
      [35, -3]
    ]),
    rim
  )
  const ring = ringPull(root, state)
  const sodaLiquid = custom(
    state,
    `
  void main(){
   vec2 p=vWorld.xy;
   float temp=uTime*.74;
   float wall=36.-pill(p,206.);
   float rolling=uPose.x-p.x;
   float swirl=.54*sin((rolling+p.y)*.14-temp*5.7)+.42*sin((p.x-p.y)*.12+temp*2.7);
   vec2 q=p+vec2(swirl,-swirl)*abs(uSpeed)*4.;
   float syrup=valueNoise(q*.044+temp*.6)+.45*valueNoise(q*.14-temp*1.6);
   vec3 juice=mix(vec3(.886,.205,.013),vec3(1.,.665,.008),sat(.42-.013*p.y+.4*(syrup-.71)));
   juice+=.18*gaussian(wall-5.,2.8);
   juice*=1.-.46*gaussian(wall,4.8)-.59*gaussian(rolling,21.);
   juice+=.17*gaussian(wall-2.6,.59);
   juice=mix(juice,vec3(.693,.18,.04),title(q+vec2(0.,2.),true)*.66);
   juice=mix(juice,vec3(1.,.967,.75),title(q,true));
   gl_FragColor=vec4(juice,1.);
  }`
  )
  mesh(root, plate(36.8), sodaLiquid, 0, 0, 0)
  const liquidDrop = custom(
    state,
    `
   void main(){
     vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
     float t=dot(n,v);
     vec3 c=mix(vec3(.896,.174,.0),vec3(1.,.777,.124),.45-.43*n.y);
     c+=.36*gaussian(t-.28,.14);
     c+=spot(n,vec3(-.25,.48,.87),.024)*1.5;
     c+=.39*spot(n,vec3(.53,-.57,.685),.061);
     gl_FragColor=vec4(c,.56+.42*(1.-t)+.48*max(0.,n.y));
   }`,
    baseVertex,
    { transparent: true, depthWrite: false }
  )
  const fizz = multi(root, new T.SphereGeometry(1, 14, 10), liquidDrop, 255)
  const rng = randomSource(690)
  const beads = Array.from({ length: 235 }, (_, i) => {
    const x = rng() * 447 - 224
    const y = (rng() > 0.5 ? 1 : -1) * (i % 3 === 0 ? 16 + rng() * 14 : 25 + rng() * 8)
    return [x, y, 0.6 + pow(rng(), 2.9) * 3.9, rng(), rng()]
  })
  // The original x coordinate measures the amount of aluminum fed around
  // the roll. Integrating the shrinking radius keeps print attached to it.
  const lidVertex =
    vertexHead +
    `
  uniform vec4 uPose;
  varying float spin;
  void main(){
    vec3 pos=position,n=normal;
    float lengthFed=max(0.,uPose.x-position.x);
    float radius=uPose.z;
    float r=sqrt(max(4.,radius*radius-.62*lengthFed));
    float a=lengthFed*2./(r+radius);
    spin=a;
    if(lengthFed>0.){
      pos.x=uPose.x-r*sin(a);
      pos.z+=radius-r*cos(a);
      n=vec3(sin(a),0.,cos(a));
    }
  ` +
    vertexEnd
  const lid = custom(
    state,
    `
   varying float spin;
   float droplet(vec2 p,float seed){
     vec2 id=floor(p);
     vec2 q=fract(p)-.2-.6*vec2(rnd(id),rnd(id+45.));
     float size=.046+.13*pow(rnd(id+17.),2.8);
     float d=length(q)/size;
     float speck=gaussian(length(q/size+vec2(.26,-.43)),.27);
     return step(.54,rnd(id+seed))*(speck*.71+.31*gaussian(d-.87,.16)-.29*gaussian(d-.59,.33));
   }
   void main(){
     vec2 p=vLocal.xy;
     vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
     float gap=35.48-pill(p,206.);
     if(gap<0.)discard;
     float brush=.064*(rnd(floor(p*vec2(.36,4.7)))-.5);
     float bright=.078*sin(.037*p.x+p.y*.02)+.047*cos(.074*p.x+.024*p.y);
     vec3 orange=mix(vec3(.876,.186,.018),vec3(1.,.582,.051),sat(.48+.014*p.y+bright));
     float strip=.23*gaussian(p.y-23.,6.)+.088*gaussian(p.y+15.,7.)-.14*gaussian(p.y+29.,5.);
     vec3 c=orange*(.93+.08*n.z+.14*n.x)+strip*vec3(1.,.64,.52)+brush;
     c+=.106*softbox(reflect(-v,n),.096);
     c+=.081*gaussian(p.y-17.+.082*p.x,11.);
     // Printed citrus medallion and a pair of leaves under the clear coat.
     vec2 q=p-vec2(191.,-3.);
     float d=length(q);
     float a=atan(q.y,q.x);
     float width=abs(sin(a*4.+.55));
     float pulp=smoothstep(.08,.33,width)*smoothstep(2.,4.,d)*(1.-smoothstep(15.,17.,d));
     float seal=(1.-smoothstep(20.,20.58,d))*(1.-pulp);
     vec2 leaf=q-vec2(12.,21.);
     vec2 leaf2=q-vec2(-3.,24.);
     seal+=smoothstep(.31,.44,oval(vec2(.81*leaf.x+.54*leaf.y,-.54*leaf.x+.81*leaf.y),vec2(10.3,3.97)));
     seal+=smoothstep(.36,.48,oval(vec2(.85*leaf2.x-.54*leaf2.y,.54*leaf2.x+.85*leaf2.y),vec2(5.5,3.32)));
     c=mix(c,vec3(1.,.942,.746)+brush,sat(seal));
     float dew=droplet(p/18.,2.)+.54*droplet(p/9.3+2.,7.);
     c+=dew*(.86-.65*oval(p,vec2(108.,24.)));
     float stamped=boxDistance(p+vec2(204.,0.),vec2(32.,22.),19.);
     c*=1.-.24*gaussian(stamped,1.42);
     c+=.19*gaussian(stamped-1.6,.97);
     c*=1.-.49*gaussian(gap,.98);
     c+=.18*gaussian(gap-1.33,.65);
     c=mix(c,vec3(.674,.176,.0),title(p+vec2(.19,1.44),false)*.76);
     c=mix(c,vec3(1.,.962,.839)+brush,title(p,false));
     float roll=uPose.x-vWorld.x;
     float ao=oval(vec2(p.x-uPose.y+8.,p.y+4.),vec2(26.,15.));
     c*=1.-.51*ao-.46*gaussian(roll,19.)-.24*oval(vec2(p.x-uPose.y+1.,p.y+3.),vec2(19.,12.));
     if(!gl_FrontFacing){
        c=brushed(vec3(.913,.896,.839),-n,v,.48,brush);
        c+=.23*vec3(1.,.42,.07)*(-n.x);
        c*=1.-.53*gaussian(p.y,13.)*gaussian(vWorld.x-uPose.x,12.);
     }
     gl_FragColor=vec4(c,1.);
   }`,
    lidVertex,
    { side: T.DoubleSide }
  )
  mesh(root, new T.PlaneGeometry(484, 71.8, 640, 8), lid, 0, 0, 5.81)
  const sodaRings = []
  for (const [x, y, r] of [
    [-194, 1, 22.5],
    [-147, -15, 14.4],
    [113, 18, 11],
    [151, -3, 20]
  ]) {
    const slice = group(root, x, y, 1.24)
    const fruit = custom(
      state,
      `
    void main(){
      vec2 p=vLocal.xy;float a=atan(p.y,p.x);
      float rr=length(p);
      float pulp=smoothstep(.04,.21,abs(sin(4.5*a)))*smoothstep(.078,.181,rr)*(1.-smoothstep(.78,.85,rr));
      vec3 c=mix(vec3(1.,.877,.507),vec3(1.,.527,.043),pulp);
      c+=.098*valueNoise(vec2(a*66.,rr*8.6))+.073*(rnd(p*35.)-.5);
      c*=1.-.2*gaussian(rr-1.,.04);
      gl_FragColor=vec4(c,1.);
    }`
    )
    mesh(slice, new T.CircleGeometry(1, 60), fruit, 0, 0, 0.03)
    torus(slice, coat('#f6890d', 'satin', 0.61, 0.14), 0, 0, 0, 0.936, 0.072)
    sodaRings.push({ slice, x, y, r })
  }
  const axle = group(root)
  box(axle, steel, 0, 0, 0, 12, 16, 4.1, 2.03)
  const mist = Array.from({ length: 18 }, () => [rng(), rng(), rng()])
  return ({ x, p, grab, hover, speed, time, tilt, finish, burst, reduce }) => {
    const unwind = smooth(0, 0.15, p)
    const front = -243 + 38 * unwind + p * 390 + 14 * smooth(0.87, 1, p)
    const radius = sqrt(18 + 0.62 * (front + 243))
    const shift = mix(x + 6, front - 2, unwind)
    const lift = grab * 0.54 + hover * 0.18 + 0.13 * finish
    const z = 8.6 + unwind * (radius * 2.08 + 3)
    state.uPose.value.set(front, shift, radius, 0)
    ring.hinge.position.set(shift * (1 - z / 1550), -z * 0.09 + tilt * 3, z)
    ring.key.rotation.set(0.094 * tilt, lift - 0.24 * speed, -0.13 + 0.16 * unwind + 0.083 * tilt, 'ZYX')
    axle.position.set(front, -0.5, z - 2.08)
    axle.visible = unwind > 0.21
    for (const { slice, x: sx, y, r } of sodaRings) {
      const u = smooth(sx - r - 9, sx + r + 19, front)
      slice.visible = u > 0
      slice.position.set(sx + 6 * (1 - u), y + cos(time * 2.3 + sx) * speed * 6, 1.46)
      slice.scale.setScalar(r * (0.7 + u * 0.3))
      slice.rotation.z = (u - 1) * 1.5 + sx + speed * 0.33
    }
    for (const [bx, by, r, a, b] of beads) {
      const u = (time * (0.48 + b * 0.51) + a) % 1
      if (front < bx + 6) continue
      const y = by + sin(u * 6.28 + a) * 1.64
      const dist = 36 - hypot(max(0, abs(bx) - 206), y)
      const s = min(dist, r * (0.71 + 0.28 * sin(TAU * u))) * smooth(4, 23, front - bx)
      if (s > 0) fizz.put(bx, y, 3.63, 0, 0, 0, s)
    }
    if (!reduce && p > 0.03 && p < 1)
      for (const [a, b, c] of mist) {
        const u = (time * 2 + a) % 1,
          v = min(1, abs(speed) * 3)
        fizz.put(
          front - radius - 3 - 54 * u * c,
          (b - 0.5) * (39 + 57 * u),
          6 + 54 * sin(PI * u),
          0,
          0,
          0,
          (1 + c * 2.1) * sin(PI * u) * v
        )
      }
    fizz.flush()
  }
}

export { soda }
