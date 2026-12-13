// Render at a fixed low resolution so the cloud contours and hills share a pixel grid.
export function rng(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export function sky(canvas) {
 const draw=()=>{
  const w=canvas.width=Math.ceil(innerWidth/(innerWidth>900?3:2)),h=canvas.height=Math.ceil(innerHeight/(innerWidth>900?3:2));
  const ctx=canvas.getContext("2d"),r=rng(9753);
  function rect(x,y,dx,dy,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(dx),Math.round(dy))}
  function path(points,c){ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  const grad=ctx.createLinearGradient(0,0,0,h*.88);
  grad.addColorStop(0,"#4497ef");grad.addColorStop(.36,"#76c4ff");grad.addColorStop(.78,"#a5e3ff");grad.addColorStop(1,"#e3fbff");rect(0,0,w,h,grad);
  function cloud(cx,y,scale,tint=0){
   const rand=rng(Math.round(914223+cx*45676+y*464));
   const group=[[-30,0,12,4],[-20,1,14,9],[-13,0,15,12],[0,0,17,20],[14,0,11,12],[22,1,11,7],[31,1,9,4]];
   ctx.globalAlpha=tint||1;
   const wide=Math.ceil(47*scale),depth=scale*(.8+rand()*.35);
   const heights=group.map(([x,y,a,b])=>[x*scale,y*scale,a*scale,b*depth*(.75+rand()*.4)])
   function scallop(i,off=0){let peak=0;
    for(let [x,base,a,b] of heights){let d=(i-x+off)/a;if(Math.abs(d)<1)peak=Math.max(peak,b*Math.sqrt(1-d*d)-base)}
    return Math.round(peak/2)*2;
   }
   for(let i=-wide;i<wide;i+=2){
    const top=scallop(i),mid=Math.round(.45*scallop(i,-6*scale)),bottom=Math.round(.23*scallop(i,3*scale));
    if(top>0){
     rect(cx+i,y-top,2,top+bottom,"#c4e5ff");rect(cx+i,y-top,2,top-Math.max(0,mid-2),"#fffef1");
     rect(cx+i,y+bottom-2,2,2,"#a1cffa")
     if(mid>3&&scallop(i+2)<top+2)rect(cx+i,y-mid,2,3,"#e2f5ff");
    }
   }
   rect(cx-wide*.87,y-1,wide*1.7,3,"#d2ecff");rect(cx-wide*.56,y+2,wide*.94,2,"#c0e3ff");
   for(let k=0;k<7;k++){rect(cx+(rand()-.5)*wide*2.5,y+rand()*8-1,rand()*10+1,1,"#e0f6ff")}
   ctx.globalAlpha=1;
  }
  const scale=Math.min(w/430,h/230);
  for(let k=0;k<36;k++){const x=r()*w,y=r()*h*.83;rect(x,y,2+r()*13,1,"#ffffff30")}
  cloud(w*.025,h*.25,1.25*scale);cloud(w*.36,h*.21,.67*scale,.83);cloud(w*.986,h*.21,scale*1.52);cloud(w*.807,h*.28,.5*scale,.85);
  cloud(w*.48,h*.39,1.13*scale,.88);cloud(w*.18,h*.45,1.65*scale);cloud(w*.96,h*.525,1.12*scale);
  cloud(-1,h*.63,1.54*scale);cloud(w*.31,h*.65,.91*scale);cloud(w*.77,h*.66,scale*.82,.7);
  for(let i=0;i<12;i++)cloud(w*i/10,h*(.77+r()*.07),scale*(1.2+r()),.77)
  function range(base,height,color,lit,seed,freq){
   let until=0;
   for(let i=0;i<w;i+=2){
    const f=i/w*freq+seed,v=.35*Math.sin(f*2.8)+.29*Math.cos(f*4.65)+.14*Math.sin(f*8)+.07*Math.sin(f*17);
    const edge=Math.min(1,Math.abs(i/w-.62)*2.9);
    const y=Math.trunc(h*(base-height*(v+edge*.44))+r()*2);
    rect(i,y,2,h-y,color);
    if(y<until||r()>.88)rect(i,y,2,Math.round(r()*7)+3,lit);
    until=y;
   }
  }
  range(.89,.11,"#81c6e2","#a0e0ef",4,4.8);
  range(.938,.096,"#589fca","#6dbed9",2,7.5);
  range(1,.125,"#398caa","#52a9ba",1,5);
  function pine(x,y,n,col) {
    rect(x,y-n,1,n,col);
    for(let j=0;j<4;j++)for(let k=0;k<n*.32;k++){
     const size=Math.floor(k*.43+j*.32);
     rect(x-size,y-n+j*n*.17+k,1+size*2,1,col)
    }
  }
  for(let i=0;i<w;i+=2){
   const v=i/w,y=Math.round(h*(1.032-.12*Math.max(0,1-Math.min(v,1-v)*4)+.027*Math.sin(v*21)+.006*r()));
   rect(i,y,2,h-y,"#1c7891");if(r()>.4)pine(i,y+2,r()*10+3,"#1c7891")
  }
  for(let i=0;i<w;i+=3){
   const v=i/w,y=Math.round(h*(1.06-.125*Math.max(0,1-Math.min(v,1-v)*5)+.025*Math.sin(v*27)));
   rect(i,y,3,h-y,"#14647a");if(r()>.46)pine(i,y+2,r()*17+5,"#14647a")
  }
  function bird(x,y){rect(x,y,2,1,"#4175af");rect(x+2,y+1,2,1,"#4175af");rect(x+4,y,2,1,"#4175af");rect(x+6,y-1,1,1,"#4175af")}
  bird(.87*w,.32*h);bird(.9*w,.296*h);bird(.91*w,.34*h);
  bird(w*.392,h*.52);bird(w*.415,h*.495)
 };
 new ResizeObserver(draw).observe(canvas);draw()
}
