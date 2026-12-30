// Ответ без сети
import {AssistantRuntimeProvider,useLocalRuntime,ComposerPrimitive as C,
  ThreadPrimitive as T,MessagePrimitive as M} from '@assistant-ui/react'
import {createRoot} from 'react-dom/client'
const adapter={async run(){return {content:[{type:'text',text:'Оттиск готов'}]}}}
function Chat(){
  const runtime=useLocalRuntime(adapter)
  return <AssistantRuntimeProvider runtime={runtime}><T.Root>
    <T.Messages>{()=> <M.Root><M.Parts/></M.Root>}</T.Messages>
    <C.Root><C.Input aria-label="Запрос" placeholder="Напечатайте запрос"/>
    <C.Send>Отправить</C.Send></C.Root>
  </T.Root></AssistantRuntimeProvider>
}
export default function mount(el){const r=createRoot(el);r.render(<Chat/>);return ()=>r.unmount()}
