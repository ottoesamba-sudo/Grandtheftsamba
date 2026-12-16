// Fixed fleet. Every responder has a position even while off duty.
// A change of alert only reassigns routes, never vehicle coordinates.
const patrols=[],officers=[];
const flyers=[-308,-244].map((x,i)=>({x,z:-297,y:0,a:0,base:x,id:i,rotor:0,active:false}));
for(const [x,z,dx,dz] of [[160,0,80,80],[0,-80,80,80],[-240,0,80,80],[-480,-160,80,80],
  [80,160,80,80],[-80,160,80,80],[-320,80,80,80],[160,-240,80,80],[-160,-240,80,80]]){
  const route=[[x,z],[x+dx,z],[x+dx,z+dz],[x,z+dz]].map(v=>point(...v));
  patrols.push({x:x+2,z:z+41,route,roam:0,a:0,v:11,roll:0,active:false});
}
for(const [x,z] of [[-485,-208],[166,-215]]){
  const base=point(x,z);
  patrols.push({x,z,a:PI,v:0,roll:0,heavy:true,active:false,roam:0,route:[base]});
}
const thresholds=[0,1,5,12,25,46,78];
const severity=[0,1,5,12,7,10,16,2];
let wanted=0,heat=0,remaining=0,closeTime=0,nextSiren=0,lastMinor=-2;
function resetAlert(){
  wanted=heat=remaining=closeTime=0;lastMinor=-2;
  for(const o of patrols){o.active=false;o.goal=null;o.planAt=0}
  for(const f of flyers)f.active=false;
  for(const n of officers)if(n.phase!=='board'){n.phase='return';n.next=0}
}
function dispatch(){
  wanted=thresholds.reduce((level,value,i)=>heat>=value?i:level,0);
  const squad=patrols.filter(o=>!o.heavy).sort((a,b)=>dist(a,avatar)-dist(b,avatar));
  const count=[0,1,2,3,4,5,7][wanted];
  // Retain units already in pursuit. Additional units join from their beats.
  squad.sort((a,b)=>Number(b.active)-Number(a.active));
  const tracked=patrols.filter(o=>o.heavy).sort((a,b)=>
    Number(b.active)-Number(a.active)||dist(a,avatar)-dist(b,avatar));
  for(const o of patrols){
    const active=o.heavy?tracked.indexOf(o)<wanted-4:squad.indexOf(o)<count;
    if(active!==o.active){o.active=active;o.planAt=0;o.goal=null}
  }
  for(const f of flyers)f.active=wanted>=4+2*f.id;
}
function alertCity(event){
  if(duel||downUntil)return;
  if(event===1){
    if(playTime-lastMinor<.6)return;
    lastMinor=playTime;
  }
  heat=clamp(heat+(severity[event]||1),1,thresholds[6]);
  dispatch();remaining=14+4*wanted;
}
function drivePatrol(o,dt){
  if(o.officer){o.v=0;return}
  const gap=dist(o,avatar),heavy=o.heavy;
  if(!o.active&&!heavy&&dist(o,o.route[o.roam])<4.7){
    o.roam=(o.roam+1)%o.route.length;o.planAt=0;
  }
  if(!o.goal||playTime>=o.planAt||dist(o,o.goal)<1.9){
    const dest=o.active?nearestRoad(avatar):o.route[o.roam];
    // Commit to each intersection. Recomputing the halfway street on
    // every frame can send a slow-turning crawler back and forth.
    if(heavy){
      if(!o.goal||!o.routeEnd||dist(o.routeEnd,dest)>32||o.wait>1){
        o.waypoints=pathTo(o,dest).slice(2,-2);
        o.routeEnd=dest;
      }
      while(o.waypoints.length&&dist(o,o.waypoints[0])<2.1)o.waypoints.shift();
      o.goal=o.waypoints[0]||dest;
      o.planAt=playTime+.4;o.stop=dest;
    }else{
      const path=pathTo(o,dest);
      const center=path.slice(2).find(p=>dist(o,p)>4.4)||dest;
      const dx=center.x-o.x,dz=center.z-o.z;
      // Keep on the right, with a different lane for a returning patrol.
      const lane=2.32;
      const horizontal=abs(dx)>abs(dz);
      o.goal=dist(o,dest)<6?dest:horizontal?
        point(center.x,center.z+lane*Math.sign(dx)):point(center.x-lane*Math.sign(dz),center.z);
      o.planAt=playTime+(o.active?.26:1.55);
      o.stop=dest;
    }
  }
  const near=dist(o,o.goal),end=dist(o,o.stop);
  const a=atan2(o.goal.x-o.x,o.z-o.goal.z),bend=delta(o.a,a);
  if(near>.55)o.a+=clamp(bend,-dt*(heavy?3.7:4.7),dt*(heavy?3.7:4.7));
  const top=o.active?(heavy?39:32+4.5*wanted):(heavy?13:13.6);
  let speed=min(top,8+near*2.7)*clamp((1.37-abs(bend))*1.16,0,1);
  if(heavy)speed=min(speed,Math.sqrt(max(0,near)*55));
  if(o.active&&end<6)speed=min(speed,end*3.2);
  if(!o.active&&heavy&&end<.5)speed=0;
  if(avatar.y<2.6&&gap<(heavy?5:3.85))speed=0;
  o.v+=clamp(speed-o.v,-dt*49,dt*(heavy?15:o.active?20:7));
  let d=min(o.v*dt,near);
  if(abs(bend)>1.3||end<.35||avatar.y<2.6&&gap<(heavy?4.6:3.4))d=0;
  const x=o.x+sin(o.a)*d,z=o.z-cos(o.a)*d;
  let free=true;
  if(d>0){
    for(const other of patrols)if(o!==other){
      const dx=other.x-x,dz=other.z-z;
      if(abs(dx)>6||abs(dz)>6)continue;
      const front=dx*sin(o.a)-dz*cos(o.a),lateral=dx*cos(o.a)+dz*sin(o.a);
      if(front<=0||front>(heavy||other.heavy?5.36:4.77)||abs(lateral)>(heavy||other.heavy?2.77:2.22))continue;
      free=false;
      // Resolve a queue without moving a vehicle to another street.
      if((o.wait||0)>.42&&(!other.officer||!o.active||gap>25)){
        const sign=lateral>.05?-1:1;
        const u=o.x+cos(o.a)*sign*dt*4.1,w=o.z+sin(o.a)*sign*dt*4.1;
        if(onRoad({x:u,z:w})&&!blocked(u,w,1.44)&&hypot(avatar.x-u,avatar.z-w)>3.5){
          o.x=u;o.z=w;
        }
      }
      break;
    }
    if(free&&friend&&friend.y<2.4&&vehicleContact(x,z,1.67,friend))free=false;
    if(free&&(blocked(x,z,heavy?1.67:1.15)||!onLand({x,z})))free=false;
    if(free){o.x=x;o.z=z;o.roll=(o.roll+d)%900;o.wait=0}
    else{o.wait=(o.wait||0)+dt;o.v=0;o.planAt=0}
  }
  if(!free||!d)o.v=0;
  if(!o.active||heavy||avatar.y>2.5||atSea(avatar))return;
  // Pull up at the street nearest the player and let a uniformed officer out.
  if((!driving()||abs(avatar.v)<2.8)&&(gap<12||(end<5||o.wait>.65&&end<18)&&gap<54)&&
    (o.v<13||gap<6||end<2)){
    let sign=(avatar.x-o.x)*cos(o.a)+(avatar.z-o.z)*sin(o.a)>0?1:-1;
    const side=rotate(sign*1.58,-.32,o.a);
    o.v=0;
    o.officer={car:o,x:o.x+side[0],z:o.z+side[1],a:o.a,phase:'exit',at:playTime,
      next:0,sign,stride:0,anchor:point(o.x+side[0],o.z+side[1])};
    officers.push(o.officer);
  }
}

