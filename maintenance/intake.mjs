// Authoring only. Run from a checkout, never from the installed skill.
import fs from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
import {cards,norm} from '../design-playbook/scripts/library.mjs'
import {canonical,sourceKey,ledger,loadSources,pad,linkSources,inspectSources} from './sources.mjs'

const key=s=>norm(s).replaceAll(' ','')
const text=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const lookup=new Map(cards.map(c=>[c.id,c]))
const known=loadSources()
const prior=raw=>{
  const key=sourceKey(raw)
  return known.find(s=>sourceKey(s.url)===key)
}
const save=(file,data)=>{
  const tmp=new URL(file.href+'.'+process.pid+'.tmp')
  fs.writeFileSync(tmp,data,{flag:'wx'})
  fs.renameSync(tmp,file)
}

function preview(raw,names){
  const found=prior(raw)
  console.log(canonical(raw),found?'Уже есть № '+found.id+' · '+found.scope:'Новая публикация № '+(known.at(-1).id+1))
  const aliases=new Set()
  for(const s of known)for(const item of s.items)if(item.as)aliases.add(key(item.as)+'/'+item.id)
  for(const name of names){
    const hits=cards.filter(c=>key(c.name)===key(name)||aliases.has(key(name)+'/'+c.id)||
      c.url===name||c.url&&new URL(c.url).hostname===name||c.tags.split(/\s+/).includes(name))
    console.log(name,'→',hits.map(c=>c.id+' '+c.name+' ['+c.state+']').join(', ')||'проверь домен и репозиторий')
  }
  console.log('Следующий ID инструмента',pad(Number(cards.at(-1).id)+1))
}

function run([op,file,...rest]){
  if(!op)throw Error('intake.mjs URL [названия...] | --dry-run FILE | --apply FILE | --check | --report')
  if(!op.startsWith('--'))return preview(op,[file,...rest].filter(Boolean))
  if(op==='--check'||op==='--report'){
    const {summary,markdown}=linkSources(known,cards)
    const pending=cards.filter(c=>c.pending)
    if(pending.length)throw Error('Ссылки требуют синхронизации: '+pending.map(c=>c.id).join(', '))
    console.log(op==='--report'?markdown:summary)
    return
  }
  if(!['--apply','--dry-run'].includes(op)||!file||rest.length)throw Error('Укажите один JSON-файл публикации.')
  const record=JSON.parse(text(file))
  record.url=canonical(record.url)
  const found=prior(record.url)
  if(found)record.url=found.url
  record.id??=found?.id??known.at(-1).id+1
  if(found&&!isDeepStrictEqual(found,record))throw Error('Уже есть № '+found.id+'. Сверьте сведения вручную, повтор не записан.')
  const rows=found?known:[...known,record]
  if(new Set(cards.map(c=>key(c.name))).size!==cards.length)throw Error('Проверь повтор названия в карточках.')
  const {summary}=linkSources(rows,cards)
  const pending=cards.filter(c=>c.pending)
  console.log(summary,'· № '+record.id,'· изменения карточек',pending.map(c=>c.id).join(', ')||'нет')
  if(op!=='--apply')return
  // Validate all input before writing. Retrying after an interruption fills only missing citations.
  if(!isDeepStrictEqual(known,loadSources()))throw Error('Журнал изменён, повторите сверку.')
  if(!found)save(ledger,JSON.stringify(rows,null,2)+'\n')
  for(const c of pending)save(new URL('../design-playbook/'+c.path,import.meta.url),c.body+'\n')
}
try{
  inspectSources(known,lookup)
  run(process.argv.slice(2))
}catch(e){console.error(e.message);process.exitCode=1}
