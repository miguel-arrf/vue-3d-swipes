import {
  smooth,
  group,
  mesh,
  ball,
  box,
  bevel,
  rail,
  plate,
  heartPath,
  material,
  shader,
  tray,
  T,
  TAU,
  mix,
  baseVertex,
  studio,
  PI,
  sin,
  cos,
  abs,
  max
} from '../graphics.js'
// A folded airmail envelope. The individual paper folds, crimped wax and
// brass heart share a pivot but have different thicknesses and highlights.
function envelope(root) {
  const env = group(root)

  const red = material('#bc1427', 0.58, 0.27, 0, 0.03)
  const brass = material('#ffca68', 0.56, 0.35, 0.82)
  const rim = material('#e33635', 0.47, 0.31, 0, 0.025)
  const side = material('#e7cfa7', 0.04)
  const paper = new T.ShaderMaterial({
    vertexShader: baseVertex,
    fragmentShader:
      studio +
      `void main(){
    vec2 p=vLocal.xy;
    float margin=min(34.-abs(p.x),23.-abs(p.y));
    vec3 stock=vec3(1.,.959,.836);
    float band=step(1.7,margin)*step(margin,5.25);
    float phase=fract((p.x-.65*p.y+52.)/16.);
    vec3 ink=phase<.33?vec3(.87,.125,.116):(phase>.5&&phase<.83?vec3(.06,.32,.61):stock);
    vec3 col=mix(stock,ink,band*.94);
    float seam=abs(p.y-.743*abs(p.x)+3.6);
    float ao=.21*gaussian(seam,1.4)+.09*gaussian(seam,3.8);
    ao+=.17*gaussian(p.y+.69*abs(p.x)+1.,.77);
    col=light(col,normalize(vNormal),.045,.95,0.);
    gl_FragColor=vec4(col*(1.-ao)+.06*(rnd(floor(p*3.))-.5),1.);
   }`
  })
  box(env, side, 0, 0, -1.3, 68.2, 46.15, 3.7, 1.92)
  box(env, paper, 0, 0, 0.38, 68, 46, 2.1, 1.13)
  const flap = new T.Shape()
  flap.moveTo(-32.8, 21.4)
  flap.lineTo(-2.8, -3.35)
  flap.quadraticCurveTo(0, -5.54, 2.8, -3.35)
  flap.lineTo(32.8, 21.4)
  flap.quadraticCurveTo(33.55, 22.64, 31.9, 22.64)
  flap.lineTo(-31.9, 22.64)
  flap.closePath()
  const flapShade = new T.ShaderMaterial({
    vertexShader: baseVertex,
    fragmentShader:
      studio +
      `void main(){
   vec2 p=vLocal.xy;
   vec3 tint=vec3(1.,.984,.899);
   float phase=fract((p.x-.65*p.y+52.)/16.);
   vec3 ink=phase<.33?vec3(.89,.167,.134):(phase>.5&&phase<.83?vec3(.12,.34,.64):tint);
   if(p.y>17.75&&p.y<21.3)tint=ink;
   tint*=1.-.33*gaussian(max(length(p-vec2(1.,-2.))-10.,0.),2.1);
   gl_FragColor=vec4(light(tint,normalize(vNormal),.08,.9,0.)+.06*(rnd(floor(p*3.))-.5),1.);
 }`
  })
  bevel(env, flapShade, flap, 0.65, 0.38, 0, 0, 1.77)
  const stamp = group(env, 0, -1, 3)
  const wax = new T.Shape()
  for (let i = 0; i < 60; i++) {
    const a = (TAU * i) / 60,
      r = 10.6 + 0.53 * sin(a * 5) + 0.26 * cos(a * 8)
    wax[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r)
  }
  wax.closePath()
  bevel(stamp, red, wax, 1.1, 0.79)
  mesh(stamp, new T.TorusGeometry(8.82, 1.03, 14, 60), rim, 0, 0, 1.93)
  bevel(stamp, brass, heartPath(4.96), 0.58, 0.52, 0, 0.05, 1.93)
  return env
}

