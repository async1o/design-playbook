// Оттиск цилиндра
import * as pc from 'playcanvas'
export default function mount(root){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=260
  root.append(canvas)
  const app=new pc.Application(canvas)
  const camera=new pc.Entity();camera.addComponent('camera',{clearColor:new pc.Color(.04,.12,.32)})
  camera.setPosition(0,0,2.1)
  const part=new pc.Entity();part.addComponent('render',{type:'cylinder'});part.setEulerAngles(35,0,32)
  const light=new pc.Entity();light.addComponent('light',{type:'directional',intensity:2});light.setEulerAngles(55,20,0)
  for(const node of [camera,part,light])app.root.addChild(node)
  app.start()
  return ()=>app.destroy()
}
