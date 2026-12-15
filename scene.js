import * as T from './assets/three.module.min.js'
import {island,robot,gold,flag} from './model.js'
import {softRenderer} from './software.js'
const tau=Math.PI*2
const delta=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
const ease=t=>t*t*(3-2*t)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export function getRenderer(canvas){
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!context)return softRenderer(canvas)
 const webgl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,context})
 webgl.setPixelRatio(Math.min(devicePixelRatio,1.65))
 webgl.shadowMap.enabled=true;webgl.shadowMap.type=T.PCFShadowMap
 return webgl
}
export function createScene(canvas,stage=document.querySelector('#stage')) {
 const renderer=getRenderer(canvas)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.01,80)
 const sun=new T.DirectionalLight(0xfff4df,2.53)
 sun.position.set(-5,10,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.01,far:31})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0003;sun.shadow.normalBias=.013
 scene.add(sun,new T.HemisphereLight(0xf8f7ff,0xe6d1ff,1.78))
 const HOME=.707,PI2=Math.PI/2
 let yaw=HOME,target=HOME,elev=.581,desiredElev=elev,drag=null,board,bot,goal,coins,level,pose={x:0,z:0,d:0}
 let current=null,last=-1,turned=false,dirty=true,aspect=1,sparks=[],wins=false,winAt
 let botAngle=0,points=[],zoomLevel=1,desiredZoom=1,padTop=0,padBottom=0
 let visible=true
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas)
 function measure(){
  const a=board.children[0].geometry.attributes.position.array
  const cells=new Map()
  for(let i=0;i<a.length;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2],key=Math.round(x*3)*100+Math.round(z*3)
   const cell=cells.get(key)
   if(!cell)cells.set(key,[x,x,y,y,z,z])
   else{
    cell[0]=Math.min(x,cell[0]);cell[1]=Math.max(x,cell[1])
    cell[2]=Math.min(y,cell[2]);cell[3]=Math.max(y,cell[3])
    cell[4]=Math.min(z,cell[4]);cell[5]=Math.max(z,cell[5])
   }
  }
  points=[...cells.values()]
  for(const [x,z] of level.path)points.push([x-.45,x+.45,0,1.96,z-.45,z+.45])
 }
 function fit(){
  if(!points.length)return
  const s=Math.sin(yaw),c=Math.cos(yaw),a=Math.sin(elev),b=Math.cos(elev)
  let left=0,right=0,top=0,bottom=0
  for(const [x1,x2,y1,y2,z1,z2] of points){
   left=Math.min(left,(c>0?x1:x2)*c-(s>0?z2:z1)*s)
   right=Math.max(right,(c>0?x2:x1)*c-(s>0?z1:z2)*s)
   top=Math.max(top,y2*b-a*((s>0?x1:x2)*s+(c>0?z1:z2)*c))
   bottom=Math.min(bottom,y1*b-a*((s>0?x2:x1)*s+(c>0?z2:z1)*c))
  }
  const gx=level.end[0],gz=level.end[1]
  right=Math.max(right,gx*c-gz*s+1.07)
  const half=Math.max((top-bottom)/2+.105,((right-left)/2+.14)/aspect)/zoomLevel
  const p=bot.base.position,follow=Math.min(1,(zoomLevel-1)*1.56)
  const mx=(right+left)*.5*(1-follow)+follow*(p.x*c-p.z*s)
  const my=(top+bottom)*.5*(1-follow)+follow*(.71*b-a*(p.x*s+p.z*c))
  cam.left=mx-aspect*half;cam.right=mx+aspect*half
  cam.top=my+half*(1+padTop);cam.bottom=my-half*(1+padBottom)
  cam.updateProjectionMatrix()
 }
 const update=()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight
  const sh=stage.clientHeight
  if(!w||!h||!sh)return
  renderer.setSize(w,h,false);aspect=w/sh
  const offset=stage===canvas?0:stage.offsetTop
  padTop=2*offset/sh;padBottom=2*(h-offset-sh)/sh
  fit();dirty=true
 }
 const resize=new ResizeObserver(update);resize.observe(stage);resize.observe(canvas);update()
 function stopMotion(){
  if(current){const motion=current;current=null;motion.resolve(false)}
 }
 function reset(){
  stopMotion();wins=false;turned=false;pose={...level.start};botAngle=-pose.d*PI2
  bot.base.position.set(pose.x,.176,pose.z);bot.base.rotation.y=botAngle
  coins.forEach(c=>c.visible=true);sparks.forEach(s=>s.visible=false)
  bot.head.rotation.y=pose.d===0?-.38:0;bot.head.rotation.z=0
  bot.torso.rotation.z=0;bot.torso.position.y=0;dirty=true
 }
 function load(puzzle,index){
  if(board){
   scene.remove(board)
   board.traverse(o=>{if(o.geometry)o.geometry.dispose()})
   sparks.forEach(s=>s.material.dispose())
  }
  board=new T.Group();scene.add(board);level=puzzle
  island(level,board,index)
  bot=robot(board);goal=flag(board,...level.end)
  coins=level.coins.map(c=>gold(board,...c))
  sparks=Array.from({length:14},(_,i)=>{
   const s=new T.Mesh(new T.BoxGeometry(.063,.063,.063),new T.MeshBasicMaterial({color:[0xfffaae,0xffc40a,0xffffff][i%3]}))
   s.visible=false;board.add(s);return s
  })
  measure()
  target=yaw=HOME;desiredElev=elev=.581;zoomLevel=desiredZoom=1;reset()
 }
 function animate(to,kind){
  stopMotion();turned=true
  return new Promise(resolve=>{
   const duration=(kind==='J'?680:kind==='F'?430:360)*(reduced?.58:1)
   current={to,kind,resolve,duration,start:performance.now(),angle:botAngle}
  })
 }
 function victory(){wins=true;winAt=performance.now();dirty=true}
 function collect(i){
  const c=coins[i];c.visible=false;dirty=true
  if(!reduced)sparks.forEach((s,j)=>{s.visible=true;s.userData={x:c.position.x,z:c.position.z,k:j/14*tau,start:performance.now()}})
 }
 function frame(time){
  requestAnimationFrame(frame)
  if(!board||document.hidden||(!visible&&!current))return
  const active=!!current||wins||Math.abs(yaw-target)>.0001||Math.abs(elev-desiredElev)>.0001||Math.abs(zoomLevel-desiredZoom)>.0001
  if(!active&&!dirty&&(reduced||time-last<(renderer.soft?80:31)))return
  const dt=Math.min(100,time-last);last=time;dirty=false
  const t=reduced?0:time*.001
  yaw+=(target-yaw)*(1-Math.exp(-dt*.014));elev+=(desiredElev-elev)*(1-Math.exp(-dt*.014))
  zoomLevel+=(desiredZoom-zoomLevel)*(1-Math.exp(-dt*.015))
  const cp=19*Math.cos(elev)
  cam.position.set(Math.sin(yaw)*cp,19*Math.sin(elev),Math.cos(yaw)*cp)
  cam.lookAt(0,0,0)
  goal.fabric.rotation.y=yaw-.1
  goal.pieces.forEach((p,i)=>{p.position.z=.095*Math.sin(4*t-.7*i);p.position.y=.047*Math.cos(3*t-.7*i)-i*.007})
  coins.forEach((coin,i)=>{
   coin.position.y=.67+Math.sin(t*2.6+i*1.7)*.06
   coin.rotation.y=yaw+.54*Math.sin(t*2+i*1.3)
  })
  for(const s of sparks){
   if(!s.visible)continue
   const {x,z,k,start}=s.userData,f=(time-start)/440
   if(f>=1){s.visible=false;continue}
   s.position.set(x+Math.cos(k)*f*.65,.65+f*(2+Math.cos(k*4))-2.1*f*f,z+Math.sin(k)*f*.65)
   s.scale.setScalar(1.1-f)
  }
  let walk=0,lift=0,lean=0
  if(current){
   const {to,kind,resolve,duration,start,angle}=current
   const q=Math.min(1,(time-start)/duration),f=ease(q)
   const hop=kind==='J'?1.15:kind==='F'?.102:.054
   const phase=Math.sin(q*Math.PI)
   lift=phase*hop;lean=kind==='J'?-.23*phase:kind==='F'?-.10*phase:0
   walk=kind==='F'?Math.sin(Math.PI*q*2):kind==='J'?phase:0
   botAngle=angle+delta(-to.d*PI2,angle)*f
   bot.base.position.x=pose.x+(to.x-pose.x)*f;bot.base.position.z=pose.z+(to.z-pose.z)*f
   if(q>=1){pose={...to};current=null;resolve(true)}
  }
  if(wins&&!reduced)lift=Math.abs(Math.sin((time-winAt)*.007))*.37
  bot.base.rotation.y=botAngle;bot.base.position.y=.176+lift
  bot.torso.position.y=.016*Math.sin(t*2.8);bot.torso.rotation.z=lean
  bot.head.rotation.y+=((turned?0:pose.d===0?-.38:0)+.04*Math.sin(t*1.4)-bot.head.rotation.y)*.2
  bot.head.rotation.z=.02*Math.sin(2*t)
  bot.eyes.scale.y=t%4.6>4.45?.13:1
  for(let i=0;i<2;i++){
   const f=walk*(i?1:-1)
   bot.arms[i].rotation.z=wins?(i?1:-1)*2.35:-f*.67
   bot.feet[i].position.x=f*.144;bot.feet[i].position.y=.17+Math.max(0,f)*.11
  }
  fit();renderer.render(scene,cam)
 }
 requestAnimationFrame(frame)
 function rotate(sign){
  if(sign===0){target=yaw+delta(HOME,yaw);desiredElev=.581;desiredZoom=1}
  else target+=sign*PI2
  if(reduced){yaw=target;elev=desiredElev;zoomLevel=desiredZoom}dirty=true
 }
 function zoom(d){
  desiredZoom=Math.min(2.2,Math.max(1,desiredZoom+.2*d))
  if(reduced)zoomLevel=desiredZoom
  dirty=true
  return desiredZoom
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,elev}
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==drag?.id)return
  target=drag.yaw-(e.clientX-drag.x)*.011
  desiredElev=Math.max(.34,Math.min(1.32,drag.elev+(e.clientY-drag.y)*.006));dirty=true
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 return {load,rotate,reset,animate,victory,collect,zoom}
}
