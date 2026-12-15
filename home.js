import {fillIcons} from './icons.js'
import {puzzle,advance,codeFor} from './puzzles.js'
import {command,compile,convert} from './languages.js'
import {createScene} from './scene.js'
import {landscape,heroScene,worldPreview} from './showcase.js'

const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
const storeKey='codebot95-v1'
function preferences(){
  try{return JSON.parse(localStorage.getItem(storeKey))||{}}catch{return {}}
}
let english=false
const text=(ar,en)=>english?en:ar
const arabicTitle=document.title
const labels=$$('[data-en]').map(node=>[node,node.textContent])
const attributes=$$('[data-label]').map(node=>[node,node.getAttribute('aria-label')])
function setLanguage(ui){
  english=ui==='en'
  document.documentElement.lang=english?'en':'ar'
  document.documentElement.dir=english?'ltr':'rtl'
  document.title=text(arabicTitle,'CodeBot 95 | Desktop code editor')
  for(const [node,ar] of labels)node.textContent=text(ar,node.dataset.en)
  for(const [node,ar] of attributes)node.setAttribute('aria-label',text(ar,node.dataset.label))
  $('#language').lang=text('en','ar')
  $('#language span').textContent=text('English','العربية')
  updateFeedback()
}
$('#language').onclick=()=>{
  setLanguage(english?'ar':'en')
  try{
    const prefs=preferences()
    prefs.ui=document.documentElement.lang
    localStorage.setItem(storeKey,JSON.stringify(prefs))
  }catch{}
}
window.addEventListener('pageshow',e=>{if(e.persisted)setLanguage(preferences().ui)})
const menu=$('#menu'),links=$('#links')
function menuOpen(open){
  links.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>menuOpen(!links.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&links.classList.contains('open')){menuOpen(false);menu.focus()}
})
const anchors=$$('#links a').map(link=>({link,section:$(link.hash)}))
function highlightSection(){
  const current=anchors.findLast(({section})=>section.getBoundingClientRect().top<=innerHeight*.36)||anchors[0]
  for(const {link} of anchors){
    if(link===current.link)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll',highlightSection,{passive:true})
window.addEventListener('resize',highlightSection)
highlightSection()

async function showSize(){
  try{
    let size
    if(typeof offlineFile!=='undefined'){
      // File URLs do not always qualify as same-origin downloads.
      const url=URL.createObjectURL(offlineFile)
      for(const link of $$('a[data-game]'))link.href=url
      size=offlineFile.size
    }
    else{
      const url=$('[data-game]').href
      const response=await fetch(url,{method:'HEAD'})
      size=response.ok?Number(response.headers.get('content-length')):0
      if(!size||response.headers.get('content-encoding')){
        const file=await fetch(url)
        if(!file.ok)return
        size=(await file.blob()).size
      }
    }
    if(size>0)$('#filesize').textContent='CodeBot-95.html · '+(size/1048576).toFixed(2)+' MiB'
  }catch{/* The download link still works on servers that block HEAD. */}
}

function showPreview(){
  const image=$('#zoom img')
  image.alt='CodeBot 95'
  $('#zoom').showModal()
}
$('#inspect').onclick=showPreview
$('#zoom button').onclick=()=>$('#zoom').close()
$('#zoom').onclick=e=>{if(e.target===$('#zoom'))$('#zoom').close()}
// This is a separate run of level one. It never touches saved drafts or wins.
const level=puzzle(0),example=codeFor(level.plan).join('\n')
const syntax=$('#syntax'),program=$('#program'),canvas=$('#practice')
const buttons=$$('[data-kind]')
let world,language='bot',running=false,session=0,feedback
function ensureWorld(){
  if(world)return
  world=createScene(canvas,canvas)
  world.load(level,0)
}
function updateFeedback(){
  $('#feedback').textContent=feedback?text(...feedback):text('اجمع العملات الثلاث ثم صِل إلى العَلَم.','Collect three coins, then reach the flag.')
  $('#try span').textContent=running?text('إيقاف','Stop'):text('شغّل الكود','Run code')
}
function message(ar,en){
  feedback=[ar,en]
  updateFeedback()
}
function lock(on){
  running=on
  program.readOnly=on
  syntax.disabled=on
  for(const button of buttons)button.disabled=on
  updateFeedback()
}
function resetDemo(){
  session++
  world?.reset()
  feedback=null
  lock(false)
}
function refreshLanguage(){
  $('#file').textContent='main.'+language
  for(const btn of buttons)btn.title=command(btn.dataset.kind,1,language)
}
function restore(){
  resetDemo()
  program.value=convert(example,'bot',language).text
  refreshLanguage()
}
function showError(result){
  const n=result.line+1
  message(result.error,'Line '+n+' — Check the command and loop syntax.')
  const lines=program.value.split('\n')
  const start=lines.slice(0,result.line).reduce((len,s)=>len+s.length+1,0)
  program.focus({preventScroll:true})
  program.setSelectionRange(start,start+(lines[result.line]||'').length)
}
syntax.onchange=()=>{
  const result=convert(program.value,language,syntax.value)
  if(result.error){syntax.value=language;showError(result);return}
  resetDemo()
  language=syntax.value
  program.value=result.text
  refreshLanguage()
}
for(const btn of buttons)btn.onclick=()=>{
  const source=program.value.trimEnd()
  const next=(source?source+'\n':'')+btn.title
  if(next.length>program.maxLength)return
  resetDemo()
  program.value=next
  program.scrollTop=program.scrollHeight
}
program.oninput=resetDemo
$('#restore').onclick=restore
async function run(){
  if(running){resetDemo();return}
  ensureWorld()
  resetDemo()
  const id=session,result=compile(program.value,language)
  if(result.error)return showError(result)
  if(!result.steps.length)return message('أضف أمرًا أولًا.','Add a command first.')
  // A tap on Run can leave the island above the visible part of a phone screen.
  const preview=$('.demo')
  const available=innerHeight-$('.mast').offsetHeight
  if(canvas.getBoundingClientRect().top<$('.mast').offsetHeight||canvas.getBoundingClientRect().bottom>innerHeight){
    preview.scrollIntoView({block:preview.offsetHeight>available?'start':'center'})
  }
  lock(true)
  let pos={...level.start}
  const collected=new Set()
  message('بدأ الروبوت يتحرّك…','The robot is moving…')
  for(const step of result.steps){
    const next=advance(pos,step.kind,level)
    if(!next){
      lock(false)
      return message('السطر '+(step.line+1)+' يخرج عن المسار. راجع الخطوات والاتجاه.','Line '+(step.line+1)+' goes off the path. Check your moves and turns.')
    }
    if(!await world.animate(next,step.kind)||id!==session)return
    pos=next
    const coin=level.coins.findIndex(([x,z])=>x===pos.x&&z===pos.z)
    if(coin>=0&&!collected.has(coin)){
      world.collect(coin)
      collected.add(coin)
      message('العملات '+collected.size+' من 3','Coins collected: '+collected.size+' of 3')
    }
    if(pos.x===level.end[0]&&pos.z===level.end[1]&&collected.size===level.coins.length){
      lock(false)
      world.victory()
      return message('أحسنت! جمعت كل العملات ووصلت إلى العَلَم.','Well done! You collected all the coins and reached the flag.')
    }
  }
  lock(false)
  message('أكمل الطريق واجمع العملات الثلاث للوصول إلى العَلَم.','Keep going! Collect the three coins and reach the flag.')
}
$('#try').onclick=run
program.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}}
restore()
fillIcons()
setLanguage(preferences().ui)
showSize()
landscape($('#panorama'))
heroScene($('#island'))
const previews=$$('.worlds canvas')
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue
    observer.unobserve(entry.target)
    if(entry.target===canvas)ensureWorld()
    else worldPreview(entry.target,previews.indexOf(entry.target)*8)
  }
},{rootMargin:'320px'})
for(const el of [...previews,canvas])observer.observe(el)
