// Винтовая раскладка
// Независимый эскиз механики HorizonX и Bencho. Только DOM и CSS.
export default function mount(root,reduce){
  const scene=document.createElement('div')
  scene.style.cssText='width:100%;height:258px;position:relative;perspective:800px'
  const pages=Array.from('АБВГД', (letter,i)=>{
    const sheet=document.createElement('b')
    sheet.style.cssText='position:absolute;left:calc(50% - 45px);top:64px;width:90px;height:120px;text-align:center;font:82px/120px Georgia;color:white'
    sheet.style.background=['#142146','#bd3914','#145945','#5748a2','#283c92'][i]
    sheet.textContent=letter
    scene.append(sheet)
    return sheet
  })
  let current=0
  const next=document.createElement('button')
  function show(){
    pages.forEach((s,i)=>{
      const offset=(i-current+7)%5-2
      const x=Math.min(scene.clientWidth*.18,112)*offset
      s.style.zIndex=String(3-Math.abs(offset))
      s.style.transform='translate('+x+'px,'+offset*29+'px) rotateY('+offset*28+'deg)'
      s.setAttribute('aria-hidden',String(offset!==0))
      if(!reduce)s.style.transition='transform 360ms ease'
    })
    next.textContent='Дальше · '+(current+1)+' / 5'
  }
  next.onclick=()=>{current=(current+1)%5;show()}
  root.append(scene,next)
  const ro=new ResizeObserver(show);ro.observe(scene);show()
  return ()=>ro.disconnect()
}
