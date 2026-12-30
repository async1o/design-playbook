import fs from 'node:fs'
import {parseArgs} from 'node:util'
import {search} from './search.mjs'

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r','').trim()
const usage=[
  'node scripts/find.mjs "задача"  [--limit 1..5]  [--full]',
  'node scripts/find.mjs --pick 001,007  [--example f]  [--scenario 1]',
  'node scripts/find.mjs --example 048   или   --scenario 4',
  'По умолчанию три подсказки. --full открывает первую карточку. --pick принимает до трёх ID через запятую.',
  'Лимит ответа --budget 256..12000 знаков UTF-16, обычно 8000. Большие блоки запрашивай отдельно.'
].join('\n')
const fail=message=>{throw Error(message)}
function number(s,min,max){
  if(!/^\d+$/.test(s)||Number(s)<min||Number(s)>max)fail('Нужно целое число от '+min+' до '+max+'.')
  return Number(s)
}
function run(){
  const str={type:'string'},flag={type:'boolean'}
  const {values:v,positionals}=parseArgs({allowPositionals:true,options:{
    pick:str,example:str,scenario:str,limit:str,budget:str,full:flag,help:flag
  }})
  if(v.help)return usage
  const limit=number(v.limit??'3',1,5),budget=number(v.budget??'8000',256,12000)
  const index=JSON.parse(read('references/search.json'))
  if(index.version!==1)fail('Пересоберите индекс по references/update.md.')
  const card=id=>index.cards.find(c=>c.id===id)||fail('Нет доступной карточки '+id+'.')
  const blocks=[]
  const query=positionals.join(' ').trim()
  const details=c=>{
    const body=read('references/tools/'+c.id+'.md')
    if(!body.startsWith('### '+c.id+' · '+c.name+'\n')||!body.includes('**Коротко** — '+c.brief+'\n')||body.includes('**Граница проверки** — Только учёт'))
      fail('Индекс устарел. Пересоберите его по references/update.md.')
    blocks.push(body)
  }
  if(v.pick!==undefined){
    if(query||v.full)fail('Для --pick укажите только ID, без запроса и --full.')
    const ids=[...new Set(v.pick.split(',').map(s=>String(number(s.trim(),1,Number.MAX_SAFE_INTEGER)).padStart(3,'0')))]
    if(ids.length>3)fail('Выберите до трёх инструментов на один этап.')
    ids.forEach(id=>details(card(id)))
  }else if(query){
    const hits=search(index,query).slice(0,limit)
    if(!hits.length)return 'Нет совпадений. Уточните действие или найдите направление в references/map.md. Для простого случая рассмотрите встроенные средства проекта.'
    if(v.full)details(hits[0])
    else blocks.push(hits.map(c=>[
      c.id+' '+c.name+' ['+c.state+']',c.brief,
      c.example?'Пример '+c.example+'.':'',c.recipes.length?'Сценарий '+c.recipes.join(', ')+'.':''
    ].filter(Boolean).join(' ')).join('\n'))
  }else if(v.full||v.example===undefined&&v.scenario===undefined)fail(usage)
  if(v.scenario!==undefined){
    const n=number(v.scenario,1,999)
    const scene=read('references/scenarios.md').split(/(?=^### \d+\. )/m).find(s=>s.startsWith('### '+n+'. '))
    if(!scene)fail('Нет такого сценария.')
    blocks.push('Сценарий применения. Совместимость проверяй отдельно.\n\n'+scene.trim())
  }
  if(v.example!==undefined){
    const key=v.example
    const id=/^[a-z]$/.test(key)?key:String(number(key,1,Number.MAX_SAFE_INTEGER))
    if(/^\d/.test(id)&&card(id.padStart(3,'0')).example!==id)
      fail('Для '+id+' нет проверенного примера. См. границу проверки в карточке.')
    const md=id==='114'
    const file=md?'DESIGN.md':(['52','101'].includes(id)?'legacy/':'cases/')+id+'.jsx'
    const fence=String.fromCharCode(96).repeat(3)
    const note=md?'Проверка CLI.':/^[a-z]$/.test(id)?'Дополнительная проба.':'Проверенная проба из стенда.'
    blocks.push(note+' examples/'+file+' · зависимости и запуск в references/lab.md\n\n'+fence+(md?'md':'jsx')+'\n'+read('examples/'+file)+'\n'+fence)
  }
  const result=blocks.join('\n\n')
  if(result.length+1>budget)fail('Нужно '+(result.length+1)+' знаков. Уменьшите выборку или запросите пример отдельно.')
  return result
}
try{console.log(run())}catch(e){
  console.error(e.code==='ENOENT'?'Файл не найден. Проверьте номер примера и комплектность пакета.':e.message)
  process.exitCode=1
}
