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
  loft,
  hermite,
  star,
  T,
  vertexHead,
  vertexEnd,
  PI,
  sin,
  cos,
  min,
  max
} from '../graphics.js'
// The two ends turn inward so the moon cradles the smaller star.
function pillow(root, state) {
  const handle = group(root)
  const fleece = custom(
    state,
    `
 void main(){
  vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
  vec2 p=vLocal.xy;
  float blush=oval(vec2(abs(p.x+12.)-10.4,p.y+3.),vec2(4.8,3.55));
  vec3 honey=mix(vec3(.976,.603,.121),vec3(1.,.876,.427),smoothstep(-.86,.66,n.y+.16));
  honey=mix(honey,vec3(1.,.38,.233),blush*.87);
  vec3 c=velvet(honey,n,v,p*1.6);
  c.r+=.21*(1.-n.y);
  c+=vec3(.11,.087,.052)*pow(1.-sat(dot(v,n)),1.6);
  c*=1.-.24*gaussian(vLocal.z-2.,1.5);
  c*=1.-.18*oval(p-vec2(14.,-4.),vec2(13.,14.));
  gl_FragColor=vec4(c,1.);
 }`
  )
  const cocoa = coat('#491e1e', 'velvet'),
    cream = coat('#ffefb8', 'velvet')
  const thread = coat('#ffda79', 'velvet')
  const spine = [
    [24, 18, 0.05],
    [22, 21.5, 4.2],
    [15, 26, 6.6],
    [5, 26, 9.3],
    [-5, 22, 12.3],
    [-12.6, 14, 15.2],
    [-15, 3, 17.6],
    [-13, -9, 16.9],
    [-6, -18, 14.4],
    [5, -23.4, 11.3],
    [15, -24, 8.5],
    [24, -19, 5.6],
    [27.5, -14, 0.05]
  ]
  function at(t, a) {
    const [x, y, r] = hermite(spine, t),
      [x1, y1] = hermite(spine, max(0, t - 0.005)),
      [x2, y2] = hermite(spine, min(1, t + 0.005))
    const phi = Math.atan2(y2 - y1, x2 - x1) - PI / 2
    return [x + cos(phi) * r * cos(a), y + sin(phi) * r * cos(a), r * sin(a) * 0.94]
  }
  mesh(handle, loft(90, 64, at), fleece)
  const hem = Array.from({ length: 83 }, (_, i) => at(0.02 + (0.96 * i) / 82, 0.25))
  tube(handle, thread, hem, 0.57, 100)
  for (let i = 0; i < 32; i++) {
    const k = i / 33 + 0.016
    tube(handle, cream, [at(k, 0.52), at(k + 0.007, 0.515), at(k + 0.014, 0.52)], 0.35, 4)
  }
  const embroider = (x, y) => [x, y, 16.62 - 0.022 * (y - 1) ** 2 - 0.025 * (x + 14) ** 2]
  for (const s of [-1, 1]) {
    const cx = -13.5 + 7.13 * s
    const path = [
      [-3.4, 5.6],
      [-2.2, 4.1],
      [0, 3.3],
      [2.2, 4],
      [3.4, 5.65]
    ].map(([x, y]) => embroider(cx + x, y))
    tube(handle, cocoa, path, 1.08)
    for (const p of [path[0], path[4]]) ball(handle, cocoa, ...p, 1.06, 1.06, 1.06, 12)
    tube(handle, cocoa, [embroider(cx + 2.42 * s, 4.31), embroider(cx + 4.4 * s, 3.8)], 0.62, 6)
  }
  tube(handle, cocoa, [embroider(-15.76, -0.35), embroider(-13.5, -1.88), embroider(-11.25, -0.35)], 0.85)
  const buddy = group(handle, 14, -1.7, 7)
  star(buddy, cream, 14.6, 0, 0, 0, -0.22)
  for (const s of [-1, 1]) ball(buddy, cocoa, 3.22 * s, 0, 7.36, 0.74, 1.31, 0.76, 16)
  tube(
    buddy,
    cocoa,
    [
      [-1, -1.8, 7.62],
      [0, -2.36, 7.57],
      [1, -1.8, 7.64]
    ],
    0.42
  )
  return { handle, buddy }
}

