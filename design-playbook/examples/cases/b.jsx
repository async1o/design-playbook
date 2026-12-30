// Отмена потока
// Локальная модель управления запросом без ключа и сервера.
export default function mount(el){
  el.innerHTML='<section><p role="status">Ожидание</p><button>Начать</button></section>'
  const state=el.querySelector('p'), b=el.querySelector('button')
  let timer=null, generation=0
  function stop(){
    ++generation
    clearTimeout(timer)
    timer=null
    state.textContent='Остановлено'
    b.textContent='Повторить'
  }
  b.onclick=()=>{
    if(timer!==null)return stop()
    b.textContent='Остановить'
    const id=++generation
    state.textContent='Собираю палитру…'
    timer=setTimeout(()=>{
      if(id!==generation)return
      state.textContent='Готово · 5 цветов'
      timer=null
      b.textContent='Повторить'
    },1250)
  }
  return stop
}
