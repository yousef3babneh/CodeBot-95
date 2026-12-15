const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
fs.mkdirSync('dist',{recursive:true})
for(const file of ['index.html','ui/skin.css','../branding/icon.png','../../assets/bot.svg','../../assets/title.svg',...fs.readdirSync('../../assets').filter(f=>(f.endsWith('woff2')&&!f.includes('-arabic-'))||f.startsWith('LICENSE-fontsource')).map(f=>'../../assets/'+f)])
  fs.copyFileSync(file,'dist/'+path.basename(file))
const icons=fs.readdirSync('node_modules/pixelarticons/svg').filter(f=>f.endsWith('.svg')).map(f=>{
  const content=fs.readFileSync('node_modules/pixelarticons/svg/'+f,'utf8')
  return '<symbol id="i-'+f.slice(0,-4)+'" viewBox="0 0 24 24" fill="'+(content.split('>')[0].includes('fill="currentColor"')?'currentColor':'none')+'">'+content.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>[\s\S]*$/g,'')+'</symbol>'
})
fs.writeFileSync('dist/icons.svg','<svg xmlns="http://www.w3.org/2000/svg">'+icons.join('')+'</svg>')
for(const name of ['monaco-editor','react','react-dom','@xterm/xterm','@xterm/addon-fit','pixelarticons','@lydell/node-pty','@lydell/node-pty-win32-x64','scheduler']){
  const root='node_modules/'+name
  for (const file of fs.readdirSync(root).filter(f=>/^licen[cs]e|^thirdpartynotices/i.test(f)))fs.copyFileSync(root+'/'+file,'dist/'+name.replace('/','-')+'-'+file+'.txt')
}
const base='node_modules/monaco-editor/esm/vs/'
const entries={app:'ui/app.tsx',editor:base+'editor/editor.worker.js'}
for(const name of ['typescript','html','css','json'])entries[name]=base+'language/'+name+'/'+(name==='typescript'?'ts':name)+'.worker.js'
esbuild.build({entryPoints:entries,bundle:true,minify:true,format:'iife',outdir:'dist',target:'chrome132',loader:{'.ttf':'file'},define:{'process.env.NODE_ENV':'"production"'},logLevel:'info'}).catch(()=>process.exitCode=1)