function night(root, state) {
  const ink = coat('#272344', 'velvet')
  mesh(
    root,
    rail([
      [40, -6],
      [43, -4],
      [44, -1],
      [43.86, 1.4],
      [43, 2.4],
      [40, 3.1],
      [36, 1]
    ]),
    ink
  )
  const yarn = `
 float edgeAt(float y){
    return uX+1.+sin(y*.143+uP*6.)*1.4+(.7+abs(uSpeed))*3.*cos(y*.08)+7.*uTravel*cos(y*.074);
 }
 #ifndef STITCH_VERTEX
 vec3 woven(vec3 color,vec2 p){
   vec2 st=p*vec2(2.84,3.18);
   float thread=cos(st.x+sin(st.y)*1.25)*sin(st.y);
   return color*(1.+thread*.059+.054*(rnd(floor(p*2.7))-.5));
 }
 #endif
 `
  const sky = custom(
    state,
    yarn +
      `
 void main(){
   vec2 p=vWorld.xy;
   float gap=44.-pill(p,206.);
   if(gap<.15)discard;
   float wrinkle=sin(.159*p.x+.02*p.y+sin(p.y*.135))+.71*sin(p.x*.31+.02*p.y);
   float dent=wrinkle*gaussian(gap-5.,8.);
   vec3 base=mix(vec3(.156,.141,.32),vec3(.343,.326,.64),sat(.57+.012*p.y+dent*.058));
   vec3 c=woven(base,p)+.013*dent+.034*(valueNoise(p/22.)-.5)+.038*fabric(p);
   c+=.053*gaussian(gap-13.,6.)-.106*gaussian(gap-5.8,1.64);
   c*=1.-.59*gaussian(gap,2.8);
   float path=min(abs(p.x),206.)+38.*atan(max(.001,abs(p.x)-206.),abs(p.y));
   float thread=gaussian(gap-6.1,.69)*smoothstep(.0,.42,cos(path*1.17)+.46);
   c=mix(c,vec3(.764,.691,.934),thread*.77);
   c=mix(c,vec3(1.,.948,.832),title(p,false)*.98);
   c*=1.-.44*gaussian(p.x-edgeAt(p.y)-1.,11.);
   c*=1.-.68*oval(p-vec2(uX+3.,-6.),vec2(31.,32.));
   c*=1.-.46*oval(p-vec2(189.,-10.),vec2(32.,13.))*(1.-uFinish);
   gl_FragColor=vec4(c,1.);
 }`
  )
  mesh(root, plate(43.93), sky, 0, 0, 3.2)
  const clothCode =
    yarn +
    `
  float wall(vec2 p){return 44.-length(vec2(max(0.,abs(p.x)-206.),p.y));}
  vec2 seam(vec2 p){
    vec2 grid=vec2(p.x+p.y,p.x-p.y)/56.;
    return abs(fract(grid+.5)-.5)*39.598;
  }
  float depthAt(vec2 p){
    vec2 d=seam(p);
    float edge=edgeAt(p.y)-p.x;
    float height=min(d.x,d.y);
    float loft=pow(max(.0001,sin(d.x*.07933)*sin(d.y*.07933)),.52);
    float tuck=(sin(p.y*.41+.064*edge)+.69*cos(p.y*.84-.16*edge))*gaussian(edge-11.,14.);
    float fold=cos(.42*p.x+.18*p.y)*gaussian(wall(p)-5.,5.);
    return 7.+5.7*loft-.88*gaussian(height,1.2)+tuck+fold-.94*gaussian(edge-9.,2.)+
        7.4*gaussian(edge-4.,4.)-4.*gaussian(wall(p),3.2);
  }
 `
  const clothVert =
    vertexHead +
    `\n#define STITCH_VERTEX\n` +
    clothCode +
    `
  void main(){
    vec3 pos=position,n=normal;
    pos.z=depthAt(pos.xy);
    n=normalize(vec3(pos.z-depthAt(pos.xy+vec2(1.,0.)),pos.z-depthAt(pos.xy+vec2(0.,1.)),1.));
 ` +
    vertexEnd
  const quilt = custom(
    state,
    clothCode +
      `
  void main(){
   vec2 p=vLocal.xy;
   float gap=wall(p),edge=edgeAt(p.y)-p.x;
   if(gap<.28||edge<0.)discard;
   vec2 d=seam(p);
   vec2 which=floor(vec2(p.x+p.y,p.x-p.y)/56.);
   float v=mod(which.x+which.y,2.);
   vec3 base=mix(vec3(.42,.369,.739),vec3(.587,.507,.828),v);
   vec3 n=normalize(vNormal);
   vec3 c=velvet(base,n,normalize(cameraPosition-vWorld),p);
   float nearest=min(d.x,d.y);
   c*=1.-.27*gaussian(nearest,.95);
   c+=.116*gaussian(nearest,.67)*smoothstep(-.28,.28,cos(1.62*max(d.x,d.y)));
   c+=.11*gaussian(abs(gap-4.),.62)*smoothstep(-.34,.3,cos(1.63*p.x));
   c=mix(c,vec3(1.,.959,.86),title(p,true)*smoothstep(8.,34.,edge));
   if(edge<10.){
     float rib=sin(4.1*p.y+edge*.43);
     vec3 border=vec3(.996,.866,.794)+vec3(-.007,.06,.12)*gaussian(edge-4.,3.);
     if(edge>7.)border=vec3(.69,.592,.805);
     c=border*(.92+.19*n.y-.08*n.x+.054*rib-.31*gaussian(edge-.2,1.32)-.27*gaussian(edge-9.,2.));
   }
   c*=1.-.44*gaussian(gap,2.34);
   c*=1.-.69*oval(p-vec2(uX+4.,-7.),vec2(27.,29.));
   gl_FragColor=vec4(woven(c,p),1.);
  }`,
    clothVert
  )
  mesh(root, new T.PlaneGeometry(501, 88, 232, 46), quilt)
  const moon = pillow(root, state)
  const starlight = coat('#ffe190', 'velvet')
  const pearl = coat('#fff1dc', 'velvet')
  const skyStars = [
    [143, 14, 6],
    [129, -11, 2.9],
    [167, 25, 2],
    [218, 18, 4.2],
    [155, -25, 2],
    [222, -10, 2],
    [-148, -17, 4.6],
    [-131, 18, 2.7],
    [-59, 26, 1.5],
    [67, -26, 1.5],
    [83, 22, 1.3],
    [-97, -24, 1.4]
  ].map(([x, y, r], i) => star(root, i % 3 ? pearl : starlight, r, x, y, 6, 0.47 * sin(i * 11)))
  const cloud = group(root, 187, -3, 7)
  const puff = custom(
    state,
    `void main(){
    vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
    vec3 color=mix(vec3(.668,.622,.853),vec3(1.,.967,.925),smoothstep(-.9,.38,n.y));
    gl_FragColor=vec4(velvet(color,n,v,vWorld.xy),1.);
 }`
  )
  for (const [x, y, r, z] of [
    [-18, -3, 9, 0],
    [-10, 1, 11, 0],
    [1, 4, 14, 0.5],
    [14, -1, 10.5, 0],
    [21, -5, 7, 0],
    [-6, -5, 9, 3],
    [6, -4, 9, 4]
  ])
    ball(cloud, puff, x, y, z, r, r, r * 0.7)
  const drops = []
  for (const [x, y] of [
    [-13, -20],
    [10, -23]
  ]) {
    tube(
      cloud,
      starlight,
      [
        [x, -7, 0],
        [x, y, 0]
      ],
      0.43
    )
    drops.push(star(cloud, starlight, 4.1, x, y, 1, 0.12))
  }
  return ({ x, p, hover, grab, speed, tilt, time, burst, reduce, finish }) => {
    const breathe = reduce ? 0 : sin(time * 3.4)
    moon.handle.position.set(
      x * 0.978,
      -3.6 + tilt * 4 + hover * breathe * 1.6 + 1.1 * finish,
      34 + hover * 4
    )
    moon.handle.rotation.set(
      0.03 + tilt * 0.23,
      -0.09 + 0.28 * speed,
      -0.135 + 0.25 * speed + hover * breathe * 0.075 - 0.2 * finish
    )
    moon.buddy.rotation.z = 0.062 * breathe * hover - 0.47 * speed
    moon.buddy.position.y = -1.7 + hover * breathe * 1.8
    for (const obj of skyStars) {
      const size = 1 - smooth(obj.position.x - 33, obj.position.x - 3, x)
      obj.visible = size > 0.001
      obj.scale.setScalar(size * (1 + 0.11 * hover * sin(time * 4 + obj.position.x)))
    }
    const hide = smooth(124, 175, x)
    cloud.scale.setScalar(1 - hide)
    cloud.visible = hide < 0.999
    for (const s of drops) s.rotation.z = hover * 0.3 * sin(time * 3 + s.position.x)
  }
}

export { night }
