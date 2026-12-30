// Динамика тиража
// Только движок Recharts. Собственная подача данных.
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {createRoot} from 'react-dom/client'
export default function mount(el,reduce){
  const data=[12,0,9,null,16].map((n,i)=>({n,day:['Пн','Вт','Ср','Чт','Пт'][i]}))
  const r=createRoot(el)
  r.render(<figure style={{margin:0,width:'94%'}}>
    <ResponsiveContainer width="100%" height={200}><BarChart data={data}>
      <XAxis dataKey="day"/><YAxis width={35}/><Tooltip/>
      <Bar dataKey="n" name="Листов" fill="#163568" isAnimationActive={!reduce} animationDuration={400}/>
    </BarChart></ResponsiveContainer>
    <figcaption style={{textAlign:'center'}}>{data.map(d=>d.day+' '+(d.n??'нет данных')).join(' · ')}</figcaption>
  </figure>)
  return ()=>r.unmount()
}
