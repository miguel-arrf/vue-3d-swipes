import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { PI, sin, cos, abs, sqrt, min, max, pow, hypot, exp } = Math
const TAU = 2 * PI
const clip = (t) => Math.max(0, Math.min(1, t))
function smooth(a, b, t) {
  const p = clip((t - a) / (b - a))
  return p * p * (3 - 2 * p)
}
const mix = (a, b, t) => a + (b - a) * t
const xyz = (...args) => new T.Vector3(...args)
function place(parent, child, x = 0, y = 0, z = 0) {
  parent.add(child)
  child.position.set(x, y, z)
  return child
}
function group(parent, ...at) {
  return place(parent, new T.Group(), ...at)
}
function mesh(parent, geometry, mat, ...at) {
  return place(parent, new T.Mesh(geometry, mat), ...at)
}
function ball(parent, mat, x, y, z, w, h = w, d = w, n = 36) {
  const m = mesh(parent, new T.SphereGeometry(1, n, Math.max(12, n / 2)), mat, x, y, z)
  m.scale.set(w, h, d)
  return m
}
function box(parent, mat, x, y, z, w, h, d, r) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 4, r), mat, x, y, z)
}
function tube(parent, mat, points, r, n = 28) {
  const curve = new T.CatmullRomCurve3(points.map((v) => xyz(...v)))
  return mesh(parent, new T.TubeGeometry(curve, n, r, 10, false), mat)
}
function bevel(parent, mat, shape, depth, r, ...pos) {
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: 5,
    curveSegments: 18
  })
  return mesh(parent, geo, mat, ...pos)
}
function buffer(vertices, indices) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
// Spin a section around the perimeter of a capsule. One continuous surface
// describes the outer wall, the rounded rim, and the inside wall of a recess.
function rail(section, half = 206, vertical = false) {
  const v = [],
    idx = [],
    count = 50,
    stride = 2 * (count + 1)
  for (const [r, z] of section) {
    for (const s of [1, -1])
      for (let i = 0; i <= count; i++) {
        const a = PI * (i / count - 0.5)
        const x = (half + cos(a) * r) * s,
          y = sin(a) * r * s
        if (vertical) v.push(-y, x, z)
        else v.push(x, y, z)
      }
  }
  for (let j = 1; j < section.length; j++)
    for (let i = 0; i < stride; i++) {
      const k = i + (j - 1) * stride,
        l = ((i + 1) % stride) + (j - 1) * stride
      idx.push(k, l, k + stride, l, l + stride, k + stride)
    }
  return buffer(v, idx)
}
function plate(r, half = 206, vertical = false) {
  const shape = new T.Shape()
  shape.absarc(half, 0, r, -PI / 2, PI / 2, false)
  shape.absarc(-half, 0, r, PI / 2, PI * 1.5, false)
  shape.closePath()
  const geo = new T.ShapeGeometry(shape, 48)
  if (vertical) geo.rotateZ(PI / 2)
  return geo
}
function heartPath(size) {
  const s = new T.Shape(),
    p = (x, y) => [x * size, y * size]
  s.moveTo(...p(0, -0.96))
  s.bezierCurveTo(...p(-0.34, -0.6), ...p(-1, -0.12), ...p(-1, 0.36))
  s.bezierCurveTo(...p(-1, 0.96), ...p(-0.33, 1.05), ...p(0, 0.52))
  s.bezierCurveTo(...p(0.33, 1.05), ...p(1, 0.96), ...p(1, 0.36))
  s.bezierCurveTo(...p(1, -0.12), ...p(0.34, -0.6), ...p(0, -0.96))
  return s
}

// Light in world space. A broad key, a cool fill and two long strip lights
// move across the surface as the model changes orientation.
const vertexHead = `
 float gaussian(float x,float w){float v=x/w; return exp(-v*v);}
 varying vec3 vWorld,vNormal,vLocal;
 uniform float uX,uP,uHover,uTime,uTravel,uFinish,uSpeed;
`
const vertexEnd = `
 vLocal=position;
 vWorld=(modelMatrix*vec4(pos,1.)).xyz;
 vNormal=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
 gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`
