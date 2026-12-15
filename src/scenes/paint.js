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
  randomSource,
  loft,
  drum,
  torus,
  revolve,
  multi,
  T,
  TAU,
  vertexHead,
  vertexEnd,
  PI,
  sin,
  cos,
  abs,
  min,
  max,
  pow,
  exp
} from '../graphics.js'
// The nap and the paint share one palette. The six wet bands line up
// even as the textile on the cylinder turns through a full revolution.
function paint(root, state) {
  const rng = randomSource(41)
  const swatches = ['#ff506f', '#ff9235', '#ffd541', '#55d993', '#40c9f8', '#9572f2']
  const pigments = swatches.map((hex) => coat(hex, 'satin', 0.19, 0.47))
  const colors = `
   vec3 rainbow(float y){
     vec3 hue=vec3(1.,.254,.39);
     hue=mix(hue,vec3(1.,.544,.139),smoothstep(-20.9,-19.35,-y));
     hue=mix(hue,vec3(1.,.855,.195),smoothstep(-10.7,-9.41,-y));
     hue=mix(hue,vec3(.317,.839,.515),smoothstep(-.73,.63,-y));
     hue=mix(hue,vec3(.159,.738,.982),smoothstep(9.43,10.76,-y));
     return mix(hue,vec3(.594,.391,.967),smoothstep(19.25,20.91,-y));
   }
   float shade(vec2 p){
     vec2 q=p-vec2(uX+uPose.y+2.7,-3.3+uPose.w);
     float roller=boxDistance(q,vec2(14.5,29.4),5.);
     float grip=boxDistance(q-vec2(-47.,0.),vec2(16.5,7.7),5.);
     return 1.-.41*gaussian(max(0.,roller),6.6)-.27*gaussian(max(0.,grip),5.2)
       -.20*oval(q+vec2(24.,-16.),vec2(4.,20.))-.16*oval(q+vec2(11.,-32.),vec2(14.,3.));
   }
 `
  const linen = custom(
    state,
    colors +
      `
 void main(){
   vec2 p=vWorld.xy;
   float gap=44.-pill(p,206.);
   vec3 n=normalize(vNormal);
   float weft=fabric(p)*.61+.022*sin(p.x*3.35+sin(p.y*3.5))*cos(p.y*3.5);
   vec3 c=vec3(.985,.947,.855)+weft+.028*(valueNoise(p*.21)-.5);
   c*=.93+.064*n.z+.11*n.y-.08*gaussian(gap-4.1,1.1)-.2*gaussian(gap,.84);
   c+=.079*gaussian(gap-5.2,.72);
   c=mix(c,vec3(.235,.176,.261),title(p,false)*.98*(1.-smoothstep(23.,76.,uPose.x)));
   gl_FragColor=vec4(c*shade(p),1.);
 }`
  )
  mesh(
    root,
    rail([
      [40, -6],
      [43, -4],
      [44, -1],
      [43.86, 0.8],
      [43.12, 2.4],
      [41.81, 3.54],
      [40.6, 3.85],
      [38.8, 4.01],
      [37.22, 4]
    ]),
    linen
  )
  mesh(root, plate(39), linen, 0, 0, 4)
  // The border is built from long roller fibres and rounded runs of paint.
  const strokes = `
  float drip(float x){
    return 7.24*gaussian(x+137.,3.55)+4.8*gaussian(x+126.,2.55)
      +6.7*gaussian(x-43.,3.4)+7.84*gaussian(x-132.,3.2)
      +4.1*gaussian(x-142.,1.72)+5.7*gaussian(x+63.,2.82);
  }
  float widthAt(float x){
    return 30.1+.63*sin(x*.11)+.41*sin(x*.37)+.19*cos(x*1.78);
  }
  float lineAt(float x){
    return .94*sin(x*.041)+.9*cos(x*.021);
  }
 `
  const coatVertex =
    vertexHead +
    strokes +
    `
   uniform vec4 uPose;
   void main(){
     vec3 pos=position,n=normal;
     float y=pos.y-lineAt(pos.x);
     float edge=widthAt(pos.x)-abs(y)+(y<0.?drip(pos.x):0.);
     pos.z+=.81*gaussian(edge-1.42,2.13)+1.4*gaussian(pos.x-uPose.x+2.5,3.82);
     pos.z-=.65*gaussian(pos.x-uX-uPose.y,6.);
     n=normalize(vec3(.74*sin((pos.x-uPose.x+2.5)*.51)*gaussian(pos.x-uPose.x+2.5,3.9),
       -.67*sign(y)*gaussian(edge-3.,1.4),1.));
   ` +
    vertexEnd
  const lacquer = custom(
    state,
    colors +
      strokes +
      `
   void main(){
    vec2 p=vLocal.xy;
    float jitter=valueNoise(p*vec2(.1,2.4));
    float tooth=.4*valueNoise(p*2.7)+.4*valueNoise(p*.61);
    float y=p.y-lineAt(p.x);
    float edge=widthAt(p.x)-abs(y)+(y<0.?drip(p.x):0.)+.82*tooth;
    float front=uPose.x-p.x;
    float feather=1.-smoothstep(-184.,-160.,uPose.x);
    float start=p.x+191.-.28*max(0.,abs(y)-23.)-3.1*jitter-.61*sin(y*1.7)+.63*tooth;
    float end=front+1.6*(jitter-.5)+.6*tooth-.0035*y*y*feather;
    float gap=min(38.1-pill(p,206.),min(edge,min(end,start)));
    if(gap<0.) discard;
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    float ridges=valueNoise(vec2(p.x*.057,y*1.38));
    vec3 c=rainbow(y+.47*sin(p.x*.12+y*.41)+.78*(ridges-.5));
    float dark=.076*gaussian(gap-1.1,1.62)+.19*gaussian(gap,.71);
    float shine=.38*gaussian(gap-1.48,.46)*(.64+.36*sin(p.x*.31));
    c=c*(1.-dark)+shine;
    c+= .081*(jitter-.5)+.084*(ridges-.5)+.023*fabric(p);
    c+=.12*gaussian(mod(y+.27*sin(p.x*.074),10.)-1.65,.92)*(.59+.39*sin(p.x*.103+y));
    c+=.07*gaussian(front-8.,16.)+.18*softbox(reflect(-v,n),.143);
    float reveal=smoothstep(42.,104.,uPose.x);
    c=mix(c,vec3(1.,.967,.935),title(p+vec2(0.,.96),true)*.66*reveal);
    c=mix(c,vec3(.169,.117,.235),title(p,true)*reveal);
    gl_FragColor=vec4(c*shade(p),1.);
   }`,
    coatVertex
  )
  mesh(root, new T.PlaneGeometry(494, 82, 272, 48), lacquer, 0, 0, 5.08)
  // A chrome cranked arm, rubber grip, end collars, and a turning flocked sleeve.
  const frame = group(root)
  const chrome = coat('#d7dce5', 'metal', 0.56)
  const brass = coat('#ffce63', 'metal', 0.39)
  const blue = coat('#226e85', 'satin', 0.38, 0.22)
  const trim = coat('#124152', 'satin', 0.37, 0.17)
  const ivory = coat('#fff4d3', 'satin', 0.36, 0.2)
  const arm = group(frame)
  tube(
    arm,
    chrome,
    [
      [0, 0, 0],
      [0, 31, 0],
      [-0.34, 34, 0],
      [-2.65, 35.9, 0],
      [-19.42, 35.9, 0],
      [-22.4, 34.4, 0],
      [-23.35, 30, 0.8],
      [-23.35, 5, 2],
      [-24.26, 1.86, 2],
      [-27.22, 0, 2],
      [-37, 0, 2]
    ],
    2.04,
    68
  )
  const grip = group(arm, -32, 0, 2)
  grip.rotation.y = PI / 2
  mesh(
    grip,
    revolve([
      [0, 1.24],
      [5.32, 1.13],
      [7.46, 0.63],
      [8, 0],
      [8.26, -1],
      [7.92, -2.61],
      [6.8, -3.28],
      [6.35, -6.76],
      [7.56, -14.5],
      [8.15, -20.4],
      [7.97, -24.3],
      [6.98, -27.1],
      [5.2, -28.43],
      [2.5, -29.07],
      [0, -29.2]
    ]),
    blue
  )
  torus(grip, trim, 0, 0, -4.58, 6.6, 0.68)
  drum(grip, brass, 0, 0, 1.84, 5.35, 2.4)
  torus(grip, chrome, 0, 0, 3.03, 4.55, 0.56)
  for (let i = 0; i < 3; i++) torus(grip, trim, 0, 0, -8.7 - i * 2.64, 6.81 + 0.16 * i, 0.44)
  const stud = group(arm, -53, 0.1, 10.1)
  drum(stud, trim, 0, 0, -0.34, 3.38, 0.94)
  torus(stud, brass, 0, 0, 0.03, 2.99, 0.53)
  drum(stud, ivory, 0, 0, 0.17, 2.25, 0.84)
  const nap = group(frame)
  const cloth = custom(
    state,
    colors +
      `
  void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    vec3 p=vLocal;
    vec2 t=vec2(atan(p.z,p.x)*15.,p.y);
    float fuzz=valueNoise(t*1.6)-.5;
    float grain=rnd(floor(t*3.1))-.5;
    float fibres=.096*grain+.177*fuzz+.043*cos(t.x*.5+t.y*.13);
    vec3 base=rainbow(t.y+.52*sin(.32*t.x+t.y)+1.28*fuzz);
    vec3 c=rubber(base,n,v,.137,.24);
    c+=fibres+.07*pow(1.-sat(dot(n,v)),2.);
    c*=1.-.19*gaussian(abs(t.y)-30.,1.46);
    c+=.133*gaussian(n.x+.42,.29);
    gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(
    nap,
    loft(90, 84, (t, a) => {
      const y = 61 * t - 30.5
      const radius = 15.04 - max(0, abs(y) - 28.4) ** 2 * 0.56 + 0.157 * (rng() - 0.5)
      return [cos(a) * radius, y, sin(a) * radius]
    }),
    cloth
  )
  for (const s of [-1, 1]) {
    const cap = group(nap, 0, 30.23 * s, 0)
    cap.rotation.x = (-s * PI) / 2
    drum(cap, ivory, 0, 0, 0, 12.88, 1.47)
    torus(cap, ivory, 0, 0, 0.74, 11.44, 0.95)
    drum(cap, trim, 0, 0, 0.84, 7.49, 1.28)
    drum(cap, chrome, 0, 0, 1.44, 4.13, 1.61)
  }
  // Deliberate drops on the unpainted canvas flatten as the roller reaches them.
  const drops = []
  const daub = (x, y, r, k) => {
    const base = group(root, x, y, 4.22)
    if (r > 5) {
      const paintShape = loft(
        17,
        92,
        (u, a) => {
          const t = (u * PI) / 2
          let radius = r * (0.941 + 0.081 * cos(a * 3 + k) + 0.061 * sin(a * 7 + k))
          for (let j = 0; j < 7; j++) {
            const angle = (j * TAU) / 7 + k + 0.216 * sin(j * 3.6 + k)
            const s = 1 - cos(a - angle)
            radius +=
              r *
              (0.06 + 0.62 * (0.5 + 0.5 * cos(j * 11.91 + k * 7))) *
              exp(-s * (45 + 27 * sin(k + j * 7.9))) *
              pow(1 - u, 1.58)
          }
          return [radius * cos(t) * cos(a), radius * 0.914 * cos(t) * sin(a), 0.34 * r * sin(t)]
        },
        true
      )
      mesh(base, paintShape, pigments[k])
    } else ball(base, pigments[k], 0, 0, 0, r, r * 0.91, r * 0.53, 20)
    drops.push({ x, base })
  }
  for (const [x, y, r, k] of [
    [195, 12, 10.63, 0],
    [174, -5, 7.8, 2],
    [210, -10, 9.3, 4],
    [166, 14, 2.4, 0],
    [182, 21, 3.1, 0],
    [187, -14, 2.36, 2],
    [198, -22, 2.4, 4],
    [220, 4, 3.2, 4],
    [155, -9, 1.62, 2],
    [176, -17, 1.63, 2],
    [214, 20, 1.72, 0]
  ]) {
    daub(x, y, r, k)
    if (r > 5) {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 + x,
          rr = 0.56 + rng() * 1.23
        daub(x + cos(a) * r * 1.66, y + sin(a) * r * 1.52, rr, k)
      }
    }
  }
  const flecks = pigments.map((m, i) =>
    multi(root, new T.SphereGeometry(1, 13, 9), coat(swatches[i], 'satin', 0.24, 0.27), 40)
  )
  const ink = []
  let prior = -247
  return ({ x, p, peak, grab, hover, speed, tilt, time, burst, reduce, returning, dt }) => {
    const offset = (u) => 12 + 7 * smooth(0, 0.18, u) - 7 * smooth(0.8, 1, u)
    const dx = offset(p)
    const head = -195 + 390 * peak + offset(peak)
    const front = head - 3 * (1 - smooth(0, 0.055, peak)) + 9 * smooth(0.91, 1, peak)
    const wave = 0.94 * sin((x + dx) * 0.041) + 0.9 * cos((x + dx) * 0.021)
    const angle = -0.038 + 0.051 * grab + 0.069 * tilt
    state.uPose.value.set(front, dx, angle, wave)
    const flourish = burst >= 0 && burst < 0.55 && !reduce ? sin((PI * burst) / 0.55) ** 2 : 0
    frame.position.set((x + dx) * 0.987, wave - 2.6, 21.2 + hover * 1.5 - 1.17 * grab + flourish * 7)
    frame.rotation.set(0.122 + 0.086 * tilt - 0.055 * grab, -0.08 * speed, angle)
    arm.rotation.y = 0.035 + 0.16 * hover + 0.107 * speed + 0.24 * flourish
    nap.rotation.y = (x + dx + 183) / 14.9
    for (const drop of drops) {
      const u = smooth(drop.x - 11, drop.x + 4, front)
      drop.base.visible = u < 0.997
      drop.base.scale.set(1 + 0.22 * u, 1 + 0.21 * u, max(0.001, 1 - u))
    }
    if (!reduce && !returning && front > prior + 0.1 && prior > -181) {
      for (let i = 0; i < min(10, Math.ceil((front - prior) * 0.19)); i++) {
        const k = Math.floor(rng() * 6)
        ink.push({
          x: front,
          y: 24.8 - 10 * k,
          kind: k,
          t: 0,
          vx: -42 - 108 * rng(),
          vy: (k < 3 ? 1 : -1) * rng() * 62,
          r: 0.46 + 1.61 * rng()
        })
      }
    }
    prior = front
    for (let j = ink.length - 1; j >= 0; j--) {
      const f = ink[j],
        t = (f.t += dt * 2.64)
      if (t >= 1) {
        ink.splice(j, 1)
        continue
      }
      const r = f.r * (1 - t * t)
      flecks[f.kind].put(
        f.x + f.vx * t * 0.46,
        f.y + f.vy * t * 0.35,
        7 + 34 * sin(PI * t),
        0,
        t * 3,
        t * 2,
        r * 1.52,
        r,
        r
      )
    }
    for (const bucket of flecks) bucket.flush()
  }
}

export { paint }
