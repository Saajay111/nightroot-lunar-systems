import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

/** Parts of the CAD model that turn together as the drill. */
const AUGER = ["auger_nose", "nose_set_screw", "nose_nut"]

export type PodRenderer = {
  /** Width / height of the rendered image. */
  aspect: number
  /** Where the pod sits inside the image, as fractions of its height. */
  top: number
  bottom: number
  /** Renders the pod with the auger turned to `angle` and returns a transparent canvas. */
  render: (angle: number, height: number, dpr: number) => HTMLCanvasElement
  dispose: () => void
}

/** Renders the team's NightRoot CAD model offscreen so it can be composited into a 2D scene. */
export async function createPodRenderer(url: string): Promise<PodRenderer> {
  const gltf = await new GLTFLoader().loadAsync(url)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.85
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.45
  const key = new THREE.DirectionalLight(0xfff3dc, 2.2)
  key.position.set(-3, 3, 4)
  const rim = new THREE.DirectionalLight(0x62a7ea, 3.2)
  rim.position.set(4, 1, -2)
  scene.add(key, rim)

  const model = gltf.scene
  model.getObjectByName("tether_cable")?.removeFromParent() // the schematic draws its own tether
  const auger = new THREE.Group()
  const root = model.getObjectByName("NightRoot_pod") ?? model
  root.add(auger) // the model is Z-up inside this node, so the drill axis is local Z
  AUGER.forEach((name) => { const part = root.getObjectByName(name); if (part) auger.add(part) })

  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide })
  const shell = new THREE.MeshStandardMaterial({ color: 0xd8cfb8, metalness: 0.05, roughness: 0.48 })
  const nose = root.getObjectByName("auger_nose")
  nose?.traverse((o) => { if (o instanceof THREE.Mesh) o.material = brass })
  for (const name of ["body", "cap"]) root.getObjectByName(name)?.traverse((o) => { if (o instanceof THREE.Mesh) o.material = shell })
  scene.add(model)

  const box = new THREE.Box3().setFromObject(model)
  const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3())
  const pad = 1.08
  const aspect = (Math.max(size.x, size.z) * 1.25) / (size.y * pad)
  const fov = 18
  const dist = (size.y * pad) / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2))
  const camera = new THREE.PerspectiveCamera(fov, aspect, dist * 0.1, dist * 3)
  const tilt = THREE.MathUtils.degToRad(11) // look slightly down so the flights read as a spiral
  camera.position.set(centre.x, centre.y + dist * Math.sin(tilt), centre.z + dist * Math.cos(tilt))
  camera.lookAt(centre)
  model.rotation.y = 0.5

  let sized = ""
  return {
    aspect,
    top: (1 - 1 / pad) / 2,
    bottom: 1 - (1 - 1 / pad) / 2,
    render(angle, height, dpr) {
      const key = `${Math.round(height)}@${dpr}`
      if (key !== sized) {
        renderer.setPixelRatio(dpr)
        renderer.setSize(Math.round(height * aspect), Math.round(height), false)
        sized = key
      }
      auger.rotation.z = angle
      renderer.render(scene, camera)
      return renderer.domElement
    },
    dispose() {
      scene.environment?.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
