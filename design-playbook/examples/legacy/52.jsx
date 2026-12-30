// Локальный поток
import { AiChat, useAsStreamAdapter } from '@nlux/react'
import '@nlux/themes/nova.css'
import { createRoot } from 'react-dom/client'
function Preview(){
  const adapter=useAsStreamAdapter((_prompt,observer)=>{
    observer.next('Слой ')
    observer.next('готов')
    observer.complete()
  },[])
  return <AiChat adapter={adapter} displayOptions={{height:310,width:'100%'}}/>
}
export default function mount(el){const r=createRoot(el);r.render(<Preview/>);return ()=>r.unmount()}
