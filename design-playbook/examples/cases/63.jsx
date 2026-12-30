// Линии рельефа
import {terrain} from '@lucasmarkes/hairline'
export default function mount(el,reduce){
  const box=document.createElement('div')
  box.style.cssText='width:min(310px,95%);aspect-ratio:1;background:#18356c'
  el.append(box)
  const figure=terrain(box,{play:!reduce,theme:'light'})
  return ()=>figure.destroy()
}
