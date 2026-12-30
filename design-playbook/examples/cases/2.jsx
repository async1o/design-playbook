// Скрученная орбита
import * as T from 'three'
export default function mount(root) {
  const renderer = new T.WebGLRenderer({ antialias:true, alpha:true })
  const camera = new T.PerspectiveCamera(42,1,.1,20)
  camera.position.z = 4.8
  const scene = new T.Scene()
  const knot = new T.Mesh(new T.TorusKnotGeometry(.93,.27,168,18,3,5),
    new T.MeshNormalMaterial({flatShading:true}))
  scene.add(knot)
  root.append(renderer.domElement)
  const draw = () => {
    const s = Math.min(root.clientWidth, root.clientHeight)
    renderer.setSize(s,s)
    renderer.render(scene,camera)
  }
  const ro = new ResizeObserver(draw)
  ro.observe(root)
  draw()
  return () => { ro.disconnect(); knot.geometry.dispose(); knot.material.dispose(); renderer.dispose() }
}
