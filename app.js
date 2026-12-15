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

const english={
 "CodeBot 95 | مغامرة البرمجة": "CodeBot 95 | Coding Adventure",
 "أدوات اللعبة": "Game tools",
 "الصفحة الرئيسية": "Home",
 "المراحل": "Levels",
 "كيف تلعب؟": "How to play",
 "الإعدادات": "Settings",
 "خروج": "Exit",
 "كتم الصوت": "Mute",
 "تشغيل الصوت": "Unmute",
 "ملء الشاشة": "Full screen",
 "إنهاء ملء الشاشة": "Exit full screen",
 "عالم اللعبة": "Game world",
 "جزيرة الروبوت ثلاثية الأبعاد. اسحب لتدوير المشهد": "3D robot island. Drag to rotate",
 "المرحلة": "Level",
 "تصغير الجزيرة": "Zoom out",
 "تكبير الجزيرة": "Zoom in",
 "تدوير المشهد لليسار": "Rotate left",
 "تدوير المشهد لليمين": "Rotate right",
 "الكاميرا الأصلية": "Reset camera",
 "تلميح": "Hint",
 "إغلاق": "Close",
 "إغلاق التنبيه": "Dismiss",
 "محرّر الكود": "Code editor",
 "لغة البرمجة": "Programming language",
 "تصغير المحرّر": "Minimize editor",
 "تكبير المحرّر": "Maximize editor",
 "استعادة المحرّر": "Restore editor",
 "اكتب أوامر الروبوت هنا": "Write robot commands here",
 "الأوامر": "Commands",
 "كرّر آخر أمر": "Repeat last command",
 "تراجع": "Undo",
 "مسح الكود": "Clear code",
 "تقدّم": "Move",
 "اقفز": "Jump",
 "استدر يمينًا": "Turn right",
 "استدر يسارًا": "Turn left",
 "شغّل الكود": "Run code",
 "أعد الروبوت للبداية": "Reset robot",
 "إيقاف": "Stop",
 "المتصفّح لا يدعم ملء الشاشة هنا.": "Full screen is unavailable here.",
 "وصلت للحد الأقصى لطول الكود.": "Code length limit reached.",
 "اجمع العملات ووصّل الروبوت إلى العلم": "Collect the coins and guide the robot to the flag",
 "اقفز فوق الفجوات واجمع العملات قبل الوصول إلى العلم": "Jump over gaps and collect all coins before reaching the flag",
 "اجمع كل العملات ثم توجّه إلى العلم": "Collect all coins, then reach the flag",
 "أضف أمرًا من الأزرار أو اكتب الكود أولًا.": "Type a command or use the buttons first.",
 "بقيت عملات في الطريق. تأكّد أن قفزاتك لا تتخطّاها.": "You missed some coins. Check your jumps.",
 "انتهى الكود قبل العلم. أضف أوامر أخرى ثم شغّله من البداية.": "Your code ended before the flag. Add more commands and run again.",
 "الجزيرة الخضراء": "Green Island",
 "غابة الخريف": "Autumn Forest",
 "جزر الثلج": "Snow Islands",
 "تقدّم خطوتين": "Move two steps",
 "اقفز فوق خانة": "Jump over one tile",
 "اجمع العملات على الطريق الرملي ثم توجّه إلى العلم. اليمين واليسار حسب اتجاه الروبوت. كل تشغيل يبدأ من البداية.": "Collect the coins on the sandy path and reach the flag. Turns follow the robot’s direction. Each run starts at the beginning.",
 "أوامر الروبوت بلغة": "Robot commands in",
 "اكتب أمرًا في كل سطر أو اختره من الأزرار. زر ×2 يكرّر الأمر الأخير. يمكنك تعديل عدد المرّات داخل الحلقة.": "Write one command per line or use the buttons. ×2 repeats the last command. Edit the loop count to change the number of repetitions.",
 "غيّر اللغة من شريط المحرّر لتحويل الأوامر. تدعم اللعبة أوامر الروبوت وحلقات التكرار فقط.": "Switch programming languages in the editor to convert your code. Only robot commands and loops are supported.",
 "اسحب للتدوير واستخدم + للتقريب وتتبع الروبوت. زر المكعّب يعيد المشهد الكامل.": "Drag to rotate. Use + to follow the robot and the cube to restore the full view.",
 "فهمت": "Got it",
 "العودة إلى اللعبة": "Back to game",
 "تقدّم على الطريق الرملي.": "Move along the sandy path.",
 "استدر إلى يسار الروبوت.": "Turn to the robot’s left.",
 "استدر إلى يمين الروبوت.": "Turn to the robot’s right.",
 "اقفز فوق الفجوة إلى الخانة التالية.": "Jump across the gap to the next tile.",
 "الكود جاهز. شغّله وشاهد الروبوت يصل إلى العلم.": "Ready! Run your code to reach the flag.",
 "راجع المسافة البادئة داخل حلقة التكرار.": "Check indentation inside the loop.",
 "قوس إغلاق زائد.": "Extra closing brace.",
 "اختر عدد تكرارات من 1 إلى 20.": "Use 1 to 20 repetitions.",
 "الحد الأقصى أربع حلقات متداخلة.": "Use up to four nested loops.",
 "ضع فاصلة منقوطة (;) بعد الأمر.": "End the command with a semicolon (;).",
 "راجع صيغة الأمر أو اختره من الأزرار.": "Check the command syntax or use the buttons.",
 "اترك قوسَي هذا الأمر فارغين.": "Leave the parentheses empty for this command.",
 "اختر عدد خطوات من 1 إلى 20.": "Choose 1 to 20 steps.",
 "أغلق حلقة التكرار بقوس } في سطر مستقل.": "Close the loop with } on a separate line.",
 "ضع أوامر داخل الحلقة. في Python اترك مسافة بادئة.": "Add commands inside the loop. Indent them in Python.",
 "الحد الأقصى 200 حركة في المحاولة.": "Each run allows up to 200 moves.",
 "أضف أمرًا أولًا لتكراره.": "Add a command to repeat first.",
 "جزيرة البداية": "Starter Island",
 "أول قفزة": "First Jump",
 "المنعطف": "The Bend",
 "الجسر المكسور": "Broken Bridge",
 "السلالم": "Stairs",
 "العبور": "The Crossing",
 "الطريق المتعرّج": "Winding Road",
 "رحلة العودة": "Return Trip",
 "درج الخريف": "Autumn Steps",
 "جسر القيقب": "Maple Bridge",
 "وادي السنجاب": "Squirrel Valley",
 "الوديان المتوازية": "Parallel Valleys",
 "الدروب المتقاطعة": "Crossroads",
 "دوّامة الأوراق": "Leaf Spiral",
 "أغصان ملتفّة": "Twisted Branches",
 "قمة الغابة": "Forest Peak",
 "درج الجليد": "Ice Steps",
 "الانزلاق الكبير": "The Big Slide",
 "نهر متجمّد": "Frozen River",
 "نفق الرياح": "Wind Tunnel",
 "الجسور الأربعة": "Four Bridges",
 "صعود القمة": "Summit Climb",
 "بوابة الشمال": "Northern Gate"
}
const en=()=>prefs.ui==='en'
const t=s=>en()?(english[s]||s):s
const originalText=new WeakMap()
function translate(root){
 const tree=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(tree.nextNode()){
  const node=tree.currentNode
  if(originalText.has(node))node.data=originalText.get(node)
  const key=node.data.trim()
  if(Object.hasOwn(english,key)){
   originalText.set(node,node.data)
   node.data=node.data.replace(key,t(key))
  }
 }
 for(const el of root.querySelectorAll('[title],[aria-label]')){
  for(const attr of ['title','aria-label']){
   const node=el.getAttributeNode(attr)
   if(!node)continue
   if(!originalText.has(node))originalText.set(node,node.value)
   node.value=t(originalText.get(node))
  }
 }
}
function renderLocale(){
 document.documentElement.lang=en()?'en':'ar'
 document.documentElement.dir=en()?'ltr':'rtl'
 document.title=t('CodeBot 95 | مغامرة البرمجة')
 translate($('.toolbar'));translate($('main'));translate($('#close').parentElement)
 for(const b of document.querySelectorAll('nav .menu'))b.title=b.textContent.trim()
}
renderLocale()
prefs.won=[...new Set(Array.isArray(prefs.won)?prefs.won:[])].filter(n=>Number.isInteger(n)&&n>=0&&n<total)
function frontier(){
 let n=0
 while(n<total&&prefs.won.includes(n))n++
 return n
}
function available(n){return Number.isInteger(n)&&n>=0&&n<total&&n<=frontier()}
let exited=false,saved=false
function errorText(s){
 if(!en())return s
 const match=s.match(/^السطر (\d+) — (.*)$/)
 return match?'Line '+match[1]+' — '+t(match[2]):t(s)
}

