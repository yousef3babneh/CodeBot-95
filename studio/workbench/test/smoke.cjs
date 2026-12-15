const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const sleep=ms=>new Promise(res=>setTimeout(res,ms))
module.exports=async({win,app,dir,project,preview})=>{
 const wc=win.webContents
 const check=s=>wc.executeJavaScript(s)
 const click=async s=>{await check('document.querySelector('+JSON.stringify(s)+').click()');await sleep(230)}
 const wait=async(s,limit=100)=>{
   for(let i=0;i<limit;i++){if(await check(s))return;await sleep(200)}
   throw Error('Timeout: '+s)
 }
 const shot=async name=>{wc.invalidate();await sleep(650);await wc.capturePage();wc.invalidate();await sleep(350);const img=await wc.capturePage();fs.writeFileSync(path.join(path.dirname(dir),name+'.png'),img.toPNG())}
 try{
  win.setContentSize(1440,900)
  await wait('!!document.querySelector(".filetab.hot")')
  await sleep(1700)
  console.log(await check('document.body.innerText.slice(0,460)'))
  console.log('xterm',await check('document.querySelector(".xterm-rows")?.innerText.trim().slice(-120)'))
  assert.equal(await check('document.querySelectorAll(".view-lines .view-line").length>5'),true)
  await check('window.codebot.call("input","node src/main.js\\r")')
  await wait('document.querySelector(".xterm-rows")?.innerText.includes("Earth")',40);await sleep(1200)
  await shot('wb-en')
  await click('#settings');await shot('wb-settings-en');await click('dialog .mini')
  await click('#split')
  await wait('document.querySelectorAll(".monaco-editor .view-lines .view-line").length>20')
  await click('#split')
  await click('#preview')
  await sleep(800)
  assert.ok(preview())
  assert.equal(await preview().webContents.executeJavaScript('document.querySelectorAll("#planets button").length'),3)
  assert.equal(await preview().webContents.executeJavaScript('typeof window.codebot'),'undefined')
  preview().close()
  win.setContentSize(1024,680);await shot('wb-small')
  await click('#new')
  await check('(()=>{const n=document.querySelector("#filepath");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(n,"check.js");n.dispatchEvent(new Event("input",{bubbles:true}))})()')
  await click('dialog button[type=submit]')
  await wait('document.querySelector(".filetab.hot").textContent.includes("check.js")',20)
  await sleep(900)
  // Restore the offscreen view after closing the secondary preview window.
  wc.focus()
  const pos=await check('(()=>{const rect=document.querySelector(".editor .monaco-editor .view-lines").getBoundingClientRect();return {x:Math.round(rect.x+8),y:Math.round(rect.y+8)}})()')
  for(const type of ['mouseDown','mouseUp'])wc.sendInputEvent({type,button:'left',clickCount:1,...pos})
  await check('document.querySelector(".editor .monaco-editor textarea").focus()')
  await wait('document.activeElement.matches(".editor .monaco-editor textarea")',25)
  await sleep(500)
  await wc.insertText('const tested = true')
  await sleep(600)
  if(!await check('document.querySelector(".filetab.hot").innerText.includes("●")')){
    await check('(()=>{const n=document.querySelector(".editor .monaco-editor textarea");const data=new DataTransfer();data.setData("text/plain","const tested = true");n.focus();n.dispatchEvent(new ClipboardEvent("paste",{bubbles:true,cancelable:true,clipboardData:data}))})()')
  }
  await wait('document.querySelector(".filetab.hot").innerText.includes("●")',20)
  await click('#save');await wait('!document.querySelector(".filetab.hot").innerText.includes("●")',20)
  assert.equal((await project().read('check.js')).text,'const tested = true')
  await click('#side-1')
  await check('(()=>{const n=document.querySelector("#query");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(n,"tested");n.dispatchEvent(new Event("input",{bubbles:true}))})()')
  await wait('!!document.querySelector(".search-result")',18)
  await click('.lower .mini')
  await wait('document.querySelector(".xterm-rows").innerText.includes("PS Orbit")',45)
  console.log('PASS restart terminal')
  await check('window.codebot.call("finish")')
 }catch(e){
  console.error(e.stack,await check('document.body.innerText.slice(-250)'))
  await shot('wb-error')
  await check('window.codebot.call("finish")')
  app.exit(1)
 }
}

