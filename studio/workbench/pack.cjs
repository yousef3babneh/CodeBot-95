const path=require('node:path')
module.exports={
  appId:'world.codebot95.workbench',
  productName:'CodeBot 95',
  artifactName:'CodeBot-95-Setup-x64.exe',
  directories:{output:'release/'+require('./package.json').version},
  electronVersion:'44.9.1',
  electronDist:path.resolve('node_modules/electron/dist'),
  electronLanguages:['en-US'],
  asar:true,asarUnpack:['**/node_modules/@lydell/node-pty-win32-x64/**/*'],
  npmRebuild:false,
  files:['main.cjs','preload.cjs','workspace.cjs','example/**/*','dist/**/*','package.json'],
  extraResources:[
   {from:'dist',to:'licenses',filter:['*.txt']}
  ],
  electronFuses:{runAsNode:false,enableNodeCliInspectArguments:false,enableNodeOptionsEnvironmentVariable:false},
  publish:null,
  win:{target:['nsis'],icon:'../branding/icon.ico'},
  // NSIS 3.0 reports unused advanceInstallProgress on assisted installs.
  nsis:{warningsAsErrors:false,oneClick:false,allowToChangeInstallationDirectory:true,perMachine:false,createDesktopShortcut:true,installerIcon:'../branding/icon.ico',uninstallerIcon:'../branding/icon.ico'}
}