const baseVertex = vertexHead + 'void main(){vec3 pos=position,n=normal;' + vertexEnd
const studio = `
 varying vec3 vWorld,vNormal,vLocal;
 uniform vec3 tint;
 uniform vec4 finish;
 uniform float uX,uP,uHover,uTime,uFinish,uTravel,uSpeed;
 uniform vec4 uPose;
 uniform sampler2D letters;
 float sat(float x){return clamp(x,0.,1.);}
 float sq(float x){return x*x;}
 float gaussian(float x,float w){return exp(-sq(x/w));}
 float rnd(vec2 p){
   vec3 q=fract(vec3(p.xyx)*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float valueNoise(vec2 v){
   vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
   return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
 }
 float pill(vec2 p,float h){return length(vec2(max(0.,abs(p.x)-h),p.y));}
 float boxDistance(vec2 p,vec2 size,float r){
   vec2 d=abs(p)-size+r;
   return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
 }
 float fabric(vec2 p){
   float grain=rnd(floor(p*2.7))-.5;
   return (sin(4.6*p.x+4.1*p.y)+sin(4.5*p.y-4.1*p.x))*.012+grain*.081+(valueNoise(p*1.4)-.5)*.064;
 }
 float title(vec2 p,bool success){
   vec2 q=vec2(p.x/320.+.5,p.y/112.+(success?.25:.75));
   return texture2D(letters,q).a*step(abs(p.x),160.)*step(abs(p.y),27.);
 }
 vec3 light(vec3 base,vec3 N,float gloss,float roughness,float metal){
   vec3 V=normalize(cameraPosition-vWorld);
   vec3 key=normalize(vec3(-.48,.76,.8));
   float facing=max(0.,dot(N,V));
   float diff=dot(N,key);
   float lum=.61+.34*diff+.12*facing+.07*N.y;
   float flank=pow(max(1.-facing,0.),3.);
   vec3 result=base*(lum+vec3(.02,.015,.07)*max(-N.x,0.))+.043*flank;
   vec3 R=reflect(-V,N);
   vec3 k=normalize(vec3(-.58,.85,.77));
   float soft=pow(max(0.,dot(R,k)),mix(32.,3.,roughness));
   float rect=1.-smoothstep(.0,.025+roughness*.35,
      max(abs(R.x+.46)-.28,abs(R.y-.68)-.105));
   float strip=(1.-smoothstep(.0,.05+.25*roughness,
      max(abs(R.x-.77)-.065,abs(R.y-.28)-.40)));
   float gleam=soft*.46+(.57*rect+.42*strip)*(1.-roughness*.72)*smoothstep(-.2,.25,R.z)
      +.23*gaussian(R.y+.87,.08+.21*roughness)+flank*.35;
   result+=gloss*gleam*vec3(1.,.992,1.);
   if(metal>0.){
     float band=gaussian(R.y+.19*R.x-.4,.22)+.73*gaussian(R.y+.53,.13)
       +.35*gaussian(R.x-.63,.24)+.42*R.y;
     vec3 m=base*(.75+.48*band+.16*sin(R.x*9.+R.y*4.))+
       vec3(1.,.9,.63)*(gleam*.9+.32*pow(max(R.y,0.),4.));
     result=mix(result,m,metal);
   }
   return result;
 }
`
function material(color, gloss = 0.1, rough = 0.5, metal = 0, grain = 0) {
  const rgb = new T.Color(color).convertLinearToSRGB()
  return new T.ShaderMaterial({
    uniforms: { tint: { value: rgb }, finish: { value: new T.Vector4(gloss, rough, metal, grain) } },
    vertexShader: baseVertex,
    fragmentShader:
      studio +
      `void main(){
    vec3 n=normalize(vNormal);
    vec3 c=light(tint,n,finish.x,finish.y,finish.z);
    c+=finish.w*(rnd(floor(vLocal.xy*2.6+vLocal.z*.53))-.5);
    gl_FragColor=vec4(c,1.);
  }`
  })
}
function shader(state, body, vert = baseVertex, config = {}) {
  return new T.ShaderMaterial({
    uniforms: state,
    vertexShader: vert,
    fragmentShader: studio + body,
    ...config
  })
}
const typeScale = 6
function makeState() {
  const result = {}
  for (const k of ['uP', 'uX', 'uSpeed', 'uHover', 'uTime', 'uTravel', 'uFinish']) result[k] = { value: 0 }
  result.uPose = { value: new T.Vector4() }
  const canvas = document.createElement('canvas')
  canvas.width = 320 * typeScale
  canvas.height = 112 * typeScale
  const texture = new T.CanvasTexture(canvas)
  texture.anisotropy = 4
  result.letters = { value: texture }
  return result
}
function lettering(uniforms, label, success, split) {
  const texture = uniforms.letters.value
  const canvas = texture.image
  const ctx = canvas.getContext('2d')
  ctx.setTransform(typeScale, 0, 0, typeScale, 0, 0)
  ctx.clearRect(0, 0, 320, 112)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'center'
  ctx.fillStyle = 'white'
  for (const [i, text] of [label, success].entries()) {
    let size = 26.5
    function measure() {
      ctx.font = '770 ' + size + 'px "Little Swipes", system-ui, sans-serif'
      ctx.letterSpacing = -size * 0.037 + 'px'
      return ctx.measureText(text)
    }
    let metrics = measure()
    if (metrics.width > 232) {
      size *= 232 / metrics.width
      metrics = measure()
    }
    const offset = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) * 0.5
    const y = 28 + i * 56 + offset
    // Leave the ball and the net a clear lane between the words.
    if (split?.[i]) {
      const [a, b] = divideLabel(ctx, text)
      const width = 140 - split[i]
      ctx.textAlign = 'right'
      ctx.fillText(a, 160 - split[i], y, width)
      ctx.textAlign = 'left'
      ctx.fillText(b, 160 + split[i], y, width)
      ctx.textAlign = 'center'
    } else ctx.fillText(text, 160, y)
  }
  texture.needsUpdate = true
}

