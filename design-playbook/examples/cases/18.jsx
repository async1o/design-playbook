// Полевые линии
import p5 from 'p5'
export default function mount(root){
  const sketch=new p5(p=>{
    p.setup=()=>{p.createCanvas(320,270);p.noLoop()}
    p.draw=()=>{
      p.noFill();p.stroke('#093692')
      for(let j=0;j<52;j++){
        p.beginShape()
        for(let x=5;x<315;x+=2)p.vertex(x,32+j*4+28*Math.sin(x/35+j*.094))
        p.endShape()
      }
    }
  },root)
  return ()=>sketch.remove()
}
