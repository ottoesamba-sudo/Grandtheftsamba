// The fallback rasterizer has its own queue. One outstanding frame keeps
// slow software rendering from starving input or building a latency backlog.
importScripts('./engine.js?v=10','./software.js?v=10');
const meshes=new Map();
const targetCanvas={width:0,height:0,getContext(){
  return {
    createImageData:(w,h)=>new ImageData(w,h),
    putImageData:image=>{
      const copy=image.data.slice();
      postMessage({width:image.width,height:image.height,buffer:copy.buffer},[copy.buffer]);
    }
  };
}};
const workerRenderer=softwareRenderer(targetCanvas);
onmessage=({data})=>{
  const {w,h,c,time,light,geometry,area,actors}=data;
  for(let m of geometry)meshes.set(m.id,m);
  targetCanvas.width=w;targetCanvas.height=h;
  const list=actors.map(([id,x,y,z,a])=>[meshes.get(id),x,y,z,a]);
  workerRenderer.render(c,time,light,area.map(id=>meshes.get(id)),list,data.high);
};
