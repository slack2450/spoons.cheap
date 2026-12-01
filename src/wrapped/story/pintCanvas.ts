export const POUR_MS=1650;
export const PULL_MS=550;
export function smoothStep(progress:number){
 const t=Math.min(1,Math.max(0,progress));return t*t*(3-2*t);
}
export function surface(canvas:HTMLCanvasElement){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 const ratio=Math.min(window.devicePixelRatio,2);
 const w=Math.round(width*ratio),h=Math.round(height*ratio);
 if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
 const g=canvas.getContext('2d');
 if(!g || !width || !height)return null;
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,width,height);
 return {g,width,height};
}
