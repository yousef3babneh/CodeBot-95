const {app,BrowserWindow,Menu,dialog,ipcMain,session,shell,protocol,net}=require('electron')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs/promises')
const {Workspace}=require('./workspace.cjs')
const pty=require('@lydell/node-pty')
const testing=!app.isPackaged&&process.env.CODEBOT_TEST_ROOT
app.commandLine.appendSwitch('lang','en-US')
app.setName('CodeBot 95')
app.setPath('userData',testing||path.join(app.getPath('appData'),'world.codebot95.workbench'))
app.setAppUserModelId('world.codebot95.workbench')
protocol.registerSchemesAsPrivileged([{scheme:'cbpreview',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
const dir=app.getPath('userData'),prefs=path.join(dir,'preferences.json'),icon=path.join(__dirname,'dist/icon.png')
const index=path.join(__dirname,'dist/index.html')
const page=pathToFileURL(index).href
let win,project,term,preview,conf={},closing=false,watcher
const emit=(event,data)=>{if(win&&!win.isDestroyed())win.webContents.send('event',event,data)}
const persist=()=>fs.writeFile(prefs,JSON.stringify({folder:conf.folder}),{mode:0o600})
function endTerm(){
  const p=term
  term=null
  if(p)try{p.kill()}catch{}
}
function setupTerm({cols,rows}){
  if(term)return
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^ELECTRON_|^CODEBOT_TEST_/i.test(k)))
  const proc=pty.spawn(path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoLogo','-NoProfile','-NoExit','-Command',"function global:prompt { 'PS ' + (Split-Path -Leaf (Get-Location).Path) + '> ' }"],{
    name:'xterm-256color',cols:cols||90,rows:rows||12,cwd:project.root,env,useConpty:true
  })
  term=proc
  proc.onData(data=>{if(term===proc)emit('term',data)})
  proc.onExit(()=>{if(term===proc){term=null;emit('term-exit','')}})
}
function monitor(){
  watcher?.close()
  let t
  try{
    watcher=require('node:fs').watch(project.root,{recursive:true},(type,file)=>{
      if(!file||/(^|[\\/])(\.git|node_modules)([\\/]|$)/.test(file))return
      clearTimeout(t);t=setTimeout(()=>emit('change',null),400)
    })
    watcher.on('error',()=>watcher.close())
  }catch{}
}
async function openFolder(folder){
  const real=await fs.realpath(folder)
  if(!(await fs.stat(real)).isDirectory())throw Error('Invalid project')
  endTerm();preview?.close()
  project=new Workspace(real)
  conf.folder=real
  await persist()
  monitor()
  return {root:real,name:path.basename(real)||real,example:real===path.join(dir,'Projects','Orbit')}
}
async function showPreview(file){
  if(!/\.html?$/i.test(file))throw Error('Select HTML')
  await project.read(file)
  const root=project
  preview?.close()
  const isolated=session.fromPartition('preview-'+require('node:crypto').randomUUID())
  isolated.setPermissionRequestHandler((wc,p,cb)=>cb(false))
  isolated.setPermissionCheckHandler(()=>false)
  isolated.on('will-download',e=>e.preventDefault())
  isolated.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!d.url.startsWith('cbpreview://local/')&&!d.url.startsWith('data:')&&!d.url.startsWith('blob:')}))
  isolated.protocol.handle('cbpreview',async req=>{
    try{
      const url=new URL(req.url)
      if(url.hostname!=='local')throw Error()
      const f=decodeURIComponent(url.pathname.slice(1))
      if(f.split('/').some(p=>p.startsWith('.'))||!/\.(html?|m?js|css|json|png|jpe?g|gif|webp|ico|svg|woff2?|ttf|mp3|ogg|wav|mp4|webm)$/i.test(f))throw Error()
      return net.fetch(pathToFileURL(await root.resolve(f)).href)
    }catch{return new Response('',{status:404})}
  })
  const w=new BrowserWindow({width:980,height:680,show:!testing,icon,autoHideMenuBar:true,title:'CodeBot 95 · Preview',webPreferences:{session:isolated,sandbox:true,contextIsolation:true,nodeIntegration:false}})
  preview=w
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  w.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('cbpreview://local/'))e.preventDefault()})
  w.on('closed',()=>{if(preview===w)preview=null;isolated.protocol.unhandle('cbpreview')})
  await w.loadURL('cbpreview://local/'+file.split('/').map(encodeURIComponent).join('/'))
}
const handlers={
  init:async()=>{
    if(conf.folder)try{return await openFolder(conf.folder)}catch{}
    const demo=path.join(dir,'Projects','Orbit')
    // fs.cp cannot traverse Electron's ASAR virtual filesystem on Windows.
    // Read the bundled examples individually and never overwrite a user's project.
    if(!(await fs.stat(demo).catch(()=>false))){
      const samples=await Promise.all(['index.html','style.css','src/main.js','README.md'].map(async name=>({
        name,body:await fs.readFile(path.join(__dirname,'example',name))
      })))
      await fs.mkdir(path.join(demo,'src'),{recursive:true})
      for(const {name,body} of samples)await fs.writeFile(path.join(demo,name),body,{flag:'wx'})
    }
    return openFolder(demo)
  },
  folder:async()=>{
    const res=await dialog.showOpenDialog(win,{properties:['openDirectory','createDirectory']})
    if(!res.canceled)return openFolder(res.filePaths[0])
  },
  list:f=>project.list(f),read:f=>project.read(f),save:data=>project.save(data),create:data=>project.create(data),
  rename:data=>project.rename(data),find:data=>project.find(data),git:data=>project.git(data),
  trash:async f=>{if(f)await shell.trashItem(await project.resolve(f))},
  reveal:async f=>{shell.showItemInFolder(await project.resolve(f))},
  preview:showPreview,
  term:setupTerm,
  restartTerm:data=>{endTerm();setupTerm(data)},
  input:txt=>{term?.write(txt)},
  size:({cols,rows})=>{if(cols>1&&rows>1&&term)term.resize(cols,rows)},
  minimize:()=>win.minimize(),maximize:()=>win.isMaximized()?win.unmaximize():win.maximize(),
  close:()=>win.close(),finish:()=>{if(closing)return;closing=true;endTerm();setTimeout(()=>win.close(),500)}
}
async function launch(){
  conf=await fs.readFile(prefs,'utf8').then(JSON.parse).catch(()=>({}))
  Menu.setApplicationMenu(null)
  ipcMain.handle('workbench',async(e,key,arg)=>{
    if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame||e.senderFrame.url!==page||!Object.hasOwn(handlers,key))throw Error('Denied')
    return handlers[key](arg)
  })
  win=new BrowserWindow({width:1480,height:954,minWidth:920,minHeight:610,backgroundColor:'#cdd4e1',frame:false,icon,show:false,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:!testing,offscreen:!!testing}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.session.setPermissionRequestHandler((wc,p,cb)=>cb(false))
  win.on('close',e=>{if(!closing&&!win.webContents.isCrashed()){e.preventDefault();emit('close',null)}})
  win.on('closed',()=>{watcher?.close();endTerm();preview?.close()})
  win.once('ready-to-show',()=>{if(!testing)win.show()})
  if(testing)win.webContents.on('console-message',(_,data)=>{if(['warning','error'].includes(data.level))console.error('UI:',data.message.slice(0,340))})
  await win.loadFile(index)
  if(testing)await require('./test/smoke.cjs')({win,app,dir,project:()=>project,preview:()=>preview})
}
app.on('window-all-closed',()=>app.quit())
if(!app.requestSingleInstanceLock())app.quit()
else{
  app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
  app.whenReady().then(launch).catch(err=>{console.error(err);app.exit(1)})
}


