const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
const asData=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64')
const css=read('screen.css').replace(/url\((assets\/.*?\.woff2)\)/g,(_,file)=>'url('+asData(file,'font/woff2')+')')
const libs=fs.readdirSync(path.join(dir,'assets')).filter(x=>x.startsWith('LICENSE')).map(x=>read('assets/'+x)).join('\n\n')
let js="import * as T from '"+asData('assets/three.module.min.js','text/javascript')+"'\nconst {Matrix4}=T;\n"
for(const file of ['icons','sky','puzzles','languages','model','software','scene','app']){
 const raw=read(file+'.js'),defs=[...raw.matchAll(/^export (?:function|const) (\w+)/gm)].map(m=>m[1])
 const content=raw.replace(/^import .*$/gm,'').replace(/^export /gm,'')
 js+=(defs.length?'const {'+defs+'}=':'')+'(()=>{\n'+content+'\nreturn {'+defs+'}\n})();\n'
}
const html=read('index.html').replace(/<link rel="preload".+?>/g,'').replaceAll('assets/bot.svg',()=>asData('assets/bot.svg','image/svg+xml')).replace('<link rel="stylesheet" href="screen.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="app.js"></script>',()=>'<script type="text/plain" id="licenses">'+libs+'</script>\n<script type="module">'+js+'</script>')
if(/(?:src|href)="(?!data:)/.test(html))throw Error('external resource')
fs.mkdirSync(path.join(dir,'offline'),{recursive:true})
fs.writeFileSync(path.join(dir,'offline','CodeBot-95.html'),html)
console.log('Created %d byte offline site including fonts and licenses',Buffer.byteLength(html))

