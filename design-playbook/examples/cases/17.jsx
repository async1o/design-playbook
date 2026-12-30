// Полутоновая печать
import { Application, Graphics } from 'pixi.js'
export default async function mount(el){
  const app=new Application()
  await app.init({width:260,height:260,backgroundAlpha:0,preference:'webgl'})
  el.append(app.canvas)
  const dots=new Graphics()
  for(let x=10;x<260;x+=16)for(let y=10;y<260;y+=16)
    dots.circle(x,y,4+3.7*Math.cos(Math.hypot(x-130,y-130)/11)).fill(0x144dba)
  app.stage.addChild(dots)
  return ()=>app.destroy(true,{children:true})
}
