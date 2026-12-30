// Runtime search. Rank the whole index, paginate only at the output boundary.
export const norm=s=>s.normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const no=/^(?:без|кроме|исключи|without|avoid|except|no)$/
const stop=new Set(['react','design','ui','css','html','javascript','web','frontend','js','интерфейс','дизайн','редактор','карта'])
const reactOnly=new Set('006 013 014 015 016 023 024 025 026 027 028 046 048 050 052 053 072 073 074 075 076 077 078 080 081 082 083 093 095 096 118'.split(' '))
const spatial=new Set('002 003 006 019 097 098 099 100 101 102 122'.split(' '))

// Build once for repeated lookups in a process. Do not write a second index to disk.
const cache=new WeakMap()
function prepare(index){
  if(cache.has(index))return cache.get(index)
  const exact=new Map(), buckets=new Map(),byId=new Map()
  for(const c of index.cards){
    byId.set(c.id,c)
    exact.set(c.title.replaceAll(' ',''),c)
    for(const term of new Set([...c.title.split(' '),...c.tags.split(' '),...c.signals])){
      if(!term)continue
      const key=term.slice(0,2)
      if(!buckets.has(key))buckets.set(key,new Set())
      buckets.get(key).add(c)
    }
  }
  const prepared={exact,buckets,byId}
  cache.set(index,prepared)
  return prepared
}

// Reject explicit exclusions before scoring. The caller still checks project constraints.
function intent(input,exact) {
  const plain=norm(input)
  const nativeOnly=/(?:на чистом css|только css|css only|без библиотек|without libraries|no libraries)/.test(plain)
  const tokens=plain
    .replace(/(?:отключить|убрать) анимаци[юи]|(?:prefers )?reduced motion/g,'без анимации')
    .replace(/карт[аыуе] сайта|site map/g,'sitemap').split(' ')
  const denied=new Set(),words=[]
  if(nativeOnly)for(const id of [...reactOnly,...spatial,'001','005','007','008','010','011','012','017','018','020','065','066'])denied.add(id)
  const matchAt=i=>{
    for(let n=Math.min(6,tokens.length-i);n>0;n--){
      const match=exact.get(tokens.slice(i,i+n).join(''))
      if(match)return {id:match.id,n}
    }
  }
  const exclude=t=>{
    if(t==='3d'||t==='3д')for(const id of spatial)denied.add(id)
    if(t==='react'||t==='реакт')for(const id of reactOnly)denied.add(id)
    if(t.startsWith('анимац'))for(const id of '001 004 005 007 008 012 020 024 025 027 028 035 062 083 088 089 119 120'.split(' '))denied.add(id)
  }
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i]
    if(no.test(t)||t==='не'&&/^использ/.test(tokens[i+1])||t==='do'&&tokens[i+1]==='not'&&tokens[i+2]==='use'){
      i+=t==='не'?2:t==='do'?3:1
      if(i>=tokens.length)break
      while(i<tokens.length){
        exclude(tokens[i])
        const match=matchAt(i)
        if(match){denied.add(match.id);i+=match.n-1}
        if(!/^(и|или|and|or)$/.test(tokens[i+1])||i+2>=tokens.length)break
        if(!matchAt(i+2)&&!/^(?:3d$|3д$|react$|реакт$|анимац)/.test(tokens[i+2]))break
        i+=2
      }
      continue
    }
    words.push(t)
  }
  return {q:words.join(' '),denied,nativeOnly}
}

export function searchIndex(cards,routes){
  const active=cards.filter(c=>c.state!=='Архив').map(c=>({
    id:c.id,name:c.name,title:norm(c.name),state:c.state,brief:c.brief,signals:c.signals,
    tags:norm(c.tags),example:c.example,legacy:c.legacy,recipes:c.recipes
  }))
  return {version:1,cards:active,routes:routes.map(r=>({terms:[...new Set(r.terms)],ids:r.ids}))}
}

