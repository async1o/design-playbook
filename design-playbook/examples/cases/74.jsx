// Схема двух этапов
import {ReactFlow} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {createRoot} from 'react-dom/client'
const nodes=['Эскиз','Тираж'].map((label,i)=>({id:String(i),data:{label},position:{x:i*80,y:i*110}}))
export default function mount(el){
  const r=createRoot(el)
  r.render(<div style={{width:'100%',height:300}}><ReactFlow defaultNodes={nodes}
    defaultEdges={[{id:'one',source:'0',target:'1'}]} fitView zoomOnScroll={false}/></div>)
  return ()=>r.unmount()
}
