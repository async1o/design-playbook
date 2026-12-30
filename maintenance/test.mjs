// Exercise authoring in a disposable checkout. No network or third-party packages.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,readFileSync,writeFileSync,realpathSync,rmSync} from 'node:fs'
import {join,basename,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {canonical,sourceKey} from './sources.mjs'

const video='https://youtu.be/abcdefghijk?si=test'
const shorts='https://www.youtube.com/shorts/abcdefghijk'
assert.equal(canonical(video),canonical(shorts))
assert.equal(canonical('https://example.org/a?id=1&utm_source=x#time'),'https://example.org/a?id=1')
assert.equal(sourceKey('https://instagram.com/p/A-b/?img_index=2'),sourceKey('https://www.instagram.com/reel/A-b/'))
for(const url of ['http://example.org','https://x:y@example.org','https://example.org/?token=x','local:../demo'])assert.throws(()=>canonical(url))

const base=realpathSync(tmpdir()),tmp=mkdtempSync(join(base,'playbook-intake-'))
const read=f=>readFileSync(join(tmp,f),'utf8').replaceAll('\r','')
const write=(f,s)=>writeFileSync(join(tmp,f),s)
const run=(script,args,ok=true)=>{
  const p=spawnSync(process.execPath,[script,...args],{cwd:tmp,encoding:'utf8',timeout:30000})
  assert.equal(p.status,ok?0:1,p.stderr||p.stdout)
  return ok?p.stdout:p.stderr
}
const intake=(...args)=>run('maintenance/intake.mjs',args)
const draft=(data,mode='--apply',ok=true)=>{
  write('draft.json',JSON.stringify(data))
  return run('maintenance/intake.mjs',[mode,'draft.json'],ok)
}
const ledger='maintenance/sources.json',skill='design-playbook/',refs=skill+'references/'
try{
  for(const path of [ledger,'maintenance/sources.mjs','maintenance/intake.mjs',skill]){
    cpSync(new URL('../'+path,import.meta.url),join(tmp,path),{recursive:true,
      filter:p=>!['node_modules','.registry','shots','dist','coverage'].includes(basename(p))})
  }
  intake('--check')
  assert.match(intake('https://instagram.com/p/Dg-Y2cbTqyP/?img_index=2','ReactFlow'),/Уже есть № 1[\s\S]+074 React Flow/)
  const initial=read(ledger),source=refs+'tools/001.md',before=read(source)
  const record={url:video,reviewed:'2026-12-30',scope:'frames',audio:'unchecked',items:[{id:'001',at:'00:12',as:'FixtureAlias'}]}
  for(const items of [[{id:'999999999',at:'00:12'}],[{id:'001',at:'00:65'}],[...record.items,...record.items]]){
    draft({...record,items},'--apply',false)
  }
  draft({...record,scope:'unavailable',note:'blocked'},'--apply',false)
  assert.equal(read(ledger),initial)
  assert.equal(read(source),before)

  const id=String(Math.max(1000,...JSON.parse(initial).flatMap(s=>s.items.map(t=>Number(t.id)+1))))
  const file=refs+'tools/'+id+'.md',route=refs+'routes.md'
  const fixture=before.replace('001 · GSAP',id+' · FixtureXYZ')
    .replace(/^\*\*Граница проверки\*\*.+$/m,'**Граница проверки** — Обзор.')
    .replace(/^\*\*Источники\*\*.+$/m,'**Источники** — [Sample](https://example.org/).')
    .replace(/^Сигналы выбора.+$/m,'Сигналы выбора — samplemarker.')
    .replace(/^Поиск — .+$/m,'Поиск — samplemarker.')
  record.items.push({id,at:'00:13'})
  write(file,fixture.replace('FixtureXYZ','ThreeJS'))
  assert.match(draft(record,'--apply',false),/повтор названия/)
  write(file,fixture)
  write(route,read(route).replace(/( \| \d{3,}(?: \d{3,})*) \| /,'$1 '+id+' | '))
  draft(record,'--dry-run')
  assert.equal(read(ledger),initial)
  assert.equal(read(source),before)
  assert.equal(read(file),fixture)
  draft(record)
  const saved=read(ledger),updated=read(source)
  assert.deepEqual(JSON.parse(saved).slice(0,-1),JSON.parse(initial))
  assert.ok(updated.includes(canonical(shorts)))
  assert.match(intake(shorts,'FixtureAlias'),/Уже есть[\s\S]+001 GSAP/)
  draft({...record,url:shorts})
  assert.equal(read(ledger),saved)
  assert.equal(read(source),updated)
  draft({...record,url:shorts,audio:'checked'},'--apply',false)
  assert.equal(read(ledger),saved)
  write(source,before) // restore one missing citation after an interrupted write
  draft(record)
  assert.equal(read(source),updated)
  draft({...record,url:'local:unavailable-fixture',scope:'unavailable',items:[],note:'Login required'})
  draft({...record,url:'local:slide-fixture',scope:'slides',items:[{id,at:'2'}]})
  intake('--check')
  assert.match(intake('--report'),/Login required/)
  run(skill+'scripts/assemble.mjs',['book.md'])
  for(const f of ['book.md','book_LITE.md',refs+'index.md',refs+'map.md'])assert.ok(read(f).includes('FixtureXYZ'),f)
  assert.ok(run(skill+'scripts/find.mjs',['samplemarker']).includes(id+' FixtureXYZ *'))
  assert.ok(run(skill+'scripts/find.mjs',['--pick',id]).includes('local:slide-fixture'))
  console.log('Проверено пополнение, повторы, отказ записи, восстановление, недоступное видео и сборка с ID '+id+'.')
}finally{
  const path=realpathSync(tmp)
  assert.ok(dirname(path)===base&&/^playbook-intake-[a-zA-Z0-9]+$/.test(basename(path)))
  rmSync(path,{recursive:true})
}
