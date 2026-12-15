import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {I,api,err,FileIcon,Modal,useStored,readStore,store,Grip,clamp,nameOf,ext} from './common'
import * as E from './editor'
import {Preferences,Sidebar,Entry} from './panels'
import {docs,dirty} from './editor'
const defaults={night:false,wrap:false,mini:false,size:15,tab:2,auto:false}
const layout={left:235,bottom:194,showLeft:true,showBottom:true,split:0.5}
function App(){
 const [prefs,setPrefs]=useStored('pref',defaults),[ui,setUi]=useStored('layout',layout)
 const [project,setProject]=useState<any>(null),[file,setFile]=useState(''),[second,setSecond]=useState('')
 const [tab,setTab]=useState(0),[bottom,setBottom]=useState(0)
 const [cursor,setCursor]=useState({lineNumber:1,column:1}),[stamp,stampIt]=useState(0),[tick,bump]=useState(0)
 const [marked,mark]=useState<Entry|null>(null),[repo,setRepo]=useState<any>({branch:null,items:[]})
 const [notice,setNotice]=useState(''),[menu,setMenu]=useState(-1),[modal,setModal]=useState('')
 const [form,setForm]=useState<any>(null),[formValue,setFormValue]=useState(''),[formError,setFormError]=useState('')
 const [width,setWidth]=useState(innerWidth),[height,setHeight]=useState(innerHeight)
 const [output,setOutput]=useState('')
 const [disconnected,setDisconnected]=useState(false)
 const [problems,setProblems]=useState<any[]>([])
 const mainRef=useRef<HTMLDivElement>(null),secondRef=useRef<HTMLDivElement>(null),terminal=useRef<HTMLDivElement>(null)
 const latest=useRef<any>({}),timer=useRef<number>()
 const update=()=>bump(n=>n+1)
 const notify=(text:string)=>{setNotice(text);clearTimeout(timer.current);timer.current=window.setTimeout(()=>setNotice(''),5400)}
 const guard=(fn:()=>any)=>Promise.resolve().then(fn).catch(e=>notify(err(e)))
 const toggle=(key:string)=>setUi(x=>({...x,[key]:!x[key]}))
 const keys=[...docs.keys()],active=docs.get(file),isDirty=keys.some(k=>dirty(docs.get(k)!))
 const left=Math.min(ui.left,width*.25),bottomH=Math.min(ui.bottom,height*.4)
 const viewLeft=ui.showLeft
 function updateGit(){api('git',{op:'status'}).then(setRepo).catch(e=>notify(err(e)))}
 function refresh(){
  stampIt(v=>v+1);updateGit()
  for(const doc of docs.values())api('read',doc.file).then(r=>{
   if(doc.model.isDisposed()||doc.saving)return
   if(doc.version===r.version){if(doc.conflict){doc.conflict=false;update()}return}
   if(dirty(doc))doc.conflict=true
   else{doc.model.setValue(r.text);doc.saved=doc.model.getValue();doc.version=r.version;doc.conflict=false}
   update()
  }).catch(()=>{if(!doc.model.isDisposed()){doc.conflict=true;update()}})
 }
 function activate(f:string,line?:number,column=1){
  E.choose(f);setFile(f);mark(null)
  if(line){E.main?.setPosition({lineNumber:line,column:column||1});E.main?.revealLineInCenter(line)}
  requestAnimationFrame(()=>E.main?.focus())
 }
 async function open(f:string,line?:number,column=1){
  try{
   if(!docs.has(f))E.setTab(await api('read',f),update)
   activate(f,line,column)
  }catch(e){notify(err(e))}
 }
 async function start(proj:any){
  E.dispose();update();mark(null);setSecond('');setFile('');setProject(proj);
  const initial=readStore<any>('tabs:'+proj.root,null)
  const list:string[]=initial?.files||(proj.example?['index.html','style.css','src/main.js']:[])
  for(const f of list.slice(0,35)){
   try{E.setTab(await api('read',f),update)}catch{}
  }
  const select=initial?.file||'src/main.js'
  activate(docs.has(select)?select:[...docs.keys()][0]||'')
  update();stampIt(i=>i+1);updateGit()
  if(ui.showBottom){
    setDisconnected(false);E.clearTerm()
    await E.startTerm(true).catch(e=>{setDisconnected(true);notify(err(e))})
  }else setDisconnected(true)
 }
 async function save(f=file,auto=false){
  const d=docs.get(f)
  if(!d||!dirty(d))return true
  if(d.saving)return d.saving
  if(d.conflict&&auto)return false
  const text=d.model.getValue()
  d.saving=api('save',{file:f,text,version:d.version}).then(version=>{
    d.saved=text;d.version=version;d.conflict=false;update()
    if(!auto)notify('Saved'+' · '+nameOf(f))
    return true
  }).catch(e=>{
    if(err(e).includes('FILE_CHANGED')){d.conflict=true;notify('File changed on disk');update()}
    else notify(err(e))
    return false
  }).finally(()=>{d.saving=undefined})
  return d.saving
 }
 async function saveAll(){
  for(const doc of docs.values())if(!await save(doc.file))return false
  return ![...docs.values()].some(dirty)
 }
 async function switchProject(){
  if(isDirty&&!confirm('Save changes before switching?'))return
  if(!await saveAll())return
  const p=await api('folder')
  if(p)await start(p)
 }
 function close(f:string){
  const d=docs.get(f)
  if(!d||d.saving)return
  if(dirty(d)&&!confirm('Discard unsaved changes?'+'\n'+f))return
  const index=keys.indexOf(f)
  if(second===f)setSecond('')
  E.dispose(f)
  if(file===f)activate([...docs.keys()][Math.max(0,index-1)]||'')
  update()
 }
 function rename(item:Entry){
  setFormError('');setForm({item,title:'Rename'});setFormValue(item.path)
 }
 function create(folder=false){
  const parent=marked?.dir?marked.path:marked?.path.split('/').slice(0,-1).join('/')||''
  setFormError('');setForm({folder,title:folder?'New folder':'New file'})
  setFormValue(parent?parent+'/':'')
 }
 const under=(key:string,path:string)=>key===path||key.startsWith(path+'/')
 async function mutate(){
  const f=formValue.trim().replaceAll('\\','/')
  if(!f)return
  try{
   if(form.item){
    const from=form.item.path,affected=keys.filter(k=>under(k,from))
    if(!await saveAll())return
    await api('rename',{from,to:f})
    if(affected.includes(second))setSecond('')
    for(const k of affected){E.dispose(k);await open(f+k.slice(from.length))}
   }else{
    await api('create',{folder:form.folder,file:f})
    if(!form.folder)await open(f)
   }
   setForm(null);mark(null);refresh()
  }catch(e){setFormError(err(e))}
 }
 async function remove(item:Entry){
  if(!confirm('Move to Recycle Bin?'+'\n'+item.path))return
  if(!await saveAll())return
  await api('trash',item.path)
  if(under(file,item.path))activate('')
  if(under(second,item.path))setSecond('')
  for(const k of keys.filter(k=>under(k,item.path)))E.dispose(k)
  mark(null);refresh();update()
 }
 async function showTerminal(reset=false){
  setBottom(0);setUi(v=>({...v,showBottom:true}));setDisconnected(false)
  await new Promise(requestAnimationFrame)
  await E.startTerm(reset).catch(e=>{setDisconnected(true);throw e})
  E.focusTerm()
 }
 async function run(preview=false){
  if(!await saveAll())return
  const html=/\.html?$/i.test(file)
  if(html||preview){await api('preview',html?file:'index.html');return}
  const line=E.runLine(file)
  if(!line){notify('Use the terminal to run this file type');await showTerminal();return}
  if(!confirm('Restart the terminal and run this command?'+'\n'+project.root+'\n'+line))return
  await showTerminal(true);await api('input',line+'\r')
 }
 const command=(name:string)=>{const ed=E.focused||E.main;ed?.focus();ed?.trigger('keyboard',name,null)}
 function showLeft(i:number){setTab(i);setUi(v=>({...v,showLeft:true}))}
 function split(){if(!file)return;setSecond(second?'':keys.find(k=>k!==file)||file)}
 const toggleTerm=()=>ui.showBottom&&!bottom?toggle('showBottom'):showTerminal()


 const menus:[string,[string,string,()=>any][]][]=[
  ['File',[['Open folder','Ctrl+O',switchProject],['New file','Ctrl+N',()=>create()],['New folder','',()=>create(true)],['Save','Ctrl+S',()=>save()],['Save all','Ctrl+Shift+S',saveAll],['Close file','Ctrl+W',()=>close(file)],['Exit','Alt+F4',()=>api('close')]]],
  ['Edit',[['Undo','Ctrl+Z',()=>command('undo')],['Redo','Ctrl+Y',()=>command('redo')],['Find','Ctrl+F',()=>command('actions.find')],['Replace','Ctrl+H',()=>command('editor.action.startFindReplaceAction')],['Format document','Shift+Alt+F',()=>command('editor.action.formatDocument')]]],
  ['View',[['Explorer','Ctrl+B',()=>toggle('showLeft')],['Split editor','Ctrl+\\',split],['Terminal','Ctrl+~',toggleTerm],['Reset layout','',()=>{setUi(layout);setSecond('');showTerminal()}]]],
  ['Run',[['Run file','F5',()=>run()],['HTML preview','F6',()=>run(true)],['Stop','Ctrl+C',()=>api('input','\u0003')]]],
  ['Tools',[['Git','',()=>showLeft(2)],['Settings','Ctrl+,',()=>setModal('settings')]]],
  ['Help',[['About CodeBot 95','',()=>setModal('about')]]]
 ]
 function keydown(e:KeyboardEvent){
  if(document.querySelector('dialog[open]'))return
  const k=e.code,ctrl=e.ctrlKey||e.metaKey
  const handler=(ctrl?({KeyS:e.shiftKey?saveAll:()=>save(),KeyN:()=>create(),KeyO:switchProject,KeyB:()=>toggle('showLeft'),KeyW:()=>close(file),KeyF:e.shiftKey?()=>showLeft(1):undefined,Comma:()=>setModal('settings'),Backquote:toggleTerm,Backslash:split} as any):({F5:()=>run(),F6:()=>run(true),Escape:()=>{setMenu(-1);}} as any))[k]
  if(handler){e.preventDefault();e.stopPropagation();guard(handler)}
 }
 latest.current={keydown,refresh,onClose:()=>isDirty?setModal('exit'):api('finish')}
 useEffect(()=>{
  const off=window.codebot.on((key,data)=>{
   if(key==='close')latest.current.onClose()
   if(key==='change')latest.current.refresh()
   if(key==='term-exit')setDisconnected(true)

  })
  const resize=()=>{setWidth(innerWidth);setHeight(innerHeight)}
  const key=(e:KeyboardEvent)=>latest.current.keydown(e)
  const msg=(e:any)=>notify(e.detail)
  window.addEventListener('resize',resize);window.addEventListener('keydown',key,true);window.addEventListener('notice',msg)
  const clear=E.editorPane(mainRef.current!,false,update,setCursor),clear2=E.editorPane(secondRef.current!,true,update)
  const end=E.initTerm(terminal.current!)
  api('init').then(start).catch(e=>notify(err(e)))
  return ()=>{off();clear();clear2();end();window.removeEventListener('keydown',key,true);window.removeEventListener('resize',resize);window.removeEventListener('notice',msg)}
 },[])
 useEffect(()=>{E.options(prefs.size,prefs.wrap,prefs.mini,prefs.tab)},[prefs,file,second])
 useEffect(()=>{E.choose(second,true)},[second])
 useEffect(()=>{if(bottom!==2)return;const id=setInterval(()=>setOutput(E.output()),600);return ()=>clearInterval(id)},[bottom])
 useEffect(()=>{document.querySelector('.filetab.hot')?.scrollIntoView({block:'nearest',inline:'nearest'})},[file])
 useEffect(()=>{
  if(!project)return
  const timeout=setTimeout(()=>store('tabs:'+project.root,{files:[...docs.keys()],file}),260)
  return ()=>clearTimeout(timeout)
 },[project,file,keys.length])
 useEffect(()=>{const timer=setTimeout(()=>setProblems(E.issues()),200);return ()=>clearTimeout(timer)},[tick,file])
 useEffect(()=>{
  if(!prefs.auto||!isDirty)return
  const timer=setTimeout(()=>{for(const f of docs.keys())save(f,true)},1000)
  return ()=>clearTimeout(timer)
 },[tick,file,prefs.auto])
 return <main className={'desktop '+(prefs.night?'night ':'')} onContextMenu={e=>{if(!(e.target as Element).closest('.monaco-editor'))e.preventDefault()}}>
  <div className="titlebar"><img src="bot.svg" width={27}/><h1>CodeBot <b>95</b></h1>
    <div className="windowtitle">{isDirty?'● ':''}{file?file+'  —  ':''}{project?.name||'CodeBot 95'}</div>
    <button className="mini" onClick={()=>api('minimize')}><I n="minus"/></button><button className="mini" onClick={()=>api('maximize')}><I n="frame"/></button><button className="mini" onClick={()=>api('close')}><I n="close"/></button>
  </div>
  <div className="menurow">
   <nav>{menus.map(([title,entries],i)=><div key={i} className="menugroup">
     <button className={menu===i?'selected':''} onClick={()=>setMenu(menu===i?-1:i)} onMouseEnter={()=>{if(menu!==-1)setMenu(i)}}>{title}</button>
     {i===menu&&<><div className="clickaway" onClick={()=>setMenu(-1)}/><div className="popup">{entries.map(([name,key,fn])=><button key={name} onClick={()=>{setMenu(-1);guard(fn)}}>{name}<kbd dir="ltr">{key}</kbd></button>)}</div></>}
    </div>)}</nav>
   <div className="rightmenu">
    <button id="theme" onClick={()=>setPrefs({...prefs,night:!prefs.night})}><I n={prefs.night?'sun':'moon'} size={17}/>{prefs.night?'Day':'Night'}</button>
    <button id="settings" onClick={()=>setModal('settings')}><I n="sliders" size={17}/>Settings</button>
   </div>
  </div>
  <div className="tools">
    <i className="rib"/><button id="open" onClick={()=>guard(switchProject)}><span className="folder-icon"/>Open folder</button>
    <button id="new" onClick={()=>create()}><I n="file-plus" color="var(--inkBlue)"/>New file</button>
    <button id="save" onClick={()=>save()}><I n="save" color="var(--inkBlue)"/>Save</button>
    <em/><button title="Ctrl+Z" onClick={()=>command('undo')}><I n="undo"/></button>
    <button title="Ctrl+Y" onClick={()=>command('redo')}><I n="redo"/></button>
    <button title="Ctrl+Shift+F" onClick={()=>showLeft(1)}><I n="search"/></button>
    <button id="split" title={'Split'} onClick={split}><I n="layout-columns"/></button>
    <em/><button id="toggleTerm" onClick={()=>guard(toggleTerm)}><i className="termico">&gt;_</i>Terminal</button>
    <button id="preview" title="F6" onClick={()=>guard(()=>run(true))}><I n="eye"/>Preview</button>
    <span className="flex"/>
    <button className="green run" id="run" onClick={()=>guard(()=>run())}><I n="play"/>Run</button>
    <button title={'Stop'} onClick={()=>api('input','\u0003')}><span className="stopicon"/></button>
  </div>
  <div className="panes">
   {project&&<div style={{width:left,display:viewLeft?'flex':'none'}}><Sidebar key={project.root} {...{project,tab,setTab,create,active:file,open,refresh,stamp,notify,hide:()=>toggle('showLeft'),branch:repo.branch,updateGit,repo:repo.items,select:mark,marked,rename,remove:(item)=>guard(()=>remove(item))}}/></div>}
   {viewLeft&&<Grip move={d=>setUi(x=>({...x,left:clamp(x.left+d,174,Math.floor(width*.25))}))} reset={()=>setUi({...ui,left:layout.left})}/>}
   <div className="center">
    <div className="editgroup frame">
     <div className="tabstrip" onWheel={e=>e.currentTarget.scrollLeft+=e.deltaY}>{keys.map(f=><div className={'filetab '+(file===f?'hot':'')} key={f} title={f} onMouseDown={e=>{if(e.button===1)close(f)}}>
      <button onClick={()=>activate(f)}><FileIcon file={f}/>{nameOf(f)}</button>
      <button className="x" onClick={()=>close(f)}>{dirty(docs.get(f)!)?'●':'×'}</button>
     </div>)}<button className="addfile" title="Ctrl+N" onClick={()=>create()}>+</button></div>
     {active?.conflict&&<div className="conflict">{'File changed on disk'}
      <button onClick={()=>guard(async()=>{const r=await api('read',file);if(confirm('Discard your edits?')){active.model.setValue(r.text);active.version=r.version;active.saved=active.model.getValue();active.conflict=false;update()}})}>Reload</button>
      <button onClick={()=>guard(async()=>{const r=await api('read',file);if(confirm('Overwrite the disk version?')){active.version=r.version;active.conflict=false;await save()}})}>Overwrite</button></div>}
     <div className="editors">
      <div className="editor" ref={mainRef} style={{width:second?(ui.split*100)+'%':'100%'}}/>
      {!file&&<div className="no-file"><img src="bot.svg" width={62}/><h2>CodeBot 95</h2><button onClick={()=>guard(switchProject)}>{'Open folder'} · Ctrl+O</button><button onClick={()=>create()}>{'New file'} · Ctrl+N</button></div>}
      {second&&<Grip move={d=>setUi(x=>({...x,split:clamp(x.split+d/(mainRef.current?.parentElement?.offsetWidth||650),.25,.75)}))} reset={()=>setUi({...ui,split:.5})}/>}
      <div className="second" style={{display:second?'flex':'none'}}><div className="row"><select value={second} onChange={e=>setSecond(e.target.value)}>{keys.map(f=><option key={f}>{f}</option>)}</select><button onClick={()=>setSecond('')}>×</button></div><div className="editor" ref={secondRef}/></div>
     </div>
    </div>

    {ui.showBottom&&<Grip vertical move={d=>setUi(x=>({...x,bottom:clamp(x.bottom-d,115,height*.4)}))} reset={()=>setUi({...ui,bottom:layout.bottom})}/>}
    <div className="lower frame" style={{display:ui.showBottom?'flex':'none',height:bottomH}}>
     <div className="caption">
      <button className={'console-tab '+(!bottom?'chosen':'')} onClick={()=>guard(()=>showTerminal())}><i className="termico">&gt;_</i>PowerShell</button>
      <button className={'console-tab '+(bottom===2?'chosen':'')} onClick={()=>{setBottom(2);setOutput(E.output())}}>Output</button>
      <button className={'console-tab '+(bottom===1?'chosen':'')} onClick={()=>setBottom(1)}>{'Problems'} ({problems.length})</button>
      <span className="flex"/>
      <button title={'Restart'} className="mini" onClick={()=>guard(()=>showTerminal(true))}><I n="reload" size={15}/></button>
      <button title={'Clear'} className="mini" onClick={()=>{E.clearTerm();setOutput('')}}><I n="trash-alt" size={15}/></button>
      <button className="mini" onClick={()=>toggle('showBottom')}><I n="close" size={16}/></button>
     </div>
     <div ref={terminal} className="terminal" style={{display:bottom?'none':'block'}}/>
     {bottom===2&&<pre className="outlog">{output||'No output'}</pre>}
     {bottom===1&&<div className="problems">{problems.length?problems.map((m,i)=><button key={i} onClick={()=>open(m.file,m.line,m.column)}><I n="alert" color={m.error?'#ff8185':'#ffd345'}/>{m.file}:{m.line} · {m.text}</button>):'No diagnostics reported.'}</div>}
     {disconnected&&!bottom&&<button className="restart" onClick={()=>guard(()=>showTerminal(true))}>Start terminal</button>}
    </div>
   </div>
  </div>
  <footer><button onClick={()=>showLeft(2)}><I n="git-branch" size={16}/>{repo.branch||project?.name||'Git'}</button>
   <button onClick={()=>{setBottom(1);setUi({...ui,showBottom:true})}}><I n="alert" size={16}/>{problems.length}</button>
   <span className="ready"><i/>{isDirty?'Unsaved':'Ready'}</span>
   <span className="flex"/>{file&&<><span>Ln {cursor.lineNumber}, Col {cursor.column}</span><span>UTF-8</span><span>{E.language(file)}</span></>}
   <button onClick={()=>{toggle('showLeft')}}><I n="layout-sidebar-left" size={17}/></button>
  </footer>
  {notice&&<div className="toast" dir="auto" role="status" onClick={()=>setNotice('')}>{notice}</div>}
  <div>
  {form&&<Modal title={form.title} onClose={()=>setForm(null)}>
   <form onSubmit={e=>{e.preventDefault();mutate()}}><label>Path in project<input id="filepath" dir="ltr" required autoFocus onFocus={e=>e.target.setSelectionRange(formValue.lastIndexOf('/')+1,formValue.length)} value={formValue} onChange={e=>setFormValue(e.target.value)}/></label>
    {formError&&<p className="error">{formError}</p>}<div className="actions"><button type="button" onClick={()=>setForm(null)}>Cancel</button><button type="submit" className="blue">OK</button></div></form></Modal>}
  {modal==='settings'&&<Preferences {...{prefs,setPrefs,close:()=>setModal('')}}/>}
  {modal==='about'&&<Modal title="CodeBot 95" onClose={()=>setModal('')}><img className="wordmark" src="title.svg" alt="CodeBot 95"/><p>CodeBot 95 · v1.0.0</p><p>Monaco Editor · Electron · xterm.js</p></Modal>}
  {modal==='exit'&&<Modal title={'Close application'} onClose={()=>setModal('')}><p>{isDirty?'You have unsaved files.':''}</p>
   <div className="actions"><button onClick={()=>setModal('')}>Cancel</button><button onClick={()=>api('finish')}>Discard & close</button><button className="blue" onClick={async()=>{if(await saveAll())api('finish');else setModal('')}}>Save & close</button></div></Modal>}
  </div>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
