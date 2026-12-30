// Смесь пигментов
import * as spectral from 'spectral.js'
export default function mount(el){
  const blue=new spectral.Color('#002185'), yellow=new spectral.Color('#FCD200')
  const row=document.createElement('div')
  row.style.cssText='display:flex;width:88%;height:166px'
  for(let i=0;i<9;i++){
    const ink=spectral.mix([blue,1-i/8],[yellow,i/8]).toString()
    const sample=document.createElement('div')
    sample.title=ink;sample.style.cssText='flex:1;background:'+ink
    row.append(sample)
  }
  el.append(row)
}
