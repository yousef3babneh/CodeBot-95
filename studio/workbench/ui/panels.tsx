import React,{useEffect,useState} from 'react'
import {api,err,FileIcon,I,Modal,nameOf} from './common'
import {docs} from './editor'
export type Entry={name:string,path:string,dir:boolean}
function Tree({folder='',opts,level=0}:any){
 const {stamp,expanded,select,active,open,marked,setMenu,rename,remove,notify}=opts
 const [rows,setRows]=useState<Entry[]>([])
 useEffect(()=>{let stale=false;api('list',folder).then(v=>{if(!stale)setRows(v)}).catch(e=>notify(err(e)));return ()=>{stale=true}},[folder,stamp])
 return <>{rows.map(item=><React.Fragment key={item.path}>
   <button className={'treerow '+(active===item.path?'selected ':marked?.path===item.path?'marked':'')} style={{paddingLeft:level*15+4}} title={item.path} onClick={()=>{
     select(item)
     if(item.dir)opts.toggle(item.path);else open(item.path)
   }} onContextMenu={e=>{e.preventDefault();select(item);setMenu({item,x:e.clientX,y:e.clientY})}}>
     {item.dir?<><I n={expanded.includes(item.path)?'chevron-down':'chevron-right'} size={14}/><span className="folder-icon"/></>:<><span style={{width:14}}/><FileIcon file={item.name}/></>}
     <span>{item.name}</span>
   </button>
   {item.dir&&expanded.includes(item.path)&&<Tree folder={item.path} opts={opts} level={level+1}/>}
  </React.Fragment>)}
  {!rows.length&&folder&&<div className="empty-folder" style={{paddingLeft:level*15+28}}>···</div>}</>
}
export function Sidebar({project,tab,setTab,create,active,open,refresh,stamp,notify,hide,branch,updateGit,repo,select,marked,rename,remove}:any){
 const [expanded,setExpanded]=useState(['src']),[menu,setMenu]=useState<any>(null)
 const [query,setQuery]=useState(''),[files,setFiles]=useState(false),[found,setFound]=useState<any[]>([]),[searching,setSearching]=useState(false)
 const [message,setMessage]=useState(''),[patch,setPatch]=useState('')
 const tabs=['Explorer','Search','Source control']
 useEffect(()=>{if(tab!==1)return
  let stale=false
  setFound([]);setSearching(!!query)
  const id=setTimeout(()=>api('find',{query,files}).then(v=>{if(!stale){setFound(v);setSearching(false)}}).catch(e=>notify(err(e))),300)
  return ()=>{stale=true;clearTimeout(id)}
 },[tab,query,files,stamp])
 useEffect(()=>{if(active){const parts=active.split('/').slice(0,-1);setExpanded(x=>[...new Set([...x,...parts.map((_,i)=>parts.slice(0,i+1).join('/'))])])}},[active])
 async function git(op:string,file?:string,staged?:boolean){
  try{
   const r=await api('git',{op,file,staged,message})
   if(op==='diff')setPatch(r)
   else{if(op==='commit'){notify(r);setMessage('')}updateGit()}
  }catch(e){notify(err(e))}
 }
 const toggle=(key:string)=>setExpanded(x=>x.includes(key)?x.filter(y=>y!==key):[...x,key])
 return <aside className="explorer frame">
   <div className="caption"><span className="folder-icon"/><strong>{tabs[tab]}</strong>
    <button title={'Refresh'} className="mini" onClick={refresh}><I n="reload" size={15}/></button>
    <button title={'Hide'} className="mini" onClick={hide}><I n="close" size={15}/></button></div>
   <div className="side-tabs">{['folder','search','git-branch'].map((n,i)=><button key={n} id={'side-'+i} title={tabs[i]} className={i===tab?'selected':''} onClick={()=>setTab(i)}>
     <I n={n}/>{['Files','Find','Git'][i]}</button>)}</div>
   {tab===0?<><div className="projectrow" dir="ltr">
    <button onClick={()=>select(null)} title={project.root}>{project.name.toUpperCase()}</button>
    <button title={'New file'} onClick={()=>create(false)}><I n="file-plus"/></button>
    <button title={'New folder'} onClick={()=>create(true)}><I n="folder-plus"/></button>
   </div>
   <div className="tree inset" dir="ltr" onClick={e=>{if(e.target===e.currentTarget)select(null)}}>
    <Tree opts={{stamp,expanded,select,active,open,marked,setMenu,rename,remove,notify,toggle}}/>
   </div>
   <div className="explorer-foot"><I n="folder" size={16}/><span dir="ltr" title={project.root}>{project.name}</span><button title={'Show in Explorer'} onClick={()=>api('reveal',marked?.path||'')}><I n="external-link" size={15}/></button></div>
   {menu&&<div className="clickaway" onPointerDown={()=>setMenu(null)} onContextMenu={e=>e.preventDefault()}>
    <div className="popup" style={{top:Math.min(menu.y,innerHeight-198),left:Math.min(menu.x,innerWidth-210)}} onPointerDown={e=>e.stopPropagation()} onClick={()=>setMenu(null)}>
     <button onClick={()=>create(false)}>New file</button>
     <button onClick={()=>create(true)}>New folder</button>
     <button onClick={()=>rename(menu.item)}>Rename</button>
     <button onClick={()=>api('reveal',menu.item.path)}>Show in Explorer</button>
     <button onClick={()=>remove(menu.item)}>Move to Recycle Bin</button>
    </div></div>}
   </>:tab===1?<div className="search-side">
    <input autoFocus id="query" placeholder={files?'File name':'Search project'} value={query} onChange={e=>setQuery(e.target.value)}/>
    <label><input type="checkbox" checked={files} onChange={e=>setFiles(e.target.checked)}/>File names only</label>
    <small>{searching?'…':found.length+' '+'results'}</small>
    <div className="tree inset" dir="ltr">{found.map((r,i)=><button key={i} onClick={()=>open(r.file,r.line,r.column)} className="search-result"><b>{r.file}:{r.line}</b><span>{r.text}</span></button>)}</div>
    </div>:<div className="search-side">
    {!branch?<><p>No repository at the folder root.</p><button onClick={()=>git('init')}>Git init</button></>:<>
    <b dir="ltr"><I n="git-branch"/> {branch}</b><input placeholder={'Commit message'} value={message} onChange={e=>setMessage(e.target.value)}/>
    <button className="blue" disabled={!message.trim()||!repo.some(o=>![' ','?'].includes(o.state[0]))} onClick={()=>git('commit')}><I n="git-commit"/>Commit</button>
    <div className="tree inset" dir="ltr">{!repo.length&&<p>Working tree clean</p>}
    {repo.map(({state,file})=><div key={file} className="change"><b>{state.trim()}</b>
     <button title={file} onClick={()=>git('diff',file,state[1]===' ')}>{nameOf(file)}</button>
     {state[1]!==' '&&<button title="Stage" onClick={()=>git('stage',file)}>+</button>}
     {![' ','?'].includes(state[0])&&<button title="Unstage" onClick={()=>git('unstage',file)}>−</button>}
     <button title="Open" onClick={()=>open(file)}><I n="external-link" size={15}/></button></div>)}
    </div></>}
    {patch&&<Modal title="Git diff" wide onClose={()=>setPatch('')}><pre dir="ltr" className="details">{patch}</pre></Modal>}
   </div>}
 </aside>
}
export function Preferences({prefs,setPrefs,close}:any){
 const bool=(label:string,key:string)=><label><input type="checkbox" checked={prefs[key]} onChange={e=>setPrefs({...prefs,[key]:e.target.checked})}/>{label}</label>
 return <Modal title={'CodeBot 95 settings'} onClose={close}>
  <div className="preferences">
   <fieldset><legend>Appearance</legend>
    {bool('Night theme','night')}
   </fieldset>
   <fieldset><legend>Editor</legend>
    <label>Font size<input type="range" min="11" max="25" value={prefs.size} onChange={e=>setPrefs({...prefs,size:+e.target.value})}/>{prefs.size}px</label>
    <label>Tab width<select value={prefs.tab} onChange={e=>setPrefs({...prefs,tab:+e.target.value})}>{[2,4,8].map(v=><option key={v}>{v}</option>)}</select></label>
    {bool('Auto-save after 1 second','auto')}
    {bool('Word wrap','wrap')}
    {bool('Minimap','mini')}
   </fieldset>
   <small dir="ltr">CodeBot 95 · v1.0.0 · Windows x64</small>
  </div><div className="actions"><button className="blue" onClick={close}>Done</button></div>
 </Modal>
}
