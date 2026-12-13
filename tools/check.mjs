import {strict as assert} from 'node:assert'
import {puzzle,total,advance,codeFor} from '../puzzles.js'
import {compile as parse,convert,repeatLast,languageNames} from '../languages.js'
import {island,robot,gold,flag} from '../model.js'
import * as T from '../assets/three.module.min.js'
import {softRenderer} from '../software.js'
for (let i=0;i<total;i++){
 const p=puzzle(i),cmds=codeFor(p.plan),{steps}=parse(cmds.join('\n'))
 for(const lang of Object.keys(languageNames)){
  const script=convert(cmds.join('\n'),'bot',lang)
  assert(!script.error,script.error)
  const result=parse(script.text,lang)
  assert(!result.error,result.error)
  assert.deepEqual(result.steps,steps)
  const nested='repeat(3) {\nmove(1)\n repeat(2) {\nturnRight()\n }\n jump()\n}\nmove(2)'
  const second=convert(nested,'bot',lang)
  const compiled=parse(second.text,lang)
  assert.deepEqual(compiled.steps.map(x=>x.kind),parse(nested).steps.map(x=>x.kind))
  assert.equal(parse(repeatLast(convert('move(2)','bot',lang).text,lang).text,lang).steps.length,4)
 }
 const collected=new Set()
 let pos={...p.start}
 for(const step of steps){
   pos=advance(pos,step.kind,p);assert(pos)
   p.coins.forEach(([x,z],id)=>{if(x===pos.x&&z===pos.z)collected.add(id)})
 }
 assert.deepEqual([pos.x,pos.z],p.end)
 assert.equal(collected.size,p.coins.length)
 assert.equal(p.tiles.size,p.path.length)
 assert.ok(p.gaps.every(g=>!p.tiles.has(g.join(','))))
 const scene=new T.Scene(),board=new T.Group();scene.add(board)
 island(p,board,i)
 const bot=robot(board)
 bot.base.position.set(p.start.x,.176,p.start.z)
 for(let pair of p.coins)gold(board,...pair)
 const banner=flag(board,...p.end);banner.fabric.rotation.y=.607
 const cam=new T.OrthographicCamera(-5,5,4,-4,.01,80)
 const angle=.707,el=.581
 cam.position.set(Math.sin(angle)*19*Math.cos(el),19*Math.sin(el),Math.cos(angle)*19*Math.cos(el));cam.lookAt(0,0,0)
 cam.updateMatrixWorld();board.updateMatrixWorld()
 const bound=new T.Box3(),pt=new T.Vector3()
 board.traverse(obj=>{
  if(!obj.isMesh)return
  const a=obj.geometry.attributes.position
  for(let j=0;j<a.count;j++)bound.expandByPoint(pt.fromBufferAttribute(a,j).applyMatrix4(obj.matrixWorld).applyMatrix4(cam.matrixWorldInverse))
 })
 console.log('PASS',i+1,steps.length,'instructions,',collected.size,'coins. Screen bounds',...[bound.min.x,bound.max.x,bound.min.y,bound.max.y].map(n=>n.toFixed(3)))
 let count=0
 const render=softRenderer({getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{count=img.data.filter((c,k)=>k%4===3&&c===255).length}}}})
 render.setSize(460,368);render.render(scene,cam);assert(count>35000)
}
for(const s of ['move(0)','move(27)','turnLeft(4)','alert(1)','jump(now)','move(-1)','window.open()'])assert(parse(s).error)
assert.equal(parse('move(3); // test\nturnRight()\njump()').steps.length,5)
console.log('Commands, 3D models, fallback rasterizer, all puzzle solutions verified')
console.log('Verified '+total*4+' puzzle/language runs plus nested loops and conversions.')

