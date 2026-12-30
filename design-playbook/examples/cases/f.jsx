// Шкала прокрутки · Lenis + GSAP
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

export default function mount(root, reduce){
  root.innerHTML=`<div style="width:82%">
    <div style="font:13px monospace;margin-bottom:12px">ПЕЧАТНЫЙ ЦИКЛ / 06</div>
    <div aria-hidden="true" style="background:#fff;height:6px"><div data-ink style="height:100%;background:#a82c0c;transform-origin:left"></div></div>
    <section tabindex="0" aria-label="Этапы печати" style="height:232px;overflow:auto;overscroll-behavior:contain;margin-top:12px"><div></div></section>
  </div>`
  const wrapper=root.querySelector('section'), content=wrapper.firstChild
  const ink=root.querySelector('[data-ink]')
  for(const [i,name] of ['Форма','Краска','Проба','Приладка','Тираж','Сушка'].entries()){
    const stage=document.createElement('h2')
    stage.style.height='76px'
    stage.textContent='0'+(i+1)+' / '+name
    content.append(stage)
  }
  if(reduce){ink.parentElement.hidden=true;return}
  gsap.registerPlugin(ScrollTrigger)
  const lenis=new Lenis({wrapper,content,autoRaf:false,lerp:.16})
  const tick=seconds=>lenis.raf(seconds*1000)
  const sync=()=>ScrollTrigger.update()
  function onKey(e){
    if(e.target!==wrapper||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
    if(e.key!=='Home'&&e.key!=='End')return
    e.preventDefault()
    lenis.scrollTo(e.key==='Home'?0:lenis.limit,{immediate:true})
  }
  wrapper.addEventListener('keydown',onKey)
  lenis.on('scroll',sync)
  gsap.ticker.add(tick)
  const scene=gsap.context(()=>{
    gsap.fromTo(ink,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{
      scroller:wrapper,start:0,end:()=>wrapper.scrollHeight-wrapper.clientHeight,scrub:true
    }})
  },root)
  return ()=>{
    wrapper.removeEventListener('keydown',onKey)
    gsap.ticker.remove(tick)
    lenis.off('scroll',sync)
    scene.revert()
    lenis.destroy()
  }
}
