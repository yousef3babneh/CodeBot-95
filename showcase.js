import * as T from './assets/three.module.min.js'
import {rng} from './sky.js'
import {island,robot,gold,flag} from './model.js'
import {getRenderer} from './scene.js'
import {softRenderer} from './software.js'
import {puzzle} from './puzzles.js'

// Draw in whole pixels. The horizon stays behind the island as the viewport changes.
export function landscape(canvas) {
  const ctx=canvas.getContext('2d')
  function draw(){
    const pixel=canvas.clientWidth>1000?3:2
    const w=canvas.width=Math.ceil(canvas.clientWidth/pixel)
    const h=canvas.height=Math.ceil(canvas.clientHeight/pixel)
    const random=rng(95023)
    const rect=(x,y,width,height,c)=>{
      ctx.fillStyle=c
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))
    }
    const sky=ctx.createLinearGradient(0,0,0,h*.86)
    sky.addColorStop(0,'#64baff')
    sky.addColorStop(.5,'#9edcff')
    sky.addColorStop(1,'#e2fcff')
    rect(0,0,w,h,sky)
    for(let i=0;i<40;i++)rect(random()*w,random()*h*.74,2+random()*11,1,'#ffffff3a')

    function bird(x,y){
      for (const [dx,dy] of [[-4,-2],[-2,-1],[0,0],[2,-1],[4,-2]])rect(x+dx,y+dy,2,1,'#386caa')
    }
    if(w>h){
      bird(w*.204,h*.137);bird(w*.242,h*.11);bird(w*.264,h*.156)
      bird(w*.925,h*.625);bird(w*.951,h*.59)
    }
    // Backlit cumulus clouds, built up in overlapping stepped lobes.
    for(let layer=0;layer<2;layer++){
      const y0=h*(w>h?.79:.84)+layer*h*.08
      const radius=Math.min(w*.075,h*.13)
      for(let x=-radius;x<w+radius;x+=radius*.6){
        const edge=Math.pow(Math.abs(x/w-.5)*2,5)
        const top=y0-(.2+random()*.85+edge)*radius
        const width=radius*(.65+random()*.65)
        for(let j=-width;j<=width;j+=2){
          const dy=radius*(1-Math.sqrt(1-(j/width)**2))
          const y=2*Math.round((top+.74*dy)/2)
          rect(x+j,y,2,h,layer?'#d4f3ff':'#fffef6')
          rect(x+j,y+radius*.32+j*.15,2,h,layer?'#b4e6ff':'#e0f6ff')
        }
      }
    }
    const line=(x,points)=>{
      const i=Math.floor(x),t=x-i
      return points[i]+t*(points[i+1]-points[i])
    }
    const peaks=[.72,.8,.71,.84,.85,.76,.88,.74,.8,.84,.74,.83,.77,.86,.72,.8,.69]
    const heights=peaks.map(v=>w<h?.88+(v-.8)*.58:v)
    for(let x=0;x<w;x++){
      const t=x/w*16,offset=t%1
      const y=Math.round(h*line(t,heights)+Math.sin(x*.53)*1.3+random()*1.2)
      const light=heights[Math.floor(t)]>heights[Math.ceil(t)]
      rect(x,y,1,h,light?'#8acdf0':'#6ab8e4')
      if(y<h*(w<h?.867:.77)){
        rect(x,y,1,Math.max(1,7-16*Math.min(offset,1-offset)+random()*3),light?'#e3f7ff':'#bae4ff')
      }
      rect(x,y+9+random()*5,1,h,light?'#74bfe8':'#69b6e1')
    }
    function pine(x,y,s,c){
      rect(x,y-s,1,s,c)
      for(let k=0;k<4;k++){
        const size=(k+1)*s/17
        for(let i=0;i<size*1.6;i++)rect(x-i,y-s+k*s*.17+i,1+i*2,Math.ceil(s*.075),c)
      }
    }
    for(const [layer,color,lit] of [['far','#539ed3','#65b2dd'],['middle','#278bae','#369db9'],['near','#126588','#217f93']]){
      for(let x=0;x<w;x++){
        const t=x/w,side=Math.pow(Math.abs(t-.5)*2,3)
        const f=layer==='far'?.886+.032*Math.sin(23*t+2):layer==='middle'?.97+.04*Math.sin(16*t):1.065+.029*Math.sin(22*t)
        const y=h*(f-side*(layer==='near'?.21:.063))
        const size=(layer==='far'?5:layer==='middle'?11:23)*Math.min(1.3,h/250)
        rect(x,y,1,h,color)
        if(random()>.49)pine(x,y+1,size*(.32+random()*.78),random()>.8?lit:color)
      }
    }
    // Sunlit green foliage at the two foreground edges.
    for(let k=0;k<3;k++){
      for(let x=0;x<w;x+=2){
        const t=Math.abs(x/w-.5)*2,y=h*(1.05+.042*k-.145*t**5)+3*Math.sin(.21*x)+1.6*Math.cos(.77*x)
        rect(x,y,2,h,['#8fd447','#449e4b','#227957'][k])
        if(random()>.4)rect(x,y+random()*5,2,2,['#caed62','#77c638','#479746'][k])
      }
    }
  }
  new ResizeObserver(draw).observe(canvas)
  draw()
}