// Shared obstacle grid for pedestrian routes. Rebuild only short paths, and
// only after the destination moves. Open shop doors remain walkable.
const sideCells=129,cellCount=sideCells**2;
const hardMap=new Uint8Array(1060*640),visited=new Int32Array(cellCount),queue=new Int32Array(cellCount);
let mapped=false;
function mapObstacles(){
  for(const b of [...blocks,...barriers]){
    const x0=clamp(Math.ceil(b.x-b.w-.33)+600,0,1060),x1=clamp(floor(b.x+b.w+.33)+601,0,1060);
    for(let z=max(-320,Math.ceil(b.z-b.d-.33));z<=min(319,b.z+b.d+.33);z++){
      const row=(z+320)*1060;
      hardMap.fill(1,row+x0,row+x1);
    }
  }
  mapped=true;
}
function footRoute(n,t){
  if(!mapped)mapObstacles();
  const x0=round(n.x)-64,z0=round(n.z)-64,c=sideCells,start=64*c+64;
  let head=0,tail=1,best=start,bestDist=Infinity;
  visited.fill(-1);visited[start]=start;queue[0]=start;
  while(head<tail){
    const q=queue[head++],x=q%c+x0,z=floor(q/c)+z0;
    const d=(x-t.x)**2+(z-t.z)**2;
    if(d<bestDist){best=q;bestDist=d;if(d<.58)break}
    for(const k of [q-1,q+1,q-c,q+c]){
      if(visited[k]!==-1||k%c===0||k%c===128)continue;
      const X=k%c+x0,Z=floor(k/c)+z0;
      if(X< -526||X>306||abs(Z)>306||hardMap[(Z+320)*1060+X+600])continue;
      visited[k]=q;queue[tail++]=k;
    }
  }
  const path=[];
  while(best!==start){
    const u=point(best%c+x0,floor(best/c)+z0);
    if(path.length>1&&(path.at(-2).x===u.x||path.at(-2).z===u.z))path.pop();
    path.push(u);best=visited[best];
  }
  return path.reverse();
}
function officerStep(n,dt){
  const car=n.car,gap=dist(n,avatar);
  if(n.phase==='exit'){
    if(playTime-n.at<.55)return;
    n.phase='chase';
  }
  if(n.phase==='board'){
    if(playTime-n.at>.53){car.officer=null;car.planAt=0;officers.splice(officers.indexOf(n),1)}
    return;
  }
  const chase=car.active&&gap<54&&!atSea(avatar)&&avatar.y<2.6&&(!driving()||abs(avatar.v)<9||gap<8);
  const phase=chase?'chase':'return';
  if(n.phase!==phase){n.phase=phase;n.next=0}
  const goal=chase?avatar:n.anchor;
  if(!chase&&dist(n,goal)<.86){n.phase='board';n.at=playTime;return}
  if(!n.path||n.next<=playTime&&(!n.to||dist(goal,n.to)>1.1||!n.path.length)){
    n.path=footRoute(n,goal);n.next=playTime+.41;n.to=point(goal.x,goal.z);
  }
  while(n.path.length&&dist(n,n.path[0])<.29)n.path.shift();
  const target=n.path[0]||goal;
  const dx=target.x-n.x,dz=target.z-n.z;
  const d=hypot(dx,dz);if(d<.01)return;
  const angle=atan2(dx,-dz);n.a+=delta(n.a,angle)*min(1,dt*22);
  let step=min(d,dt*(chase?6.65+.37*wanted:6.7));
  if(chase&&gap<(driving()?2.45:1.04))step=0;
  let x=n.x+dx/d*step,z=n.z+dz/d*step;
  for(const other of officers)if(other!==n){
    const rx=x-other.x,rz=z-other.z,r=hypot(rx,rz);
    if(r>.001&&r<.6){x+=rx/r*dt*1.8;z+=rz/r*dt*1.8}
  }
  if(!blocked(x,z,.2)){n.x=x;n.z=z;n.stride+=step*1.86}
  else {n.next=0;n.path=[]}
}
function flyPatrol(f,dt){
  const phase=playTime*.36+PI*f.id,r=32+f.id*9;
  const x=f.active?avatar.x+cos(phase)*r:f.base;
  const z=f.active?avatar.z+sin(phase)*r:-297;
  const d=hypot(x-f.x,z-f.z),land=!f.active&&d<.2;
  if(land&&!f.y)return;
  // Sample the upcoming flight path, so a nearby roof doesn't stop
  // horizontal movement until the aircraft is actually approaching it.
  const dx=(x-f.x)/max(.001,d),dz=(z-f.z)/max(.001,d);
  let height=land?0:f.active?max(9+f.id*6,avatar.y+9):19,limit=0;
  if(!land)for(const b of blocks){
    if(abs(f.x-b.x)>b.w+42||abs(f.z-b.z)>b.d+42)continue;
    for(const l of [0,7,18,34]){
      if(abs(f.x+dx*min(d,l)-b.x)>b.w+5||abs(f.z+dz*min(d,l)-b.z)>b.d+5)continue;
      height=max(height,b.h+5);
      if(l<=7)limit=max(limit,b.h+3);
      break;
    }
  }
  f.y+=clamp(height-f.y,-dt*13,dt*22);
  if(!land&&f.y>=max(7,limit)){
    const a=f.active&&d<11?atan2(avatar.x-f.x,f.z-avatar.z):atan2(dx,-dz);
    f.a+=clamp(delta(f.a,a),-dt*3.8,dt*3.8);
    const step=min(d,dt*min(67,14+d*1.35));
    f.x+=dx*step;f.z+=dz*step;
  }
  f.rotor=(f.rotor+dt*31)%tau;
}
function patrolStep(dt){
  if(duel)return;
  let nearest=Infinity,contact=false;
  for(const o of patrols){
    drivePatrol(o,dt);
    if(o.active)nearest=min(nearest,dist(o,avatar));
  }
  for(let i=officers.length-1;i>=0;i--){
    const n=officers[i];officerStep(n,dt);
    if(n.phase!=='chase')continue;
    const gap=dist(n,avatar);nearest=min(nearest,gap);
    if(gap<(driving()?3.08:1.78)&&!blocked((n.x+avatar.x)/2,(n.z+avatar.z)/2,.12))contact=true;
  }
  for(const f of flyers)flyPatrol(f,dt);
  if(!wanted)return;
  if(playTime>nextSiren&&nearest<74){
    nextSiren=playTime+1.35;
    tone(552,.32,.022);tone(730,.35,.024,'sine',.28);
  }
  closeTime=contact&&abs(avatar.v)<3?closeTime+dt:0;
  if(closeTime>1.8){
    const fine=min(save.cash,50*wanted);
    if(fine)transact(-fine,'Böter');
    if(job?.route.heist)setJob(null);
    avatar.v=0;stowToy();resetAlert();persist();
    notify('Stoppad av polisen · −'+cost(fine));return;
  }
  remaining-=dt*(nearest<28?.18:1);
  if(remaining<=0){
    if(wanted===1){resetAlert();notify('Jakten är över')}
    else{heat=thresholds[wanted]-1;dispatch();remaining=7+2*wanted}
  }
}