let lang=Object.hasOwn(languageNames,prefs.lang)?prefs.lang:'bot'
function updateLanguage(){
 $('#lang').value=lang;$('#fileName').textContent='main.'+lang
 for(const btn of buttons)btn.title=command(btn.dataset.cmd==='move(1)'?'F':btn.dataset.cmd==='turnRight()'?'R':btn.dataset.cmd==='turnLeft()'?'L':'J',1,lang)
 prefs.lang=lang;save()
}
function save(){try{localStorage.setItem('codebot95-v1',JSON.stringify(prefs));saved=true}catch{saved=false}}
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
 $('#sound').title=t(prefs.sound?'كتم الصوت':'تشغيل الصوت')
 $('#sound').setAttribute('aria-label',$('#sound').title)
}
soundIcon()
$('#sound').onclick=()=>{prefs.sound=!prefs.sound;soundIcon();save();tone([[640,.09],[940,.13]])}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('المتصفّح لا يدعم ملء الشاشة هنا.')}
}
document.onfullscreenchange=()=>{$('#full').title=t(document.fullscreenElement?'إنهاء ملء الشاشة':'ملء الشاشة');$('#full').setAttribute('aria-label',$('#full').title)}
if(!document.fullscreenEnabled)$('#full').hidden=true
let index=0,level,got=new Set(),running=false,highlight=-1,bad=-1,gen=0,history=[],before='',currentLine=0
const id=n=>String(n+1).padStart(2,'0')
const startCode='move(2)\nturnLeft()\nmove(3)\n'
const close=()=>{if(!exited)popup.close()}
popup.oncancel=e=>{if(exited)e.preventDefault()}
function show(title,html,which){
 $('#modalTitle').textContent=t(title)
 popup.querySelector('.titlebar i').innerHTML=icon(which||'terminal')
 body.innerHTML=html;translate(body);body.scrollTop=0;popup.scrollTop=0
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
 msg.firstElementChild.textContent=errorText(str)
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
  $('#lang').value=lang;fail((en()?'Fix your code before converting. ':'صحّح الكود قبل تحويل اللغة. ')+errorText(result.error),result.line);return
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
 $('#run span').textContent=t(b?'إيقاف':'شغّل الكود')
 $('#run i').innerHTML=icon(b?'stop':'play')
 highlight=-1;redraw()
}
function reset(){
 gen++;notify('');bad=-1;got.clear();tally();world.reset();lock(false)
}
function load(n){
 if(!available(n))return
 index=n;level=puzzle(n);prefs.index=n;save()
 world.load(level,n)
 zoomState(1)
 $('#number').textContent=id(n)
 renderTask();restoreDraft(n)
}
function renderTask(){
 const n=index
 $('#task').textContent=t(n===0?'اجمع العملات ووصّل الروبوت إلى العلم':level.gaps.length?'اقفز فوق الفجوات واجمع العملات قبل الوصول إلى العلم':'اجمع كل العملات ثم توجّه إلى العلم')
}
function restoreDraft(n){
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
 const all=frontier()===total,session=gen
 const next=index+1<total?index+1:0
 prefs.index=all?index:frontier()
 save()
 setTimeout(()=>{
  if(session!==gen||popup.open)return
  const last=index===total-1
  const title=last?(en()?'All levels complete!':'أنهيت كل المراحل!'):(en()?'Level '+id(index)+' complete!':'أحسنت! أنهيت المرحلة '+id(index))
  const info=en()?'You collected all '+got.size+' coins and reached the flag.':'جمعت كل العملات ووصلت إلى العلم.'
  const label=last?(en()?'Play again':'العب من جديد'):(en()?'Next level':'المرحلة التالية')
  show(en()?'Mission complete':'تمّت المهمة','<div class="win"><i>'+icon('flag')+'</i><h2>'+title+'</h2><p>'+info+'</p><p class="saveNote">'+saveNote()+'</p><div class="actions"><button class="green" id="next">'+label+'</button><button id="retry">'+(en()?'Retry':'إعادة المرحلة')+'</button></div></div>','flag')
  $('#next').onclick=()=>{close();load(next)}
  $('#retry').onclick=()=>{close();load(index)}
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
   if(en())return fail('Line '+(line+1)+(gap?' — Jump across the gap.':' — Off the path. Check direction and distance.'),line)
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
  $(selector).title=t(title);$(selector).setAttribute('aria-label',t(title))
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
 const count=frontier()
 let html='<p>'+(en()?count+' of '+total+' levels complete':'أنهيت '+count+' من '+total+' مرحلة')+'</p>'
 const zones=['الجزيرة الخضراء','غابة الخريف','جزر الثلج']
 for(let zone=0;zone<zones.length;zone++){
  html+='<h3>'+zones[zone]+'</h3><div class="levelgrid">'
  for(let i=zone*8;i<zone*8+8;i++){
   const locked=!available(i),won=i<count,name=t(puzzle(i).name)
   const state=locked?(en()?'Locked':'مقفلة'):won?(en()?'Completed':'مكتملة'):(en()?'Open':'مفتوحة')
   const label=(en()?'Level ':'المرحلة ')+id(i)+' · '+name+' · '+state
   html+='<button class="'+(i===index?'here':'')+'" title="'+label+'" data-id="'+i+'" aria-label="'+label+'" '+(locked?'disabled':'')+'><i>'+icon(won?'coin':'flag')+'</i>'+id(i)+'</button>'
  }
  html+='</div>'
 }
 show('المراحل',html,'map')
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
 let hint=errorText(parsed.error)||(!action?"الكود جاهز. شغّله وشاهد الروبوت يصل إلى العلم.":(n<steps.length?(en()?'Check line ':'راجع السطر ')+(steps[n].line+1)+'. ':'')+t(instructions[action]))
 show((en()?'Hint for level ':'تلميح للمرحلة ')+id(index),'<p>'+hint+'</p><code class="sample"></code><button class="ok">العودة إلى اللعبة</button>','bulb')
 const hintBox=body.querySelector('.sample');hintBox.textContent=sample;hintBox.scrollTop=hintBox.scrollHeight
}
function saveNote(){
 return saved?(en()?'Progress saved in this browser.':'تم حفظ تقدّمك في هذا المتصفح.'):(en()?'Saving unavailable. Progress will be lost when you close this page.':'تعذّر الحفظ. ستفقد تقدّمك عند إغلاق الصفحة.')
}
$('#settings').onclick=()=>{
 save()
 show('الإعدادات','<h2>'+(en()?'Interface language':'لغة الواجهة')+'</h2><div class="actions"><button lang="ar" data-ui="ar" aria-pressed="'+!en()+'">العربية</button><button lang="en" data-ui="en" aria-pressed="'+en()+'">English</button></div><p class="saveNote">'+saveNote()+'</p><div class="actions"><button id="exit"><i>'+icon('exit')+'</i>خروج</button></div>','settings')
 $('#exit').onclick=exitGame
 for(const b of body.querySelectorAll('[data-ui]'))b.onclick=()=>{
  if(b.dataset.ui===(prefs.ui||'ar'))return close()
  prefs.ui=b.dataset.ui;save()
  renderLocale();soundIcon();document.onfullscreenchange()
  size('');notify('');renderTask()
  $('#run span').textContent=t(running?'إيقاف':'شغّل الكود')
  $('#settings').onclick()
 }
}
function exitGame(){
 reset();save()
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 exited=true;$('#close').hidden=true
 show('CodeBot 95','<div class="welcome"><img alt=""><h2>CodeBot 95</h2><p>'+saveNote()+'</p><button class="green ok" id="resume">'+(en()?'Continue · Level ':'متابعة · المرحلة ')+id(prefs.index)+'</button></div>','exit')
 $('.welcome img').src=$('.wordmark img').src
 $('#resume').focus()
 $('#resume').onclick=()=>{exited=false;$('#close').hidden=false;close();load(prefs.index)}
}
load(available(prefs.index)?prefs.index:Math.min(total-1,frontier()))