function tray(parent, material) {
  return mesh(
    parent,
    rail([
      [40, -7],
      [42.2, -6.5],
      [43.5, -5.3],
      [44, -3.2],
      [44, 1],
      [43.9, 2.4],
      [43.45, 3.8],
      [42.75, 4.7],
      [41.8, 5.25],
      [40.6, 5.6],
      [39.65, 5.55],
      [38.7, 5.2],
      [37.95, 4.6],
      [37.45, 3.4],
      [37.2, 2.25],
      [37.04, 1.35],
      [36.67, 0.66],
      [36.1, 0.19],
      [35.3, 0]
    ]),
    material
  )
}

// The newer materials share a warm bounce, a skylight, tall white reflectors
// and a dark studio flag. Reflections follow each mesh's world-space normal.
const atelier =
  studio +
  `
 float sqrLen(vec2 v){return dot(v,v);}
 float oval(vec2 p,vec2 size){vec2 q=p/size;return exp(-dot(q,q));}
 float spot(vec3 r,vec3 look,float spread){return exp((dot(r,normalize(look))-1.)/spread);}
 float windowLight(vec3 r,vec2 c,vec2 size,float blur){
   return (1.-smoothstep(-blur,blur,boxDistance(r.xy-c,size,.06)))*smoothstep(-.05,.35,r.z);
 }
 float softbox(vec3 r,float blur){
   return windowLight(r,vec2(-.49,.52),vec2(.315,.125),blur)
    +.66*windowLight(r,vec2(.755,.19),vec2(.074,.36),blur*1.6)
    +.57*windowLight(r,vec2(-.25,-.85),vec2(.63,.039),blur*.81)
    +.23*spot(r,vec3(-.4,.74,.5),.084);
 }
 vec3 brushed(vec3 metal,vec3 n,vec3 v,float r,float textureGrain){
    vec3 ref=reflect(-v,n);
    float phi=ref.x*.87+ref.y*.58;
    float band= .61+.31*sin(phi*6.2+ref.z*1.6)+.19*cos(phi*11.4-ref.y*2.)
       +.18*cos(ref.x*4.+ref.y*8.6);
    band+=.36*gaussian(ref.y-.54*ref.x-.05,.26);
    band+=.19*gaussian(ref.y-.54*ref.x+.12,.068);
    band+=.18*gaussian(ref.y-.54*ref.x-.18,.032);
    band-=.2*gaussian(phi-.24,.11);
    float fr=pow(1.-sat(dot(v,n)),3.);
    vec3 light=vec3(.87,.916,1.)*max(ref.y,0.)+vec3(1.,.86,.75)*max(0.,-ref.y);
    return metal*(mix(band,.84,r*.42)+textureGrain+.12*light)+
      mix(metal,vec3(1),.29)*(.8*softbox(ref,.016+r*.37)+.19*fr);
 }
 vec3 rubber(vec3 color,vec3 n,vec3 v,float clearcoat,float blur){
    float key=dot(n,normalize(vec3(-.68,.78,.62)));
    vec3 r=reflect(-v,n);
    float fr=pow(1.-sat(dot(n,v)),3.);
    float shade=.68+.33*key+.108*n.z;
    vec3 ambient=vec3(.04,.09,.18)*max(n.x,0.)+.19*max(0.,-n.y)*vec3(.9,.6,.3);
    vec3 res=color*(shade+ambient);
    res+=clearcoat*softbox(r,blur)*vec3(1.,.997,.971);
    res+=clearcoat*(.29*spot(r,vec3(0.,1.,-.28),.18)+.21*spot(r,vec3(-1.,0.,-.23),.079));
    res+=fr*(vec3(.10,.106,.12)+.15*color);
    return res;
 }
 vec3 velvet(vec3 base,vec3 n,vec3 v,vec2 uv){
    float fuzz=rnd(uv*vec2(.73,2.4))-.5;
    n=normalize(n+vec3(.064*fuzz,.06*(valueNoise(uv*1.4)-.5),0.));
    float light=dot(n,normalize(vec3(-.54,.8,.56)));
    float rim=pow(1.-sat(dot(n,v)),2.35);
    vec3 c=base*(.79+.31*light+.024*(valueNoise(uv*.34)-.5));
    c+=rim*(base*.22+.09)*(.7+.5*n.y);
    c+=base*fuzz*.098+fuzz*.023+base*.045*(valueNoise(uv*vec2(1.7,.58))-.5);
    return c;
 }
`
function coat(hex, finish = 'satin', roughness = 0.45, gloss = 0.36) {
  const tint = { value: new T.Color(hex).convertLinearToSRGB() }
  const mat = new T.ShaderMaterial({
    uniforms: { tint, finish: { value: new T.Vector4(roughness, gloss, 0, 0) } },
    vertexShader: baseVertex,
    fragmentShader:
      atelier +
      `
  void main(){
   vec3 N=normalize(vNormal),V=normalize(cameraPosition-vWorld);
   float grain=.057*(rnd(floor(vLocal.xy*vec2(1.3,3.8))+vLocal.z*.071)-.5);
   vec3 result=${finish === 'metal' ? 'brushed(tint,N,V,finish.x,grain)' : finish === 'velvet' ? 'velvet(tint,N,V,vLocal.xy+vWorld.xy*.085)' : 'rubber(tint,N,V,finish.y,finish.x*.35)'};
   gl_FragColor=vec4(result,1.);
 }`
  })
  return mat
}
function custom(state, frag, vert = baseVertex, opts = {}) {
  return new T.ShaderMaterial({
    uniforms: state,
    vertexShader: vert,
    fragmentShader: atelier + frag,
    ...opts
  })
}
function randomSource(seed = 83) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
// Closed cross-sections along an arbitrary spine, with a continuous seam.
function loft(rows, cols, fn, reverse = false) {
  const v = [],
    idx = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < cols; i++) {
      v.push(...fn(j / rows, (i * TAU) / cols))
      if (j === rows) continue
      const k = j * cols + i,
        l = j * cols + ((i + 1) % cols)
      if (reverse) idx.push(k, l, k + cols, l, l + cols, k + cols)
      else idx.push(k, k + cols, l, l, k + cols, l + cols)
    }
  return buffer(v, idx)
}
function hermite(points, t) {
  const m = points.length - 1
  const i = min(m - 1, Math.floor(t * m)),
    k = t * m - i
  const a = points[max(0, i - 1)],
    b = points[i],
    c = points[i + 1],
    d = points[min(m, i + 2)]
  return b.map(
    (v, j) =>
      v +
      0.5 * k * (c[j] - a[j] + k * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + k * (3 * (v - c[j]) + d[j] - a[j])))
  )
}
function drum(root, mat, x, y, z, r, h, n = 56) {
  const obj = mesh(root, new T.CylinderGeometry(r, r, h, n), mat, x, y, z)
  obj.rotation.x = PI / 2
  return obj
}
function torus(root, mat, x, y, z, r, d) {
  return mesh(root, new T.TorusGeometry(r, d, 12, 72), mat, x, y, z)
}
// Centered profile turned around the local z axis, front first.
function revolve(profile, sides = 92, distort = null) {
  return loft(profile.length - 1, sides, (t, a) => {
    const [r, z] = profile[Math.round(t * (profile.length - 1))]
    const radius = distort ? distort(r, a, z) : r
    return [cos(a) * radius, sin(a) * radius, z]
  })
}
function batch(root, geo, mat, count) {
  const b = new T.InstancedMesh(geo, mat, count)
  b.frustumCulled = false
  b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(b)
  return b
}
const instancedVertex =
  vertexHead +
  `
 void main(){
  vec3 pos=(instanceMatrix*vec4(position,1.)).xyz;
  vec3 n=normalize(mat3(instanceMatrix)*normal);
 ` +
  vertexEnd
