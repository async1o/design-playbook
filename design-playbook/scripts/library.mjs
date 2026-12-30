import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
export const dir=fileURLToPath(new URL('../',import.meta.url))
export const read=file=>fs.readFileSync(dir+file,'utf8').replaceAll('\r','').trim()
export const list=file=>fs.readdirSync(dir+file)
import {norm,search,searchIndex} from './search.mjs'
export {norm}
export const cards=list('references/tools').filter(f=>/^\d{3,}\.md$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b)).map(f=>{
  const id=f.slice(0,-3), path='references/tools/'+f, body=read(path)
  const name=body.split('\n')[0].split(' · ')[1]
  const lead=body.split('\n')[2]?.replace(/^\*\*Когда выбирать\*\* — /,'')
  const signals=(body.match(/^Сигналы выбора — (.+)\.$/m)?.[1]||'').split(',').map(norm).filter(Boolean)
  const tags=body.split('Поиск — ')[1]||''
  const state=body.includes('**Граница проверки** — Браузер')?'Браузер':
    body.includes('**Граница проверки** — CLI')?'CLI':
    body.includes('**Граница проверки** — Только учёт')?'Архив':'Обзор'
  const brief=body.match(/^\*\*Коротко\*\* — (.+)$/m)?.[1]
  const url=body.match(/^\*\*Источники\*\* — \[[^\]]+\]\((https:[^)]+)\)/m)?.[1]
  return {id,path,body,name,lead,tags,state,signals,brief,url}
})
export const routes=read('references/routes.md').split('\n').filter(l=>l.startsWith('| ')&&!l.startsWith('| Задача')).map(l=>{
  const [title,terms,ids,hint]=l.split('|').slice(1).map(s=>s.trim())
  return {title,terms:terms.split(',').map(norm),ids:ids.split(' '),hint}
})
export const cases=['cases','legacy'].flatMap(d=>list('examples/'+d).filter(f=>f.endsWith('.jsx')).map(f=>{
  const id=f.slice(0,-4),file='examples/'+d+'/'+f,code=read(file)
  return {id,file,code,title:code.split('\n')[0].slice(3)}
})).sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}))
const lookup=new Map(cards.map(c=>[c.id,c]))
export const byNumber=n=>lookup.get(String(n).padStart(3,'0'))
export const titleOf=n=>byNumber(n)?.name||n
export const index=cards.map(c=>'| ['+c.id+' · '+c.name+'](tools/'+c.id+'.md) | '+c.state+' | '+c.lead+' |').join('\n')
export const scenarios=read('references/scenarios.md').split(/(?=^### \d+\. )/m).slice(1)
for(const card of cards){
  card.example=cases.find(x=>Number(x.id)===Number(card.id))?.id
  if(card.id==='114')card.example='114'
  card.recipes=scenarios.flatMap(s=>s.match(new RegExp('\\b'+card.id+'\\b'))?[Number(s.match(/^### (\d+)/)[1])]:[])
}
export const compiled=searchIndex(cards,routes)
export const find=q=>search(compiled,q)
