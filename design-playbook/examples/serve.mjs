import http from 'node:http'
import fs from 'node:fs/promises'
const mime={js:'text/javascript',json:'application/json',wasm:'application/wasm',css:'text/css',html:'text/html',woff2:'font/woff2'}
export function serve(port=0){
  return new Promise((ok,fail)=>{
    const server=http.createServer(async(req,res)=>{
      const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
      try{
        if(!/^[a-z0-9_][a-z0-9_.-]*\.(js|css|json|html|wasm|woff2)$/i.test(file))throw Error()
        const data=await fs.readFile('dist/'+file)
        res.setHeader('content-type',mime[file.split('.').pop()])
        res.end(data)
      }catch{res.writeHead(404);res.end()}
    })
    server.once('error',fail).listen(port,'127.0.0.1',()=>ok(server))
  })
}
if(import.meta.main){await serve(4179);console.log('http://127.0.0.1:4179/')}
