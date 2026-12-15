const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const name='CodeBot-95-Setup-x64.exe'
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
function run(script,...args){execFileSync(process.execPath,[script,...args],{stdio:'inherit',windowsHide:true,env:{...process.env,CSC_IDENTITY_AUTO_DISCOVERY:'false'}})}
if(!process.argv.includes('--built')){
  run('node_modules/typescript/bin/tsc','--noEmit')
  run('build.cjs')
}
run('node_modules/electron-builder/cli.js','--config','pack.cjs','--win','--x64','--publish','never')
const output=require('./pack.cjs').directories.output
const out=path.join(output,'win-unpacked/resources')
if(!fs.existsSync(out+'/app.asar'))throw Error('Incomplete package')
const file=path.join(output,name),dest=path.resolve('../../downloads',name)
if(fs.statSync(file).size<50e6)throw Error('Installer size')
fs.mkdirSync('../../downloads',{recursive:true})
fs.copyFileSync(file,dest)
const digest=sha(dest)
if(digest!==sha(file))throw Error('Installer mismatch')
fs.writeFileSync(dest+'.sha256',digest+'  '+name+'\n')
console.log(dest,digest)
