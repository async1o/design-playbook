// Runtime search. Only the compiled metadata is needed for a shortlist.
export const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()
const no=/^(?:без|кроме|исключи|without|avoid|except|no)$/
const stop=new Set(['react','design','ui','css','html','javascript','web','frontend','js','интерфейс','дизайн'])
const reactOnly=new Set('006 013 014 015 016 023 024 025 026 027 028 046 048 050 052 053 072 073 074 075 076 077 078 080 081 082 083 093 095 096 118'.split(' '))
const spatial=new Set('002 003 006 019 097 098 099 100 101 102 122'.split(' '))

// Reject explicit exclusions before scoring. The caller still checks project constraints.
function intent(input,cards) {
  const tokens=norm(input)
    .replace(/(?:отключить|убрать) анимаци[юи]|(?:prefers )?reduced motion/g,'без анимации')
    .replace(/карт[аыуе] сайта|site map/g,'sitemap').split(' ')
  const denied=new Set(),words=[]
  const exclude=t=>{
    if(t==='3d'||t==='3д')for(const id of spatial)denied.add(id)
    if(t==='react'||t==='реакт')for(const id of reactOnly)denied.add(id)
    if(t.startsWith('анимац')||t==='motion')for(const id of '001 004 005 007 008 012 020 024 025 027 028 035 062 083 088 089 119 120'.split(' '))denied.add(id)
  }
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i]
    if(no.test(t)||t==='не'&&/^использ/.test(tokens[i+1])||t==='do'&&tokens[i+1]==='not'&&tokens[i+2]==='use'){
      i+=t==='не'?2:t==='do'?3:1
      if(i>=tokens.length)break
      const rest=tokens.slice(i).join(' ')+' '
      const match=cards.filter(c=>rest.startsWith(c.title+' ')).sort((a,b)=>b.title.length-a.title.length)[0]
      exclude(tokens[i])
      if(match){denied.add(match.id);i+=match.title.split(' ').length-1}
      continue
    }
    words.push(t)
  }
  return {q:words.join(' '),denied}
}

export function searchIndex(cards,routes){
  const active=cards.filter(c=>c.state!=='Архив').map(c=>({
    id:c.id,name:c.name,title:norm(c.name),state:c.state,brief:c.brief,signals:c.signals,
    tags:norm(c.tags),example:c.example,recipes:c.recipes
  }))
  return {version:1,cards:active,routes:routes.map(r=>({terms:[...new Set(r.terms)],ids:r.ids}))}
}

export function search(index,query){
  const {cards,routes}=index
  const {q,denied}=intent(query,cards)
  if(!q||q==='105'||q==='taste skill'||q==='design taste')return []
  const exact=cards.find(c=>c.title===q||/^\d+$/.test(q)&&Number(c.id)===Number(q))
  if(exact&&!denied.has(exact.id))return [exact]
  if(/^\d+$/.test(q))return []
  const words=new Set(q.split(' ').filter(w=>w.length>=4&&!stop.has(w)))
  const has=t=>t.length>0&&(' '+q+' ').includes(' '+t+' ')
  const hits=t=>{
    if(!t||t==='карт'&&q.includes('карточ'))return false
    if(t==='карт'&&/картин|картон|видеокарт/.test(q))return false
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
  const results=[]
  for(const c of cards){
    if(denied.has(c.id))continue
    let score=scores.get(c.id)||0
    const named=has(c.title)
    if(named)score+=100+c.title.length
    for(const term of c.signals.filter(hits))score+=term.includes(' ')?36:18
    const tags=c.tags.split(' ')
    for(const word of words){
      if(c.title.split(' ').includes(word))score+=6
      if(tags.includes(word))score+=12
    }
    if(score>=9)results.push({...c,score})
  }
  return results.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
}
