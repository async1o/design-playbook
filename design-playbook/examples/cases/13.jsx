// Счётчик тиража
import CountUp from '../.registry/13'
import {createRoot} from 'react-dom/client'
export default function mount(el,reduce){
  const r=createRoot(el)
  r.render(<b className="stamp">{reduce?'120':<CountUp to={120} duration={.7}/>}</b>)
  return ()=>r.unmount()
}
