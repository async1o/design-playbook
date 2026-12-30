// Номер выпуска
import {NumberTicker} from '../.registry/15'
import {createRoot} from 'react-dom/client'
export default function mount(el,reduce){
  const r=createRoot(el)
  r.render(<b className="stamp">{reduce?'72':<NumberTicker value={72}/>}</b>)
  return ()=>r.unmount()
}
