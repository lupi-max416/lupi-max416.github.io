/* Hair rig for window.webp. Coordinates are in the 1635 × 962 illustration.
   The artwork stays in the img element. Only the moving locks get a drawing surface. */
(() => {
'use strict';
const X=846, Y=42, W=464, H=638;
const clamp = n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;

// Cross sections [y, centre, solid half-width, outer radius, optional constraint].
// Taper the weights to zero where a lock meets an eye, a finger or the window frame.
// The last two values on a rig are its angular compliance and gust delay.
const locks=[
 // The two lit curls over the crown.
 [[[57,1010,14,28,0],[79,996,24,41],[99,975,31,52],[119,957,17,33],[134,952,13,26],[150,949,7,24,0]],-.062,.15],
 // Fringe. Stop the outer sections above the eyelids.
 [[[172,1015,5,17],[237,1012,7,22],[279,1014,8,22],[303,1019,5,14],[315,1022,3,11,0]],.025,.2],
 [[[158,1063,9,24],[229,1057,16,34],[278,1056,17,32],[310,1049,8,21],[333,1059,9,24],[342,1067,6,21,.85],[352,1069,4,15,0]],.022,.48],
 [[[166,1111,5,18],[223,1116,12,28],[271,1121,11,24],[284,1124,7,17],[295,1126,4,15,0]],.023,.7],
 // Face-framing layers and the soft curve to the left of the sash.
 [[[176,968,9,22],[243,941,10,28],[298,922,10,25],[350,917,12,32],[375,929,21,36],[400,942,23,48],[424,939,22,52],[456,929,22,48],[480,931,16,43],[495,940,14,37,.74],[514,947,9,32,0]],.033,.08],
 [[[237,965,8,21],[302,959,9,21],[343,960,6,17],[370,967,6,22],[398,982,8,21],[417,991,6,21],[432,996,5,19,0]],.023,.26],
 // A long loose lock draped over the shoulder. The ends have the most freedom.
 [[[389,964,8,21,0],[449,973,10,29],[485,983,11,30],[530,1009,10,30],[567,1030,11,32],[605,1038,18,39],[628,1034,13,36],[648,1027,7,32],[672,1025,5,35,0]],.052,.35],
 // Far side: one long arc suspended at both ends, and its heavier inner braid.
 [[[211,1192,9,26],[271,1209,9,28],[325,1241,13,33],[373,1259,17,39],[413,1259,12,37],[447,1260,10,34,.81],[466,1251,11,33,.54],[487,1232,16,33,.28],[499,1229,10,30,0]],.041,.85],
 [[[190,1150,13,32],[265,1169,10,32],[329,1189,11,34],[380,1196,18,42],[436,1203,15,38],[478,1207,14,40,.61],[507,1200,9,36,0]],.016,.65],
 [[[302,1161,4,15,0],[339,1151,4,14],[370,1134,8,24],[419,1119,11,28],[463,1114,10,25],[493,1112,10,23,.47],[523,1115,8,21,0]],.019,.51]
];

// A damped bending spring per joint. Deflections travel out from the fixed root.
// Rotate the rest tangent in two planes, preserving segment length even on a gust.
function rig([sections,bend,delay]){
 const nodes=sections.map(([y,x])=>({x,y,angle:0,velocity:0,depth:0,u:0,v:0}));
 const omega=9.7-delay*2.2;
 function step(t,dt){
  const gust=t-delay;
  const wind=.68*Math.sin(gust*1.42)+.31*Math.sin(gust*2.17+.8)+.19*Math.sin(gust*3.54+.2);
  for(let i=1;i<nodes.length;i++){
   const a=nodes[i-1],b=nodes[i],r=i/(nodes.length-1);
   const target=bend*(wind*(.56+.52*r)+.13*Math.sin(3.3*gust-r*2.8));
   const desired=i===1?target*.44:mix(target,a.angle,.57);
   b.velocity+=dt*(omega*omega*(desired-b.angle)-1.45*omega*b.velocity);
   b.angle+=dt*b.velocity;
   const dx=b.x-a.x,dy=b.y-a.y,sa=Math.sin(b.angle),ca=Math.cos(b.angle);
   const pitch=b.angle*.72+Math.abs(bend)*.29*Math.sin(gust*1.84-r);
   const tangent=dy*ca-dx*sa;
   b.depth=a.depth+tangent*Math.sin(pitch);
   b.u=a.u+dx*(ca-1)+dy*sa;
   b.v=a.v+tangent*Math.cos(pitch)-dy;
  }
 }
 return {sections,nodes,step};
}

// Bind once. The clear buffer contains no pixels for the eyes, face, hands or clock.
function bind(rigs,original){
 const influence=new Float32Array(W*H);
 const strips=[];
 for(const {sections,nodes} of rigs){
  for(let j=1;j<nodes.length;j++){
   const a=nodes[j-1],b=nodes[j];
   const [, ,innerA,outerA,wA=1]=sections[j-1], [, ,innerB,outerB,wB=1]=sections[j];
   for(let y=a.y;y<b.y;y++){
    const f=(y-a.y)/(b.y-a.y),cx=mix(a.x,b.x,f);
    const core=mix(innerA,innerB,f),edge=mix(outerA,outerB,f);
    const row={a,b,f,indices:[],weights:[]};
    for(let x=Math.floor(cx-edge);x<=cx+edge;x++){
     let w=smooth((edge-Math.abs(x-cx))/(edge-core))*mix(wA,wB,smooth(f));
     // Pin mullions, eyelids, and the upper outline of the shoulder.
     if(x<920)w*=smooth((x-906)/14);
     if(y<145 && x<1000)w*=smooth((Math.abs(x-976)-3)/12);
     if(y>283 && y<369 && x>958 && x<1044){
      const falloff=smooth((y-283)/25)*(1-smooth((y-353)/16));
      w*=1-falloff*smooth((x-958)/19)*smooth((1044-x)/14);
     }
     if(y>475 && x<948)w*=smooth((503-y)/27);
     if(w<.002)continue;
     const i=(y-Y)*W+x-X;
     influence[i]+=w;
     row.indices.push(i);row.weights.push(w);
    }
    if(row.indices.length)strips.push(row);
   }
  }
 }
 const offsetX=new Float32Array(W*H),offsetY=new Float32Array(W*H);
 const active=[];
 for(let i=0;i<influence.length;i++)if(influence[i]>0)active.push(i);
 for(const row of strips){
  row.indices=Uint32Array.from(row.indices);
  row.weights=Float32Array.from(row.weights,(v,k)=>v/Math.max(1,influence[row.indices[k]]));
 }
 const frame=new ImageData(W,H),buf=frame.data,src=original.data;
 const pixels=Uint32Array.from(active);
 for(const i of pixels)buf[i*4+3]=255;
 return function paint(ctx){
  offsetX.fill(0);offsetY.fill(0);
  for(const {a,b,f,indices,weights} of strips){
   const dx=mix(a.u,b.u,f),dy=mix(a.v,b.v,f);
   for(let j=0;j<indices.length;j++){
    const k=indices[j],weight=weights[j];
    offsetX[k]+=dx*weight;offsetY[k]+=dy*weight;
   }
  }
  // Inverse projection with bilinear sampling avoids tearing at subpixel speeds.
  for(let n=0;n<pixels.length;n++){
   const k=pixels[n],dx=-offsetX[k],dy=-offsetY[k];
   const x=Math.floor(dx),y=Math.floor(dy),tx=dx-x,ty=dy-y;
   const top=(k+x+y*W)*4,bottom=top+W*4;
   for(let c=0;c<3;c++){
    const p=top+c,q=bottom+c;
    const v=src[p]+(src[p+4]-src[p])*tx;
    buf[k*4+c]=v+(src[q]+(src[q+4]-src[q])*tx-v)*ty;
   }
  }
  ctx.putImageData(frame,0,0);
 };
}

// Free strands can pass in front of the sash without pulling its outline along.
// Each fine tip follows a cubic spine attached to its parent joint.
const wisps=[
 [4,1,[941,228,910,270,922,313,867,322],-6,8,'#d2f9ff',1.7],
 [4,3,[918,352,922,404,865,451,917,484],10,-3,'#e2fbff',1.7],
 [4,4,[943,385,948,428,903,463,935,500],10,2,'#c7edff',1.5],
 [6,3,[1007,525,1055,564,1088,601,1046,635],13,-4,'#183e86',1.45],
 [6,3,[1001,528,1031,585,1055,637,1014,657],15,3,'#749cde',1.4],
 [7,1,[1209,271,1262,320,1310,386,1260,446],10,3,'#82a8e9',1.5],
 [7,2,[1234,343,1259,421,1299,455,1267,477],12,3,'#4668a5',1.45]
];
function drawWisps(ctx,rigs,t){
 ctx.save();ctx.translate(-X,-Y);
 for(const [index,j,points,dx,dy,color,weight] of wisps){
  const {nodes}=rigs[index],joint=nodes[j],tip=nodes[nodes.length-1];
  const [x,y,ax,ay,bx,by,ex,ey]=points;
  const time=t-index*.1-j*.15;
  const wave=.75*Math.sin(time*1.42-.72)+.34*Math.sin(time*2.17+.3);
  const bend=dx*wave+tip.u*.3, rise=dy*wave+tip.v*.35;
  const endX=ex+bend,endY=ey+rise;
  const w=weight*(1+tip.depth*.01);
  ctx.fillStyle=color;ctx.globalAlpha=.64;
  ctx.beginPath();ctx.moveTo(x+joint.u,y+joint.v);
  ctx.bezierCurveTo(ax+joint.u,ay+joint.v,bx+bend*.82,by+rise*.42,endX,endY);
  ctx.bezierCurveTo(bx+bend*.82-w,by+rise*.42+w,ax+joint.u-w,ay+joint.v,x+joint.u,y+joint.v);
  ctx.fill();
 }
 ctx.restore();
}
function create(image){
 const canvas=document.createElement('canvas');
 canvas.id='breeze';canvas.width=W;canvas.height=H;
 Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',
  left:X/1635*100+'%',top:Y/962*100+'%',width:W/1635*100+'%',height:H/962*100+'%'});
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const rigs=locks.map(rig);
 let paint;
 try{
  const source=document.createElement('canvas');
  source.width=W;source.height=H;
  const c=source.getContext('2d',{willReadFrequently:true});
  c.drawImage(image,X,Y,W,H,0,0,W,H);
  paint=bind(rigs,c.getImageData(0,0,W,H));
 }catch(e){
  // Some browsers restrict texture reads when opening a loose file:// page.
  if(e.name!=='SecurityError')throw e;
  paint=c=>c.clearRect(0,0,W,H);
 }
 image.after(canvas);
 return (t,dt)=>{
  const count=Math.max(1,Math.ceil(dt*90));
  for(let n=0;n<count;n++){
   for(const r of rigs)r.step(t-dt+(n+1)*dt/count,dt/count);
  }
  paint(ctx);
  drawWisps(ctx,rigs,t);
 };
}
const image=document.querySelector('.scene .backdrop');
let render;
window.drawBreeze=(t,dt)=>{
 if(!image?.complete||image.naturalWidth!==1635||image.naturalHeight!==962)return;
 if(render===undefined)render=create(image);
 render?.(t,dt);
};
})();
