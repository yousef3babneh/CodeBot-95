import {Matrix4} from './assets/three.module.min.js'
// Orthographic triangle rasterizer for browsers without hardware 3D acceleration.
export function softRenderer(canvas){
 const ctx=canvas.getContext('2d'),vp=new Matrix4(),m=new Matrix4()
 let width,height,depth,data,pixels,landDepth,landPixels,land,key
 function setSize(w,h){
  const scale=Math.min(1,990/w)
  canvas.width=width=Math.round(w*scale);canvas.height=height=Math.round(h*scale)
  depth=new Float32Array(width*height);data=ctx.createImageData(width,height)
  pixels=new Uint32Array(data.data.buffer);land=null
 }
 function mesh(obj){
  const geo=obj.geometry.attributes,pos=geo.position.array,cols=geo.color?.array,nor=geo.normal.array
  if(!cols)return
  m.multiplyMatrices(vp,obj.matrixWorld)
  const a=m.elements,u=obj.matrixWorld.elements
  const color=(n)=>Math.min(255,Math.floor(255*Math.pow(n,.45)))
  const sx=i=>(pos[i]*a[0]+pos[i+1]*a[4]+pos[i+2]*a[8]+a[12]+1)*width*.5
  const sy=i=>(1-pos[i]*a[1]-pos[i+1]*a[5]-pos[i+2]*a[9]-a[13])*height*.5
  const sz=i=>pos[i]*a[2]+pos[i+1]*a[6]+pos[i+2]*a[10]+a[14]
  for(let i=0;i<pos.length;i+=9){
   const x=sx(i),y=sy(i),dx=sx(i+3)-x,dy=sy(i+3)-y,ex=sx(i+6)-x,ey=sy(i+6)-y
   const det=dx*ey-dy*ex;if(det>=-.00001)continue
   const z=sz(i),dz=sz(i+3)-z,ez=sz(i+6)-z
   const left=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),right=Math.min(width-1,Math.floor(x+Math.max(0,dx,ex)))
   const top=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),bottom=Math.min(height-1,Math.floor(y+Math.max(0,dy,ey)))
   const nx=nor[i]*u[0]+nor[i+1]*u[4]+nor[i+2]*u[8],ny=nor[i]*u[1]+nor[i+1]*u[5]+nor[i+2]*u[9],nz=nor[i]*u[2]+nor[i+1]*u[6]+nor[i+2]*u[10]
   const f=obj.material.isMeshBasicMaterial?1:.55+Math.max(0,ny*.62+nz*.35-nx*.37)
   const c=color(cols[i]*f)|(color(cols[i+1]*f)<<8)|(color(cols[i+2]*f)<<16)|0xff000000
   for(let k=top;k<=bottom;k++)for(let j=left;j<=right;j++){
    const b=((j-x)*ey-(k-y)*ex)/det,d=((k-y)*dx-(j-x)*dy)/det
    if(b<-.0001||d<-.0001||b+d>1.0001)continue
    const at=k*width+j,q=z+b*dz+d*ez
    if(q<depth[at]){depth[at]=q;pixels[at]=c}
   }
  }
 }
 function render(scene,cam){
  cam.updateMatrixWorld();scene.updateMatrixWorld()
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const nextKey=vp.elements.map(n=>n.toFixed(5)).join()
  const staticMesh=scene.children.find(n=>n.isGroup).children[0]
  if(land!==staticMesh||key!==nextKey){
   depth.fill(2);pixels.fill(0);mesh(staticMesh)
   landDepth=depth.slice();landPixels=pixels.slice();land=staticMesh;key=nextKey
  }else{depth.set(landDepth);pixels.set(landPixels)}
  scene.traverseVisible(n=>{if(n.isMesh&&n!==land)mesh(n)})
  ctx.putImageData(data,0,0)
 }
 return {render,setSize,soft:true}
}
