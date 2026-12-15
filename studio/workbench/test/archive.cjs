const {app}=require('electron')
const fs=require('node:fs/promises')
const path=require('node:path')
const assert=require('node:assert/strict')
app.whenReady().then(async()=>{
 const source=path.resolve(require('../pack.cjs').directories.output,'win-unpacked/resources/app.asar')
 const tmp=await fs.mkdtemp(path.resolve('../.cache/archive-'))
 for(const file of ['index.html','style.css','src/main.js','README.md']){
   const data=await fs.readFile(path.join(source,'example',file))
   await fs.writeFile(path.join(tmp,path.basename(file)),data,{flag:'wx'})
   assert.deepEqual(data,await fs.readFile(path.join('example',file)))
 }
 for(const file of ['main.cjs','preload.cjs','workspace.cjs','dist/index.html'])assert.deepEqual(await fs.readFile(path.join(source,file)),await fs.readFile(file))
 assert.deepEqual(await fs.readFile(path.join(source,'dist/app.js')),await fs.readFile('dist/app.js'))
 console.log('PASS archive: renderer, Orbit files')
 app.quit()
}).catch(e=>{console.error(e);app.exit(1)})
