import {
  smooth,
  group,
  mesh,
  ball,
  buffer,
  coat,
  custom,
  randomSource,
  loft,
  hermite,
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
  vertexHead,
  vertexEnd,
  printOnSurface,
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
function snowBank(root, state) {
  // A continuous domed surface, including the round ends. The moving
  // trunk compresses the middle, pushing snow up on either side.
  const steps = 282,
    across = 56
  const v = [],
    idx = []
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps - 0.5) * 499.96
    const high = sqrt(44 ** 2 - max(0, abs(x) - 206) ** 2)
    for (let j = 0; j <= across; j++) {
      const y = ((j / across) * 2 - 1) * high
      const r = hypot(max(0, abs(x) - 206), y)
      const pile =
        smooth(16, 39, r) *
        (0.62 +
          0.22 * sin(x * 0.111 + y * 0.09) +
          0.15 * cos(x * 0.068 - y * 0.27) +
          0.14 * sin(x * 0.25 + y * 0.37))
      v.push(
        x,
        y,
        3.8 +
          pile * 13.4 +
          1.23 * sin(x * 0.052 + y * 0.157) +
          0.77 * sin(x * 0.13 - y * 0.203) -
          9.8 * smooth(38, 44, r)
      )
      if (i === steps || j === across) continue
      const k = i * (across + 1) + j,
        l = k + across + 1
      idx.push(k, l, k + 1, l, l + 1, k + 1)
    }
  }
  const snow = custom(
    state,
    printOnSurface +
      `
  void main(){
    vec2 p=vLocal.xy;
    vec3 n=normalize(cross(dFdx(vWorld),dFdy(vWorld)));
    float rim=pill(p,206.);
    float dust=rnd(floor(p*2.9));
    float light=dot(n,normalize(vec3(-.62,.8,.58)));
    vec3 ice=mix(vec3(.416,.647,.832),vec3(.959,.99,1.),smoothstep(-.571,.87,light));
    ice+=vec3(.094,.067,.041)*smoothstep(3.,11.,vWorld.z);
    ice+=.073*(dust-.49)+.036*(valueNoise(p*.54)-.5);
    ice+=.26*smoothstep(.979,.999,dust);
    float path=1.-smoothstep(-4.,20.,p.x-uPose.x);
    ice*=1.-.093*path*gaussian(p.y+20.,8.1)+.14*gaussian(rim-43.9,1.52);
    vec3 c=mix(ice,ice*vec3(.239,.432,.742)+vec3(.048,.051,.103),uPose.y);
    vec2 q=p-vec2(uPose.x,-23.);
    c*=1.-.48*oval(q,vec2(27.,13.))-.37*oval(q-vec2(5.,16.),vec2(33.,32.));
    c+=uPose.y*vec3(.399,.189,.023)*oval(q-vec2(0.,13.),vec2(52.,43.));
    c+=uPose.y*vec3(.015,.123,.155)*oval(q-vec2(-31.,31.),vec2(84.,32.));
    vec3 ink=mix(vec3(.118,.281,.408),vec3(1.,.992,.792),uPose.y);
    c=letteringAt(c,p-vec2(0.,3.1),ink,mix(vec3(1.),vec3(.048,.116,.322),uPose.y),1.-smoothstep(.1,.31,uP),smoothstep(.836,.973,uP));
    gl_FragColor=vec4(c,1.);
  }`,
    vertexHead +
      `
   uniform vec4 uPose;
   void main(){
    vec3 pos=position,n=normal;
    float path=(1.-smoothstep(-5.,20.,pos.x-uPose.x))*smoothstep(-202.,-172.,pos.x);
    float dy=abs(pos.y+20.+sin(pos.x*.074)*.8);
    pos.z+=path*(2.71*gaussian(dy-9.3,3.64)-3.21*gaussian(dy,7.44));
   ` +
      vertexEnd
  )
  mesh(root, buffer(v, idx), snow)
  const rng = randomSource(3922)
  const clumps = multi(
    root,
    new T.SphereGeometry(1, 13, 9),
    custom(
      state,
      `
  void main(){
   vec3 N=normalize(vNormal);
   vec3 c=vec3(.956,.992,1.)*(.825+.288*dot(N,normalize(vec3(-.56,.74,.67))));
   c+=.07*(rnd(floor(vWorld.xy*3.))-.5);
   c*=mix(vec3(1.),vec3(.341,.572,.927),uPose.y);
   gl_FragColor=vec4(c,1.);
  }`
    ),
    230
  )
  for (let i = 0; i < 165; i++) {
    const s = i % 2 ? 1 : -1
    const x = rng() * 418 - 209,
      y = (33 + 7 * rng()) * s
    const k = 0.68 + pow(rng(), 5) * 3.94
    clumps.put(x, y, 8.72 + 1.67 * rng(), 0, 0, rng() * TAU, k * 1.11, k * 0.96, k * 0.89)
  }
  clumps.flush()
  const flurry = multi(root, new T.SphereGeometry(1, 10, 7), coat('#f8ffff', 'velvet'), 170)
  const particles = Array.from({ length: 162 }, () => [rng(), rng(), rng()])
  return ({ p, time, reduce, burst, speed }) => {
    const cloud = reduce ? 0 : clip(speed * 3.1)
    for (let i = 0; i < particles.length; i++) {
      const [a, b, c] = particles[i]
      if (i < 64) {
        const f = (2.54 * time + a) % 1
        const r = sin(PI * f) * (1.13 + c * 1.77) * cloud
        if (r > 0.064)
          flurry.put(
            -182 + 367 * p - 8 - (15 + b * 38) * f,
            -20 + sin(f * 3.14) * (c - 0.48) * 44,
            22 + 26 * b,
            r,
            r,
            0,
            r,
            r * 0.86,
            r
          )
      } else {
        const f = reduce ? b : (b + time * (0.17 + 0.18 * c)) % 1
        const r = (0.43 + pow(c, 2) * 1.32) * sin(f * PI)
        const x = 456 * (a - 0.5) + sin(4.5 * f + c * 32) * 7.63
        const y = 108 * (0.5 - f)
        const dist = abs(x - (-182 + 367 * p))
        const size = r * (dist < 38 ? 0.52 : abs(y) < 15 && abs(x) < 118 ? 0.42 : 1)
        flurry.put(x, y, 104, 0, 0, 0, size)
      }
    }
    flurry.flush()
  }
}

