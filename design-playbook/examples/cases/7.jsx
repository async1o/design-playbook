// Локальная лента
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
export default function mount(root,reduce){
  root.innerHTML='<section tabindex="0" aria-label="Архив" style="height:230px;overflow:auto;width:80%"><div></div></section>'
  const wrapper=root.firstChild, content=wrapper.firstChild
  for(const name of ['01   Лёд','02   Вода','03   Туман','04   Ливень','05   Роса']){
    const h=document.createElement('h2');h.textContent=name;content.append(h)
  }
  if(reduce)return
  const l=new Lenis({wrapper,content,autoRaf:true,lerp:.14})
  return ()=>l.destroy()
}
