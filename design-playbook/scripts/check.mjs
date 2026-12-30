import assert from 'node:assert/strict'
import {cards,find,routes,byNumber,read,cases,norm} from './library.mjs'
const ids=new Set(routes.flatMap(r=>r.ids))
const names=new Set()
for(const id of ids)assert.ok(byNumber(id),'Ссылка на отсутствующую карточку '+id)
for(const c of cards){
  assert.ok(c.name&&c.lead&&c.body.startsWith('### '+c.id+' · '),c.path)
  assert.equal(String(Number(c.id)).padStart(3,'0'),c.id)
  assert.ok(c.brief&&c.brief.length<=160&&c.url,'Нужны краткое описание до 160 знаков и источник у '+c.id)
  const key=norm(c.name).replaceAll(' ','')
  assert.ok(key&&!names.has(key),'Проверь совпадение имён '+c.name)
  names.add(key)
  assert.equal(ids.has(c.id),c.state!=='Архив',c.id)
  assert.ok(c.body.includes('**Связь с проектом**'),c.id)
  if(c.state!=='Архив'){
    assert.ok(c.signals.length,c.id+' нет сигналов выбора')
    assert.ok(find(c.signals[0]).slice(0,3).some(x=>x.id===c.id),c.id+' '+c.signals[0])
  }
  for(const [,url] of c.body.matchAll(/\]\((https?:[^)]+)\)/g))assert.ok(new URL(url).hostname,c.path)
  for(const key of ['Когда выбирать','Порядок работы','Риск и запасной путь','Проверка на задаче','Граница проверки','Версия','Лицензия','Источники'])assert.ok(c.body.includes('**'+key+'**'),c.id+' '+key)
  assert.ok(/ В подборках — (?:\[№ |№ )\d+ · /u.test(c.body)&&!c.body.includes('[](')&&!c.body.includes('undefined'),c.path)
  if(c.state==='Браузер')assert.ok(cases.some(x=>Number(x.id)===Number(c.id)&&c.body.includes(x.file.slice(9))),c.id)
}
for(const c of cases){
  assert.ok(/^(?:[1-9]\d*|[a-z][a-z0-9-]*)$/.test(c.id)&&c.title&&c.code.startsWith('// '),c.file)
  if(/^\d+$/.test(c.id))assert.equal(byNumber(c.id)?.state,'Браузер',c.id)
  else assert.ok(c.file.startsWith('examples/cases/'),c.file)
}
for(const [q,n] of [['показать товар с вращением',101],['чат с локальным адаптером',48],['редактор узлов',74],['пункты выдачи на карте',72],['кнопка диалога с фокусом',82],['смешивание пигментов',66],['GLB product viewer',101],['таймлайн прокрутки',1],['React Flow',74],['DESIGN.md',114],['диалог с клавиатуры',82]]){
  assert.ok(find(q).slice(0,3).some(c=>Number(c.id)===n),q+' → '+find(q).slice(0,3).map(c=>c.name))
}
assert(!find('Taste Skill').some(c=>c.id==='105'))
for(const q of ['карточка товара с ценой','таблица товаров','форма добавления товара']){
  assert.ok(!find(q).some(c=>['101','006','002'].includes(c.id)),q)
}
for(const [query,id] of [['смешивание пигментов','066'],['поворот товара в 3D','101'],['анимация текста','024'],['веб сайт с микроанимациями','120'],['редактор узлов','074'],['показать товар с вращением','101']]){
  assert.equal(find(query)[0]?.id,id,query)
}
for(const c of cards.filter(c=>c.state!=='Архив'))assert.equal(find(c.name)[0]?.id,c.id,c.name)
for(const folder of ['','legacy/']){
  const pkg=JSON.parse(read('examples/'+folder+'package.json'))
  const lock=JSON.parse(read('examples/'+folder+'package-lock.json'))
  for(const [name,v] of Object.entries({...pkg.dependencies,...pkg.devDependencies}))
    assert.equal(lock.packages['node_modules/'+name]?.version,v,name)
}
console.log(cards.length+' карточки, '+routes.length+' маршрута, '+cases.length+' проб. Индекс, выбор и зависимости проверены.')
