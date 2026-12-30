// Кнопка с подтверждением
import {Button} from '../.registry/16'
import {createRoot} from 'react-dom/client'
import {useState} from 'react'
function Proof(){
  const [ink,set]=useState(false)
  return <Button type="button" aria-pressed={ink} onClick={()=>set(!ink)}>
    {ink?'Проба выбрана':'Выбрать пробу'}</Button>
}
export default function mount(el){const r=createRoot(el);r.render(<Proof/>);return ()=>r.unmount()}
