// Огранка по нажатию
import { Canvas } from '@react-three/fiber'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
function Sample(){
  const [fine,set]=useState(false)
  return <><Canvas frameloop="demand" style={{width:'66%',height:250}}>
    <mesh rotation={[.4,.25,.3]}><icosahedronGeometry args={[2,fine?2:0]}/>
      <meshNormalMaterial flatShading/></mesh></Canvas>
    <button aria-pressed={fine} onClick={()=>set(!fine)}>{fine?'320 граней':'20 граней'}</button></>
}
export default function mount(el){const r=createRoot(el);r.render(<Sample/>);return ()=>r.unmount()}
