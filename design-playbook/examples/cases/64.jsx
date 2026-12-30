// Знак из символов
import {Ascii} from 'ascii.rest/react'
import {donut} from 'ascii.rest/pieces'
import {createRoot} from 'react-dom/client'
export default function mount(el,reduce){
  if(reduce){el.textContent='( ( • ) )';return}
  const r=createRoot(el)
  r.render(<div aria-hidden="true" style={{width:'fit-content',fontSize:'clamp(7px,1.8vw,11px)'}}><Ascii piece={donut}/></div>)
  return ()=>r.unmount()
}
