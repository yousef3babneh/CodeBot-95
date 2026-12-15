const http=require('node:http')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const types={'.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.sha256':'text/plain','.exe':'application/octet-stream','.txt':'text/plain'}
const publicPath=/^(?:[\w-]+\.(?:js|css|html)|assets\/[\w.-]+|offline\/(?:CodeBot-95\.html|local\.js)|downloads\/CodeBot-95-Setup-x64\.exe(?:\.sha256)?)$/
const port=Number(process.argv[2]||8080)
http.createServer((req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html'
  const mime=types[path.extname(file)]
  if(!mime||!publicPath.test(file)||!['GET','HEAD'].includes(req.method)){
    res.writeHead(404);res.end();return
  }
  const full=path.join(root,file)
  fs.stat(full,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',mime)
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Cache-Control','no-cache')
    res.setHeader('Content-Length',stat.size)
    if(file.endsWith('.exe')||file.endsWith('.sha256')||file==='offline/CodeBot-95.html'){
      res.setHeader('Content-Disposition','attachment; filename="'+path.basename(file)+'"')
    }
    if(req.method==='HEAD'){res.end();return}
    const data=fs.createReadStream(full)
    data.on('error',()=>res.destroy())
    res.on('close',()=>data.destroy())
    data.pipe(res)
  })
}).listen(port,'127.0.0.1',()=>console.log('CodeBot 95 · http://127.0.0.1:'+port+'/'))
