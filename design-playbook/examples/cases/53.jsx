// Только разрешённые формы
import {defineComponent,createLibrary,Renderer} from '@openuidev/react-lang'
import {z} from 'zod/v4'
import {createRoot} from 'react-dom/client'
const Tag=defineComponent({name:'Tag',description:'Номер пробы',
  props:z.object({no:z.string().max(6)}),component:({props})=><b className="stamp">{props.no}</b>})
const library=createLibrary({components:[Tag],root:'Tag'})
export default function mount(el){
  const r=createRoot(el)
  r.render(<Renderer library={library} response={'root = Tag("07")'} isStreaming={false}/>)
  return ()=>r.unmount()
}
