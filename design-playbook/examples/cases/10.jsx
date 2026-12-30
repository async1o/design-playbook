// Две краски
import { Shader, LinearGradient } from 'shaders/react'
import { createRoot } from 'react-dom/client'
export default function mount(el){
  const r=createRoot(el)
  r.render(<Shader style={{width:250,height:250}}><LinearGradient colorA="#132d88" colorB="#f66931"/></Shader>)
  return ()=>r.unmount()
}
