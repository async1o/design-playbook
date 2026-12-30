// Орбита камеры
import {Engine,Scene,ArcRotateCamera,MeshBuilder,HemisphericLight,Vector3,StandardMaterial,Color3} from '@babylonjs/core'
export default function mount(root){
  const c=document.createElement('canvas');c.width=c.height=278;root.append(c)
  const engine=new Engine(c,true,{preserveDrawingBuffer:true})
  const scene=new Scene(engine)
  const eye=new ArcRotateCamera('eye',1,1,6,Vector3.Zero(),scene)
  eye.attachControl(c,true)
  new HemisphericLight('day',Vector3.Up(),scene)
  const ring=MeshBuilder.CreateTorus('ring',{diameter:3,thickness:.8,tessellation:48},scene)
  ring.material=new StandardMaterial('ink',scene)
  ring.material.diffuseColor=new Color3(1,.2,.04)
  engine.runRenderLoop(()=>scene.render())
  return ()=>{eye.detachControl();engine.stopRenderLoop();scene.dispose();engine.dispose()}
}
