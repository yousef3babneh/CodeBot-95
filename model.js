import * as T from './assets/three.module.min.js'
import {rng} from './sky.js'
const unit=new T.BoxGeometry(1,1,1).toNonIndexed().attributes
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
const bright=new T.MeshBasicMaterial({vertexColors:true})
const palette=new Map()
// Bake the rigid pieces of each moving part together to keep the scene light.
class Shape{
 constructor(){this.p=[];this.c=[];this.n=[]}
 box(x,y,z,w,h,d,color){
  if(!palette.has(color))palette.set(color,new T.Color(color))
  const v=palette.get(color),pos=unit.position,n=unit.normal
  for(let i=0;i<pos.count;i++){
   const ax=pos.getX(i),ay=pos.getY(i),az=pos.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
   const f=(ny===1?1:ny===-1?.5:nx===1||nz===-1?.78:.96)*(ny===0&&ay<0?.84:1)
   this.p.push(x+ax*w,y+ay*h,z+az*d);this.n.push(nx,ny,nz);this.c.push(v.r*f,v.g*f,v.b*f)
  }
 }
 mesh(parent,glow=false){
  const geo=new T.BufferGeometry()
  for(const [name,array] of [['position',this.p],['normal',this.n],['color',this.c]])geo.setAttribute(name,new T.Float32BufferAttribute(array,3))
  const obj=new T.Mesh(geo,glow?bright:paint)
  obj.castShadow=obj.receiveShadow=!glow;parent.add(obj)
  return obj
 }
}
function group(parent,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
export function island(level,world,index){
 const ground=new Shape(),r=rng(level.seed),pick=arr=>arr[Math.floor(r()*arr.length)]
 const zone=level.zone, radius=3+zone, changes=new Map()
 function b(x,y,z,w,h,d,c){
  if(zone&&!changes.has(c)){
   const red=parseInt(c.slice(1,3),16),green=parseInt(c.slice(3,5),16),blue=parseInt(c.slice(5),16)
   let newC=c
   if(green>red&&green>blue){
    const vals=zone===1?[green*1.17,green*.69-23+red*.14,blue*.7]:[green*1.28-30,green*1.15+11,green+60]
    newC='#'+vals.map(n=>Math.max(0,Math.min(255,Math.floor(n))).toString(16).padStart(2,'0')).join('')
   }else if(zone===2&&y<0&&red>blue)newC='#586e9f'
   changes.set(c,newC)
  }
  const depth=y<0?.69:1
  ground.box(x,y*depth,z,w,h*depth,d,changes.get(c)||c)
 }
 const path=level.tiles,holes=new Set(level.gaps.map(p=>p.join(',')))
 const safe=(x,z)=>!path.has(x+','+z)&&!holes.has(x+','+z)
 const blocks=new Set()
 for(let z=-radius;z<=radius;z++)for(let x=-radius;x<=radius;x++){
  const key=x+','+z
  const inside=Math.abs(x+z)<=4+zone&&Math.abs(x-z)<=5+zone*1.5
  const near=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>path.has([x+dx,z+dz].join(',')))
  if((inside||path.has(key)||near)&&!holes.has(key))blocks.add(key)
 }
 const grass=zone===1?['#bf9148','#b28c48','#ba8840','#c18c4c']:zone===2?['#b1f0fb','#c2f0ff','#c2eeff','#bdefff']:['#86d740','#8ddb42','#90d63c','#99dc40','#8bd23b','#95d541']
 const dirt=['#a95935','#a35a3b','#b36437','#b5683d','#a75535']
 const stone=['#545475','#51496b','#695470','#674d63','#4f4860']
 const greens=zone===2?['#fffafd','#a0d8ff','#daf9ff']:['#70bc36','#82d034','#afe74a','#9dde37','#b6e640']
 for(let key of blocks){
  const [x,z]=key.split(',').map(Number),edge=blocks.has(x+','+(z+1))&&blocks.has((x+1)+','+z)&&blocks.has((x-1)+','+z)&&blocks.has(x+','+(z-1))
  const thick=(edge?1.1:.82)+Math.floor(r()*3)*.15,deep=(edge?.76:.25)+r()*.64
  b(x,-.17,z,1,.34,1,pick(grass))
  b(x,-.34-thick/2,z,1,thick,1,pick(dirt))
  b(x,-.34-thick-deep/2,z,.994,deep+.01,.994,pick(stone))
  if(r()>.7)b(x+.04,-.38-thick-deep,z,.52,.34,.6,'#423952')
  // Small patches on exposed rock and grass edges.
  for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){
   if(blocks.has((x+dx)+','+(z+dz)))continue
   function face(u,y,w,h,c,depth=.014){
    b(x+dx*.5+u*dz,y,z+dz*.5+u*dx,dx?depth:w,h,dx?w:depth,c)
   }
   for(let i=0;i<6;i++){
    const u=(i-2.5)/6,lip=(1+Math.floor(r()*3))*.073
    face(u,-.25,.167,.18,pick(['#50a62e','#65b52b','#77c12b']))
    face(u,-.32-lip*.5,.167,lip,pick(['#449728','#50a62c','#5bae27']))
    face(u,-.33-lip,.167,.068,'#80412d')
    for(let j=0;j<3;j++){
     if(r()<.55)face(u,-.63-j*.18,.164,.145,pick(['#d07a43','#87452e','#96462e','#c76734','#e39653']))
    }
    if(r()<.55)face(u,-.46-thick-r()*.12,.16,.18,pick(['#81708a','#473850','#975f53','#44374b']))
   }
   if(r()>.78){
    const u=(r()-.5)*.65
    for(let i=0;i<3+r()*4;i++)face(u+Math.floor(r()*3)*.1,-.33-i*.119,.12,.15,pick(['#408939','#4aac36','#87c52d']),.055)
   }
  }
  if(path.has(key)){
   const end=level.end.join(',')===key
   b(x,.055,z,.994,.11,.994,'#b4763e')
   b(x,.119,z,.954,.097,.954,end?'#ffc03d':pick(['#f2c881','#f6d092','#f7d08d','#ffdb96']))
   b(x-.46,.171,z,.028,.01,.94,'#ffebb0')
   b(x,.171,z-.46,.94,.01,.028,'#ffe6a9')
   for(let n=0;n<7;n++)b(x+(r()-.5)*.78,.17,z+(r()-.5)*.78,.035+r()*.07,.009,.04+r()*.025,pick(['#ffe8ab','#daaa6a','#e9bf7a']))
  }else{
   for(let n=0;n<14;n++){
    b(x+(r()-.5)*.86,.004,z+(r()-.5)*.85,r()*.09+.055,.009,r()*.075+.05,pick(greens))
   }
  }
 }
 function tuft(x,z,size){
  const c=pick(['#58a931','#5ab528','#4f9a25'])
  for(let a=-1;a<=1;a++){
   const h=(a===0?.18:.11)*size
   b(x+.07*a,h/2,z+.03*a,.046,h,.052,c);b(x+.085*a,h,z+.03*a,.053,.063,.052,'#b7ed38')
  }
 }
 function blossom(x,z,c,h=.26){
  b(x,h/2,z,.04,h,.04,'#38872e');b(x+.04,h*.38,z+.02,.105,.05,.055,'#52ad34')
  b(x,h,z,.22,.075,.084,c);b(x,h,z,.084,.075,.22,c);b(x,h+.033,z,.092,.09,.092,'#ffd02c')
 }
 function stoneBlock(x,z,s){
  b(x,s*.29,z,s,s*.58,s*.92,'#808299')
  b(x-s*.05,s*.61,z-s*.04,s*.8,s*.16,s*.76,'#b7b7bf')
  b(x+s*.46,s*.13,z+.25*s,s*.45,s*.26,s*.4,'#9e9eac')
 }
 function leaves(x,y,z,w,h,d,c,n,colors){
  b(x,y,z,w,h,d,c)
  const patch=w*.113
  for(let i=0;i<n;i++){
   const u=(r()-.5)*.84,v=(r()-.5)*.74,sz=patch*(.62+r()*.65),col=pick(colors)
   b(x+u*w,y+h*.5,z+v*d,sz,sz*.35,sz,col)
   if(r()>.44)b(x+w*.5,y+v*h,z+u*d,.02,sz*.8,sz,col)
   if(r()>.44)b(x+u*w,y+v*h,z+.5*d,sz,sz*.75,.022,col)
  }
 }
 function bush(x,z,s){
  const base=['#308c37','#81c62a','#b2db34']
  leaves(x,.22*s,z,.72*s,.46*s,.66*s,'#52ac2b',10,base)
  leaves(x-.14*s,.5*s,z-.06*s,.48*s,.21*s,.41*s,'#72c52b',5,base)
  b(x+.37*s,.15*s,z+.2*s,.37*s,.34*s,.4*s,'#61bc30')
 }
 function oak(x,z,s){
  b(x,s*.68,z,.34*s,1.36*s,.34*s,'#965228')
  b(x+s*.13,s*.73,z,.12*s,s,.37*s,'#774021')
  b(x,s*.13,z,.45*s,s*.26,.44*s,'#784022')
  b(x-.16*s,s*.88,z,.79*s,.19*s,.19*s,'#8a4021')
  const c=['#3f9f27','#71bf28','#abe332','#9ad12f']
  leaves(x,y(1.43),z,1.5*s,.79*s,1.46*s,'#4aad2c',19,c)
  leaves(x+.09*s,y(1.95),z-.05*s,1.2*s,.54*s,1.05*s,'#76c52b',16,c)
  leaves(x-.52*s,y(1.33),z+.24*s,.87*s,.62*s,.94*s,'#68c430',10,c)
  leaves(x+.59*s,y(1.55),z-.28*s,.74*s,.62*s,.82*s,'#5bbb2e',10,c)
  leaves(x+.02*s,y(2.25),z-.03*s,.69*s,.27*s,.71*s,'#96d62c',8,c)
  function y(t){return t*s}
 }
 function fir(x,z,s){
  b(x,s*.47,z,.23*s,s*.95,.23*s,'#7c4029')
  const colors=['#29863b','#68c238','#89d32a']
  for(let i=0;i<4;i++){
   const w=(1.28-i*.29)*s
   leaves(x,(.75+i*.41)*s,z,w,.54*s,w,['#207446','#288f39','#42ab30','#82cb28'][i],7,colors)
  }
 }
 const seeded=new Set()
 function plant(x,z,fn,scale,dx=0,dz=0){
  if(!safe(x,z)||!blocks.has(x+','+z))return
  seeded.add(x+','+z);fn(x+dx,z+dz,scale)
 }
 if(level.showcase){
  plant(-2,1,oak,1.14,-.2,0)
  plant(-3,0,fir,1.04)
  plant(-1,-3,fir,.96)
  plant(0,-3,fir,.64)
  plant(-2,2,bush,1.17)
  plant(3,-1,bush,.9)
  plant(1,-2,bush,.82)
  plant(-2,-2,bush,.87)
  // Hanging vines and small grass blocks at the edge of the floating island.
  for(const [x,z] of [[-1,3],[0,3],[3,0],[3,-1],[2,2],[1,3]]){
   const dx=x>=2?1:0,dz=1-dx
   for(let j=0;j<3;j++){
    const offset=(j-1)*.26,count=3+Math.floor(r()*7)
    for(let i=0;i<count;i++){
     const size=.13+r()*.12
     b(x+dx*.54+dz*offset,-.13-i*.235,z+dz*.54+dx*offset,size,.29,size,pick(['#246d39','#37922e','#54b535']))
    }
   }
  }
  for(const [x,y,z,s] of [[-4,.42,1.65,.63],[4.7,-.45,-.43,.59],[3.9,.36,-2.1,.33],[-3,-.75,2.5,.32]]){
   b(x,y,z,s,s,s,'#98502f');b(x,y+s*.51,z,s*1.02,s*.35,s*1.02,'#7bcd30')
   b(x,y-s*.56,z,s*.78,s*.28,s*.74,'#56435b')
  }
 }else if(zone){
  plant(-radius,-1,zone===2?fir:oak,.91)
  plant(-radius+1,-2,fir,.8);plant(0,-radius,zone===1?oak:fir,.82)
  plant(-1,-radius,fir,.55);plant(1,-radius,bush,.75)
  plant(radius,0,bush,.67);plant(-radius,0,bush,.69)
 }else{
  plant(-2,-1,oak,1.09,-.1,-.05);plant(-3,-1,bush,.95,-.06,.12);plant(-2,0,bush,.7,-.36,-.16)
  plant(0,-3,fir,.89,.08,-.08);plant(1,-3,fir,.57,-.12,.19);plant(-1,-2,bush,.84)
 }
 plant(2,1,bush,1.05,.22,-.12);plant(3,0,stoneBlock,.48)
 plant(1,2,stoneBlock,.52,.22,.25);plant(-1,3,stoneBlock,.33,-.16,.1)
 plant(-3,1,stoneBlock,.48);plant(2,-2,bush,.75);plant(-3,0,bush,.72)
 for(const key of blocks){
  if(seeded.has(key)||path.has(key))continue
  const [x,z]=key.split(',').map(Number)
  tuft(x-.21,z-.24,.8+r()*.6)
  if(r()>.4){
   const c=pick(['#ff5645','#ff4b45','#ffffdf','#ffef3e','#fff8ea'])
   blossom(x+.13,z+.1,c,.2+r()*.16)
   if(r()>.28)blossom(x-.18,z+.25,pick([c,'#fffae3']),.22)
  }else if(r()<.23)stoneBlock(x+.08,z,.32)
 }
 for(const [x,z] of level.gaps){
  for(let i=0;i<5;i++){
   b(x+(r()-.5)*.7,-1.4-r(),z+(r()-.5)*.7,.15,.15,.15,'#72627e')
  }
 }
 // Detached pieces of the island.
 for(const [x,y,z,s] of [[-3.54,-1.33,1.68,.33],[3.98,-.92,.08,.4],[2.71,-1.83,2.51,.22],[-3.26,-2,1.44,.18],[-1.65,-1.86,3.16,.23],[3.91,-1.52,.26,.14]]){
  b(x*(1+zone*.32),y,z*(1+zone*.32),s,s*.92,s,'#8d533e');b(x*(1+zone*.32),y+s*.48,z*(1+zone*.32),s,s*.21,s,'#86c834')
 }
 ground.mesh(world)
}
export function robot(world){
 const base=group(world),torso=group(base),head=group(torso,0,1.03,0)
 const orange='#ff7c0a',light='#ffab16',dark='#22253b',rubber='#393953',white='#fff0cb'
 const top=new Shape(),b=top.box.bind(top)
 b(0,0,0,.766,.59,.98,orange);b(0,0,0,.81,.46,1.02,orange)
 b(0,.31,0,.62,.08,.84,light);b(-.16,.354,0,.28,.033,.39,'#ff8516')
 b(.407,-.005,0,.05,.445,.84,'#9e3f18');b(.445,0,0,.061,.395,.8,dark);b(.46,0,0,.05,.32,.86,dark)
 b(.49,.135,0,.018,.06,.67,'#293348')
 for(const side of [-1,1]){
  b(.02,-.023,.523*side,.29,.3,.09,dark);b(.02,-.023,.572*side,.22,.22,.055,light)
  b(-.235,.084,.497*side,.065,.19,.04,'#cd4a0c')
 }
 b(-.1,.435,0,.066,.26,.07,dark);b(-.1,.595,0,.17,.15,.17,'#ff4425');b(-.09,.65,0,.13,.065,.13,'#ff7754')
 top.mesh(head)
 const eyes=group(head,.495,0,0),e=new Shape()
 for(const side of [-1,1]){
  e.box(0,0,.182*side,.03,.18,.09,'#75ffff')
  e.box(.018,.058,.182*side,.01,.054,.083,'#deffff')
 }
 e.mesh(eyes,true)
 const core=new Shape()
 core.box(0,.56,0,.21,.32,.31,rubber);core.box(0,.46,0,.44,.44,.54,orange);core.box(0,.31,0,.42,.13,.51,dark)
 core.box(.232,.51,0,.09,.25,.4,white);core.box(.29,.52,0,.048,.11,.15,dark)
 core.box(-.24,.45,0,.16,.31,.46,rubber);core.mesh(torso)
 const feet=[],arms=[]
 for(const side of [-1,1]){
  const leg=group(base,0,.17,.18*side),l=new Shape()
  l.box(0,.055,0,.17,.25,.19,rubber);l.box(.05,-.065,0,.37,.16,.282,orange);l.box(.05,-.145,0,.39,.059,.29,dark)
  l.mesh(leg);feet.push(leg)
  const arm=group(torso,0,.57,.35*side),a=new Shape()
  a.box(0,-.07,0,.23,.215,.19,light);a.box(0,-.194,0,.17,.17,.15,dark);a.box(.03,-.27,0,.21,.15,.19,white)
  a.mesh(arm);arms.push(arm)
 }
 return {base,torso,head,eyes,arms,feet}
}
export function gold(world,x,z){
 const base=group(world,x,.66,z),gold=new Shape()
 const edges=[2,4,5,6,6,6,6,6,6,5,4,2],s=.044
 for(let i=0;i<12;i++){
  const y=(i-5.5)*s,w=edges[i]*s*2
  gold.box(0,y,0,w,s,.107,i<5?'#cb5703':'#fa9200')
  gold.box(0,y,0,w-.04,s,.135,i<6?'#ffab03':'#ffed2e')
  if(i>1&&i<10)gold.box(0,y,0,w-.195,s,.151,'#ec8200')
  if(i>2&&i<10)gold.box(0,y,0,w-.24,s,.16,'#ffca02')
 }
 gold.box(0,0,0,.082,.28,.19,'#fff051')
 gold.box(-.126,.148,0,.063,.093,.155,'#ffffb1')
 gold.mesh(base,true)
 return base
}
export function flag(world,x,z){
 const holder=group(world,x,.17,z),rod=new Shape()
 rod.box(0,.052,0,.5,.104,.5,'#aa7039');rod.box(0,.12,0,.34,.082,.34,'#ffe4a3')
 rod.box(0,.928,0,.078,1.73,.078,'#354265');rod.box(0,1.824,0,.144,.136,.144,'#ffb819');rod.mesh(holder)
 const fabric=group(holder,0,1.66,0),pieces=[]
 for(let i=0;i<7;i++){
  const g=group(fabric,.062+i*.132,0,0),cloth=new Shape()
  cloth.box(0,-.292,0,.137,.564,.05,i===6?'#f42e21':'#ff2417')
  cloth.box(0,-.04,0,.138,.07,.056,'#ff6041');cloth.box(0,-.55,0,.136,.07,.055,'#bb1620')
  cloth.mesh(g);pieces.push(g)
 }
 return {fabric,pieces}
}
