let stamina=100,exhausted=false,entry=null,downUntil=0,burst=null,redAt=-10,danceUntil=0;
let collisionSide=0;
const pool=p=>!driving()&&atSea(p);
const sizeOf=m=>m===7?[5.18,3.8]:m===6?[1.21,3.07]:m===5?[.34,1.08]:[1.02,2.24];
function vehicleContact(x,z,r,o){
  const [w,d]=o.heavy?[1.59,2.78]:sizeOf(o.model),c=cos(o.a),s=sin(o.a);
  const a=abs((x-o.x)*c+(z-o.z)*s),b=abs((z-o.z)*c-(x-o.x)*s);
  if(o.model===7)return (a<.92+r&&b<d+r)||(a<w+r&&b<.87+r);
  return max(0,a-w)**2+max(0,b-d)**2<r*r;
}
function nearSolid(x,z,r,wasX,wasZ,ignore=null){
  for(const group of [parked,traffic,patrols])for(const o of group){
    if(o===ignore||o.hiddenByHost||o.gone>playTime||abs(o.x-x)>9||abs(o.z-z)>9)continue;
    if(vehicleContact(x,z,r,o)&&((x-o.x)**2+(z-o.z)**2<(wasX-o.x)**2+(wasZ-o.z)**2))return true;
  }
  if(friend&&friend.model>=0&&abs(friend.y-avatar.y)<2.6&&vehicleContact(x,z,r,friend)&&
    (x-friend.x)**2+(z-friend.z)**2<(wasX-friend.x)**2+(wasZ-friend.z)**2)return true;
  return false;
}
function walkingObstacle(x,z,prevX=avatar.x,prevZ=avatar.z){
  for(let ix=floor((x-.65)/16);ix<=floor((x+.65)/16);ix++)for(let iz=floor((z-.65)/16);iz<=floor((z+.65)/16);iz++){
    const group=scenery.get(ix*256+iz);if(!group)continue;
    for(const o of group)if(!o.down&&(x-o.x)**2+(z-o.z)**2<.54**2&&(x-o.x)**2+(z-o.z)**2<(prevX-o.x)**2+(prevZ-o.z)**2)return true;
  }
  return false;
}
function moveBody(p,dx,dz,dt){
  const ride=driving(),flight=plane()&&p.y>3,swim=!ride&&atSea(p);
  const radius=!ride?.32:plane()?1.25:boat()?1.12:p.model===5?.39:1.04;
  const length=!ride?0:plane()?2.45:boat()?1.9:p.model===5?.63:1.19;
  const fx=sin(p.a)*length,fz=-cos(p.a)*length;
  function clear(x,z){
    if(x< -594||x>488||abs(z)>441)return false;
    if(flight){
      if(p.y<98&&blocks.some(b=>abs(x-b.x)<b.w+3&&abs(z-b.z)<b.d+3&&p.y<b.h+1))return false;
      return !friend||friend.model!==7||abs(friend.y-p.y)>3||hypot(friend.x-x,friend.z-z)>6;
    }
    if(ride){
      if(boat()){
        if(x<308&&x> -528&&abs(z)<308||onPier({x,z}))return false;
      }else if(!onLand({x,z}))return false;
    }
    for(let i=ride?-1:0;i<=(ride?1:0);i++){
      const X=x+i*fx,Z=z+i*fz;
      if(boat()&&((X<307.12&&X> -527.12&&abs(Z)<307.12)||
        (X>295.88&&X<321.12&&abs(Z-104)<3.92)))return false;
      if((!ride||p.model===5||plane())&&walkingObstacle(X,Z,p.x+i*fx,p.z+i*fz))return false;
      if(blocked(X,Z,radius)||nearSolid(X,Z,radius,p.x+i*fx,p.z+i*fz))return false;
    }
    if(plane())for(let s of [-1,1]){
      const X=x+cos(p.a)*s*4.9,Z=z+sin(p.a)*s*4.9;
      if(blocked(X,Z,.38)||nearSolid(X,Z,.38,X-dx,Z-dz))return false;
    }
    return true;
  }
  let hit=false;
  if(ride){
    if(clear(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
    else if(abs(p.v)>.2){
      hit=true;
      // Resolve the impact in body space. A straight collision is centred.
      const hx=abs(dx)>1e-6&&!clear(p.x+dx,p.z)?dx:0;
      const hz=abs(dz)>1e-6&&!clear(p.x,p.z+dz)?dz:0;
      collisionSide=hx||hz?delta(p.a,atan2(hx,-hz)):p.v<0?PI:0;
      if(abs(p.v)>6&&hitDelay<=0){
        tone(73,.24);hitDelay=.82;impact(abs(p.v));
      }
      p.v*=-.14;drift=0;
    }
    if(!hit)p.roll=((p.roll||0)+p.v*dt)%900;
  }else{
    if(dx&&clear(p.x+dx,p.z))p.x+=dx;
    if(dz&&clear(p.x,p.z+dz))p.z+=dz;
    if(swim)p.y=p.vy=0;
  }
}
function beginEntry(){
  if(downUntil||entry||app||duel||photoMode||!started)return;
  if(driving())return toggleCar();
  if(waterRun)return notify("Avbryt kuppen först");
  const o=nearVehicle();
  if(!o)return notify('Gå närmare ett fordon');
  if(o.integrity===0)return notify('Fordonet är förstört. Hämta ett i garaget.');
  stowToy();
  const left=(avatar.x-o.x)*cos(o.a)+(avatar.z-o.z)*sin(o.a)<0;
  const sign=left?-1:1,side=rotate(sign*(o.model===7?1.46:sizeOf(o.model)[0]+.36),0,o.a);
  entry={o,sign,x:avatar.x,z:avatar.z,t:0,dx:o.x+side[0],dz:o.z+side[1]};
  avatar.v=0;avatar.a=o.a;
}
function animateEntry(dt){
  const e=entry,p=avatar;
  e.t=min(1,e.t+dt*1.72);
  const t=min(1,e.t*1.54);
  p.x=mix(e.x,e.dx,t);p.z=mix(e.z,e.dz,t);
  p.y=.21*sin(e.t*PI);p.step+=dt*8;p.v=1.2;
  if(e.t>=1){
    const o=e.o;entry=null;p.v=p.y=0;
    toggleCar(o);
  }
}
function resetPosture(){
  jets.length=pools.length=0;stowToy();stamina=100;exhausted=false;entry=null;drift=0;camPitch=0;lookTimeout=0;cleanDrive=0;
}
function loseLife(explode){
  if(downUntil||duel)return;
  if(explode){
    burst={x:avatar.x,z:avatar.z,y:avatar.y,at:playTime};
    tone(58,.55,.13,'sawtooth');tone(38,.83,.15);
  }
  const penalty=min(50,save.cash);
  if(penalty)transact(-penalty,'Återstart');
  save.hp=0;resetAlert();setJob(null);wp=null;avatar.v=0;
  if(photoMode){photoMode=false;$('photo').hidden=true}
  phone('');resetPosture();downUntil=playTime+3.1;
  $('loss').textContent='−'+cost(penalty)+'   ·   Tillbaka vid Vital';
  $('down').hidden=false;$('hud').hidden=true;
  $('toast').hidden=true;persist();
}
function respawn(){
  const s=nearestShop();
  if(personal){parked.splice(parked.indexOf(personal),1);personal=null}
  save.hp=100;downUntil=0;burst=null;
  save.condition[save.model]=max(35,save.condition[save.model]);
  Object.assign(avatar,{x:s.x+5,z:s.z,a:0,y:0,vy:0,loan:null,v:0,model:save.model,
    color:save.colors[save.model],integrity:save.condition[save.model],dents:[]});
  camYaw=0;hitDelay=2;$('down').hidden=true;$('hud').hidden=false;persist();
}
function flightStep(dt,gas){
  const p=avatar;
  const height=clamp((p.v-21)*4,0,108);
  p.y+=clamp(height-p.y,-dt*11,dt*15);
  if(p.y<3&&atSea(p))loseLife(true);
}
function idleTransport(){
  // Put the current vehicle down without treating a temporary ride as owned.
  if(!driving())return;
  const p=avatar,o={x:p.x,z:p.z,a:p.a,color:p.color,model:p.model,integrity:p.integrity,dents:p.dents};
  parked.push(o);
  if(!p.loan)personal=o;
  p.model=-1;p.loan=null;
}
function travel(i){
  if(duel||entry||downUntil||wanted||waterRun||avatar.y>1)return notify('Du kan inte resa just nu');
  const [name,X,Z]=landingSpots[i];
  idleTransport();resetPosture();
  let x=X,z=Z;
  // Do not reappear inside a car left at the arrival point.
  const occupied=(x,z)=>[parked,traffic,patrols,friend?.model>=0?[friend]:[]].some(group=>
    group.some(o=>!(o.hiddenByHost||o.gone>playTime)&&vehicleContact(x,z,.35,o)));
  if(occupied(x,z)||walkingObstacle(x,z,Infinity,Infinity)){
    outer:for(let r=1;r<=7;r++)for(let n=0;n<12;n++){
      const a=n*PI/6,u=X+r*cos(a),v=Z+r*sin(a);
      if(!blocked(u,v,.34)&&!occupied(u,v)&&onLand({x:u,z:v})&&!walkingObstacle(u,v,Infinity,Infinity)){
        x=u;z=v;break outer;
      }
    }
  }
  Object.assign(avatar,{x,z,y:0,vy:0,a:landingSpots[i][3]??(i>=8||Z===265?PI:0),v:0});
  camYaw=avatar.a;phone('');notify(name);
}
function replenishRides(){
  const spawns=[[-354,38,3,5],[-366,38,4,2],[249,31,5,0],[252,56,5,1],[322,99,6,1],[324,118,6,2],[-417,-281,7,0],[-192,-265,7,6]];
  for(let [x,z,model,color] of spawns){
    if(started&&hypot(avatar.x-x,avatar.z-z)<125)continue;
    if(parked.some(o=>o.model===model&&hypot(o.x-x,o.z-z)<4)||avatar.model===model&&dist(avatar,{x,z})<4)continue;
    if(parked.some(o=>vehicleContact(x,z,1.1,o)))continue;
    const same=parked.filter(o=>o.model===model);
    if(same.length>=5){
      const spare=same.find(o=>o!==personal&&dist(avatar,o)>36&&!spawns.some(([X,Z,k])=>k===model&&hypot(o.x-X,o.z-Z)<10));
      if(!spare)continue;
      parked.splice(parked.indexOf(spare),1);
    }
    parked.push({x,z,model,color,a:model===7?PI/2:0,integrity:100});
  }
}
const warmAnimals=[];
function animal(s){
  if(warmAnimals[s])return warmAnimals[s];
  const b=new Mesh(),fur=s===2?0x9c5e33:0xffe6bd;
  if(s<2){
    b.oval(0,0,0,.097,.083,.32,0xfaeee3,0,7);
    for(let d of [-1,1])b.tri([0,.045,-.1],[d*.91,s?.32:-.24,.15],[0,.05,.22],0xe8ecf1);
    b.rod([0,0,-.28],[0,-.01,-.4],.045,.009,0xffbb33,5);
  }else{
    b.oval(0,.44,0,.175,.21,.391,fur,0,8);
    b.oval(0,.66,-.346,.165,.172,.182,fur,0,8);
    b.oval(0,.627,-.49,.114,.083,.106,black,0,6);
    b.rod([0,.53,.29],[0,.76,.53],.057,.029,fur,5);
    for(let d of [-1,1]){
      b.oval(d*.157,.66,-.32,.066,.148,.085,black,0,6);
      for(let j of [-1,1])b.rod([d*.104,.4,j*.217],[d*.104,.017,j*.27+d*(s===2?.095:-.095)],.063,.043,fur,6);
    }
  }
  return warmAnimals[s]=b.upload(gl);
}
function drawWildlife(list){
  for(let i=0;i<16;i++){
    const t=playTime*.33+i*7,x=276+36*sin(t),z=-222+i*29+19*cos(t);
    if(hypot(avatar.x-x,avatar.z-z)<86)list.push([animal(floor(t*12)&1),x,6+i%4+sin(t*3),z,atan2(36*cos(t),19*sin(t))]);
  }
  for(const [x,z] of [[253,37],[40,-40],[-120,120],[-304,262],[200,120]]){
    const t=playTime*.37+x;
    if(dist(avatar,{x,z})<58)list.push([animal(2+(floor(t*19)&1)),x+cos(t)*2,.1,z+sin(t)*6,atan2(-sin(t)*2,-cos(t)*6)]);
  }
}
function effects(){
  const t=burst?playTime-burst.at:3;
  if(t<1.6){
    for(let i=0;i<18;i++){
      const v=t*(2+i%4),k=i*2.39,r=(1-t/1.6)*(.58+i%4*.24);
      extras.oval(burst.x+cos(k)*v,burst.y+.87+t*(2+i%4),burst.z+sin(k)*v,r,r*1.24,r,t<.48?i%2?0xffad25:0xff5523:0x454451,t<.48?5:0,6);
    }
  }
  if(boat()&&abs(avatar.v)>2){
    const speed=min(1,abs(avatar.v)/22),dir=Math.sign(avatar.v);
    for(const s of [-1,1]){
      const foam=(i,w)=>{
        const t=i/12;
        const [x,z]=rotate(s*(1.04+t*(1+speed*2)+w)+avatar.steering*t*t*4,
          dir*(.72+t*(4+6*speed)),avatar.a);
        return [avatar.x+x,-.456+.018*sin(playTime*8+i),avatar.z+z];
      };
      for(let i=0;i<12;i++){
        const w=(.28+.28*speed)*(1-i/12);
        extras.quad(foam(i,0),foam(i,w),foam(i+1,w*.86),foam(i+1,0),i%3?0xb4f6ed:0xf8ffff,5);
        const t=(i/12+playTime*1.6)%1,p=foam(t*6,.18*sin(i*3));
        p[1]+=t*(1-t)*speed*1.64;
        extras.oval(...p,.065,.044,.094,0xdfffff,5,4);
      }
    }
  }
}
