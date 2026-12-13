// Ground coordinates increase towards the right (+x) and the viewer (+z).
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
const routes=[
 [-2,2,0,'2 L 3 R 3',[1,4,7],'جزيرة البداية'],
 [-2,2,0,'1 J L 2 R 2',[1,3,5],'أول قفزة'],
 [-2,1,3,'3 R 3 R 3 L 2',[2,5,8,10],'المنعطف'],
 [-3,0,0,'2 R 2 L J L 3 R 2',[1,3,5,7,9],'الجسر المكسور'],
 [-2,2,3,'J R 2 L J R 2 R 3',[1,3,5,8],'السلالم'],
 [-3,1,0,'2 L 2 R J R 3 L 1',[1,3,5,7,8],'العبور'],
 [-2,2,0,'4 L 2 L J 1 R 2 R 3',[2,5,7,9,12],'الطريق المتعرّج'],
 [-3,0,0,'2 R J L 3 L J 2 L 3 L 1',[1,3,5,7,9,11],'رحلة العودة'],
 ...[
 ['2 L 2 R 2 L 2 R 2 L 2','درج الخريف'],
 ['J 1 L 3 R 2 R 1 J L 2 L 4','جسر القيقب'],
 ['2 R J L 2 L 4 R J R 2','وادي السنجاب'],
 ['1 J L 2 L 3 R 2 R 1 J 2 R 5','الوديان المتوازية'],
 ['2 L 1 J R 2 R J 1 L 2 L J 2','الدروب المتقاطعة'],
 ['J 2 L J 2 L J 2 L 2 L 2','دوّامة الأوراق'],
 ['1 J 1 L 2 L J 2 R J R 1 J 2 L 2','أغصان ملتفّة'],
 ['J 1 R 2 L J 2 L 2 J 2 L 4 L J R 2 R 1','قمة الغابة'],
 ['2 L 2 R 2 L 2 R 2 L 2 R 2 L 2','درج الجليد'],
 ['1 J L J 1 R 2 R 1 J L J 1 L J 2','جزر الثلج'],
 ['2 R 1 J L 3 L J 2 R 2 R J 3','الانزلاق الكبير'],
 ['1 J 2 L 2 L J 1 R 2 R 2 J 2 L J L 4','نهر متجمّد'],
 ['J 2 L J 2 L J 2 L 1 J R 2 R J 3 R 4','نفق الرياح'],
 ['2 L J R 2 R J L 2 L J R 2 L 1 J L 2','الجسور الأربعة'],
 ['J 1 J 1 L 2 L 2 J 2 R J R J 1 J 1 L 2 L 4','صعود القمة'],
 ['2 J 3 L J 2 J L 2 J 3 L 2 J R 1','بوابة الشمال']
 ].map(([route,name])=>[0,0,0,route,[],name])
]
export function puzzle(index) {
 let [x,z,d,route,values,name]=routes[index];
 const path=[[x,z]],gaps=[],coins=[],plan=[],start={x,z,d},tiles=new Set([x+','+z])
 for(const word of route.split(' ')){
  if(word==='R'||word==='L'){
   d=(d+(word==='R'?1:3))%4;plan.push(word);continue
  }
  const [dx,dz]=dirs[d],leap=word==='J'
  if(leap){x+=dx;z+=dz;gaps.push([x,z])}
  for(let i=0;i<(leap?1:Number(word));i++){
   plan.push(leap?'J':'F')
   x+=dx;z+=dz;path.push([x,z]);tiles.add(x+','+z)
   if(values.includes(path.length-1)) coins.push([x,z])
  }
 }
 const zone=Math.floor(index/8)
 if(zone){
  const mid=axis=>{const values=path.map(p=>p[axis]);return Math.round((Math.min(...values)+Math.max(...values))/2)}
  const cx=mid(0),cz=mid(1)
  start.x-=cx;start.z-=cz;x-=cx;z-=cz;tiles.clear()
  for(let p of path.concat(gaps)){p[0]-=cx;p[1]-=cz}
  path.forEach((p,i)=>{
   tiles.add(p.join(','))
   if(i>0&&i<path.length-1&&(i%3===1||i===path.length-2))coins.push(p)
  })
 }
 return {start,path,coins,gaps,tiles,name,plan,end:[x,z],seed:17235+index*3,zone}
}
export const total=routes.length;
export const cmdName={F:"move(1)",R:"turnRight()",L:"turnLeft()",J:"jump()"}
export const codeFor=actions=>{
 const lines=[]
 for(let i=0;i<actions.length;i++){
  if(actions[i]!=='F'){lines.push(cmdName[actions[i]]);continue}
  let n=1;while(actions[i+1]==='F'){i++;n++}
  lines.push('move('+n+')')
 }
 return lines
}
export function advance(pos,kind,level){
 let {x,z,d}=pos
 if(kind==='L'||kind==='R')d=(d+(kind==='L'?3:1))%4
 else{
  const n=kind==='J'?2:1
  x+=dirs[d][0]*n;z+=dirs[d][1]*n
  if(!level.tiles.has(x+','+z))return null
 }
 return {x,z,d}
}
