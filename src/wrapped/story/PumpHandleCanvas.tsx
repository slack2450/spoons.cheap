import {useLayoutEffect,useRef, type ReactNode} from 'react';
import {surface,smoothStep,PULL_MS} from './pintCanvas';
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
// World coordinates use up for y and point positive z toward the customer.
const oak=[[47,16],[51,18],[56,16],[63,15],[72,16],[81,19],[91,21],[99,20],[110,16],[121,13],[134,12],[146,13],[158,16],[172,21],[187,24],[200,24],[211,21],[220,16]];
// Interpolate the turned timber with smooth tangents between the measured radii.
const gripProfile:number[][]=[];
for(let j=0;j<oak.length-1;j++){
  const [a,r]=oak[j],[b,R]=oak[j+1],prev=oak[Math.max(0,j-1)],next=oak[Math.min(oak.length-1,j+2)];
  const m=(R-prev[1])/(b-prev[0]),n=(next[1]-r)/(next[0]-a);
  for(let k=0;k<4;k++){
    const u=k/4,v=1-u;
    gripProfile.push([a+(b-a)*u,v*v*((1+2*u)*r+u*(b-a)*m)+u*u*((3-2*u)*R-v*(b-a)*n)]);
  }
}
gripProfile.push(oak[oak.length-1]);
const brass=[[0,0],[0,31],[2,33],[5,33],[7,30],[9,28],[12,29],[15,28],[18,24],[21,22],[26,21],[29,23],[32,23],[34,20],[36,17],[39,17],[40,20],[43,21],[45,20],[48,19],[50,20],[52,18],[52,0]];
const cap=[[210,0],[210,20],[212,23],[216,23],[218,21],[222,21],[224,23],[228,22],[231,17],[237,15],[238,0]];
function drawHandle(g: CanvasRenderingContext2D,width:number,degrees:number){
const angle=degrees*Math.PI/180,c=cos(angle),s=sin(angle),faces:{pts:number[][],z:number,color:string}[]=[];
  function point(x:number,y:number,z:number,move:boolean){
    const lever=y-48;
    const h=move?48+lever*c+z*s:y,depth=move?z*c-lever*s:z,k=740/(740-depth);
    return [width/2+x*k,300+(132-h)*k,depth];
  }
  function face(pts:number[][],nx:number,ny:number,nz:number,wood:boolean,grain=0){
    const len=Math.hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len;
    const key=Math.max(0,-.51*nx+.74*ny+.44*nz);
    const refl=Math.pow(Math.max(0,-.31*nx+.44*ny+.84*nz),wood?18:40);
    const window=Math.exp(-Math.pow((nx+.53)/.15,2))*Math.max(0,nz);
    const val=(wood?.39:.34)+.74*key+.35*Math.max(0,nx)*nz+grain;
    const base=wood?[151,85,45]:[205,158,84],shine=wood?32:155;
    const rgb=base.map((v,i)=>v*val+shine*(refl+.73*window)*(1-.09*i));
    faces.push({pts,z:pts.reduce((sum,p)=>sum+p[2],0)/4,color:'rgb('+rgb.join(',')+')'});
  }
  function lathe(profile:number[][],wood:boolean,move:boolean){
    for(let j=1;j<profile.length;j++){
      const [y,r]=profile[j-1],[Y,R]=profile[j],dy=Y-y,dr=R-r;
      for(let i=0;i<80;i++){
        const a=i*TAU/80,b=(i+1)*TAU/80,m=(a+b)/2,nz=cos(m)*dy,ny=-dr;
        const ring=(h:number,rad:number,u:number)=>point(rad*sin(u),h,rad*cos(u),move);
        const grain=wood?(.058*sin(41*m+.6*sin(y*.019+3*m))+.032*sin(65*m+y*.014)-.12*Math.exp(-Math.min(Math.abs(y-50),Math.abs(y-216))/8)):0;
        face([ring(y,r,a),ring(y,r,b),ring(Y,R,b),ring(Y,R,a)],dy*sin(m),move?ny*c+nz*s:ny,move?nz*c-ny*s:nz,wood,grain);
      }
    }
  }
  // The oak and ferrule rotate in the socket, with the shield on the same pivot.
  const shorten=(profile:number[][])=>profile.map(([y,r])=>[48+(y-48)*.70,r]);
  lathe(shorten(gripProfile),true,true);
  lathe([[32,11],[40,15],[48,17],[51,18],[54,18],[55,15],[55,0]],false,true);
  lathe(shorten(cap),false,true);
  lathe([[175,8],[184,10],[190,9],[209,9],[210,0]],false,true);
  lathe(brass,false,false);
  const shadow=g.createRadialGradient(0,0,0,0,0,1);
  shadow.addColorStop(0,'#211107ed');shadow.addColorStop(.75,'#26140899');shadow.addColorStop(1,'#28160d00');
  g.save();g.translate(width/2,432);g.scale(40,8);g.fillStyle=shadow;
  g.fillRect(-1,-1,2,2);g.restore();
  faces.sort((a,b)=>a.z-b.z);
  g.lineWidth=.65;g.lineJoin='round';
  for(const {pts,color} of faces){
    g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=g.strokeStyle=color;g.fill();g.stroke();
  }
}

export function PumpHandleCanvas({started,children}:{started:number|null,children:ReactNode}){
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const badgeRef=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
 const canvas=canvasRef.current!,badge=badgeRef.current!;
 let frame=0;
 function paint(){
 const progress=started===null?0:Math.min(1,(performance.now()-started)/PULL_MS);
 const angle=42*smoothStep(progress);
 badge.style.transform='rotateX('+angle+'deg)';
 const surface2d=surface(canvas);
 if(surface2d) drawHandle(surface2d.g,surface2d.width,angle);
 if(started!==null && progress<1)frame=requestAnimationFrame(paint);
 }
 function resize(){cancelAnimationFrame(frame);paint()}
 const observer=new ResizeObserver(resize);observer.observe(canvas);paint();
 return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[started]);
 return <div className="ws-engine"><canvas aria-hidden="true" ref={canvasRef}/><div className="ws-pivot" ref={badgeRef}>{children}</div></div>
}