const fleetMeshes=new Map();
function fleet(key,build){
  if(!fleetMeshes.has(key))fleetMeshes.set(key,build().upload(gl));
  return fleetMeshes.get(key);
}
function drawPursuit(list,c){
  const range=gl?230:152;
  for(const o of patrols){
    const d=dist(o,avatar);
    if(d>range||!inView(c,o.x,o.z,5,4))continue;
    const full=d<(gl?36:20);
    const mesh=o.heavy?fleet('track',armoredCrawler):fleet(full?'car':'farCar',()=>patrolCar(full));
    list.push([mesh,o.x,0,o.z,o.a,o.roll]);
    if(full&&!o.heavy){
      for(const s of [-1,1]){
        if(o.officer?.sign===s)continue;
        const [x,z]=rotate(s*.38,-.115,o.a);
        list.push([fleet('crew',seatedOfficer),o.x+x,0,o.z+z,o.a]);
      }
    }
    if(o.active){
      const flip=floor(playTime*6)%2?1:-1;
      const [x,z]=rotate(flip*.394,0,o.a),h=o.heavy?2.54:1.757;
      extras.oval(o.x+x,h,o.z+z,.36,.111,.24,flip===1?0x5cdcff:0xff345a,5,6);
      if(d<48){
        const [a,b]=rotate(flip*.39,-2.389,o.a);
        extras.oval(o.x+a,.411,o.z+b,.146,.066,.081,0x5cbaff,5,5);
      }
    }
  }
  for(const n of officers){
    if(dist(avatar,n)>105||!inView(c,n.x,n.z,3,3))continue;
    let x=n.x,z=n.z;
    if(n.phase==='exit'||n.phase==='board'){
      const car=n.car,t=clamp((playTime-n.at)/.53,0,1),open=sin(t*PI);
      const f=n.phase==='exit'?t:1-t;
      x=mix(car.x,n.x,f);z=mix(car.z,n.z,f);
      const p=rotate(n.sign*1.03,-.83,car.a),q=rotate(n.sign*(1.03+open*1.11),.49-open*.56,car.a);
      const corner=(v,h)=>[car.x+v[0],h,car.z+v[1]];
      extras.quad(corner(p,.2),corner(q,.2),corner(q,.92),corner(p,.92),0xe6edf4,4);
      extras.quad(corner(p,.92),corner(q,.92),corner(q,1.38),corner(p,1.21),0x1a344c,3);
    }
    const running=n.phase!=='chase'||dist(n,avatar)>1.16;
    const j=running?floor(n.stride*10/tau)%10:10;
    const mesh=fleet('officer'+j,()=>pose(getRig(7,false),j*tau/10,running?1:0,running?1:0));
    list.push([mesh,x,groundLevel(n),z,n.a]);
  }
  for(const f of flyers){
    if(dist(avatar,f)>320||!inView(c,f.x,f.z,10,f.y+6))continue;
    const h=f.y+1.714;
    list.push([fleet('air',coastHelicopter),f.x,h,f.z,f.a]);
    list.push([fleet('blades',rotor),f.x,h+1.95,f.z,f.rotor]);
    const local=(x,y,z)=>{
      const [u,v]=rotate(x,z,f.a);return [f.x+u,h+y,f.z+v];
    };
    for(let i=0;i<3;i++){
      const a=f.rotor*1.83+i*tau/3;
      const tip=r=>local(.235,1.37+r*cos(a),7.04+r*sin(a));
      extras.rod(tip(0),tip(.85),.068,.048,black,4);
      extras.rod(tip(.85),tip(.99),.048,.052,0xffdb52,4,5);
    }
    if(f.active){
      const side=floor(playTime*5)%2?1:-1;
      extras.oval(...local(side*1.16,.15,.86),.18,.15,.18,side>0?0x469fff:0xff314e,5,6);
    }
    if(f.y>4&&f.active&&dist(avatar,f)<66&&onLand(avatar)&&!insidePlace()){
      const x=avatar.x+cos(playTime*1.5+f.id)*2,z=avatar.z+sin(playTime*1.5)*2;
      const y=groundLevel({x,z})+.042;
      circle(extras,{x,z},y,3.72,.12,0xffefb2);
      circle(extras,{x,z},y,3.5,.04,0xfff6d5);
    }
  }
}
