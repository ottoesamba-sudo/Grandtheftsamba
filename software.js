// CPU fallback for devices without WebGL 2. Draw the same geometry into a
// smaller color/depth buffer. Horizontal ground is raycast one row at a time.
function softwareRenderer(canvas){
  const screen=canvas.getContext('2d',{alpha:false});
  let image,pixels,depth,W,H,view,day,staticPixels,staticDepth,cacheKey;
  const sun=norm([.565,.295,-.86]);
  const rgb=(r,g,b)=>0xff000000|(min(255,b|0)<<16)|(min(255,g|0)<<8)|min(255,r|0);
  function ground(t){
    const c=view,f=c.f,u=c.u,r=c.r,e=c.eye,sx=2/W/c.x;
    const rx=r[0]*sx,rz=r[2]*sx;
    let sunX=dot(sun,r),sunY=dot(sun,u),sunZ=dot(sun,f);
    for(let y=0,i=0;y<H;y++){
      const vh=(1-2*(y+.5)/H)/c.y,vx=f[0]+u[0]*vh-r[0]/c.x,vz=f[2]+u[2]*vh-r[2]/c.x;
      let vy=f[1]+u[1]*vh;
      const d=-e[1]/vy;
      if(vy>-.0002||d>820){
        const h=min(1,sqrt(max(0,vy)*1.48)),q=1+vh*vh;
        const R=mix(65+185*day,8+38*day,h),G=mix(43+158*day,18+106*day,h),B=mix(78+90*day,38+160*day,h);
        let dp=sunZ+sunY*vh;
        for(let x=0,l=-1/c.x;x<W;x++,l+=sx,i++){
          let s=dp+sunX*l,a=s>0?s*s/(q+l*l):0;
          const a2=a*a,a4=a2*a2,a8=a4*a4;
          let m=a>.9986?246:day*(92*a4+98*a8*a8*a4*a2);
          pixels[i]=rgb(R+m,G+m*.64,B+m*.28);
        }
        continue;
      }
      const inv=1/d,landDepth=inv*e[1]/(e[1]+.1),seaDepth=inv*e[1]/(e[1]+.55),fog=1-exp(-.0038*d),light=(1-fog)*(.27+.73*day);
      const R=(65+185*day)*fog,G=(43+158*day)*fog,B=(78+90*day)*fog;
      let X=e[0]+vx*d,Z=e[2]+vz*d;
      const glint=day*max(0,-vz)*max(0,vx+.28)*19;
      for(let x=0;x<W;x++,i++,X+=rx*d,Z+=rz*d){
        const ax=abs(X),az=abs(Z);
        let red,green,blue;
        let groundDepth=inv;
        if(X>=-489&&X<=249&&az<=249){
          let a=abs(X-80*round(X/80)),b=abs(Z-80*round(Z/80));
          if(a>b){let swap=a;a=b;b=swap}
          let grit=((Math.imul(i^(X*131|0)^(Z*173|0),2654435761)>>>28)-7)*.81;
          const patch=((Math.imul((X*2|0)^(Z*4|0),878117)>>>24)&15)*.36;
          let shine=max(0,(246-ax)/44);
          shine=glint*(1-min(1,shine));
          red=49+grit+shine+patch;green=54+grit+shine*.78+patch;blue=67+grit+shine*.44+patch;
          if(b>8.6){
            if(abs(a-.18)<.086){red=249;green=182;blue=69}
            if(abs(a-7.35)<.1||abs(a-3.78)<.08&&b%6<3||b>9&&b<11.6&&a%1.3<.66){red=227;green=221;blue=216}
          }
        }else if(X>=-526&&X<=306&&az<=306){
          const wet=max(0,X-296,-516-X,az-296)*.1;
          red=235-62*wet;green=204-43*wet;blue=153-23*wet;
          groundDepth=wet?inv*e[1]/(e[1]+.1+wet*.427):landDepth;
        }else{
          groundDepth=seaDepth;
          let wave=(floor((X+Z)*5+t*2)*37+floor(Z*8-t)*89)&31;
          red=27+wave;green=159+wave;blue=169+wave;
        }
        depth[i]=groundDepth;
        pixels[i]=rgb(red*light+R,green*light+G,blue*light+B);
      }
    }
  }
  // Rasterize near-clipped triangles with reciprocal depth and pixel centres.
  function triangle(a,b,c,color,glass){
    const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];
    let x0=max(0,Math.ceil(min(ax,bx,cx)-.5)),x1=min(W-1,floor(max(ax,bx,cx)-.5));
    let y0=max(0,Math.ceil(min(ay,by,cy)-.5)),y1=min(H-1,floor(max(ay,by,cy)-.5));
    if(x1<x0||y1<y0)return;
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(abs(det)<.24)return;
    const ux=(by-cy)/det,uy=(cx-bx)/det,vx=(cy-ay)/det,vy=(ax-cx)/det;
    const dz1=a[2]-c[2],dz2=b[2]-c[2],z=c[2];
    let u0=(x0+.5-cx)*ux+(y0+.5-cy)*uy,v0=(x0+.5-cx)*vx+(y0+.5-cy)*vy;
    for(let y=y0;y<=y1;y++,u0+=uy,v0+=vy){
      let u=u0,v=v0,k=y*W+x0;
      const h=glass?view.f[1]+view.u[1]*(1-2*(y+.5)/H)/view.y:0;
      for(let x=x0;x<=x1;x++,u+=ux,v+=vx,k++){
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        let iz=z+u*dz1+v*dz2;
        if(iz<=depth[k])continue;
        depth[k]=iz;
        if(glass){
          const Y=(view.eye[1]+h/iz)*.328;
          pixels[k]=Y-floor(Y)<.104?0xff64605a:color;
        }else pixels[k]=color;
      }
    }
  }
  const near=.18;
  function toScreen(v){
    let iz=1/v[2];return [(1+v[0]*iz*view.x)*W*.5,(1-v[1]*iz*view.y)*H*.5,iz];
  }
  function clip(a,b,c,color,glass){
    let vs=[a,b,c],out=[];
    for(let i=0;i<3;i++){
      let m=vs[i],n=vs[(i+1)%3];
      if(m[2]>=near)out.push(toScreen(m));
      if((m[2]<near)!==(n[2]<near)){
        let k=(near-m[2])/(n[2]-m[2]);out.push(toScreen([mix(m[0],n[0],k),mix(m[1],n[1],k),near]));
      }
    }
    for(let j=2;j<out.length;j++)triangle(out[0],out[j-1],out[j],color,glass);
  }
  function mesh(obj,x=0,y=0,z=0,a=0){
    let co=cos(a),si=sin(a),{eye,f,r,u}=view,arr=obj.cpu;
    let X=x-eye[0],Y=y-eye[1],Z=z-eye[2];
    // Hoist the actor transform out of the triangle loop.
    let rx=co*r[0]+si*r[2],rz=co*r[2]-si*r[0],rt=X*r[0]+Z*r[2];
    let ux=co*u[0]+si*u[2],uz=co*u[2]-si*u[0],ut=X*u[0]+Z*u[2]+Y*u[1];
    let fx=co*f[0]+si*f[2],fz=co*f[2]-si*f[0],ft=X*f[0]+Z*f[2]+Y*f[1];
    let sx=co*sun[0]+si*sun[2],sz=co*sun[2]-si*sun[0];
    const v1=[0,0,0],v2=[0,0,0],v3=[0,0,0];
    for(let j=0;j<arr.length;j+=36){
      let k=arr[j+9];if(k===1||k===6||k===7&&obj.far)continue;
      let x1=arr[j],y1=arr[j+1],z1=arr[j+2],x2=arr[j+12],y2=arr[j+13],z2=arr[j+14],x3=arr[j+24],y3=arr[j+25],z3=arr[j+26];
      let q1=x1*fx+y1*f[1]+z1*fz+ft,q2=x2*fx+y2*f[1]+z2*fz+ft,q3=x3*fx+y3*f[1]+z3*fz+ft;
      if(max(q1,q2,q3)<near)continue;
      let h1=x1*rx+z1*rz+rt,h2=x2*rx+z2*rz+rt,h3=x3*rx+z3*rz+rt;
      if(min(h1,h2,h3)*view.x>max(q1,q2,q3)||max(h1,h2,h3)*view.x< -max(q1,q2,q3))continue;
      let t1=x1*ux+y1*u[1]+z1*uz+ut,t2=x2*ux+y2*u[1]+z2*uz+ut,t3=x3*ux+y3*u[1]+z3*uz+ut;
      if(min(t1,t2,t3)*view.y>max(q1,q2,q3)||max(t1,t2,t3)*view.y< -max(q1,q2,q3))continue;
      let nx=arr[j+3],ny=arr[j+4],nz=arr[j+5];
      if(k===4||k===3||k===13||k===14){
        nx=(nx+arr[j+15]+arr[j+27])/3;ny=(ny+arr[j+16]+arr[j+28])/3;nz=(nz+arr[j+17]+arr[j+29])/3;
      }
      let side=nx*(co*X+si*Z+x1)+ny*(Y+y1)+nz*(co*Z-si*X+z1)>0?-1:1;
      let direct=max(0,(nx*sx+ny*sun[1]+nz*sz)*side);
      let ambient=.16+.44*day+.07*side*ny,lit=day*direct;
      let glow=k===5||k===9&&day<.5;
      let haze=obj.far&&obj.x===0&&obj.z===0?.73:min(.93,max(0,(q1+q2+q3)/1440));
      let shine=k===3||k===2?24*day:0;
      let red=255*arr[j+6]*(glow?1:ambient+lit*.75)+shine;
      let green=255*arr[j+7]*(glow?1:ambient+lit*.6+.04)+shine;
      let blue=255*arr[j+8]*(glow?1:ambient+lit*.38+.15)+shine;
      if(k===8){red=14;green=120;blue=135}
      if(k===4||k===3){
        const sheen=day*(11+max(0,side*ny)*42+max(0,side*ny-.4)*46);
        red+=sheen;green+=sheen*.9;blue+=sheen*.86;
      }
      if(k===16){
        haze=.56+.07*direct-.11*y1/152;
        red=32+direct*31;green=57+direct*53;blue=58+direct*36;
      }
      if(k===10){red=184*day+23;green=177*day+23;blue=151*day+43}
      let color=rgb(mix(red,65+185*day,haze),mix(green,43+158*day,haze),mix(blue,78+90*day,haze));
      if(min(q1,q2,q3)<near){clip([h1,t1,q1],[h2,t2,q2],[h3,t3,q3],color,k===2);continue}
      v1[0]=(1+h1*view.x/q1)*W*.5;v1[1]=(1-t1*view.y/q1)*H*.5;v1[2]=1/q1;
      v2[0]=(1+h2*view.x/q2)*W*.5;v2[1]=(1-t2*view.y/q2)*H*.5;v2[2]=1/q2;
      v3[0]=(1+h3*view.x/q3)*W*.5;v3[1]=(1-t3*view.y/q3)*H*.5;v3[2]=1/q3;
      triangle(v1,v2,v3,color,k===2);
    }
  }
  function render(c,t,sunlight,world,actors,high=true){
    view=c;day=sunlight;
    if(W!==canvas.width||H!==canvas.height){
      W=canvas.width;H=canvas.height;image=screen.createImageData(W,H);
      pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H);
      staticPixels=new Uint32Array(W*H);staticDepth=new Float32Array(W*H);cacheKey=null;
    }
    // Parked vehicles and open phones usually leave the camera unchanged.
    const key=[...c.eye,...c.f,c.x,c.y].map(v=>round(v*1500)).join(',')+':'+round(day*110)+':'+high;
    if(cacheKey!==key){
      depth.fill(0);ground(t);
      for(const o of pickWorld(c,world,high?201:166,high?91:72))mesh(o);
      staticPixels.set(pixels);staticDepth.set(depth);cacheKey=key;
    }else{pixels.set(staticPixels);depth.set(staticDepth)}
    for(let actor of actors)mesh(...actor);
    screen.putImageData(image,0,0);
  }
  return {gl:null,render};
}

