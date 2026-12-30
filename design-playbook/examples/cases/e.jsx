// Фокус и перспектива
// Самостоятельная демонстрация наклона. Никаких внешних материалов.
export default function mount(el,reduce){
  const b=document.createElement('button')
  b.textContent='Лист 01'
  b.style.cssText='width:202px;height:246px;font:44px Georgia;background:repeating-radial-gradient(circle at 100% 0,#18346d 0 15px,#294985 16px 21px)'
  b.onclick=()=>{const pressed=b.getAttribute('aria-pressed')!=='true'
    b.setAttribute('aria-pressed',String(pressed));b.textContent=pressed?'Выбран':'Лист 01'}
  b.setAttribute('aria-pressed','false')
  if(!reduce&&matchMedia('(hover:hover)').matches){
    b.onpointermove=e=>{
      const r=el.getBoundingClientRect()
      const a=Math.max(-8,Math.min(8,(e.clientX-r.left-r.width/2)*.08))
      b.style.transform='perspective(700px) rotateY('+a+'deg)'
    }
    b.onpointerleave=b.onblur=()=>b.style.transform=''
  }
  el.append(b)
}
