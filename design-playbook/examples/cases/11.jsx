// Точка схода
import { Renderer, Triangle, Program, Mesh } from 'ogl'
export default function mount(el){
  const r=new Renderer({width:400,height:320,preserveDrawingBuffer:true}), gl=r.gl
  el.append(gl.canvas)
  const geometry=new Triangle(gl)
  const program=new Program(gl,{
    vertex:'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}',
    fragment:'precision highp float;void main(){vec2 p=gl_FragCoord.xy-vec2(200.,160.);float s=sin(16.*atan(p.y,p.x)+length(p)*.07);gl_FragColor=vec4(.15+.7*step(0.,s),.23,.56,1.);}'})
  r.render({scene:new Mesh(gl,{geometry,program})})
  return ()=>{geometry.remove();program.remove()}
}