function multi(root, geo, mat, count) {
  mat.vertexShader = instancedVertex
  const obj = batch(root, geo, mat, count)
  const temp = new T.Object3D()
  let len = 0
  return {
    put(x, y, z, rx, ry, rz, w = 1, h = w, d = w) {
      temp.position.set(x, y, z)
      temp.rotation.set(rx, ry, rz, 'ZXY')
      temp.scale.set(w, h, d)
      temp.updateMatrix()
      obj.setMatrixAt(len++, temp.matrix)
    },
    flush() {
      obj.count = len
      obj.instanceMatrix.needsUpdate = true
      len = 0
    }
  }
}

function divideLabel(ctx, text) {
  const words = text.trim().split(/\s+/)
  const middle = ctx.measureText(text).width * 0.5
  let best = Infinity,
    split = 1
  for (let j = 1; j < words.length; j++) {
    const d = abs(ctx.measureText(words.slice(0, j).join(' ')).width - middle)
    if (d < best) {
      best = d
      split = j
    }
  }
  return [words.slice(0, split).join(' '), words.slice(split).join(' ')]
}
function rod(parent, m, a, b, r, r2 = r, sides = 20) {
  const dir = xyz(...b).sub(xyz(...a))
  const obj = mesh(parent, new T.CylinderGeometry(r2, r, dir.length(), sides), m)
  obj.position.set(...a).addScaledVector(dir, 0.5)
  obj.quaternion.setFromUnitVectors(xyz(0, 1, 0), dir.normalize())
  return obj
}
function accentBatch(root, hex, count = 24) {
  const s = new T.Shape()
  s.moveTo(0, 1)
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.5 * i
    s.quadraticCurveTo(0.089 * (sin(a) + cos(a)), 0.089 * (cos(a) - sin(a)), cos(a), -sin(a))
  }
  return multi(root, new T.ShapeGeometry(s, 5), material(hex, 0.28), count)
}
function gleams(root) {
  const gold = accentBatch(root, '#ffcb36'),
    white = accentBatch(root, '#ffffe9')
  return (x, y, t, wide = 38, h = 32) => {
    for (let j = 0; j < 13; j++) {
      const a = j * 2.39
      const f = clip((t - j * 0.021) / 0.51)
      const r = (0.43 + 0.64 * f) * (0.76 + 0.22 * cos(8 * j))
      const size = (j % 3 === 0 ? 5.3 : 3.4) * sin(f * PI)
      if (size > 0.04)
        (j % 2 ? white : gold).put(
          x + cos(a) * wide * r,
          y + sin(a) * h * r,
          48,
          0,
          0,
          0.24 + f * 0.42,
          size * 0.69,
          size,
          1
        )
    }
    white.flush()
    gold.flush()
  }
}
const printOnSurface = `
 vec3 letteringAt(vec3 base,vec2 p,vec3 ink,vec3 shadow,float outT,float inT){
   float mask=title(p,false)*outT+title(p,true)*inT;
   float bottom=title(p+vec2(.12,1.35),false)*outT+title(p+vec2(.12,1.35),true)*inT;
   return mix(mix(base,shadow,.67*bottom),ink,mask);
 }
`
function softPatch(root, color, alpha = 1, blend = T.NormalBlending) {
  const u = { tone: { value: new T.Color(color).convertLinearToSRGB() }, strength: { value: alpha } }
  const m = custom(
    u,
    `
  uniform vec3 tone;
  uniform float strength;
  void main(){
    float f=max(0.,1.-dot(vLocal.xy,vLocal.xy));
    gl_FragColor=vec4(tone,f*f*f*strength);
  }`,
    baseVertex,
    { transparent: true, depthWrite: false, blending: blend }
  )
  const patch = mesh(root, new T.PlaneGeometry(2, 2), m)
  patch.renderOrder = blend === T.NormalBlending ? 1 : 4
  return (x, y, z, rx, ry, a = alpha) => {
    patch.position.set(x, y, z)
    patch.scale.set(rx, ry, 1)
    u.strength.value = a
  }
}

function star(root, mat, size, x, y, z, angle) {
  const shape = loft(
    30,
    60,
    (t, a) => {
      const b = PI * (t - 0.5),
        r = size * cos(b) * (0.845 + 0.21 * sin(5 * a) * pow(cos(b), 1.74))
      return [cos(a) * r, sin(a) * r, size * 0.54 * sin(b)]
    },
    true
  )
  const obj = mesh(root, shape, mat, x, y, z)
  obj.rotation.z = angle
  return obj
}

function sqNum(a) {
  return a * a
}

export {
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
  abs,
  tube,
  sqNum,
  hypot,
  exp,
  xyz,
  buffer,
  loft,
  hermite,
  star,
  sqrt,
  min,
  max,
  pow,
  bevel,
  batch,
  RoundedBoxGeometry,
  heartPath,
  material,
  shader,
  tray,
  studio,
  makeState,
  lettering
}
