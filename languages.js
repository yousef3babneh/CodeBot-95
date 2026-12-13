import {cmdName} from './puzzles.js'
// Parser for the four robot APIs. Programs are never evaluated as host code.
export const languageNames={bot:'CodeBot',py:'Python',js:'JavaScript',cpp:'C++'}
export function command(kind,n,lang){
 let call=kind==='F'?'move('+n+')':cmdName[kind]
 if(lang==='py')return 'bot.'+call.replace('turnLeft','turn_left').replace('turnRight','turn_right')
 if(lang==='js')return 'bot.'+call+';'
 if(lang==='cpp')return 'bot->'+call+';'
 return call
}
function loopHeader(n,lang,depth){
 const name='ijkm'[depth]||'i'
 if(lang==='py')return 'for '+name+' in range('+n+'):'
 if(lang==='bot')return 'repeat('+n+') {'
 return 'for ('+(lang==='js'?'let':'int')+' '+name+'=0; '+name+'<'+n+'; '+name+'++) {'
}
function readLoop(line,lang){
 if(lang==='bot')return line.match(/^repeat\s*\(\s*(\d+)\s*\)\s*\{$/)?.[1]
 if(lang==='py')return line.match(/^for\s+[a-z_]\w*\s+in\s+range\s*\(\s*(\d+)\s*\)\s*:$/i)?.[1]
 const m=line.match(/^for\s*\(\s*(let|int|var)\s+([a-zA-Z_]\w*)\s*=\s*0\s*;\s*\2\s*<\s*(\d+)\s*;\s*(?:\2\s*\+\+|\+\+\s*\2)\s*\)\s*\{$/)
 if(m&&((lang==='cpp')===(m[1]==='int')))return m[3]
}
export function compile(text,lang='bot'){
 const root={body:[],indent:0,kind:'root'},stack=[root]
 const source=text.replaceAll('\t','    ').split('\n')
 const issue=(line,error)=>({error:'السطر '+(line+1)+' — '+error,line})
 for(let line=0;line<source.length;line++){
  const raw=source[line],mark=lang==='py'?'#':'//',at=raw.indexOf(mark)
  const comment=at<0?null:raw.slice(at+mark.length),value=(at<0?raw:raw.slice(0,at)).trim()
  if(!value){
   if(comment!==null)stack.at(-1).body.push({kind:'comment',comment,line})
   continue
  }
  const pad=raw.length-raw.trimStart().length
  if(lang==='py'){
   while(stack.length>1&&pad<=stack.at(-1).pad)stack.pop()
   const parent=stack.at(-1)
   if(parent.indent===undefined)parent.indent=pad
   if(parent.indent!==pad)return issue(line,'راجع المسافة البادئة داخل حلقة التكرار.')
  }
  const frame=stack.at(-1)
  if(lang!=='py'&&value==='}'){
   if(stack.length===1)return issue(line,'قوس إغلاق زائد.')
   frame.endComment=comment;stack.pop();continue
  }
  const count=readLoop(value,lang)
  if(count!==undefined){
   if(+count<1||+count>20)return issue(line,'اختر عدد تكرارات من 1 إلى 20.')
   if(stack.length>=5)return issue(line,'الحد الأقصى أربع حلقات متداخلة.')
   const group={kind:'loop',line,n:+count,body:[],pad,comment}
   frame.body.push(group);stack.push(group);continue
  }
  let expr=value
  if(lang==='cpp'){
   if(!expr.endsWith(';'))return issue(line,'ضع فاصلة منقوطة (;) بعد الأمر.')
   expr=expr.replace(/^bot\s*->\s*/,'')
  }
  if(lang==='py'||lang==='js')expr=expr.replace(/^bot\.\s*/,'')
  expr=expr.replace(/;\s*$/,'')
  const m=expr.match(/^(move|turnLeft|turnRight|turn_left|turn_right|jump)\s*\(\s*([0-9]*)\s*\)$/i)
  if(!m)return issue(line,'راجع صيغة الأمر أو اختره من الأزرار.')
  const kind={move:'F',turnright:'R',turnleft:'L',jump:'J'}[m[1].replace('_','').toLowerCase()]
  const n=Number(m[2]||1)
  if(kind!=='F'&&m[2])return issue(line,'اترك قوسَي هذا الأمر فارغين.')
  if(n<1||n>20)return issue(line,'اختر عدد خطوات من 1 إلى 20.')
  frame.body.push({kind,n,line,comment})
 }
 if(lang!=='py'&&stack.length>1)return issue(stack.at(-1).line,'أغلق حلقة التكرار بقوس } في سطر مستقل.')
 const steps=[]
 function expand(nodes){
  for(const node of nodes){
   if(node.kind==='comment')continue
   if(node.kind==='loop'&&!node.body.some(v=>v.kind!=='comment'))return issue(node.line,'ضع أوامر داخل الحلقة. في Python اترك مسافة بادئة.')
   for(let i=0;i<node.n;i++){
    if(steps.length>=200)return issue(node.line,'الحد الأقصى 200 حركة في المحاولة.')
    if(node.kind==='loop'){
     const e=expand(node.body);if(e)return e
    }else steps.push({kind:node.kind,line:node.line})
   }
  }
 }
 return expand(root.body)||{steps,body:root.body}
}
export function printProgram(nodes,lang,depth=0){
 const lines=[],pad=' '.repeat(depth*(lang==='py'?4:2)),mark=lang==='py'?'#':'//'
 const note=c=>c==null?'':' '+mark+c
 for(const node of nodes){
  const {kind,n,comment}=node
  if(kind==='comment')lines.push(pad+mark+comment)
  else if(kind==='loop'){
   lines.push(pad+loopHeader(n,lang,depth)+note(comment))
   lines.push(printProgram(node.body,lang,depth+1))
   if(lang!=='py')lines.push(pad+'}'+note(node.endComment))
   else if(node.endComment!=null)lines.push(pad+mark+node.endComment)
  }else lines.push(pad+command(kind,n,lang)+note(comment))
 }
 return lines.join('\n')
}
export function convert(raw,from,to){
 const result=compile(raw,from)
 if(result.error)return result
 return {text:printProgram(result.body,to)+(raw.endsWith('\n')?'\n':'')}
}
export function repeatLast(raw,lang){
 const result=compile(raw,lang)
 if(result.error)return result
 const nodes=result.body
 let i=nodes.length-1
 while(i>=0&&nodes[i].kind==='comment')i--
 if(i<0)return {error:'أضف أمرًا أولًا لتكراره.'}
 if(nodes[i].kind==='loop')nodes[i].n=Math.min(20,nodes[i].n+1)
 else nodes[i]={kind:'loop',n:2,body:[nodes[i]]}
 const text=printProgram(nodes,lang)+'\n',err=compile(text,lang)
 return err.error?err:{text}
}
