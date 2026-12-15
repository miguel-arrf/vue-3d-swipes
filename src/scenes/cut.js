import {
  smooth,
  group,
  mesh,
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
  RoundedBoxGeometry,
  TAU,
  mix,
  vertexHead,
  vertexEnd,
  baseVertex,
  PI,
  sin,
  cos,
  min
} from '../graphics.js'
// Both halves are complete tools. They pivot on the same brass pin.
// The loops sit on the opposite side of the pin from their own blades.
function shears(root, state) {
  const scissors = group(root)
  const brass = coat('#ffd372', 'metal', 0.34)
  const dark = coat('#752447', 'satin', 0.53, 0.1)
  const pink = custom(
    state,
    `
 void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   float d=length((vLocal.xy+vec2(3.35,0.))*vec2(.824,1.));
   N=normalize(N+vec3(normalize(vLocal.xy+vec2(3.38,.01))*.26*clamp((d-10.65)/2.75,-1.,1.),0.));
   vec3 c=rubber(vec3(.962,.145,.339),N,V,.48,.088);
   c+=.143*gaussian(d-11.36,1.34)*smoothstep(-2.,8.,vLocal.y);
   c*=1.-.26*gaussian(d-7.45,1.5);
   gl_FragColor=vec4(c,1.);
 }`
  )
  const edge = coat('#fb7894', 'satin', 0.37, 0.32)
  const steel = custom(
    state,
    `
 void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   float grain=.041*(rnd(floor(vLocal.xy*vec2(.4,4.)))-.5);
   vec3 c=brushed(vec3(.91,.934,.957),N,V,.35,grain);
   float glint=.72+.25*cos(vLocal.x*.23-uP*6.28+.13*vLocal.y)+.11*sin(vLocal.x*.75+.1*vLocal.y);
   c=mix(c,vec3(.88,.9,.946)*glint+grain,.65*smoothstep(.92,.99,N.z));
   c*=1.-.33*oval(vLocal.xy,vec2(8.,8.));
   gl_FragColor=vec4(c,1.);
 }`
  )
  const parts = []
  for (const s of [-1, 1]) {
    const half = group(scissors, 0, 0, s * 1.86)
    const blade = new T.Shape()
    blade.moveTo(-15.6, 2.4 * s)
    blade.bezierCurveTo(-15, 2.1 * s, -9, 4.4 * s, -5, 4.6 * s)
    blade.lineTo(11, 5.4 * s)
    blade.bezierCurveTo(23, 5.5 * s, 37, 2.7 * s, 46.6, 0.37 * s)
    blade.quadraticCurveTo(48, -0.55 * s, 46.4, -1.06 * s)
    blade.lineTo(8.7, -1.33 * s)
    blade.bezierCurveTo(3, -1.4 * s, 3, -4.4 * s, -3.3, -4.4 * s)
    blade.lineTo(-15.6, -3.1 * s)
    blade.closePath()
    bevel(half, steel, blade, 0.71, 1.08, 0, 0, -0.37)
    tube(
      half,
      coat('#f8ffff', 'metal', 0.37),
      [
        [7, -1.29 * s, 1.28],
        [21, -1.17 * s, 1.3],
        [45, -0.93 * s, 1.2]
      ],
      0.31,
      15
    )
    const loop = group(half, -26.35, -14.12 * s, 0)
    loop.rotation.z = s * -0.018
    const mould = new T.Shape()
    mould.moveTo(16.1, 16.9 * s)
    mould.bezierCurveTo(20, 16.4 * s, 19.5, 12.5 * s, 15.84, 10.36 * s)
    mould.bezierCurveTo(9.2, 5.41 * s, 15.23, -12.67 * s, -3.4, -12.67 * s)
    mould.bezierCurveTo(-14, -12.7 * s, -19, -7.4 * s, -19, 0)
    mould.bezierCurveTo(-19, 8.8 * s, -13, 13.07 * s, -4.5, 13.07 * s)
    mould.bezierCurveTo(8.7, 13.07 * s, 9.42, 16.9 * s, 16.1, 16.9 * s)
    mould.closePath()
    const hole = new T.Path()
    hole.absellipse(-3.3, 0, 11.76, 9.85, 0, TAU, s < 0)
    mould.holes.push(hole)
    bevel(loop, dark, mould, 1.9, 2.5, 0, 0, -2.61)
    bevel(loop, pink, mould, 2.61, 2.49, 0, 0, -0.84)
    const ring = Array.from({ length: 61 }, (_, i) => [
      -3.3 + cos((TAU * i) / 60) * 10.35,
      8.61 * sin((TAU * i) / 60),
      3.84
    ])
    tube(loop, edge, ring, 0.61, 64)
    parts.push({ s, half })
  }
  drum(scissors, dark, 0, 0, 3.52, 6.12, 1.54)
  torus(scissors, brass, 0, 0, 4.41, 5.15, 0.98)
  drum(scissors, brass, 0, 0, 4.33, 4.49, 2.15)
  const slot = box(scissors, coat('#8c5018', 'metal', 0.7), 0, 0, 5.51, 6.3, 1.26, 0.38, 0.16)
  slot.rotation.z = -0.52
  return { scissors, parts, slot }
}

