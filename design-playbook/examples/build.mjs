import fs from 'node:fs/promises'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
const registry=JSON.parse(await fs.readFile('registry.json','utf8'))
await fs.mkdir('.registry',{recursive:true})
for(const [id,{url,sha256}] of Object.entries(registry)){
  const file='.registry/'+id+'.tsx'
  let src=await fs.readFile(file,'utf8').catch(()=>null)
  if(!src){
    const res=await fetch(url,{signal:AbortSignal.timeout(20000)})
    if(!res.ok)throw Error(url+' '+res.status)
    src=(await res.json()).files[0].content
  }
  if(createHash('sha256').update(src).digest('hex')!==sha256)
    throw Error('Изменился исходник '+url+'. Проверьте diff перед обновлением registry.json.')
  await fs.writeFile(file,src)
}
const cases=[]
for(const dir of ['cases','legacy']){
  for(const name of (await fs.readdir(dir)).filter(n=>n.endsWith('.jsx'))){
    const file=dir+'/'+name
    const title=(await fs.readFile(file,'utf8')).split('\n')[0].slice(3).trim()
    cases.push({id:name.slice(0,-4),file,title})
  }
}
cases.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}))
await build({entryPoints:cases.map(c=>({in:c.file,out:c.id})),outdir:'dist',bundle:true,
  minify:true,format:'esm',splitting:true,jsx:'automatic',target:'es2022',
  alias:{'@/lib/utils':path.resolve('cn.js'),cn:path.resolve('cn.js')},
  loader:{'.wasm':'file','.woff2':'file'},define:{'process.env.NODE_ENV':'"production"'}})
const css=await fs.readdir('dist')
for(const c of cases)c.css=css.includes(c.id+'.css')
await fs.writeFile('dist/list.json',JSON.stringify(cases))
for(const f of ['index.html','ui.css'])await fs.copyFile(f,'dist/'+f)
console.log(cases.length+' примеров')
