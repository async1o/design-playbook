// Offline integration tests. Run after assemble.mjs from any working directory.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, copyFileSync, unlinkSync, rmdirSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cards,cases,compiled,dir,find,read,scenarios} from './library.mjs'
import {buildLite,buildMap} from './lite.mjs'
import {search} from './search.mjs'

const lite=buildLite().trim()
const map=buildMap().trim()
assert.equal(read('references/map.md'),map,'Устарела карта направлений')
assert.equal(read('references/lite.md'),lite,'Устарел Lite')
assert.deepEqual(JSON.parse(read('references/search.json')),JSON.parse(JSON.stringify(compiled)),'Пересоберите индекс')
for(const c of cards){
  assert.equal(lite.split('\n').filter(l=>l.startsWith('- '+c.id+' ')).length,1,c.id)
  assert.ok(lite.includes(c.brief))
  assert.equal(map.includes(c.id+' '+c.name),c.state!=='Архив',c.id)
  if(c.state==='Архив'){
    assert.ok(!find(c.id).length&&!find(c.name).length)
    continue
  }
  assert.ok(lite.includes('['+c.name+']('+c.url+')'))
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
  ['streaming chat','048'],['GLB material variants','101'],['карта сайта','041']
]
for(const [q,expected] of tasks)assert.equal(find(q)[0]?.id,expected,q)
for(const [q,bad] of [
  ['анимация без GSAP',['001']],['smooth scroll without Lenis',['007']],
  ['карточка товара без 3D',['003','101','006','002']],
  ['форма без React',['082','023','078','016','006']],
  ['карта сайта',['072','068']],['prefers-reduced-motion',['005','001']],
  ['поле ввода без Base UI',['082']]
])assert.ok(!find(q).some(c=>bad.includes(c.id)),q)
assert.deepEqual(find('настрой базу данных'),[])
assert.deepEqual(find(''),[])
const execute=(root,args,error=false)=>{
  const p=spawnSync(process.execPath,[join(root,'scripts/find.mjs'),...args],{encoding:'utf8',timeout:10000})
  assert.equal(p.status,error?1:0,args.join(' ')+' '+p.stderr)
  if(error){assert.equal(p.stdout,'');assert.ok(p.stderr.trim())}
  else assert.ok(p.stdout.length>0&&p.stdout.length<=8000)
  return p.stdout
}
const run=(...args)=>execute(dir,args)
assert.equal(run('плавная прокрутка с таймлайном').trim().split('\n').length,3)
assert.equal(run('--limit','1','лендинг').trim().split('\n').length,1)
assert.ok(!run('покрутить кресло').includes('**Источники**'))
assert.equal(run('--full','React Flow').trim(),read('references/tools/074.md'))
assert.equal(run('--pick','1,001').trim(),read('references/tools/001.md'))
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
  ['--pick','105'],['--pick','0'],['--pick','1,2,3,4'],['--pick','1,missing'],
  ['--pick','../SKILL.md'],['--example','../SKILL'],['--example','003'],
  ['--scenario','0'],['--budget','256','--pick','074'],['--limit','10','чат'],
  ['--pick','101','--full'],['--pick','001','--example','105']
])execute(dir,args,true)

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
  writeFileSync(join(tmp,'references/tools/101.md'),'stale')
  execute(tmp,['--full','101'],true)
}finally{
  for(const path of written)unlinkSync(path)
  for(const d of ['scripts','references/tools','references',''])rmdirSync(join(tmp,d))
}

// Scale fixture uses invented entries only in memory. The returned shortlist stays bounded.
const large={...compiled,cards:[...compiled.cards]}
for(let i=large.cards.length;i<10000;i++){
  const id=String(i+10000)
  large.cards.push({id,title:'fixture '+id,name:'Fixture '+id,signals:['fixture'],tags:'',brief:'test',state:'Обзор',recipes:[]})
}
assert.equal(search(large,'19999')[0].name,'Fixture 19999')
assert.deepEqual(search(large,'покрутить кресло').slice(0,3),find('покрутить кресло').slice(0,3))
console.log('Проверено',cards.length,'позиций,',tasks.length,'задач RU/EN,',cases.length,'проб и',scenarios.length,'сценариев. Ограничения, выборочное чтение и тест индекса на 10 000 записях прошли.')