// Keep GPU mode synchronous. On CPU-only devices the main thread handles
// input, simulation, audio and HUD while the worker draws the latest view.
function cpuPipeline(canvas){
  if(typeof Worker==='undefined'||typeof ImageData==='undefined')return softwareRenderer(canvas);
  let worker;
  try{worker=new Worker('./raster-worker.js?v=10')}catch{return softwareRenderer(canvas)}
  const ctx=canvas.getContext('2d',{alpha:false}),ids=new WeakMap();
  let next=1,busy=false,fallback=null;
  const gpu={gl:null,render,ms:0,waiting:()=>busy};
  let startTime=0;
  worker.onmessage=({data})=>{
    busy=false;
    const {width,height,buffer}=data;
    if(canvas.width===width&&canvas.height===height)ctx.putImageData(new ImageData(new Uint8ClampedArray(buffer),width,height),0,0);
    gpu.ms=performance.now()-startTime;
  };
  worker.onerror=e=>{
    e.preventDefault();worker.terminate();busy=false;
    fallback=softwareRenderer(canvas);
  };
  function render(c,time,light,world,actors,high){
    if(fallback)return fallback.render(c,time,light,world,actors,high);
    if(busy)return;
    const geometry=[];
    function register(obj){
      let id=ids.get(obj);
      if(!id||(obj.dynamic&&obj.dirty)){
        obj.dirty=false;
        if(!id){id=next++;ids.set(obj,id)}
        geometry.push({id,x:obj.x,z:obj.z,far:obj.far,cpu:obj.cpu});
      }
      return id;
    }
    const area=pickWorld(c,world,high?201:166,high?91:72).map(register),list=actors.map(([o,x,y,z,a])=>[register(o),x,y,z,a]);
    busy=true;startTime=performance.now();
    worker.postMessage({w:canvas.width,h:canvas.height,c,time,light,high,geometry,area,actors:list});
  }
  return gpu;
}
