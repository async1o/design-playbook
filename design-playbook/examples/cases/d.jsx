// Плавающая вёрстка
// Один объект, две ширины. Контент важнее фиксированного брейкпоинта окна.
export default function mount(el){
  el.innerHTML='<style>.proof{container:proof / inline-size;width:90%}.proof section{display:grid;gap:14px;background:#fff;padding:19px;overflow-wrap:anywhere}.proof b{font:36px/1 Georgia;color:#ad3112}@container proof (min-width:32rem){.proof section{grid-template-columns:1fr 2fr}}</style><div class="proof"><section><b>Среда<br>09.04</b><div><h2>Печать на ткани</h2>Двухцветный оттиск на хлопке. Принесите светлую ткань без рисунка.</div></section></div>'
}
