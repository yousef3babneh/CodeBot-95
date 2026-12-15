import React,{useRef,useEffect,useState} from 'react'
declare global {interface Window {codebot:{call:(op:string,data?:any)=>Promise<any>,on:(fn:(event:string,data:any)=>void)=>()=>void}}}
export const api=window.codebot.call
export function I({n,size=18,color}:{n:string,size?:number,color?:string}){
  return <svg width={size} height={size} className="ico" style={{color}} aria-hidden="true"><use href={'icons.svg#i-'+n}/></svg>
}
export function nameOf(f:string){return f.split('/').pop()||f}
export function ext(f:string){return nameOf(f).split('.').pop()!.toLowerCase()}
export function FileIcon({file}:{file:string}){
 const x=ext(file),color=({js:'#ffce39',tsx:'#72ddf6',ts:'#3382d7',jsx:'#76e4ff',html:'#ed6430',css:'#8560db',json:'#ffae49',py:'#3774b7',md:'#6795da',java:'#c95b41'} as any)[x]
 return <b className="ext" style={{background:color||'#bdcbe7',color:['css','py','html','ts','java'].includes(x)?'white':'#172343'}}>{({html:'<>',md:'M↓',css:'#',json:'{}'} as any)[x]||x.slice(0,3).toUpperCase()}</b>
}
export const err=(e:any)=>String(e?.message||e).replace(/^Error invoking remote method '[^']+': (Error: )?/,'')
export function readStore<T>(k:string,def:T):T{try{return JSON.parse(localStorage.getItem(k)??'null')??def}catch{return def}}
export function store(k:string,value:any){try{localStorage.setItem(k,JSON.stringify(value))}catch{window.dispatchEvent(new CustomEvent('notice',{detail:'Storage full'}))}}
export function useStored<T>(key:string,def:T):[T,React.Dispatch<React.SetStateAction<T>>]{
 const [val,set]=useState<T>(()=>readStore(key,def))
 useEffect(()=>store(key,val),[key,val])
 return [val,set]
}
export function Modal({title,children,onClose,wide=false}:{title:string,children:React.ReactNode,onClose:()=>void,wide?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const node=ref.current!;node.showModal();return ()=>node.close()},[])
 return <dialog ref={ref} className={wide?'wide':''} onCancel={e=>{e.preventDefault();onClose()}}>
  <div className="caption"><img src="bot.svg" width={20}/><strong>{title}</strong><button aria-label="Close" className="mini" onClick={onClose}><I n="close" size={15}/></button></div>
  <section>{children}</section>
 </dialog>
}
export function Grip({move,vertical=false,reset}:{move:(n:number)=>void,vertical?:boolean,reset:()=>void}){
 const pos=useRef<number|null>(null)
 return <div role="separator" aria-orientation={vertical?'horizontal':'vertical'} className={'grip '+(vertical?'horizontal':'')} onDoubleClick={reset}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pos.current=vertical?e.clientY:e.clientX}}
 onPointerMove={e=>{if(pos.current===null)return;const p=vertical?e.clientY:e.clientX;move(p-pos.current);pos.current=p}}
 onLostPointerCapture={()=>pos.current=null}/>
}
export const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x))
