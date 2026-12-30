// Offline integration tests. Run after assemble.mjs from any working directory.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, copyFileSync, unlinkSync, rmdirSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cards,cases,compiled,dir,find,read,scenarios} from './library.mjs'
import {buildLite,buildMap} from './lite.mjs'
import {search,compare,pairs} from './search.mjs'

const lite=buildLite().trim()
const map=buildMap().trim()
assert.equal(read('references/map.md'),map,'Устарела карта направлений')
assert.equal(read('references/lite.md'),lite,'Устарел Lite')
assert.deepEqual(JSON.parse(read('references/search.json')),JSON.parse(JSON.stringify(compiled)),'Пересоберите индекс')
const entries=lite.split('\n').filter(l=>/^- \d{3,} /.test(l))
const liteRows=new Map(entries.map(l=>[l.split(' ')[1],l]))
const mapIds=new Set([...map.matchAll(/(?:— |, )(\d{3,}) /g)].map(m=>m[1]))
assert.equal(entries.length,cards.length)
for(const c of cards){
  const entry=liteRows.get(c.id)
  assert.ok(entry?.includes(c.brief),c.id)
  assert.equal(mapIds.has(c.id),c.state!=='Архив',c.id)
  if(c.state==='Архив'){
    assert.ok(!find(c.id).length&&!find(c.name).length)
    continue
  }
  assert.ok(entry.includes('['+c.name+']('+c.url+')'))
  assert.equal(find(c.id)[0].id,c.id)
  assert.equal(find(c.name)[0].id,c.id)
}
const tasks=[
  ['Вращать 3D модель GLB кресла и менять обивку в React на слабом телефоне','101'],
  ['Карта пунктов самовывоза в React на слабом телефоне','072'],
  ['конфигуратор обивки в React с переключением материалов','006'],
  ['выбрать обивку кресла','023'],['Покрутить кресло','101'],
  ['Хочу рисовать связи между блоками','074'],['галерея с перелистыванием','032'],
  ['покажи точки самовывоза','072'],['плавная прокрутка с таймлайном','007'],
  ['чат с отменой ответа','048'],['график продаж по месяцам','038'],
  ['таблица с сортировкой','075'],['анимация текста','024'],
  ['product spin 360','101'],['keyboard accessible modal','082'],
  ['node editor','074'],['mix paints','066'],['map markers','072'],
  ['streaming chat','048'],['GLB material variants','101'],['карта сайта','041'],
  ['карта пунктов выдачи','072'],['ReactFlow','074'],['ThreeJS','002'],['EvilCharts','038']
]
for(const [q,expected] of tasks)assert.equal(find(q)[0]?.id,expected,q)
for(const [q,bad] of [
  ['анимация без GSAP',['001']],['smooth scroll without Lenis',['007']],
  ['карточка товара без 3D',['003','101','006','002']],
  ['форма без React',['082','023','078','016','006']],
  ['карта сайта',['072','068']],['prefers-reduced-motion',['005','001']],
  ['поле ввода без Base UI',['082']],['анимация без React и GSAP',['006','001']],
  ['форма на чистом CSS',['082','023','016']]
])assert.ok(!find(q).some(c=>bad.includes(c.id)),q)
assert.deepEqual(find('настрой базу данных'),[])
assert.deepEqual(find(''),[])
function ids(q){return find(q).map(c=>c.id)}
assert.ok(ids('панель с картой и карточкой товара').includes('072'))
assert.ok(ids('без GSAP и карта пунктов выдачи').includes('072'))
const execute=(root,args,error=false)=>{
  const p=spawnSync(process.execPath,[join(root,'scripts/find.mjs'),...args],{encoding:'utf8',timeout:10000})
  assert.equal(p.status,error?1:0,args.join(' ')+' '+p.stderr)
  if(error){assert.equal(p.stdout,'');assert.ok(p.stderr.trim())}
  else assert.ok(p.stdout.length>0&&p.stdout.length<=(args.includes('--budget')?Number(args[args.indexOf('--budget')+1]):8000))
  return p.stdout
}
const run=(...args)=>execute(dir,args)
// An explicit limit is optional. Cursor pages must cover every match once in order.
const rows=out=>Array.from(out.matchAll(/^(\d{3,}) /gm),m=>m[1])
const broad='лендинг с 3D и анимацией'
assert.ok(ids(broad).length>=15)
for(const q of ['плавная прокрутка с таймлайном','чат',broad]){
  const parts=pages(dir,[q])
  assert.ok(parts[0].startsWith('Найдено '+ids(q).length+' ·'))
  assert.deepEqual(parts.flatMap(rows),ids(q))
  assert.ok(parts.every(s=>s.length<=3000&&!s.includes('**Источники**')))
}
assert.deepEqual(rows(run('--limit','1','лендинг')),ids('лендинг').slice(0,1))
assert.deepEqual(rows(run('--limit','15',broad)),ids(broad).slice(0,15))
function pages(root,args){
  const parts=[]
  let offset=0
  for(;;){
    const text=execute(root,[...args,'--offset',String(offset)])
    parts.push(text)
    const next=text.match(/Далее --offset (\d+)/)
    if(!next)return parts
    assert.ok(Number(next[1])>offset&&parts.length<=cards.length+pairs.length+2)
    offset=Number(next[1])
  }
}
assert.deepEqual(pages(dir,[broad,'--limit','7','--budget','520']).flatMap(rows),ids(broad))
const many=['001','002','003','004','005','006','007','052','101']
const picked=pages(dir,['--pick',many.join(',')])
assert.ok(picked.length>1)
assert.deepEqual([...picked.join('\n').matchAll(/^### (\d+) ·/gm)].map(m=>m[1]),many)
for(const id of many)assert.ok(picked.some(part=>part.includes(read('references/tools/'+id+'.md').split(' В подборках — ')[0])))
assert.match(run('--compare','6,52'),/Конфликт.*React/)
assert.match(run('--pick','101,002'),/Конфликт.*Three/)
assert.match(run('--compare','7,1,1'),/Проверено в примере f/)
assert.match(run('--compare','1,5'),/Риск.*transform/)
assert.match(run('--compare','001,007,074'),/без данных о совместимости — 2/)
assert.match(run('--compare','004,063'),/без данных о совместимости — 1/)
assert.ok(compare(many).at(-1).includes('без данных'))
assert.match(run('--full','React Flow','--seen','074'),/уже прочитано/)
assert.deepEqual(pages(dir,['чат','--seen','048']).flatMap(rows),ids('чат'))
assert.ok(!run('чат','--seen','048').includes(find('048')[0].brief))
const main=JSON.parse(read('examples/package-lock.json')).packages
const legacy=JSON.parse(read('examples/legacy/package-lock.json')).packages
const fiber=main['node_modules/@react-three/fiber'],nlux=legacy['node_modules/@nlux/react']
for(const item of [fiber,nlux]){
  const conflict=compare(['006','052'])[0]
  assert.ok(conflict.includes(item.version)&&conflict.includes(item.peerDependencies.react))
}
const viewer=legacy['node_modules/@google/model-viewer']
for(const v of [viewer.version,viewer.peerDependencies.three,main['node_modules/three'].version,legacy['node_modules/three'].version])
  assert.ok(compare(['002','101'])[0].includes(v))
const keys=new Set()
for(const [a,b] of pairs){
  const key=[a,b].sort().join(',')
  assert.ok(a!==b&&find(a).length&&find(b).length&&!keys.has(key))
  keys.add(key)
}
assert.ok(!run('покрутить кресло').includes('**Источники**'))
assert.equal(run('--full','React Flow').trim(),read('references/tools/074.md'))
assert.equal(run('--pick','1,001'),run('--pick','1'))
assert.match(run('чат на React 19'),/Требует React 18/)
assert.match(run('кнопка без библиотек'),/встроенными средствами/)
assert.ok(run('--pick','016').length<run('--full','016').length)
assert.doesNotMatch(run('--pick','001'),/Сигналы выбора|Поиск — /)
assert.match(run('001'),/§\d/)
const mix=run('--pick','001,007','--example','f')
assert.ok(mix.includes(read('examples/cases/f.jsx'))&&mix.includes('gsap@')&&mix.includes('lenis@'))
assert.equal(mix.split('### ').length,3)
for(const x of cases)assert.ok(run('--example',x.id).includes(x.code))
assert.ok(run('--example','114').includes(read('examples/DESIGN.md')))
for(const [i,s] of scenarios.entries()){
  const result=run('--scenario',String(i+1))
  assert.ok(result.includes(s.trim())&&!scenarios.some(other=>other!==s&&result.includes(other.trim())))
}
for(const args of [
  ['--pick','105'],['--pick','0'],['--pick','1,missing'],['--compare','1,001'],
  ['--pick','../SKILL.md'],['--example','../SKILL'],['--example','003'],
  ['--scenario','0'],['--budget','256','--pick','074'],['--limit','0','чат'],
  ['--offset','-1','чат'],['--offset',String(ids('чат').length),'чат'],['--seen','105','чат'],
  ['--compare','1,105'],['--pick','1,2','--compare','1,2'],
  ['--pick','101','--full'],['--pick','001','--example','105']
])execute(dir,args,true)

// Large synthetic index: check actual command output at both ends, not just ranking.
const large={...compiled,cards:[...compiled.cards]}
for(let i=large.cards.length;i<10000;i++){
  const id=String(i+10000)
  large.cards.push({id,title:'fixture '+id,name:'Fixture '+id,signals:['fixture'],tags:'',brief:'test',state:'Обзор',recipes:[]})
}
assert.equal(search(large,'19999')[0].name,'Fixture 19999')
assert.deepEqual(search(large,'покрутить кресло'),find('покрутить кресло'))

// Neither the corpus nor the example tree is present. One card must suffice for --full.
const tmp=mkdtempSync(join(tmpdir(),'playbook-'))
const written=[]
try{
  mkdirSync(join(tmp,'scripts'))
  mkdirSync(join(tmp,'references/tools'),{recursive:true})
  const copy=f=>{copyFileSync(join(dir,f),join(tmp,f));written.push(join(tmp,f))}
  for(const f of ['scripts/find.mjs','scripts/search.mjs','references/search.json'])copy(f)
  assert.equal(execute(tmp,['покрутить кресло']),run('покрутить кресло'))
  copy('references/tools/101.md')
  assert.equal(execute(tmp,['--full','101']),run('--full','101'))
  // 002 is absent on disk. A seen card stays in compatibility checks without being opened.
  const fresh=execute(tmp,['--pick','002,101,101','--seen','2'])
  assert.ok(fresh.includes('Конфликт')&&fresh.includes('уже прочитано')&&fresh.includes(read('references/tools/101.md').split(' В подборках — ')[0]))
  assert.equal(fresh.split('### ').length,2)
  assert.deepEqual(pages(tmp,[broad]).flatMap(rows),ids(broad))
  writeFileSync(join(tmp,'references/tools/101.md'),'stale')
  execute(tmp,['--full','101'],true)
  writeFileSync(join(tmp,'references/search.json'),JSON.stringify(large))
  const count=large.cards.length-compiled.cards.length
  const first=execute(tmp,['fixture'])
  assert.ok(first.length<=3000&&first.startsWith('Найдено '+count+' ·'))
  assert.ok(first.includes('Далее --offset '+rows(first).length))
  const last=execute(tmp,['fixture','--offset',String(count-1)])
  assert.deepEqual(rows(last),['19999'])
  assert.ok(!last.includes('--offset'))
}finally{
  for(const path of written)unlinkSync(path)
  for(const d of ['scripts','references/tools','references',''])rmdirSync(join(tmp,d))
}

console.log('Проверены позиции ('+cards.length+'), задачи RU/EN ('+tasks.length+'), примеры ('+cases.length+'), сценарии ('+scenarios.length+'), пары ('+pairs.length+'), страницы, пропуск прочитанного и индекс на 10 000 записях.')
