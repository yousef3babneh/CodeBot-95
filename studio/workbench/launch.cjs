const exe=require('electron')
const proc=require('node:child_process').spawn(exe,['.'],{stdio:'inherit',windowsHide:true})
proc.on('exit',code=>process.exitCode=code||0)