export function search(index,query){
  const {routes}=index
  const prepared=prepare(index)
  const {q,denied,nativeOnly}=intent(query,prepared.exact)
  if(!q||q==='105'||q==='taste skill'||q==='design taste')return []
  const exact=prepared.exact.get(q.replaceAll(' ',''))||prepared.byId.get(q.padStart(3,'0'))
  if(exact&&!denied.has(exact.id))return [{...exact,direct:true,nativeOnly}]
  if(/^\d+$/.test(q))return []
  const words=new Set(q.split(' ').filter(w=>w.length>=4&&!stop.has(w)))
  const has=t=>t.length>0&&(' '+q+' ').includes(' '+t+' ')
  const hits=t=>{
    if(!t)return false
    if(t==='карт')return /(?:^| )карт(?:а|ы|е|у|ой|ам|ами|ах)?(?: |$)/.test(q)
    if(t==='3d'&&has('3d icons'))return false
    return (' '+q).includes(' '+t)
  }
  const scores=new Map()
  for(const r of routes){
    const matches=r.terms.filter(hits)
    if(!matches.length)continue
    for(const [i,id] of r.ids.entries()){
      const score=10*Math.min(3,matches.length)+Math.max(0,5-i)
      scores.set(id,Math.max(scores.get(id)||0,score))
    }
  }
  const results=[],candidates=new Set()
  for(const id of scores.keys())candidates.add(prepared.byId.get(id))
  for(const token of q.split(' ')){
    for(const prefix of [token.slice(0,1),token.slice(0,2)]){
      for(const c of prepared.buckets.get(prefix)||[])candidates.add(c)
    }
  }
  for(const c of candidates){
    if(!c)continue
    if(denied.has(c.id))continue
    let score=scores.get(c.id)||0
    const named=has(c.title)
    if(named)score+=100+c.title.length
    const signals=c.signals.filter(hits)
    for(const term of signals)score+=term.includes(' ')?36:18
    let direct=named||signals.length>0
    const tags=c.tags.split(' ')
    for(const word of words){
      if(c.title.split(' ').includes(word))score+=6
      if(tags.includes(word)){
        score+=12
        direct=true
      }
    }
    if(score>=9){
      const notice=c.id==='052'&&/react 19/.test(q)?'Требует React 18':c.id==='006'&&/react 18/.test(q)?'Требует React 19':''
      results.push({...c,score,direct,nativeOnly,notice})
    }
  }
  return results.sort((a,b)=>Number(b.direct)-Number(a.direct)||b.score-a.score||a.id.localeCompare(b.id))
}

// Only report evidence for the pinned lab versions. Unlisted pairs are unknown.
export const pairs=[
  ['006','052','Конфликт. Fiber 9.8.2 требует React >=19 <19.4, NLUX 2.17.1 требует ^18. Раздели сборки или выбери другой чат.'],
  ['002','101','Конфликт при общей версии Three. В 002 стоит 0.188.0, model-viewer 4.4.0 требует ^0.183.0. В стенде отдельная сборка с 0.183.2.'],
  ['001','007','Проверено в примере f. Один тикер GSAP для Lenis и ScrollTrigger, при reduce нативная прокрутка.'],
  ['002','006','Проверено в примере 6. Fiber 9.8.2, Three 0.188.0 и React 19.3.1.'],
  ...['013','015','024'].map(id=>['005',id,'Проверено с Motion в примере '+Number(id)+'.']),
  ['001','005','Риск конкуренции за transform. Раздели анимации по обёрткам. Интеграция не проверена.'],
  ['048','052','Два подхода к чату. Выбери одного владельца диалога и транспорта. Связка не проверена.']
]

export function compare(ids){
  const selected=new Set(ids)
  const lines=pairs.filter(([a,b])=>selected.has(a)&&selected.has(b))
    .map(([a,b,note])=>a+' + '+b+' · '+note)
  const unknown=selected.size*(selected.size-1)/2-lines.length
  if(unknown)lines.push('Пар без данных о совместимости — '+unknown+'. Проверь версии и совместный запуск в проекте.')
  return lines
}
