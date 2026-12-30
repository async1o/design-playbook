// Ручное управление кадром
import { getProject } from '@theatre/core'
export default function mount(el){
  el.innerHTML='<label>Угол <input type="range" min="0" max="90" value="15"></label><b class="stamp">N</b>'
  const sheet=getProject('Type Lab').sheet('Compass')
  const obj=sheet.object('Letter',{angle:15})
  const off=obj.onValuesChange(({angle})=>el.lastChild.style.transform='rotate('+angle+'deg)')
  el.querySelector('input').oninput=e=>{obj.initialValue={angle:+e.target.value}}
  return off
}
