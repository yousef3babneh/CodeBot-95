import {sky} from './sky.js'
import {fillIcons,icon} from './icons.js'
import {puzzle,total,advance,codeFor} from './puzzles.js'
import {languageNames,command,compile,convert,repeatLast} from './languages.js'
import {createScene} from './scene.js'
const $=q=>document.querySelector(q),buttons=document.querySelectorAll('[data-cmd]')
const code=$('#code'),paint=$('#paint'),editor=$('#editor'),popup=$('dialog'),body=$('#modalBody'),msg=$('#message')
fillIcons()
sky($('#sky'))
const world=createScene($('#game'))
let prefs={}
try{prefs=JSON.parse(localStorage.getItem('codebot95-v1'))||{}}catch{}
prefs.won??=[];prefs.drafts??={};prefs.sound??=true
prefs.langs??={}
let lang=Object.hasOwn(languageNames,prefs.lang)?prefs.lang:'bot'
function updateLanguage(){
 $('#lang').value=lang;$('#fileName').textContent='main.'+lang
 for(const btn of buttons)btn.title=command(btn.dataset.cmd==='move(1)'?'F':btn.dataset.cmd==='turnRight()'?'R':btn.dataset.cmd==='turnLeft()'?'L':'J',1,lang)
 prefs.lang=lang;save()
}
function save(){try{localStorage.setItem('codebot95-v1',JSON.stringify(prefs))}catch{}}
let audio
function tone(notes,type='square',vol=.03){
 if(!prefs.sound)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  let t=audio.currentTime
  for(const [freq,d] of notes){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type=type;o.frequency.value=freq;o.connect(g);g.connect(audio.destination)
   g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
   o.start(t);o.stop(t+d);t+=d*.85
  }
 }catch{}
}
function soundIcon(){
 $('#sound i').innerHTML=icon(prefs.sound?'sound':'mute')
 $('#sound').title=prefs.sound?'كتم الصوت':'تشغيل الصوت'
 $('#sound').setAttribute('aria-label',$('#sound').title)
}
soundIcon()
$('#sound').onclick=()=>{prefs.sound=!prefs.sound;soundIcon();save();tone([[640,.09],[940,.13]])}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('المتصفّح لا يدعم ملء الشاشة هنا.')}
}
document.onfullscreenchange=()=>{$('#full').title=document.fullscreenElement?'إنهاء ملء الشاشة':'ملء الشاشة';$('#full').setAttribute('aria-label',$('#full').title)}
if(!document.fullscreenEnabled)$('#full').hidden=true
let index=0,level,got=new Set(),running=false,highlight=-1,bad=-1,gen=0,history=[],before='',currentLine=0
const id=n=>String(n+1).padStart(2,'0')
const startCode='move(2)\nturnLeft()\nmove(3)\n'
const close=()=>popup.close()
function show(title,html,which){
 $('#modalTitle').textContent=title
 popup.querySelector('.titlebar i').innerHTML=icon(which||'terminal')
 body.innerHTML=html
 if(!popup.open)popup.showModal()
 body.querySelectorAll('.ok').forEach(el=>el.onclick=close)
}
$('#close').onclick=close
popup.addEventListener('click',e=>{
 if(e.target!==popup)return
 const b=popup.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
})
function notify(str){
 msg.hidden=!str
 msg.firstElementChild.textContent=str
}
$('#message button').onclick=()=>notify('')
function sync(){paint.style.transform='translate('+(-code.scrollLeft)+'px,'+(-code.scrollTop)+'px)'}
function format(raw){
 const frag=document.createDocumentFragment()
 const parts=raw.split(/(\/\/.*|#.*|\b(?:move|turnRight|turnLeft|turn_left|turn_right|jump|repeat|for|in|range|bot|let|var|int)\b|\d+)/ig)
 for(const str of parts){
  const tag=document.createElement('b')
  tag.style.fontWeight='inherit'
  tag.className=/^(\/\/|#)/.test(str)?'comment':/^move$/i.test(str)?'move':/^turn/i.test(str)?'turn':/^jump$/i.test(str)?'jump':/^\d+$/.test(str)?'num':str==='bot'?'botname':/^(for|repeat|in|range|let|int|var)$/.test(str)?'keyword':''
  tag.textContent=str;frag.append(tag)
 }
 return frag
}
function redraw(scroll=false){
 const lines=code.value.split('\n'),row=highlight>=0?highlight:currentLine
 const n=Math.max(lines.length,Math.floor(($('#field').clientHeight-18)/parseFloat(getComputedStyle(code).lineHeight)))
 const content=document.createDocumentFragment()
 for(let i=0;i<n;i++){
  const div=document.createElement('div'),num=document.createElement('span')
  div.className='line'+(bad===i?' bad':i===highlight?' playing':i===row?' active':'')
  num.textContent=i+1;div.append(num)
  if(lines[i])div.append(format(lines[i]))
  if(i===row&&!lines[i]&&document.activeElement!==code&&!running){
   const cur=document.createElement('b');cur.className='cursor';div.append(cur)
  }
  content.append(div)
 }
 paint.replaceChildren(content)
 if(scroll){
  const line=paint.children[bad>=0?bad:row]
  if(line){
   if(line.offsetTop<code.scrollTop)code.scrollTop=line.offsetTop-8
   else if(line.offsetTop+line.offsetHeight>code.scrollTop+code.clientHeight-7)code.scrollTop=line.offsetTop+line.offsetHeight-code.clientHeight+9
  }
 }
 sync()
 $('#undo').disabled=running||!history.length
 $('#clear').disabled=running||!code.value
}
code.onscroll=sync
function cursor(){
 currentLine=code.value.slice(0,code.selectionEnd).split('\n').length-1
 redraw()
}
code.addEventListener('selectionchange',cursor)
code.onkeyup=code.onclick=code.onfocus=code.onblur=cursor
new ResizeObserver(()=>redraw(true)).observe($('#field'))
function editChanged(undo=false){
 if(before!==code.value&&!undo){history.push(before);if(history.length>100)history.shift()}
 before=code.value;prefs.drafts[index]=code.value;prefs.langs[index]=lang;save()
 bad=-1;notify('');cursor();redraw(true)
}
code.oninput=()=>editChanged()
function change(v,undo=false){
 code.value=v;code.setSelectionRange(v.length,v.length)
 editChanged(undo);code.scrollLeft=0
}
function undo(){if(!running&&history.length)change(history.pop(),true)}
$('#undo').onclick=undo
$('#clear').onclick=()=>change('')
$('#lang').onchange=()=>{
 const next=$('#lang').value,result=convert(code.value,lang,next)
 if(result.error){
  $('#lang').value=lang;fail('صحّح الكود قبل تحويل اللغة. '+result.error,result.line);return
 }
 lang=next;updateLanguage();history=[];change(result.text,true)
 tone([[620,.09],[790,.12]],'triangle')
}
$('#repeat').onclick=()=>{
 const result=repeatLast(code.value,lang)
 if(result.error){notify(result.error);return}
 change(result.text);tone([[530,.06],[530,.06]])
}
code.addEventListener('keydown',e=>{
 if(running)return
 if(e.key==='Tab'&&!e.shiftKey&&lang==='py'){
  e.preventDefault();code.setRangeText('    ',code.selectionStart,code.selectionEnd,'end');editChanged()
 }
})
for(const btn of buttons)btn.onclick=()=>{
 if(running)return
 let raw=code.value.trimEnd(),newCmd=btn.title
 const prev=raw.match(/(?:^|\n)(?:bot(?:\.|->))?move\((\d+)\);?$/)
 if(btn.dataset.cmd==='move(1)'&&prev&&Number(prev[1])<20)raw=raw.replace(/move\(\d+\)(;?)$/,'move('+(Number(prev[1])+1)+')$1')
 else raw+=(raw?'\n':'')+newCmd
 if(raw.length>=code.maxLength){notify('وصلت للحد الأقصى لطول الكود.');return}
 change(raw+'\n');tone([[650,.052]],'triangle',.08)
}
function tally(){
 $('#count').textContent=got.size+'/'+level.coins.length
}
function lock(b){
 running=b;code.readOnly=b;$('#lang').disabled=b;$('#repeat').disabled=b
 buttons.forEach(btn=>btn.disabled=b)
 $('#run').classList.toggle('running',b)
 $('#run span').textContent=b?'إيقاف':'شغّل الكود'
 $('#run i').innerHTML=icon(b?'stop':'play')
 highlight=-1;redraw()
}
function reset(){
 gen++;notify('');bad=-1;got.clear();tally();world.reset();lock(false)
}
function load(n){
 index=n;level=puzzle(n);prefs.index=n;save()
 world.load(level,n)
 zoomState(1)
 $('#number').textContent=id(n)
 $('#task').textContent=n===0?'اجمع العملات ووصّل الروبوت إلى العلم':level.gaps.length?'اقفز فوق الفجوات واجمع العملات قبل الوصول إلى العلم':'اجمع كل العملات ثم توجّه إلى العلم'
 let draft=prefs.drafts[n]??(n===0?startCode:''),original=prefs.langs[n]||'bot'
 if(original!==lang){
  const result=convert(draft,original,lang)
  if(result.error)lang=original
  else draft=result.text
 }
 updateLanguage()
 before=code.value=draft
 code.setSelectionRange(before.length,before.length);code.scrollTop=code.scrollLeft=0;history=[]
 currentLine=before.split('\n').length-1;reset();redraw(true)
}
function win(){
 world.victory();tone([[523,.12],[659,.14],[784,.14],[1047,.38],[784,.13],[1047,.47]])
 if(!prefs.won.includes(index))prefs.won.push(index)
 save()
 const all=prefs.won.length===total,session=gen
 setTimeout(()=>{
  if(session!==gen)return
  const next=all?(index+1)%total:Array.from({length:total},(_,i)=>(index+i+1)%total).find(n=>!prefs.won.includes(n))
  show('تمّت المهمة','<div class="win"><i>'+icon('flag')+'</i><h2>'+(all?'أنهيت كل المراحل!':'أحسنت! أنهيت المرحلة '+id(index))+'</h2><p>جمعت '+got.size+' من '+level.coins.length+' عملات ووصلت إلى العلم.</p><div class="actions"><button class="green" id="next">'+(all?'العب من جديد':'المرحلة التالية')+'</button><button id="retry">إعادة المرحلة</button></div></div>','flag')
  $('#next').onclick=()=>{close();load(all?0:next)}
  $('#retry').onclick=()=>{close();reset()}
 },650)
}
function fail(str,line){
 lock(false);bad=line;redraw(true);notify(str);tone([[225,.12],[164,.21]])
}
async function run(){
 if(running){reset();return}
 if(editor.classList.contains('big'))size('')
 reset()
 const session=gen,{steps,error,line}=compile(code.value,lang)
 if(error){fail(error,line);return}
 if(!steps.length){notify('أضف أمرًا من الأزرار أو اكتب الكود أولًا.');return}
 lock(true);tone([[440,.067],[660,.094]])
 let pos={...level.start}
 for(const {kind,line} of steps){
  if(gen!==session)return
  highlight=line;redraw(true)
  const to=advance(pos,kind,level)
  if(!to){
   const gap=kind==='F'&&advance(pos,'J',level)
   return fail('السطر '+(line+1)+(gap?' أمامك فجوة. استخدم أمر القفز.':' يخرج عن الطريق. راجع الاتجاه وعدد الخطوات.'),line)
  }
  if(kind==='J')tone([[340,.085],[528,.09],[740,.12]])
  else tone([[kind==='F'?192:286,.12]],'triangle',.065)
  const done=await world.animate(to,kind)
  if(!done||session!==gen)return
  pos=to
  const which=level.coins.findIndex(([x,z])=>pos.x===x&&pos.z===z)
  if(which>=0&&!got.has(which)){
   got.add(which);tally();world.collect(which);tone([[988,.077],[1319,.24]],'square',.034)
  }
  if(pos.x===level.end[0]&&pos.z===level.end[1]&&got.size===level.coins.length){
   lock(false);win();return
  }
 }
 lock(false)
 if(pos.x===level.end[0]&&pos.z===level.end[1])notify('بقيت عملات في الطريق. تأكّد أن قفزاتك لا تتخطّاها.')
 else notify('انتهى الكود قبل العلم. أضف أوامر أخرى ثم شغّله من البداية.')
}
$('#run').onclick=run
$('#reset').onclick=()=>{reset();tone([[440,.09],[300,.12]],'triangle')}
function zoomState(n){
 $('#world').classList.toggle('zoomed',n>1.01)
 $('#zoomIn').disabled=n>=2.19;$('#zoomOut').disabled=n<1.01
}
$('#zoomIn').onclick=()=>zoomState(world.zoom(1))
$('#zoomOut').onclick=()=>zoomState(world.zoom(-1))
$('#home').onclick=()=>{world.rotate(0);zoomState(1)}
$('#orbitRight').onclick=()=>world.rotate(1)
$('#orbitLeft').onclick=()=>world.rotate(-1)
function size(mode){
 const previous=editor.className
 editor.className='window'+(mode&&!previous.includes(mode)?' '+mode:'')
 const small=editor.classList.contains('small'),big=editor.classList.contains('big')
 for(const [selector,title] of [['#small',small?'استعادة المحرّر':'تصغير المحرّر'],['#big',big?'استعادة المحرّر':'تكبير المحرّر']]){
  $(selector).title=title;$(selector).setAttribute('aria-label',title)
 }
 $('#small i').innerHTML=icon(small?'max':'mini')
 $('#big i').innerHTML=icon(big?'mini':'max')
}
$('#small').onclick=()=>size('small')
$('#big').onclick=()=>size('big')
document.onkeydown=e=>{
 if(popup.open)return
 if(e.key==='Escape'){if(running)reset();else if(editor.className!=='window')size('');else notify('')}
 if(e.metaKey||e.ctrlKey){
  if(e.key==='Enter'){e.preventDefault();run()}
  if(e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();undo()}
 }
}
$('#levels').onclick=()=>{
 let html='<p>أنهيت '+prefs.won.length+' من '+total+' مرحلة</p>'
 const zones=['الجزيرة الخضراء','غابة الخريف','جزر الثلج']
 for(let zone=0;zone<zones.length;zone++){
  html+='<h3>'+zones[zone]+'</h3><div class="levelgrid">'
  for(let i=zone*8;i<zone*8+8;i++){
   const won=prefs.won.includes(i),name=puzzle(i).name
   html+='<button class="'+(i===index?'here':'')+'" title="'+name+'" data-id="'+i+'" aria-label="المرحلة '+(i+1)+' '+name+(won?'، مكتملة':'')+'"><i>'+icon(won?'coin':'flag')+'</i>'+id(i)+'</button>'
  }
  html+='</div>'
 }
 show('المراحل',html+'<button class="ok">إغلاق</button>','map')
 body.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{close();load(Number(b.dataset.id))})
}
$('#help').onclick=()=>{
 const examples=[['F','تقدّم خطوتين'],['R','استدر يمينًا'],['L','استدر يسارًا'],['J','اقفز فوق خانة']]
 let html='<p>اجمع العملات على الطريق الرملي ثم توجّه إلى العلم. اليمين واليسار حسب اتجاه الروبوت. كل تشغيل يبدأ من البداية.</p>'
 html+='<h3>أوامر الروبوت بلغة <bdi>'+languageNames[lang]+'</bdi></h3>'
 for(const [kind,label] of examples)html+='<div class="example">'+label+'<code>'+command(kind,2,lang)+'</code></div>'
 html+='<p>اكتب أمرًا في كل سطر أو اختره من الأزرار. زر ×2 يكرّر الأمر الأخير. يمكنك تعديل عدد المرّات داخل الحلقة.</p><code class="sample"></code>'
 html+='<p>غيّر اللغة من شريط المحرّر لتحويل الأوامر. تدعم اللعبة أوامر الروبوت وحلقات التكرار فقط.</p><p>اسحب للتدوير واستخدم + للتقريب وتتبع الروبوت. زر المكعّب يعيد المشهد الكامل.</p><button class="green ok">فهمت</button>'
 show('كيف تلعب؟',html,'book')
 body.querySelector('.sample').textContent=repeatLast(command('F',1,lang),lang).text.trimEnd()
}
$('#hint').onclick=()=>{
 const parsed=compile(code.value,lang),steps=parsed.steps||[]
 let n=0;while(n<steps.length&&steps[n].kind===level.plan[n])n++
 const action=level.plan[n],instructions={F:'تقدّم على الطريق الرملي.',L:'استدر إلى يسار الروبوت.',R:'استدر إلى يمين الروبوت.',J:'اقفز فوق الفجوة إلى الخانة التالية.'}
 let shown=n+1
 while(action==='F'&&level.plan[shown]==='F')shown++
 const sample=convert(codeFor(level.plan.slice(0,shown)).join('\n'),'bot',lang).text
 let hint=parsed.error||(!action?"الكود جاهز. شغّله وشاهد الروبوت يصل إلى العلم.":(n<steps.length?'راجع السطر '+(steps[n].line+1)+'. ':'')+instructions[action])
 show('تلميح للمرحلة '+id(index),'<p>'+hint+'</p><code class="sample"></code><button class="ok">العودة إلى اللعبة</button>','bulb')
 const hintBox=body.querySelector('.sample');hintBox.textContent=sample;hintBox.scrollTop=hintBox.scrollHeight
}
load(Math.min(total-1,Math.max(0,Number(prefs.index)||0)))