function giftBow(root) {
  const bow = group(root)
  const satin = custom(
    {},
    `
  void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    if(!gl_FrontFacing)n=-n;
    vec3 c=rubber(vec3(.932,.152,.272),n,v,.18,.16);
    c+=.18*pow(1.-abs(n.y),5.)+.044*fabric(vLocal.xy);
    c*=1.-.4*gaussian(vLocal.x,6.);
    gl_FragColor=vec4(c,1.);
  }`,
    baseVertex,
    { side: T.DoubleSide }
  )
  for (const s of [-1, 1]) {
    const v = [],
      idx = []
    for (let i = 0; i <= 44; i++)
      for (let j = 0; j <= 8; j++) {
        const a = (i / 44) * TAU,
          t = j / 4 - 1,
          r = sin(a * 0.5)
        const x = s * (2 + 16.3 * r * r),
          y = t * (3.25 + 5.33 * r) + 4 * r * r
        v.push(x, y, 5 * sin(a) + r * 0.81 + 1.5 * t * t + 1.33 * cos(5.65 * t) * (1 - r))
        if (i === 44 || j === 8) continue
        const k = i * 9 + j
        idx.push(k, k + 9, k + 1, k + 1, k + 9, k + 10)
      }
    mesh(bow, buffer(v, idx), satin)
    const tail = new T.Shape()
    tail.moveTo(0, 0)
    tail.lineTo(s * 5, 1.2)
    tail.lineTo(s * 16, -11)
    tail.lineTo(s * 10, -10.73)
    tail.lineTo(s * 9.1, -15)
    tail.lineTo(0, -3)
    tail.closePath()
    bevel(bow, coat('#d5184c', 'satin', 0.37, 0.19), tail, 1, 0.41, 0, 0, -3)
  }
  box(bow, coat('#ff3d62', 'satin', 0.49, 0.18), 0, 0, 2, 9.3, 12.12, 10.2, 3.02)
  return bow
}

