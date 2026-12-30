// Public evidence only. No fetching, credentials, personal file paths or media.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export const ledger=new URL('./sources.json',import.meta.url)
export const loadSources=()=>JSON.parse(readFileSync(ledger,'utf8').replace(/^\uFEFF/,''))
export const pad=n=>String(n).padStart(3,'0')
const instagram=/^(?:www\.|m\.)?instagram\.com$/
const youtube=/^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/
export function canonical(raw){
  if(/^local:[a-z0-9_-]{1,60}$/i.test(raw))return raw
  const u=new URL(raw)
  assert.ok(u.protocol==='https:'&&!u.username&&!u.password&&!u.port,'Нужен публичный HTTPS-адрес без учётных данных.')
  if(instagram.test(u.hostname)){
    const m=u.pathname.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)\/?$/)
    assert.ok(m,'Нужна ссылка на публикацию Instagram.')
    return 'https://www.instagram.com/'+(m[1]==='reels'?'reel':m[1])+'/'+m[2]+'/'
  }
  if(youtube.test(u.hostname)){
    const id=u.hostname==='youtu.be'?u.pathname.slice(1).split('/')[0]:
      u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
    assert.ok(id&&/^[\w-]{11}$/.test(id),'Проверь идентификатор видео YouTube.')
    return 'https://www.youtube.com/watch?v='+id
  }
  for(const key of [...u.searchParams.keys()]){
    if(/^(utm_|fbclid$|gclid$|igsh$|si$|t$|start$)/i.test(key))u.searchParams.delete(key)
    else assert.ok(/^(id|v|video|item|post|p)$/i.test(key),'Уберите закрытые параметры или задайте нейтральное local:имя.')
  }
  u.hash=''
  u.searchParams.sort()
  assert.ok(!/[()<>\[\]\\]/.test(u.href),'Проверь URL источника.')
  return u.href
}
export function sourceKey(raw){
  const url=canonical(raw)
  return url.replace(/^https:\/\/www\.instagram\.com\/(?:p|reel|tv)\//,'instagram:')
}
const scopes={frames:'кадры',slides:'слайды',caption:'только подпись',partial:'частично',unavailable:'недоступно'}
const sounds={unchecked:'не проверялся',checked:'проверен',none:'нет'}
const field=(s,n)=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=n&&!/[\x00-\x1f<>|\[\]]/.test(s)
const only=(o,keys)=>assert.ok(Object.keys(o).every(k=>keys.includes(k)),'Лишние поля в записи источника.')
const ref=(s,at)=>s.url.startsWith('local:')?'№ '+s.id+' · '+at+' ('+s.url+')':'[№ '+s.id+' · '+at+']('+s.url+')'
export function inspectSources(rows,lookup){
  assert.ok(Array.isArray(rows)&&rows.length,'Нет журнала источников.')
  const seen=new Set(),refs=new Map()
  let previous=0,count=0
  for(const s of rows){
    only(s,['id','url','reviewed','scope','audio','items','title','note'])
    assert.ok(Number.isSafeInteger(s.id)&&s.id>previous,'Номер публикации должен возрастать.')
    previous=s.id
    const key=sourceKey(s.url)
    assert.equal(canonical(s.url),s.url,'Запишите канонический URL для № '+s.id)
    assert.ok(!seen.has(key),'Повтор публикации № '+s.id)
    seen.add(key)
    assert.ok(/^\d{4}-\d\d-\d\d$/.test(s.reviewed)&&new Date(s.reviewed).toISOString().startsWith(s.reviewed),'Дата проверки YYYY-MM-DD')
    assert.ok(Object.hasOwn(scopes,s.scope)&&Object.hasOwn(sounds,s.audio),'Укажите границы просмотра и статус звука.')
    if(s.title!==undefined)assert.ok(field(s.title,180),'Заголовок источника')
    if(s.note!==undefined||['partial','unavailable'].includes(s.scope))assert.ok(field(s.note,400),'Нужно описать ограничение доступа.')
    assert.ok(Array.isArray(s.items)&&(s.scope==='unavailable'?s.items.length===0&&s.audio==='unchecked':s.items.length>0||s.note),'Проверь доступ и позиции № '+s.id)
    const keys=new Set()
    for(const entry of s.items){
      only(entry,['id','at','as'])
      const {id,at}=entry
      assert.ok(typeof id==='string'&&lookup.has(id),'Неизвестный ID '+id+' в № '+s.id)
      assert.ok(field(at,64),'Отсутствует позиция '+id)
      if(s.scope==='frames')assert.match(at,/^(?:\d+:)?\d{2}:[0-5]\d(?:[.,]\d{1,3})?$/,'Укажите время кадра.')
      if(s.scope==='slides')assert.match(at,/^[1-9]\d*$/,'Укажите номер слайда.')
      if(entry.as!==undefined)assert.ok(field(entry.as,120),'Исходное написание')
      const mark=id+'@'+at.replace(',','.')
      assert.ok(!keys.has(mark),'Дублируется позиция '+mark)
      keys.add(mark)
      if(!refs.has(id))refs.set(id,[])
      refs.get(id).push(ref(s,at))
      count++
    }
  }
  return {refs,count,last:previous}
}

export function linkSources(rows,cards){
  const lookup=new Map(cards.map(c=>[c.id,c]))
  const {refs,count}=inspectSources(rows,lookup)
  for(const c of cards){
    const labels=refs.get(c.id)
    assert.ok(labels?.length,'Нет источника для '+c.id)
    const before=c.body
    const line=before.match(/^\*\*Источники\*\* — .+$/m)?.[0]
    assert.ok(line,'Нет строки источников '+c.id)
    const [main,old]=line.split(' В подборках — ')
    const citations=labels.join(', ')+'.'
    // New references may only be appended. A manual correction requires reviewing both files.
    if(old)assert.ok(citations===old||citations.startsWith(old.slice(0,-1)+', '),'Расхождение существующих ссылок '+c.id+'. Сверьте журнал и карточку.')
    c.body=before.replace(line,()=>main+' В подборках — '+citations)
    c.pending=c.body!==before
  }
  const lines=rows.map(s=>{
    const link=s.url.startsWith('local:')?s.url:'[Источник]('+s.url+')'
    const labels=s.items.map(t=>t.at+' · '+t.id+' '+lookup.get(t.id).name+(t.as?' («'+t.as+'»)':''))
    return ['## № '+s.id+' · '+(s.title||s.url),link+' · '+s.reviewed+' · '+scopes[s.scope]+' · звук '+sounds[s.audio],s.note,...labels.map(t=>'- '+t)].filter(Boolean).join('\n')
  })
  const summary=rows.length+' публикаций · '+count+' упоминаний · '+cards.length+' карточек'
  const date=rows.map(s=>s.reviewed).sort().at(-1)
  return {count,date,summary,markdown:'# Источники и позиции\n\n'+summary+'\n\n'+lines.join('\n\n')+'\n'}
}
