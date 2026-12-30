// Рукописная помета
import { TegakiRenderer } from 'tegaki/react'
import caveat from 'tegaki/fonts/caveat'
import { createRoot } from 'react-dom/client'
export default function mount(el,reduce){
  if(reduce){el.textContent='Papier';return}
  const r=createRoot(el)
  r.render(<TegakiRenderer font={caveat} style={{fontSize:'66px'}}>Papier</TegakiRenderer>)
  return ()=>r.unmount()
}