function wrapping(root, state) {
  const rng = randomSource(121)
  const champagne = coat('#efb250', 'metal', 0.57)
  mesh(
    root,
    rail([
      [41, -6],
      [43, -4],
      [44, -1],
      [44, 1],
      [43.84, 2.83],
      [42.89, 4.4],
      [41.77, 4.82],
      [40.46, 4.6],
      [39.34, 3.85],
      [37.4, 0.74]
    ]),
    champagne
  )
  const foldCode = `
   float hingeAt(float x){
     // The last fold has less paper to roll up as it approaches the rim.
     float end=smoothstep(183.,253.,uPose.x);
     float f=smoothstep(mix(-4.,0.,end),mix(66.,42.,end),uPose.x-x);
     return f*(30.97+1.58*sin(x*.041)+.56*cos(x*.075));
   }
 `
  const gift = custom(
    state,
    foldCode +
      `
  void main(){
    vec2 p=vWorld.xy;
    float h=hingeAt(p.x);
    vec3 c=mix(vec3(.978,.64,.304),vec3(1.,.876,.603),.92-.34*abs(p.y)/30.);
    float x=abs(p.x+184.);
    float ribbon=(1.-smoothstep(7.5,8.,x));
    float dots=length(mod(p+vec2(floor(p.y/15.)*7.,0.),15.)-7.5);
    c+=.112*(1.-smoothstep(1.33,1.73,dots));
    c=mix(c,vec3(.909,.137,.267)+.13*gaussian(x-3.,3.2),ribbon);
    c+=.047*gaussian(x-6.,.6);
    c+=.083*(rnd(floor(2.4*p))-.5);
    c=mix(c,vec3(1.,.995,.721),title(p+vec2(.33,1.34),true)*.66);
    c=mix(c,vec3(.55,.099,.154),title(p,true));
    c*=1.-.31*gaussian(h-8.-abs(p.y),4.4);
    vec2 hand=p-vec2(uPose.y+2.,-4.);
    c*=1.-.41*oval(vec2(hand.x+28.,abs(hand.y)-uPose.z),vec2(18.,12.8))-.39*oval(hand-vec2(9.,0.),vec2(28.,10.));
    c*=1.-.34*oval(p+vec2(184.,4.),vec2(18.,11.));
    gl_FragColor=vec4(c,1.);
  }`
  )
  mesh(root, plate(39.35), gift, 0, 0, 1.26)
  // One strip of wrap above each blade and one below. Arc length along
  // each cylinder equals the width of paper lifted off the parcel.
  const lift =
    vertexHead +
    `
  uniform vec4 uPose;
  varying float bend;
  ` +
    foldCode +
    `
  vec2 folded(float x,float y){
    float hinge=hingeAt(x);
    float radius=8.36;
    float dy=max(0.,hinge-abs(y));
    float a=dy/radius;
    return vec2(abs(y)+dy-radius*sin(a),radius*(1.-cos(a)));
  }
  void main(){
   vec3 pos=position,n=normal;
   float s=position.y<0.?-1.:1.;
   vec2 yz=folded(position.x,position.y);
   vec2 dx=folded(position.x+.5,position.y)-yz;
   bend=max(0.,hingeAt(position.x)-abs(position.y))/8.36;
   n=normalize(cross(vec3(.5,s*dx.x,dx.y),vec3(0.,cos(bend),-s*sin(bend))));
   pos.y=yz.x*s;
   pos.z+=yz.y;
  ` +
    vertexEnd
  const foil = custom(
    state,
    foldCode +
      `
   varying float bend;
   float twinkle(vec2 v){
     float d=pow(abs(v.x),.59)+pow(abs(v.y),.59);
     return 1.-smoothstep(.93,1.09,d);
   }
   void main(){
    vec2 p=vWorld.xy;
    float gap=41.72-pill(p,206.);
    if(gap<0.||pill(vLocal.xy,206.)>41.8)discard;
    vec2 q=vLocal.xy;
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    if(!gl_FrontFacing)n=-n;
    float dust=rnd(floor(q*2.7))-.5;
    float y=abs(q.y);
    float gilding=.73+.21*sin(q.x*.054-q.y*.095)+.11*sin(q.x*.13);
    vec3 gilt=mix(vec3(.863,.507,.178),vec3(1.,.964,.642),gilding);
    float across=.62+.18*cos(p.x*.018+p.y*.028)+p.y*.006;
    vec3 c=mix(vec3(.013,.199,.23),vec3(.024,.493,.446),across);
    float pat=twinkle((mod(q+vec2(16.5,13.),vec2(33.,26.))-vec2(16.5,13.))/4.3);
    float bud=twinkle((mod(q,vec2(33.,26.))-vec2(16.5,13.))/1.78);
    float scatter=1.-smoothstep(.73,1.18,length(mod(q+vec2(7.5,1.24),vec2(16.5,13.))-vec2(8.25,6.5)));
    float keep=smoothstep(14.,21.,abs(q.y))+smoothstep(103.,124.,abs(q.x));
    float printInk=(max(pat,bud)+scatter*.53)*sat(keep)*smoothstep(3.,11.,y);
    c=mix(c,gilt,sat(printInk)*.89);
    float dash=(1.-smoothstep(.83,1.28,y))*(1.-smoothstep(4.,4.7,abs(mod(q.x+7.,14.)-7.)));
    c=mix(c,gilt,dash*smoothstep(92.,106.,abs(q.x)));
    c=mix(c,vec3(1.,.98,.83),title(q,false));
    if(!gl_FrontFacing){
      c=mix(vec3(.147,.581,.531),vec3(.527,.827,.683),.46+.33*sin((q.x+sin(q.y*.17)*7.)*.16));
      c=mix(c,gilt,.96*gaussian(y-1.6,.82)+.72*gaussian(y-4.1,.42));
    }
    c+=dust*.061;
    c*=.77+.22*n.z+.13*n.y;
    c+=.087*softbox(reflect(-v,n),.24);
    c*=1.-.39*gaussian(gap,2.77)-.126*gaussian(gap-2.2,1.24)-.094*gaussian(bend-1.6,.41);
    c+=.096*gaussian(gap-1.49,.69);
    vec2 hand=p-vec2(uPose.y+1.9,-4.);
    float loops=oval(vec2(hand.x+29.,abs(hand.y)-uPose.z),vec2(20.,13.4));
    float blade=oval(hand-vec2(13.,0.),vec2(25.,9.2));
    c*=1.-.58*loops-.54*blade;
    gl_FragColor=vec4(c,1.);
   }`,
    lift,
    { side: T.DoubleSide }
  )
  for (const side of [-1, 1]) {
    const strip = new T.PlaneGeometry(496, 41.98, 264, 50)
    strip.translate(0, side * (20.99 + 0.001), 0)
    mesh(root, strip, foil, 0, 0, 5.08)
  }
  const bow = giftBow(root)
  const { scissors, parts, slot } = shears(root, state)
  const confetti = ['#ff3672', '#ffbc28', '#3ce2bc', '#faf4cb'].map((c) =>
    multi(root, new RoundedBoxGeometry(1, 1, 1, 1, 0.12), coat(c, 'satin', 0.43, 0.2), 36)
  )
  const paper = []
  const halfStroke = 6 / 6.5
  const rim = 206 + 41.72,
    bladeLength = 47.35,
    extraTravel = 13.5
  const pushAt = (t) => smooth(0.9, 1, t)
  const tipAt = (t) => mix(-195, 195, t) + extraTravel * pushAt(t) + bladeLength
  let previous = -260,
    extension = 0
  return ({ x, p, peak, hover, grab, tilt, speed, burst, reduce, returning, dt, finish }) => {
    const clipPoint = -195 + 390 * peak + 5.23 * (1 - cos(TAU * peak * 6.5))
    // Follow through the last half-stroke. The tip passes the rim before
    // the paper opens there. Dragging back cannot undo a completed snip.
    const last = smooth(halfStroke, 1, peak)
    const unroll = smooth(rim, tipAt(1), tipAt(peak))
    const reach = clipPoint + 11 - 74 * (1 - smooth(0, 0.098, peak)) + 36 * last + 32 * unroll
    const push = pushAt(p)
    // Settle back inside the rail on release. Keep this offset when resetting.
    if (!returning) extension = 1 - finish
    const pin = x + extraTravel * push * extension
    const snip = reduce ? smooth(halfStroke, 1, p) : sin(PI * p * 6.5) ** 2
    const open = 0.242 - snip * 0.212 + 0.022 * hover * (1 - push)
    state.uPose.value.set(reach, pin, 14.12 + 26 * sin(open), 0)
    const bounce = !reduce && burst >= 0 && burst < 0.51 ? sin((burst * PI) / 0.51) : 0
    scissors.position.set(0.982 * pin, -3.1 + tilt * 2.1 * (1 - push), 26 + grab * 1.44 + 6.1 * bounce)
    scissors.rotation.set(
      0.175 + tilt * 0.089,
      (0.068 + 0.115 * speed) * (1 - push * extension),
      (-0.012 + 0.036 * tilt) * (1 - push * extension)
    )
    for (const { half, s } of parts) half.rotation.z = s * open
    slot.rotation.z = -0.62 + 0.23 * snip
    const emerge = smooth(-158, -100, reach)
    bow.visible = emerge > 0.001
    bow.position.set(-182.62, -1.8, 9 + 4.3 * sin(PI * emerge))
    bow.scale.setScalar(emerge * (1 + 0.19 * sin(PI * emerge)))
    bow.rotation.z = -0.112 + 0.55 * (1 - emerge)
    if (!returning && !reduce && reach > previous + 0.2 && reach > -195) {
      const n = min(17, Math.ceil((reach - previous) * 0.19))
      for (let i = 0; i < n; i++) {
        const s = rng() > 0.5 ? 1 : -1
        paper.push({
          x: pin - 27,
          y: s * 7,
          vx: -60 - 98 * rng(),
          vy: s * (38 + 74 * rng()),
          a: rng() * 6.28,
          t: 0,
          k: Math.floor(4 * rng())
        })
      }
    }
    previous = reach
    for (let j = paper.length - 1; j >= 0; j--) {
      const f = paper[j],
        t = (f.t += dt * 1.77)
      if (t >= 1) {
        paper.splice(j, 1)
        continue
      }
      const r = sin(PI * t) ** 0.57
      confetti[f.k].put(
        f.x + f.vx * t * 0.54,
        f.y + f.vy * t * 0.43,
        15 + r * 28,
        t * 8 + f.a,
        t * 4,
        f.a + 6 * t,
        5.3 * r,
        2.24 * r,
        0.68 * r
      )
    }
    for (const batch of confetti) batch.flush()
  }
}

export { wrapping }
