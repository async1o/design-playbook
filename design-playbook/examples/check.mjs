import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'
const cases=JSON.parse(await fs.readFile('dist/list.json'))
const server=await serve()
const url='http://127.0.0.1:'+server.address().port+'/?'
const folder=process.env.SCREENSHOTS||'shots'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']}).catch(e=>{server.close();throw e})
const results=[]
try{
 for(const width of [1280,360]){
  for(const {id} of cases.filter(c=>!process.argv[2]||process.argv.slice(2).includes(c.id))){
    const page=await browser.newPage({viewport:{width,height:width===360?800:860},reducedMotion:width===360?'reduce':'no-preference'})
    console.log(id,width)
    const errors=[]
    page.setDefaultTimeout(4500)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort())
    try{
      await page.goto(url+id)
      const art=page.locator('#art')
      await page.locator('#art[data-ready]').waitFor()
      if(['8','101'].includes(id))await page.locator('#art[data-loaded]').waitFor()
      if(['2','6','9','10','11','17','18','19','98'].includes(id))
        await art.locator('canvas').first().waitFor()
      if(id==='74'){await page.locator('.react-flow__edge').first().waitFor();assert.equal(await page.locator('.react-flow__node').count(),2)}
      if(id==='82'){
        await page.keyboard.press('Tab')
        await page.keyboard.press('Tab')
        await page.keyboard.press('Enter')
        await page.getByRole('dialog').waitFor()
        await page.keyboard.press('Escape')
        await page.getByRole('dialog').waitFor({state:'hidden'})
        assert.equal(await page.evaluate(()=>document.activeElement.innerText),'Параметры')
      }
      if(id==='f'){
        const viewport=art.locator('section')
        const ink=art.locator('[data-ink]')
        const scale=()=>new DOMMatrix(getComputedStyle(document.querySelector('[data-ink]')).transform).a
        if(width===360)assert.equal(await ink.isVisible(),false)
        else assert.ok(await page.evaluate(scale)<.02)
        await viewport.hover()
        await page.mouse.wheel(0,600)
        await page.waitForFunction(()=>{const s=document.querySelector('section');return s.scrollTop+s.clientHeight>=s.scrollHeight-1})
        if(width!==360)await page.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.querySelector('[data-ink]')).transform).a>.98)
        await viewport.focus()
        await page.keyboard.press('Home')
        await page.waitForFunction(()=>document.querySelector('section').scrollTop===0)
        if(width!==360)await page.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.querySelector('[data-ink]')).transform).a<.02)
        await page.mouse.wheel(0,130)
        await page.waitForFunction(()=>document.querySelector('section').scrollTop>100)
      }
      if(id==='a'){
        for(let i=0;i<5;i++)await art.locator('button').click()
        assert.equal(await art.locator('b[aria-hidden=false]').innerText(),'А')
      }
      if(id==='b'){
        const b=art.locator('button')
        await b.click();await b.click();await page.waitForTimeout(1400)
        assert.equal(await art.locator('p').innerText(),'Остановлено')
        await b.click();await art.getByText('Готово · 5 цветов').waitFor()
      }
      if(id==='c'){await art.locator('.recharts-bar').waitFor();await page.waitForTimeout(750);assert.match(await art.locator('figcaption').innerText(),/Вт 0.*Чт нет данных/)}
      if(id==='d')assert.equal(await art.locator('section').evaluate(s=>getComputedStyle(s).gridTemplateColumns.split(' ').length),width===360?1:2)
      if(id==='5'||id==='16'||id==='e'){
        await art.locator('button').click()
        await art.locator('[aria-pressed=true]').waitFor()
      }
      if(id==='48'||id==='52'){
        await art.locator('textarea').first().fill('Проба')
        await art.locator('textarea').first().press('Enter')
        await art.getByText(id==='48'?'Оттиск готов':'Слой готов',{exact:false}).first().waitFor()
      }
      if(id==='12'){
        await art.locator('input').fill('71')
        await page.waitForFunction(()=>document.querySelector('.stamp').style.transform.includes('71'))
      }
      if(id==='7'){await art.locator('section').focus();await page.keyboard.press('End');await page.waitForFunction(()=>document.querySelector('section').scrollTop>0)}
      if(id==='6'){
        await art.locator('button').click()
        await art.getByText('320 граней').waitFor()
      }
      if(id==='24'){
        const h=art.getByRole('heading',{name:'Краска на бумаге'})
        await h.waitFor()
        const hidden=await h.locator('.sr-only').evaluateAll(a=>a.map(e=>e.getBoundingClientRect().width))
        assert(hidden.length>0&&hidden.every(w=>w<=1))
      }
      if(id==='53')await art.getByText('07').waitFor()
      if(id==='66')assert.equal(await art.locator('div[title]').nth(4).getAttribute('title'),'#3D933E')
      if(id==='15')await art.getByText('72',{exact:true}).waitFor()
      if(id==='13')await art.getByText('120',{exact:true}).first().waitFor({state:'attached'})
      if(id==='63')await art.locator('canvas, svg').first().waitFor()
      if(id==='65')await page.waitForFunction(()=>document.querySelector('css-doodle')?.shadowRoot?.childElementCount>0)
      await page.waitForTimeout(['1','8','20','24','62','19','101','10','6','98'].includes(id)?1260:350)
      const dim=await art.evaluate(a=>[a.childElementCount||a.textContent.length,document.documentElement.scrollWidth,a.scrollWidth-a.clientWidth])
      assert(dim[0]>0 && dim[1]<=width && dim[2]<=2,'Размеры '+dim)
      await page.screenshot({path:folder+'/'+id+'-'+width+'.png'})
      await page.evaluate(()=>{window.disposeExample?.()})
      assert.deepEqual(errors,[])
      results.push([id,width])
    }catch(e){
      await page.screenshot({path:folder+'/'+id+'-'+width+'.png'}).catch(()=>{})
      console.error(id,width,e.message.slice(0,200),errors.slice(0,3))
      process.exitCode=1
    }finally{await page.close()}
  }
 }
}finally{await browser.close();server.close();console.log('Проверок пройдено',results.length)}
