// Печатный растр
import 'css-doodle'
export default function mount(el){
  const art=document.createElement('css-doodle')
  art.textContent='@grid: 11 / 238px; background:#17429c; margin:2px; border-radius: 50% 50% 0; transform:rotate(calc(@i * 13deg));'
  el.append(art)
  return ()=>art.remove()
}
