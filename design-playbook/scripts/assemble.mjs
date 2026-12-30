import fs from 'node:fs'
import {cards,cases,dir,read,index,compiled} from './library.mjs'
import {buildLite,buildMap} from './lite.mjs'
import './check.mjs'
const out=process.argv[2]
if(!out||!out.endsWith('.md'))throw Error('Укажите Markdown-файл результата')
const lite=buildLite()
const ref=n=>read('references/'+n+'.md')
const block=(lang,s)=>'\n\n```'+lang+'\n'+s+'\n```'
const nav=cards.map(c=>'['+c.id+' '+c.name+'](#t'+c.id+')'+(c.state==='Архив'?' (архив)':''))
const toc=Array.from({length:Math.ceil(nav.length/6)},(_,i)=>nav.slice(i*6,i*6+6).join(' · ')).join('\n\n')
const code=c=>'#### Проба '+c.id+' · '+c.title+block('jsx',c.code)
const demos=new Map(cases.map(c=>[c.id,c]))
const legacy=cases.filter(c=>c.file.startsWith('examples/legacy/')).map(c=>c.id).join(', ')
const intro=['# Design Playbook · Дизайн и разработка интерфейсов',
  'Карточек — '+cards.length+' · браузерных проб — '+cases.length+' · русский язык',
  '**Инструкция для агента.** Считай этот файл рабочим справочником. Используй его по смыслу задачи без напоминаний о конкретных инструментах. Не устанавливай весь набор. Выбери подход по таблице, найди заголовок с номером инструмента и прочитай ограничения. Если видишь только часть файла, честно укажи это и воспользуйся поиском по загруженному документу.',
  'Документ переносится как один Markdown. Для чтения каталог навыка и доступ к сети не нужны. Внешние зависимости и права требуются только при фактической интеграции. Ссылки на файлы пакета внутри текста обозначают исходное расположение. Для автономного чтения код включён в разделы карточек и приложение. Внешние библиотеки и платные материалы не встроены.',
  '[Подбор по задаче](#routes) · [Сценарии](#recipes) · [Проверка](#quality) · [Индекс](#index) · [Стенд](#lab) · [Новые материалы](#update)',
  ref('method'),'<a id="routes"></a>\n\n'+ref('routes'),'<a id="recipes"></a>\n\n'+ref('scenarios'),'<a id="quality"></a>\n\n'+ref('quality'),'<a id="index"></a>\n\n## Указатель по номеру\n\n'+toc,
  '## Карточки инструментов\n\nПробы используют отдельный HTML-контейнер и собственные стили лаборатории. В конце приведены общая обвязка, версии и команды. Исходники из внешних реестров разрешаются по registry.json через build.mjs.']
for(const c of cards){
  const demo=demos.get(String(Number(c.id)))
  intro.push('<a id="t'+c.id+'"></a>\n\n'+c.body)
  if(demo)intro.push(code(demo))
  if(c.id==='114')intro.push('#### Проверенный пример DESIGN.md'+block('md',read('examples/DESIGN.md')))
}
intro.push('<a id="lab"></a>\n\n'+ref('lab'),'### Самостоятельные примеры механик')
for(const c of cases.filter(c=>!/^\d+$/.test(c.id)))intro.push(code(c))
intro.push('### Как восстановить стенд по одному файлу',
  'Для чтения или переноса отдельной идеи сборка не нужна. Для полного локального запуска создай каталог examples и вложенные cases и legacy. В каждую папку положи соответствующие исходники из разделов «Проба». Имя файла совпадает с номером пробы без ведущих нулей или именем пробы, расширение .jsx. В legacy идут пробы '+legacy+'. Сохрани следующие общие файлы по их заголовкам. Пример DESIGN.md из 114 положи в examples. В обеих папках с package.json выполни npm install --ignore-scripts вместо npm ci при первом запуске без lock. Зафиксируй полученные lock-файлы. В готовом пакете есть исходные lock-файлы для npm ci. Для динамических компонентов нужны доступные реестры с указанными контрольными суммами.')
for(const file of ['package.json','legacy/package.json','registry.json','cn.js','index.html','ui.css','build.mjs','serve.mjs','check.mjs']){
  const ext=file.split('.').pop()
  intro.push('#### examples/'+file+block(ext==='mjs'?'js':ext,read('examples/'+file)))
}
intro.push('<a id="update"></a>\n\n'+ref('update'))
const text=intro.join('\n\n')+'\n'
if(text.includes('](tools/')||text.includes('](references/'))throw Error('В автономном файле найдены локальные ссылки')
fs.writeFileSync(dir+'references/index.md','# Индекс инструментов\n\n| Карточка | Проверка | Сигнал задачи |\n|---|---|---|\n'+index+'\n')
fs.writeFileSync(dir+'references/search.json',JSON.stringify(compiled)+'\n')
fs.writeFileSync(dir+'references/lite.md',lite)
fs.writeFileSync(dir+'references/map.md',buildMap())
fs.writeFileSync(out.replace(/\.md$/,'_LITE.md'),lite)
fs.writeFileSync(out,text)
console.log('Готово',out,text.length)
