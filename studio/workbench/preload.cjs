const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('codebot',{
  call:(name,value)=>ipcRenderer.invoke('workbench',name,value),
  on:fn=>{
    const handler=(_,event,data)=>fn(event,data)
    ipcRenderer.on('event',handler)
    return ()=>ipcRenderer.removeListener('event',handler)
  }
})
