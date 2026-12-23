import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  DirectionalLight,
  HemisphereLight,
  Vector3,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  NeutralToneMapping,
  Mesh,
  PlaneGeometry,
  OrthographicCamera,
  TextureLoader,
  ShaderMaterial,
  Vector2,
  NoToneMapping,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import paths from '../CAMERA_PLAN.json'

const vertexShader = `
varying vec2 vUv;
void main(){
 vUv=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
const fragmentShader = `
varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uResolution,uPointer;
uniform vec3 uInkColor,uPaperColor;
uniform float uTime,uProgress,uDotScale,uIntensity;
void main(){
 vec4 photo=texture2D(uTexture,vUv);
 vec2 grid=vUv*uResolution/uDotScale;
 vec2 center=(floor(grid)+.5)*uDotScale/uResolution;
 vec3 sampleRGB=texture2D(uTexture,center).rgb;
 float luma=dot(sampleRGB,vec3(.2126,.7152,.0722));
 float r=sqrt(1.-clamp(luma,0.,1.))*.61;
 float dist=length(fract(grid)-.5);
 float aa=max(.008,.58*fwidth(dist));
 float dotInk=1.-smoothstep(r-aa,r+aa,dist);
 vec3 press=mix(uPaperColor,uInkColor,dotInk);
 float lens=length(vUv-uPointer);
 float mask=1.-smoothstep(.148,.151,lens);
 vec3 rgb=mix(photo.rgb,press,uIntensity*uProgress*(1.-mask));
 float ring=1.-smoothstep(.001,.0035,abs(lens-.15));
 gl_FragColor=vec4(mix(rgb,vec3(.835,.937,.208),ring),max(photo.a,ring));
}`
export async function inspect(host, controls, labels, url, onFailure) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement,
    poster = host.querySelector('img')
  const camera = new PerspectiveCamera(paths.exhibit.fov, 1, 0.01, 2)
  const curve = new QuadraticBezierCurve3(...paths.exhibit.positions.map((p) => new Vector3(...p)))
  const scene = new Scene(),
    printScene = new Scene(),
    ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const fill = new HemisphereLight(0xfff9e9, 0x846b59, 1.05)
  const key = new DirectionalLight(0xffebd5, 2.4),
    rim = new DirectionalLight(0xcbe1ff, 3.2)
  rim.position.set(1, 0.4, -0.7)
  const opts = new URLSearchParams(location.search)
  if (!opts.has('noFill')) scene.add(fill)
  if (!opts.has('noRim')) scene.add(rim)
  scene.add(key)
  renderer.outputColorSpace = SRGBColorSpace
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const texture = await new TextureLoader().loadAsync(url('ball.webp'))
  const target = new Vector2(0.525, 0.52),
    pointer = target.clone()
  const uniforms = {
    uTexture: { value: texture },
    uPointer: { value: pointer },
    uTime: { value: 0 },
    uResolution: { value: new Vector2() },
    uProgress: { value: 1 },
    uDotScale: { value: 7 },
    uIntensity: { value: 1 },
    uPaperColor: { value: new Vector3(0.94, 0.94, 0.89) },
    uInkColor: { value: new Vector3(0.04, 0.055, 0.05) },
  }
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  printScene.add(plane)
  let mode = 'photo',
    model = null,
    promise = null,
    x = null,
    rotation = 0,
    tilt = 0,
    progress = 0.5,
    disposed = false,
    raf = 0,
    then = 0
  function draw() {
    if (disposed || mode === 'photo') return
    if (mode === 'print') {
      renderer.toneMapping = NoToneMapping
      renderer.render(printScene, ortho)
    } else if (model) {
      const t = reduce.matches ? 0.5 : progress
      curve.getPoint(t, camera.position)
      camera.lookAt(0, 0, 0)
      key.position.set(-1.6 + t * 1.6, 1, 1.25)
      model.rotation.set(tilt, rotation + (t - 0.5) * 0.8, 0)
      renderer.toneMapping = opts.has('noTone') ? NoToneMapping : NeutralToneMapping
      renderer.render(scene, camera)
    }
  }
  function paint(now) {
    raf = 0
    if (disposed || mode !== 'print') return
    const dt = Math.max(0.001, Math.min(0.064, (now - then) / 1000))
    then = now
    uniforms.uTime.value = now / 1000
    pointer.lerp(target, reduce.matches ? 1 : 1 - Math.exp(-16 * dt))
    draw()
    if (pointer.distanceToSquared(target) > 0.000002) raf = requestAnimationFrame(paint)
  }
  function focus(a, b) {
    target.set(Math.max(0, Math.min(1, a)), Math.max(0, Math.min(1, b)))
    if (!raf) {
      then = performance.now() - 16
      raf = requestAnimationFrame(paint)
    }
  }
  function resize() {
    if (disposed) return
    const cap = innerWidth < 761 ? 1.25 : 1.75
    renderer.setPixelRatio(Math.min(devicePixelRatio, cap))
    renderer.setSize(host.clientWidth, host.clientWidth, false)
    renderer.getDrawingBufferSize(uniforms.uResolution.value)
    uniforms.uDotScale.value = renderer.getPixelRatio() * (innerWidth < 761 ? 5 : 6.4)
    draw()
  }
  async function select(next) {
    mode = next
    controls.hidden = true
    host.classList.toggle('model', mode === 'model')
    if (mode === 'model' && !model) {
      poster.hidden = false
      canvas.hidden = true
      try {
        promise ??= new GLTFLoader().loadAsync(url('ball.glb')).then((g) => {
          model = g.scene
          scene.add(model)
        })
        await promise
      } catch {
        onFailure()
        return
      }
      if (mode !== next || disposed) return
    }
    canvas.hidden = mode === 'photo'
    poster.hidden = !canvas.hidden
    canvas.setAttribute('aria-label', labels()[mode])
    controls.hidden = mode !== 'model'
    draw()
  }
  function pointerAt(e) {
    const r = canvas.getBoundingClientRect()
    focus((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
  }
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'group')
  canvas.onpointerdown = (e) => {
    x = e.clientX
    canvas.setPointerCapture(e.pointerId)
    if (mode === 'print') pointerAt(e)
  }
  canvas.onpointermove = (e) => {
    if (mode === 'print') {
      if (!reduce.matches || x !== null) pointerAt(e)
    } else if (x !== null) {
      rotation += (e.clientX - x) * 0.013
      x = e.clientX
      draw()
    }
  }
  canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = () => (x = null)
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return
    e.preventDefault()
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
      dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')
    if (mode === 'print') {
      if (e.key === 'Home') focus(0.525, 0.52)
      else focus(target.x + 0.06 * dx, target.y + 0.06 * dy)
    } else {
      if (e.key === 'Home') rotation = tilt = 0
      else {
        rotation += dx * 0.36
        tilt -= dy * 0.28
      }
      draw()
    }
  }
  controls.querySelectorAll('[data-turn]').forEach(
    (b) =>
      (b.onclick = () => {
        rotation += (+b.dataset.turn * Math.PI) / 6
        draw()
      }),
  )
  controls.querySelector('#reset').onclick = () => {
    rotation = tilt = 0
    draw()
  }
  const observer = new ResizeObserver(resize)
  function dispose() {
    disposed = true
    cancelAnimationFrame(raf)
    observer.disconnect()
    model?.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    texture.dispose()
    plane.material.dispose()
    plane.geometry.dispose()
    renderer.dispose()
    canvas.remove()
    poster.hidden = false
    controls.hidden = true
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      dispose()
      onFailure()
    },
    { once: true },
  )
  addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) dispose()
    },
    { once: true },
  )
  canvas.hidden = true
  host.append(canvas)
  resize()
  observer.observe(host)
  return {
    select,
    update(t) {
      if (progress !== t) {
        progress = t
        if (mode === 'model') draw()
      }
    },
  }
}