function evergreen(root, state) {
  const axis = group(root)
  const gold = coat('#ffbd24', 'metal', 0.34)
  const red = coat('#f03425', 'satin', 0.32, 0.42)
  const wood = coat('#85361b', 'satin', 0.57, 0.13)
  mesh(axis, new T.CylinderGeometry(6.7, 7.81, 17, 28), wood, 0, -24, 0)
  mesh(axis, new T.CylinderGeometry(11, 8.7, 10, 36), red, 0, -30, 0)
  torus(axis, gold, 0, -26, 0, 10.6, 1.31).rotation.x = PI / 2
  const bough = custom(
    state,
    `
  void main(){
   vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
   float tips=smoothstep(.18,.79,n.y);
   vec3 needles=mix(vec3(.018,.282,.192),vec3(.022,.606,.297),tips);
   float grain=rnd(floor(vLocal.xy*2.86+vLocal.z*.77));
   vec3 c=rubber(needles,n,v,.141,.19);
   c+=.059*(grain-.5);
   c*=.98-.275*smoothstep(.24,.76,-n.y);
   float x=vWorld.x-uPose.x;
   float glow=sin(vWorld.y*.3+x*.13+1.12);
   c+=vec3(.24,.102,.008)*uPose.y*(.69+.56*glow);
   gl_FragColor=vec4(c,1.);
  }`
  )
  const frost = custom(
    state,
    `
  void main(){
    vec3 n=normalize(vNormal);
    vec3 c=mix(vec3(.62,.821,.9),vec3(1.),smoothstep(-.3,.77,n.y));
    c+=.081*(rnd(floor(vLocal.xy*3.))-.5);
    c+=vec3(.193,.026,-.213)*uPose.y;
    gl_FragColor=vec4(c,1.);
  }`
  )
  const ornament = [red, coat('#ffba23', 'metal', 0.48), coat('#e81d59', 'satin', 0.35, 0.41)]
  // The cross sections flare outwards and then tuck back underneath.
  // Each level has its own lobes and the scallops rotate with the trunk.
  const layers = [
    [-23, 34.4, 32, 12],
    [-7, 27.7, 31, 11],
    [8, 21.7, 28, 9],
    [22, 14.9, 22.4, 8]
  ]
  for (const [j, [foot, rise, h, n]] of layers.entries()) {
    const layer = group(axis, 0, foot, 0)
    layer.rotation.y = j * 0.549
    const profile = [
      [0.001, 1.02],
      [0.171, 0.94],
      [0.384, 0.657],
      [0.67, 0.343],
      [0.89, 0.15],
      [1, 0.065],
      [0.989, 0.018],
      [0.88, -0.012],
      [0.52, 0.066],
      [0.002, 0.08]
    ]
    const skin = (t, a) => {
      let [r, y] = hermite(profile, t)
      const phase = n * a + 0.26 * r
      const scallop = 0.5 + 0.5 * cos(phase)
      const lobe = pow(scallop, 2)
      const h0 = h * y - 4.9 * lobe * r * r + 0.71 * sin(a * 3) * r
      let radius = rise * r * (0.907 + 0.091 * scallop + 0.027 * cos(3 * a + 0.76))

      return [radius * cos(a), h0, radius * sin(a)]
    }
    mesh(
      layer,
      loft(41, 144, (t, a) => skin(t, a), true),
      bough
    )
    // Soft patches of snow catch on alternate branch tips.
    for (let i = 0; i < n; i++) {
      const a = (TAU * (i - 0.035)) / n
      if ((i + j) % 3 !== 1) {
        const patch = group(layer, 0, 0, 0)
        patch.rotation.y = -a
        const rad = rise * (0.874 + 0.022 * sin(i))
        const flank = ball(patch, frost, rad, 1.42, 0, rise * 0.14, 2.1, ((PI * rise) / n) * 0.627, 20)
        flank.rotation.z = -0.49
        ball(patch, frost, rad + rise * 0.057, 0.87, 1.63, 2.23, 1.86, 2.12, 18)
      }
      if (i % 3 === 0) {
        const angle = a + 0.115
        const range = rise * 0.908
        const x = range * cos(angle),
          z = range * sin(angle)
        ball(layer, ornament[(j + i / 3) % 3], x, 2.12, z, 3.2, 3.5, 3.2, 20)
        ball(layer, gold, x, 5.19, z, 1.06, 1.03, 1.06, 12)
      }
    }
  }
  const star = group(root)
  const starSides = [],
    facets = []
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10,
      r = i % 2 ? 5.36 : 11.4
    starSides.push(-r * sin(a), r * cos(a), 0)
    facets.push(10, i, (i + 1) % 10, 11, (i + 1) % 10, i)
  }
  starSides.push(0, 0, 5.14, 0, 0, -4.76)
  const starShape = buffer(starSides, facets).toNonIndexed()
  starShape.computeVertexNormals()
  mesh(
    star,
    starShape,
    custom(
      state,
      `
  void main(){
   vec3 n=normalize(vNormal);
   float f=dot(n,normalize(vec3(-.81,.59,.65)));
   vec3 c=mix(vec3(1.,.443,.012),vec3(1.,.961,.251),smoothstep(-.38,.8,f));
   c+=.12*softbox(reflect(normalize(vWorld-cameraPosition),n),.21);
   c=mix(c,vec3(1.,.95,.524)+.125*f,.69*uPose.y);
   gl_FragColor=vec4(c,1.);
  }`
    )
  )
  const starGlow = softPatch(star, '#ffb51c', 0.7, T.AdditiveBlending)
  return (x, turn, light, tilt) => {
    axis.position.set(x, -2, 44)
    axis.rotation.set(0.235 + tilt * 0.044, turn, 0, 'XYZ')
    star.position.set(x, 44.34, 54)
    star.rotation.set(0.14, sin(turn) * 0.48, 0.08 * sin(turn))
    starGlow(0, 0, 6, 23, 23, 0.47 * light)
  }
}
function woodland(root, state) {
  const weather = snowBank(root, state)
  const spruce = evergreen(root, state)
  const socket = coat('#1e4631', 'satin', 0.48, 0.21)
  const brass = coat('#ffc76b', 'metal', 0.51)
  const sparkles = gleams(root)
  // Track each bulb by its distance along the same strand, from the
  // trunk to the free end. Tighter turns at the top use the smaller radius.
  const wind = (t) => TAU * (2.08 * t + 1.06 * t * t)
  const onGround = (t) => -22.8 + 3.46 * sin(28 * t) + 2.63 * sin(53 * t + 0.13)
  const follow = (t, p, pitch, out) => {
    const u = t - p,
      x = -182 + 367 * p
    const c = cos(pitch),
      s = sin(pitch)
    if (u <= 0) {
      const a = wind(t) - wind(p)
      const r = 35.6 - 24.65 * t,
        y = 55 * t - 20,
        z = r * cos(a)
      return out.set(x + r * sin(a), -2 + c * y - s * z, 44 + c * z + s * y)
    }
    const f = smooth(0, 0.15, u)
    const top = p * 55 - 20,
      front = 35.6 - 24.65 * p
    const slack = clip(u / 0.15)
    const horizontal = mix((1 - p) * 440 + p * 288, 367, f) * u
    const dx = horizontal + f * (40 * t) + 9.5 * sqNum(sin(PI * slack))
    const lower = smooth(0.042, 0.146, u)
    const y = mix(-2 + c * top - s * front, onGround(t), lower)
    const z = mix(44 + c * front + s * top, 11.86, smooth(0.05, 0.145, u))
    return out.set(x + dx, y, z)
  }
  const segments = 215,
    sides = 8
  const wire = loft(segments, sides, (t, a) => [t, sin(a), cos(a)])
  wire.attributes.position.setUsage(T.DynamicDrawUsage)
  wire.attributes.normal.setUsage(T.DynamicDrawUsage)
  const lead = mesh(root, wire, coat('#214a34', 'satin', 0.52, 0.23))
  lead.frustumCulled = false
  const path = Array.from({ length: segments + 1 }, () => xyz())
  const along = xyz(),
    normal = xyz(),
    lateral = xyz(),
    radial = xyz()
  function spool(p, pitch) {
    for (let i = 0; i <= segments; i++) follow(i / segments, p, pitch, path[i])
    normal.set(0, 1, 0)
    for (let j = 0; j <= segments; j++) {
      along.subVectors(path[min(j + 1, segments)], path[max(0, j - 1)]).normalize()
      lateral.crossVectors(along, normal).normalize()
      normal.crossVectors(lateral, along).normalize()
      const point = path[j]
      for (let k = 0; k < sides; k++) {
        const a = (TAU * k) / sides
        radial.copy(normal).multiplyScalar(cos(a)).addScaledVector(lateral, sin(a))
        wire.attributes.position.setXYZ(
          j * sides + k,
          point.x + 0.91 * radial.x,
          point.y + 0.91 * radial.y,
          point.z + 0.91 * radial.z
        )
        wire.attributes.normal.setXYZ(j * sides + k, radial.x, radial.y, radial.z)
      }
    }
    wire.attributes.normal.needsUpdate = wire.attributes.position.needsUpdate = true
  }
  const colors = ['#ff2023', '#ffaf09', '#13bbfa', '#ef437b', '#00cc8b', '#ff801b']
  const bulbs = Array.from({ length: 27 }, (_, i) => {
    const tone = colors[i % colors.length]
    const lit = { value: 0 }
    const glass = custom(
      { tint: { value: new T.Color(tone).convertLinearToSRGB() }, lit },
      `
     uniform float lit;
     void main(){
       vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
       vec3 c=rubber(tint*.78,n,v,.48,.082);
       c+=.11*spot(reflect(-v,n),vec3(-.5,.7,.8),.042);
       c=mix(c,tint*1.3+vec3(.559,.421,.247)*pow(abs(dot(n,v)),2.3),lit);
       gl_FragColor=vec4(c,1.);
     }`
    )
    const lamp = group(root)
    mesh(lamp, new T.CylinderGeometry(1.95, 1.52, 3.54, 16), socket, 0, 0.81, 0)
    mesh(lamp, new T.CylinderGeometry(1.89, 1.89, 1.21, 16), brass, 0, 2.38, 0)
    ball(lamp, glass, 0, 5.63, 0, 2.82, 3.87, 2.82, 22)
    const halo = softPatch(root, tone, 0.71, T.AdditiveBlending)
    const shadow = softPatch(root, '#1c4969')
    return { t: (i + 0.45) / 26.75, lamp, halo, shadow, lit }
  })
  const worldUp = xyz(0, 1, 0),
    point = xyz(),
    out = xyz(),
    dir = xyz()
  return (data) => {
    const { p, reduce, endTime, burst, time, tilt } = data
    const x = -182 + 367 * p
    const light = smooth(0.04, 0.57, endTime)
    state.uPose.value.set(x, light, 0, 0)
    const turn = -wind(p),
      pitch = 0.235 + 0.044 * tilt
    spruce(x, turn, light, tilt)
    weather(data)
    spool(p, pitch)
    for (const [i, b] of bulbs.entries()) {
      const { t, lamp, halo, lit, shadow } = b
      const u = t - p
      const ang = wind(t) + turn
      const flat = smooth(0, 0.09, u)
      follow(t, p, pitch, point)
      lamp.position.copy(point)
      const hang = i % 2 === 0 ? -1 : 1
      const offset = hang * 0.53 + 0.54 * sin(i * 8.6)
      const a = u > 0 ? 0 : ang
      dir
        .set(
          mix(0.72 * sin(a), sin(offset) * hang, flat),
          mix(-0.58, 0.87 * hang, flat),
          mix(0.72 * cos(a), 0.34, flat)
        )
        .normalize()
      lamp.quaternion.setFromUnitVectors(worldUp, dir)
      const glow = smooth(i * 0.016, i * 0.016 + 0.15, endTime)
      lit.value = glow
      out.copy(point).addScaledVector(dir, 5.52)
      const radius = 12.51 + (reduce ? 0 : 1.52 * sin(i + time * 5.2))
      halo(out.x, out.y, out.z + 3.41, radius, radius, 0.49 * glow)
      shadow(out.x + 1.54, out.y - 2.67, 8.48, 7.77, 6.12, 0.34 * flat)
    }
    sparkles(x, 16, reduce ? -1 : burst - 0.34, 53, 41)
  }
}

export { woodland }
