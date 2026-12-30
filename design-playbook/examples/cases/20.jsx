// Волна штрихов
import { animate, stagger } from 'animejs'
export default function mount(root,reduce){
  root.innerHTML='<div style="display:flex;gap:4px">'+Array.from({length:16},(_,i)=>
    '<i style="background:#d63c17;width:9px;height:'+(60+6*i)+'px"></i>').join('')+'</div>'
  if(reduce)return
  const a=animate(root.querySelectorAll('i'),{scaleY:[.05,1],delay:stagger(33),duration:510})
  return ()=>a.revert()
}
