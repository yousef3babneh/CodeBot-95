const fs=require('node:fs/promises')
const path=require('node:path')
const {promisify,TextDecoder}=require('node:util')
const hash=text=>require('node:crypto').createHash('sha256').update(text).digest('hex')
const exec=promisify(require('node:child_process').execFile)
const hidden=new Set(['.git','node_modules','.cache','.venv','__pycache__'])
const clean=f=>f.split(path.sep).join('/')
const MAX=8*1024*1024
class Workspace {
  constructor(root){this.root=root}
  async resolve(file,create=false){
    if(typeof file!=='string'||path.isAbsolute(file)||file.includes('\0')||file.includes(':'))throw Error('Invalid path')
    let current=this.root
    if(!file)return current
    const parts=file.split(/[\\/]/)
    for(const [idx,part] of parts.entries()){
      if(!part||part==='.'||part==='..'||part.toLowerCase()==='.git'||/[. ]$/.test(part))throw Error('Invalid path')
      current=path.join(current,part)
      const st=await fs.lstat(current).catch(err=>{if(create&&idx===parts.length-1&&err.code==='ENOENT')return;throw err})
      if(st?.isSymbolicLink())throw Error('Links must be opened as a separate workspace')
      if(st){
        const rel=path.relative(this.root,await fs.realpath(current))
        if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw Error('Outside project')
      }
    }
    return current
  }
  async list(folder=''){
    const dir=await this.resolve(folder)
    return (await fs.readdir(dir,{withFileTypes:true})).filter(d=>d.name!=='.git'&&!d.isSymbolicLink()).map(d=>({name:d.name,path:folder?folder+'/'+d.name:d.name,dir:d.isDirectory()})).sort((a,b)=>Number(b.dir)-Number(a.dir)||a.name.localeCompare(b.name))
  }
  async create({file,folder}){
    const p=await this.resolve(file,true)
    if(folder)await fs.mkdir(p)
    else await fs.writeFile(p,'',{flag:'wx'})
    return file
  }
  async read(file){
    const p=await this.resolve(file)
    const stat=await fs.stat(p)
    if(!stat.isFile()||stat.size>MAX)throw Error('Open UTF-8 text files up to 8 MiB')
    const data=await fs.readFile(p)
    if(data.includes(0))throw Error('Binary file')
    const text=new TextDecoder('utf-8',{fatal:true}).decode(data)
    return {file,text,version:hash(data),bom:data.subarray(0,3).equals(Buffer.from([239,187,191]))}
  }
  async save({file,text,version}){
    if(typeof text!=='string'||Buffer.byteLength(text)>MAX)throw Error('File exceeds 8 MiB')
    const p=await this.resolve(file)
    const old=await this.read(file)
    if(old.version!==version)throw Error('FILE_CHANGED')
    const data=(old.bom?'\ufeff':'')+text
    await fs.writeFile(p,data)
    return hash(data)
  }
  async rename({from,to}){
    const src=await this.resolve(from),dest=await this.resolve(to,true)
    if(!from||!to||await fs.lstat(dest).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e}))throw Error('Name already exists')
    await fs.rename(src,dest)
  }
  async find({query,files}){
    if(!query.trim())return []
    const phrase=query.toLowerCase(),matches=[],queue=['']
    let count=0
    while(queue.length&&count<3500&&matches.length<160){
      const items=await this.list(queue.shift()).catch(()=>[])
      for(const item of items){
        if(matches.length>=160||++count>3500)break
        if(hidden.has(item.name))continue
        if(item.dir){queue.push(item.path);continue}
        if(files){if(item.path.toLowerCase().includes(phrase))matches.push({file:item.path,line:1,text:''});continue}
        if(/\.(png|jpeg|jpg|webp|ico|exe|woff2?|ttf|pdf|mp[34]|lock|zip|map|gif)$/i.test(item.name))continue
        try{
          if((await fs.stat(await this.resolve(item.path))).size>1000000)continue
          const lines=(await this.read(item.path)).text.split(/\r?\n/)
          for(let i=0;i<lines.length;i++){
            const column=lines[i].toLowerCase().indexOf(phrase)
            if(column!==-1)matches.push({file:item.path,line:i+1,column:column+1,text:lines[i].slice(Math.max(0,column-26),column+95)})
            if(matches.length>=160)break
          }
        }catch{}
      }
    }
    return matches
  }
  async git({op,file,message,staged}){
    const call=async(...args)=>(await exec('git',['--no-pager','--literal-pathspecs','-c','color.ui=false','-c','core.quotepath=false',...args],{cwd:this.root,windowsHide:true,maxBuffer:3*1024*1024,timeout:30000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})).stdout
    if(op==='init')return call('init')
    const top=await call('rev-parse','--show-toplevel').catch(()=>null)
    if(!top||path.relative(this.root,top.trim())){if(op==='status')return {branch:null,items:[]};throw Error('Open the root of the repository')}
    if(op==='status'){
      const records=(await call('status','--porcelain=v1','-z','--untracked-files=all')).split('\0').filter(Boolean)
      const items=[]
      for(let i=0;i<records.length;i++){
        const r=records[i]
        items.push({file:clean(r.slice(3)),state:r.slice(0,2)})
        if(/R|C/.test(r.slice(0,2)))i++
      }
      const branch=(await call('branch','--show-current')).trim()||'HEAD'
      return {branch,items}
    }
    if(op==='commit'&&message?.trim())return call('commit','-m',message.trim())
    if(!file)throw Error('File required')
    await this.resolve(file,true)
    if(op==='stage')return call('add','--',file)
    if(op==='unstage')return call('reset','-q','--',file)
    if(op==='diff'){
      const patch=await call('diff','--no-ext-diff','--no-textconv',...(staged?['--cached']:[]),'--',file)
      return patch||await this.read(file).then(r=>r.text,()=>'(empty)')
    }
    throw Error('Invalid action')
  }
}
module.exports={Workspace,hash}