function cameraFor(board,angle,elevation) {
  const camera=new T.OrthographicCamera(-5,5,4,-4,.1,70)
  camera.position.set(20*Math.sin(angle)*Math.cos(elevation),20*Math.sin(elevation),20*Math.cos(angle)*Math.cos(elevation))
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  board.updateMatrixWorld()
  const bounds=new T.Box3(),point=new T.Vector3()
  board.traverse(obj=>{
    if(!obj.isMesh)return
    const vertices=obj.geometry.attributes.position
    for(let i=0;i<vertices.count;i++){
      point.fromBufferAttribute(vertices,i).applyMatrix4(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      bounds.expandByPoint(point)
    }
  })
  const center=bounds.getCenter(point),span=bounds.getSize(new T.Vector3())
  function fit(w,h){
    const half=Math.max(span.y/2,span.x*h/(2*w))*1.065
    camera.top=center.y+half
    camera.bottom=center.y-half
    camera.left=center.x-half*w/h
    camera.right=center.x+half*w/h
    camera.updateProjectionMatrix()
  }
  return {camera,fit}
}

export function heroScene(canvas){
  const scene=new T.Scene(),board=new T.Group(),renderer=getRenderer(canvas)
  scene.add(board)
  const yaw=.65
  const sun=new T.DirectionalLight(0xfff3d6,2.34)
  sun.position.set(-4,9,6)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.05,far:35})
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00035
  sun.shadow.normalBias=.012
  scene.add(sun,new T.HemisphereLight(0xfffaff,0xf2d9ff,1.86))
  const path=['-1,1','0,1','1,1','2,1','2,0','2,-1','2,-2']
  island({zone:0,seed:29218,tiles:new Set(path),gaps:[],end:[2,-2],showcase:true},board)
  const bot=robot(board)
  bot.base.scale.setScalar(1.92)
  bot.base.position.set(-.66,.186,1)
  bot.base.rotation.y=-.41
  bot.head.rotation.y=-.29
  bot.head.rotation.z=.07
  const goal=flag(board,2,-2)
  goal.fabric.parent.scale.setScalar(1.34)
  goal.fabric.rotation.y=yaw-.18
  const coins=[[.98,1],[2,.54],[2,-.68]].map(([x,z])=>{
    const coin=gold(board,x,z)
    coin.scale.setScalar(1.2)
    coin.rotation.y=yaw
    return coin
  })
  const {camera,fit}=cameraFor(board,yaw,.422)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frameId=0,visible=false,last=-Infinity
  function draw(time){
    const t=reduced.matches?0:time/1000
    bot.torso.position.y=.027*Math.sin(2.8*t)
    bot.head.rotation.y=-.25+.12*Math.sin(1.5*t)
    bot.head.rotation.z=.06+.036*Math.cos(t*2)
    bot.eyes.scale.y=t%4.7>4.55?.12:1
    bot.arms[0].rotation.z=.78+.13*Math.sin(2.8*t)
    bot.arms[1].rotation.z=-.62+.16*Math.cos(2.8*t)
    bot.feet[0].position.x=-.105
    bot.feet[1].position.x=.13
    coins.forEach((coin,i)=>{
      coin.position.y=.88+.11*Math.sin(t*2.7+i*1.3)
      coin.rotation.y=yaw-.28+.46*Math.sin(t*2+i)
    })
    goal.pieces.forEach((p,i)=>{p.position.z=.09*Math.sin(t*3-i*.7);p.position.y=.047*Math.cos(t*3-i*.7)-i*.007})
    renderer.render(scene,camera)
  }
  function frame(time){
    if(time-last>(renderer.soft?90:33)){last=time;draw(time)}
    frameId=requestAnimationFrame(frame)
  }
  function playback(){
    cancelAnimationFrame(frameId)
    if(visible&&!document.hidden&&!reduced.matches)frameId=requestAnimationFrame(frame)
  }
  new ResizeObserver(()=>{
    if(!canvas.clientWidth||!canvas.clientHeight)return
    fit(canvas.clientWidth,canvas.clientHeight)
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    draw(performance.now())
  }).observe(canvas)
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;playback()}).observe(canvas)
  document.addEventListener('visibilitychange',playback)
  reduced.addEventListener('change',playback)
}

// Static views use the same geometry as the game without keeping extra WebGL contexts alive.
export function worldPreview(canvas,index){
  const level=puzzle(index),scene=new T.Scene(),group=new T.Group()
  scene.add(group)
  island(level,group,index)
  const bot=robot(group)
  bot.base.position.set(level.start.x,.18,level.start.z)
  bot.base.rotation.y=-Math.PI/2*level.start.d
  for(const pos of level.coins)gold(group,...pos).rotation.y=.64
  flag(group,...level.end).fabric.rotation.y=.6
  const {camera,fit}=cameraFor(group,.7,.55)
  const renderer=softRenderer(canvas)
  fit(660,500)
  renderer.setSize(660,500)
  renderer.render(scene,camera)
  group.traverse(o=>o.geometry?.dispose())
}
