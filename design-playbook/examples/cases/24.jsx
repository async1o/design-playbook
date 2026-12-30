// Заголовок по словам
import {TextEffect} from '../.registry/24'
import {createRoot} from 'react-dom/client'
export default function mount(el,reduce){
  const r=createRoot(el)
  const title='Краска на бумаге'
  r.render(<h2 style={{textAlign:'center',fontSize:'clamp(23px,6vw,66px)',letterSpacing:'-.05em'}}>
    <span className="sr-only">{title}</span><span aria-hidden="true">{reduce?title:<TextEffect as="span" per="word" preset="fade">{title}</TextEffect>}</span></h2>)
  return ()=>r.unmount()
}
