// Пружина переключателя
import { motion, MotionConfig } from 'motion/react'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
function Switch(){
  const [on, set] = useState(false)
  return <MotionConfig reducedMotion="user"><button aria-pressed={on}
    onClick={()=>set(!on)} style={{width:188,textAlign:'left'}}>
    <motion.span style={{display:'block',width:60,textAlign:'center'}}
      animate={{x:on?88:0}} transition={{type:'spring',stiffness:290,damping:26}}>
      {on?'НОЧЬ':'ДЕНЬ'}</motion.span></button></MotionConfig>
}
export default function mount(el){const r=createRoot(el);r.render(<Switch/>);return ()=>r.unmount()}
