import React,{useEffect,useRef} from 'react'
import * as monaco from 'monaco-editor'
import {Terminal} from '@xterm/xterm'
import {FitAddon} from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import {api,err,ext} from './common'
;(self as any).MonacoEnvironment={getWorker(_:unknown,label:string){
 const name=/typescript|javascript/.test(label)?'typescript':/html|razor|handlebars/.test(label)?'html':/less|css|scss/.test(label)?'css':label==='json'?'json':'editor'
 return new Worker(new URL(name+'.js',location.href))
}}
type Model=monaco.editor.ITextModel
type Tab={file:string,model:Model,saved:string,version:string,conflict?:boolean,saving?:Promise<boolean>,view?:monaco.editor.ICodeEditorViewState|null}
export const docs=new Map<string,Tab>()
export const dirty=(t:Tab)=>t.model.getValue()!==t.saved
export let main:monaco.editor.IStandaloneCodeEditor|undefined
let secondary:typeof main
export let focused:typeof main
export const language=(f:string)=>monaco.languages.getLanguages().find(o=>o.extensions?.includes('.'+ext(f)))?.id||'plaintext'
const editorOptions={automaticLayout:true,padding:{top:13,bottom:24},fontFamily:'CodeMono, Consolas, monospace',fontSize:15,lineHeight:24,minimap:{enabled:false},scrollBeyondLastLine:false,roundedSelection:false,renderLineHighlight:'all' as const,overviewRulerLanes:0,hideCursorInOverviewRuler:true,lineNumbersMinChars:3,glyphMargin:false,folding:true,scrollbar:{verticalScrollbarSize:12,horizontalScrollbarSize:12},tabSize:2,contextmenu:true,model:null}
monaco.editor.defineTheme('codebot95',{base:'vs-dark',inherit:true,rules:[
 {token:'keyword',foreground:'e798ff',fontStyle:'bold'},{token:'string',foreground:'8ee0ac'},{token:'number',foreground:'ffb766'},
 {token:'comment',foreground:'8298bf',fontStyle:'italic'},{token:'identifier',foreground:'bfe4ff'},{token:'type',foreground:'ffcc74'},{token:'delimiter',foreground:'d8e6ff'}
],colors:{'editor.background':'#10192f','editor.foreground':'#dfebff','editorLineNumber.foreground':'#7189b2','editorLineNumber.activeForeground':'#ffda6d','editor.lineHighlightBackground':'#1c2d50','editor.lineHighlightBorder':'#1c2d50','editorCursor.foreground':'#fff6a1','editor.selectionBackground':'#355893','editorIndentGuide.background1':'#283a5c','editorIndentGuide.activeBackground1':'#4665a6','scrollbarSlider.background':'#6885ab66','editorWidget.background':'#172745'}})
monaco.editor.setTheme('codebot95')
monaco.languages.typescript.typescriptDefaults.setCompilerOptions({jsx:monaco.languages.typescript.JsxEmit.ReactJSX,target:monaco.languages.typescript.ScriptTarget.ESNext,allowNonTsExtensions:true,moduleResolution:monaco.languages.typescript.ModuleResolutionKind.NodeJs,allowJs:true})
export function editorPane(node:HTMLDivElement,second:boolean,update:()=>void,cursor?:(p:any)=>void){
 const ed=monaco.editor.create(node,editorOptions)
 if(second)secondary=ed
 else main=ed
 ed.onDidFocusEditorText(()=>{focused=ed})
 ed.onDidChangeCursorPosition(e=>cursor?.(e.position))
 const sub=monaco.editor.onDidChangeMarkers(update)
 return ()=>{sub.dispose();ed.dispose();if(focused===ed)focused=undefined;if(second)secondary=undefined;else main=undefined}
}
export function choose(file:string,second=false){
 const ed=second?secondary:main,doc=docs.get(file)
 if(!ed)return
 const prev=Array.from(docs.values()).find(t=>t.model===ed.getModel())
 if(prev&&!second)prev.view=ed.saveViewState()
 ed.setModel(doc?.model||null)
 if(doc?.view&&!second)ed.restoreViewState(doc.view)
 if(doc&&!second)ed.focus()
}
export function options(size:number,wrap:boolean,mini:boolean,tab:number){
 for(const ed of [main,secondary])ed?.updateOptions({fontSize:size,lineHeight:Math.round(size*1.6),wordWrap:wrap?'on':'off',minimap:{enabled:mini}})
 for(const t of docs.values())t.model.updateOptions({tabSize:tab,insertSpaces:true})
}
export function issues(){
 return monaco.editor.getModelMarkers({}).filter(m=>m.severity>=4).map(m=>({file:[...docs.values()].find(t=>t.model.uri.toString()===m.resource.toString())?.file,line:m.startLineNumber,column:m.startColumn,text:m.message,error:m.severity===8})).filter(m=>m.file)
}
export function dispose(file?:string){
 for(const [key,t] of docs)if(!file||key===file){
   t.model.dispose();docs.delete(key)
 }
}
export function setTab(data:{file:string,text:string,version:string},update:()=>void){
 if(docs.has(data.file))return
 const uri=monaco.Uri.from({scheme:'file',path:'/codebot/'+data.file})
 const model=monaco.editor.createModel(data.text,language(data.file),uri)
 model.onDidChangeContent(update)
 docs.set(data.file,{file:data.file,model,saved:model.getValue(),version:data.version})
}
let terminal:Terminal|undefined,fit:FitAddon|undefined
export const termSize=()=>({cols:terminal?.cols||85,rows:terminal?.rows||12})
export function initTerm(node:HTMLDivElement){
 const x=new Terminal({theme:{background:'#0c1428',foreground:'#d7e8ff',cursor:'#ffd064',blue:'#72adff',yellow:'#ffd476'},allowProposedApi:false,fontFamily:'CodeMono, Consolas, monospace',fontSize:13,lineHeight:1.17,scrollback:3500,cursorBlink:true,convertEol:false})
 const a=new FitAddon()
 terminal=x;fit=a;x.loadAddon(a);x.open(node)
 const observer=new ResizeObserver(()=>{if(node.clientWidth&&node.clientHeight)a.fit()})
 observer.observe(node)
 x.onResize(data=>api('size',data))
 x.onData(data=>api('input',data))
 x.attachCustomKeyEventHandler(e=>{
  if(e.type==='keydown'&&e.ctrlKey&&e.key.toLowerCase()==='c'&&x.hasSelection()){navigator.clipboard.writeText(x.getSelection());return false}
  return true
 })
 const off=window.codebot.on((event,data)=>{
   if(event==='term')x.write(data)
   if(event==='term-exit')x.writeln('\r\n[Process exited]')
 })
 return ()=>{off();observer.disconnect();x.dispose();terminal=undefined;fit=undefined}
}
export async function startTerm(reset=false){
 fit?.fit()
 if(reset)terminal?.reset()
 try{await api(reset?'restartTerm':'term',termSize())}catch(e){terminal?.writeln(err(e));throw e}
}
export function output(){
 const buf=terminal?.buffer.active
 if(!buf)return ''
 const lines:string[]=[]
 for(let i=Math.max(0,buf.length-500);i<buf.length;i++)lines.push(buf.getLine(i)?.translateToString(true)||'')
 return lines.join('\n').trimEnd()
}
export const focusTerm=()=>terminal?.focus()
export const clearTerm=()=>terminal?.clear()
export function runLine(file:string){
 const q="'"+file.replaceAll("'","''")+"'"
 const x=ext(file)
 const prefix=({js:'node',cjs:'node',mjs:'node',ts:'node --experimental-strip-types',py:'python',rb:'ruby',php:'php',go:'go run',java:'java',ps1:'&',sh:'bash',lua:'lua'} as any)[x]
 if(prefix)return prefix+' '+(x==='ps1'?"'./"+file.replaceAll("'","''")+"'":q)
 const compiler=({c:'gcc',cpp:'g++',cc:'g++',cxx:'g++',rs:'rustc'} as any)[x]
 if(compiler)return "$cb=Join-Path $env:TEMP ((New-Guid).ToString()+'.exe'); "+compiler+' '+q+' -o $cb; if ($LASTEXITCODE -eq 0) { & $cb }'
 return ''
}
