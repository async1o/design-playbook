import fs from 'node:fs'
import {parseArgs} from 'node:util'
import {search,compare} from './search.mjs'

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r','').trim()
const usage=[
  'node scripts/find.mjs "задача"  [--limit N] [--offset N] [--full]',
  'node scripts/find.mjs --compare 001,007,005',
  'node scripts/find.mjs --pick 001,007  [--seen 001] [--example f] [--scenario 1]',
  'node scripts/find.mjs --example 048   или   --scenario 4',
  'По умолчанию все совпадения. --full открывает первую карточку. --seen отмечает ранее прочитанные ID.',
  'Размер страницы --budget 256..12000 знаков UTF-16, поиск 3000, детали 8000. Для продолжения замени --offset.'
].join('\n')
const fail=message=>{throw Error(message)}
function number(s,min,max=Number.MAX_SAFE_INTEGER){
  if(!/^\d+$/.test(s)||Number(s)<min||Number(s)>max)fail('Нужно целое число от '+min+' до '+max+'.')
  return Number(s)
}

// Pages contain complete entries. Offsets count entries, including the optional scenario and example.
function page(items,render,{offset,limit,budget,heading='',separator='\n'}){
  const total=items.length
  if(offset>=total)fail('Смещение вне выдачи. Всего '+total+'.')
  const rows=[]
  let length=0
  for(let i=offset;i<total&&rows.length<limit;i++){
    const row=render(items[i])
    const next=i+1<total?'\nДалее --offset '+(i+1):''
    const extra=(rows.length?separator.length:0)+row.length
    const needed=heading.length+length+extra+next.length+1
    if(needed>budget){
      if(!rows.length)fail('Для целого блока нужно '+needed+' знаков. Увеличьте --budget или разделите запрос.')
      break
    }
    length+=extra
    rows.push(row)
  }
  const end=offset+rows.length
  return heading+rows.join(separator)+(end<total?'\nДалее --offset '+end:'')
}

function details(c,full){
  const body=read('references/tools/'+c.id+'.md')
  if(!body.startsWith('### '+c.id+' · '+c.name+'\n')||!body.includes('**Коротко** — '+c.brief+'\n')||body.includes('**Граница проверки** — Только учёт'))
    fail('Индекс устарел. Пересоберите его по references/update.md.')
  // Keep the API, license and primary sources intact as the list of videos grows.
  if(full)return body
  return body.split('\n\nСигналы выбора — ')[0].replace(/ В подборках — (.+)$/m,(line,items)=>{
    const count=(items.match(/№ \d+ · /g)||[]).length
    return count>3?' Упоминаний — '+count+'. См. '+c.id+'.md.':line
  })
}

function example(id,legacy){
  const md=id==='114'
  const file=md?'DESIGN.md':(legacy?'legacy/':'cases/')+id+'.jsx'
  const fence=String.fromCharCode(96).repeat(3)
  const note=md?'Проверка CLI.':/^[a-z]/.test(id)?'Дополнительная проба.':'Проверенная проба из стенда.'
  return note+' examples/'+file+' · зависимости и запуск в references/lab.md\n\n'+fence+(md?'md':'jsx')+'\n'+read('examples/'+file)+'\n'+fence
}

function scenario(n){
  const scene=read('references/scenarios.md').split(/(?=^### \d+\. )/m).find(s=>s.startsWith('### '+n+'. '))
  if(!scene)fail('Нет такого сценария.')
  return 'Сценарий применения. Совместимость проверяй отдельно.\n\n'+scene.trim()
}

function run(){
  const str={type:'string'},flag={type:'boolean'}
  const {values:v,positionals}=parseArgs({allowPositionals:true,options:{
    pick:str,example:str,scenario:str,compare:str,seen:str,offset:str,limit:str,budget:str,full:flag,help:flag
  }})
  if(v.help)return usage
  const opts={offset:number(v.offset??'0',0),limit:v.limit===undefined?Infinity:number(v.limit,1),budget:number(v.budget??'8000',256,12000)}
  const index=JSON.parse(read('references/search.json'))
  if(index.version!==1)fail('Пересоберите индекс по references/update.md.')
  const lookup=new Map(index.cards.map(c=>[c.id,c]))
  const card=id=>lookup.get(id)||fail('Нет доступной карточки '+id+'.')
  const ids=s=>[...new Set(s.split(',').map(t=>card(String(number(t.trim(),1)).padStart(3,'0')).id))]
  const seen=new Set(v.seen===undefined?[]:ids(v.seen))
  const query=positionals.join(' ').trim()
  const extras=v.scenario!==undefined||v.example!==undefined
  if(v.compare!==undefined){
    if(query||v.full||v.pick!==undefined||extras)fail('Передайте --compare отдельно от поиска и чтения.')
    const list=ids(v.compare)
    if(list.length<2)fail('Для сравнения нужны разные ID.')
    return page(compare(list),s=>s,opts)
  }

  const blocks=[]
  const addCard=c=>blocks.push(seen.has(c.id)?()=>c.id+' '+c.name+' · уже прочитано':()=>details(c,v.full))
  let heading=''
  if(v.pick!==undefined){
    if(query||v.full)fail('Для --pick укажите только ID, без запроса и --full.')
    const list=ids(v.pick)
    for(const note of compare(list))blocks.push(()=>note)
    list.forEach(id=>addCard(card(id)))
  }else if(query){
    const hits=search(index,query)
    if(!hits.length)return 'Нет совпадений. Уточните действие или найдите направление в references/map.md. Для простого случая рассмотрите встроенные средства проекта.'
    if(v.full)addCard(hits[0])
    else{
      if(extras)fail('Для примера или сценария укажите --pick, --full или запросите его отдельно.')
      const total=hits.length
      const direct=hits.filter(c=>c.direct).length
      heading='Найдено '+total+(direct?' · по признакам (*) '+direct:'')+' · по теме '+(total-direct)+'\n'
      if(hits[0].nativeOnly)heading+='Только как ориентиры. Реализуй встроенными средствами.\n'
      return page(hits,c=>{
        const prefix=c.id+' '+c.name+(c.direct?' *':'')+' · '
        if(seen.has(c.id))return prefix+'уже прочитано'
        const scenario=c.direct&&c.recipes?.length?' · §'+c.recipes.join(','):''
        return prefix+c.brief+' ['+c.state+(c.example?' '+c.example:'')+scenario+(c.notice?' · '+c.notice:'')+']'
      },{...opts,heading,budget:v.budget===undefined?3000:opts.budget})
    }
  }else if(v.full||!extras)fail(usage)
  if(v.scenario!==undefined){
    const n=number(v.scenario,1)
    blocks.push(()=>scenario(n))
  }
  if(v.example!==undefined){
    const id=/^[a-z][a-z0-9-]*$/.test(v.example)?v.example:String(number(v.example,1))
    const tool=/^\d/.test(id)?card(id.padStart(3,'0')):null
    if(tool&&tool.example!==id)
      fail('Для '+id+' нет проверенного примера. См. границу проверки в карточке.')
    blocks.push(()=>example(id,tool?.legacy))
  }
  return page(blocks,fn=>fn(),{...opts,heading,separator:'\n\n'})
}
try{console.log(run())}catch(e){
  console.error(e.code==='ENOENT'?'Файл не найден. Проверьте номер примера и комплектность пакета.':e.message)
  process.exitCode=1
}