function postal(root, state) {
  const lipstick = material('#d93330', 0.49, 0.25, 0, 0.015)
  const metal = material('#dcac69', 0.5, 0.38, 0.86, 0.021)
  const dark = material('#241514', 0.16)
  const seam = material('#72302a', 0.15)
  tray(root, lipstick)
  const base = shader(
    state,
    `void main(){
   vec2 p=vWorld.xy;
   float wall=37.-pill(p,206.);
   float opening=pill(vec2(p.y,p.x-204.),24.);
   if(opening<7.15)discard;
   vec3 red=mix(vec3(.682,.079,.081),vec3(.925,.241,.179),sat(.51-.011*p.y));
   float ao=gaussian(wall,5.25)*(.23+.15*clamp(p.y*.03,-1.,1.))+.18*gaussian(wall,1.15);
   ao+=.26*gaussian(max(0.,opening-9.),2.15);
   float grain=rnd(p*2.7)-.5;
   vec3 color=red*(1.-ao)+grain*.019+.024*gaussian(p.y+31.,5.);
   float copy=title(p,false)*smoothstep(uX-2.,uX+5.,p.x);
   copy=mix(copy,title(p,true),uFinish);
   color=mix(color,vec3(1.,.968,.873),copy);
   vec2 s=p-vec2(uX+uPose.y*.125, -1.65-min(uPose.y,38.)*.10);
   float a=uPose.w;
   s=mat2(cos(a),-sin(a),sin(a),cos(a))*s;
   float d=boxDistance(s,vec2(max(uPose.x,4.),22.7),3.);
   float h=clamp(uPose.y,0.,45.);
   float shade=(.27*gaussian(max(d,0.),4.+h*.37)+.245*gaussian(max(d,0.),2.+h*.16))*(1.-h*.012);
   color*=1.-shade*uPose.z;
   gl_FragColor=vec4(color,1.);
 }`
  )
  mesh(root, plate(35.6), base)
  const slot = group(root, 204, 0, 0)
  mesh(
    slot,
    rail(
      [
        [10.4, -0.14],
        [10.45, 0.65],
        [10.2, 1.47],
        [9.55, 1.89],
        [8.95, 2.1],
        [8.26, 1.93],
        [7.8, 1.58],
        [7.4, 0.9],
        [7.1, 0],
        [7, -1.15]
      ],
      24,
      true
    ),
    metal
  )
  mesh(slot, plate(7.5, 24, true), dark, 0, 0, -49)
  mesh(
    slot,
    rail(
      [
        [7, -1.1],
        [7, -50]
      ],
      24,
      true
    ),
    seam
  )
  // The hinged flap opens inward, leaving an actual hole for the envelope.
  const pivot = group(slot, 6.45, 0, -1.8)
  box(pivot, material('#361c1d', 0.13), -6.55, 0, 0, 13.3, 53, 2.2, 1.06)
  box(pivot, metal, -11.9, 0, 1.06, 0.68, 48, 0.5, 0.21)
  for (const y of [-12, 12]) {
    ball(slot, metal, 15.9, y, 0, 2.75, 2.75, 1.56, 22)
    const cut = box(slot, dark, 15.9, y, 1.5, 3.47, 0.6, 0.36, 0.15)
    cut.rotation.z = y * 0.042
  }
  const object = envelope(root)
  const hearts = []
  for (let i = 0; i < 4; i++) {
    const one = bevel(
      root,
      material(i % 2 ? '#ee3046' : '#fac461', 0.4, 0.22, i % 2 ? 0 : 0.65),
      heartPath(3.55),
      1,
      0.66
    )
    hearts.push(one)
  }
  return ({ p, x, grab, hover, finish, time, speed, burst, reduce, tilt }) => {
    const swing = sin(PI * p)
    const turn = smooth(0.68, 0.995, p)
    const rise = (hover * 4 + grab * 7 + 6 * swing) * (1 - turn)
    const bank = (0.27 * speed + 0.12 * sin(6.7 * p) * grab + 0.115 * tilt) * (1 - turn)
    const pitch = (0.18 + 0.29 * grab + 0.1 * hover - 0.45 * tilt) * (1 - turn)
    const yaw = mix(-0.13 - 0.38 * grab + bank - 0.24 * hover, PI / 2, turn)
    const roll = (-0.116 + 0.09 * grab + 0.13 * speed + 0.095 * sin(p * 9) * grab) * (1 - turn)
    const h = 5 + rise + abs(sin(yaw)) * 33 + abs(pitch) * 17
    const fx = mix(x, 204, turn * 0.11) - turn * 2.7
    const z = mix(h, -59, finish)
    object.position.set(fx, 1.4 + 3 * swing + tilt * 4 * (1 - turn), z)
    object.rotation.set(pitch, yaw, roll, 'ZXY')
    object.visible = finish < 0.998
    state.uPose.value.set(34 * abs(cos(yaw)), max(1, h - 6), 1 - finish, roll)
    pivot.rotation.y = -1.52 * smooth(0.65, 0.94, p) * (1 - smooth(0.83, 1, finish))
    hearts.forEach((heart, i) => {
      let t = (burst - 0.216 - i * 0.066) / 0.55
      heart.visible = !reduce && t > 0 && t < 1
      if (!heart.visible) return
      heart.position.set(200 - (15 + i * 11) * t, 6 + sin(t * 2.14) * (29 + i * 6), 13 + 10 * sin(t * PI))
      heart.rotation.set(t * 1.1, t * PI * 1.25, 4 * t - 1)
      heart.scale.setScalar(0.3 + 0.81 * sin(PI * t))
    })
  }
}

export { postal }
