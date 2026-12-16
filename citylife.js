// Local simulation of the streets. Remote players never receive a fine or
// lose currency, vehicles or health because of events on someone else's tab.
const ledgerLimit=18;
function transact(amount,label){
  if(!Number.isSafeInteger(amount)||!amount||save.cash+amount<0)return false;
  save.cash+=amount;
  save.ledger.unshift({amount,label,at:timeText()});
  save.ledger.length=min(save.ledger.length,ledgerLimit);
  if(amount>0)save.earned+=amount;else save.spent-=amount;
  return true;
}
const condition=()=>driving()?avatar.integrity:save.condition[save.model];
const repairFee=()=>Math.ceil((100-condition())*.85);
function repair(){
  if(duel||abs(avatar.v)>1)return notify('Stanna först');
  const bill=repairFee();
  if(!bill)return notify('Bilen är redan hel');
  const emergency=condition()<20&&save.cash<bill;
  if(!emergency&&!transact(-bill,'Verkstad'))return notify('Du behöver '+cost(bill-save.cash)+' till');
  const hp=emergency?35:100;
  if(driving()){avatar.integrity=hp;avatar.dents=[]}
  if(!driving()||!avatar.loan){
    save.condition[save.model]=hp;
    if(personal){personal.integrity=hp;personal.dents=[]}
  }
  persist();tone(860,.14);notify(emergency?'Gratis nödhjälp · bilen har 35 % skick':'Reparation klar');
}
let cleanDrive=0,damageAt=-5;
function dent(loss){
  if(!driving()||duel||playTime-damageAt<.33)return;
  damageAt=playTime;cleanDrive=0;
  avatar.integrity=max(0,(avatar.integrity??100)-loss);
  if(!avatar.loan)save.condition[avatar.model]=avatar.integrity;
  const dents=avatar.dents??=[];
  dents.push(collisionSide);if(dents.length>5)dents.shift();
  if(!avatar.integrity){loseLife(true);return}
  persist();
}

// Each affected object rotates as a rigid mesh. The rest of the block stays
// batched. Only swap the affected vertex ranges at impact and restoration.
function setStanding(o,standing){
  for(const {m,first,data} of o.ranges){
    const patch=standing?data:new Float32Array(data.length);
    if(gl){
      gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER,first*4,patch);
    }else{
      m.cpu.set(patch,first);m.dynamic=m.dirty=true;
    }
  }
}
function topple(o,heading){
  if(o.down||!groundCar()||avatar.model===5)return;
  o.down=true;o.angle=heading;o.at=playTime;o.phase=-1;
  falling.add(o);setStanding(o,false);
  collisionSide=delta(avatar.a,atan2(o.x-avatar.x,avatar.z-o.z));dent(o.type==='lamp'?8:12);
  avatar.v*=.71;tone(108,.17,.08,'triangle');
  alertCity(1);
}
function tiltObject(o){
  const progress=clamp((playTime-o.at)/.86,0,1);
  const phase=round(progress*26);
  if(o.phase===phase)return o.mesh;
  o.phase=phase;
  const mesh=o.mesh??=new Mesh();
  const a=o.ranges.at(-1).data,buf=mesh.skin??=new Float32Array(a.length);
  const vx=sin(o.angle),vz=-cos(o.angle),angle=(.44*progress+.56*progress**2)*1.532;
  const c=cos(angle),s=sin(angle);
  for(let i=0;i<a.length;i+=12){
    for(let k=0;k<=3;k+=3){
      const j=i+k,x=a[j]-(k?0:o.x),y=a[j+1],z=a[j+2]-(k?0:o.z);
      const along=vx*x+vz*z,shift=along*(c-1)+s*y;
      buf[j]=x+vx*shift;buf[j+1]=y*c-s*along;buf[j+2]=z+vz*shift;
    }
    for(let j=6;j<12;j++)buf[i+j]=a[i+j];
  }
  mesh.data=buf;return mesh.upload(gl,true);
}
function streetContacts(){
  const p=avatar;
  if(!groundCar()||duel||abs(p.v)<.8)return;
  const c=cos(p.a),s=sin(p.a),[width,length]=sizeOf(p.model);
  function touches(o,r){
    let x=o.x-p.x,z=o.z-p.z;
    return abs(c*x+s*z)<width+r&&abs(s*x-c*z)<length+r;
  }
  for(let ix=floor((p.x-3)/16);ix<=floor((p.x+3)/16);ix++)
    for(let iz=floor((p.z-3)/16);iz<=floor((p.z+3)/16);iz++){
      const group=scenery.get(ix*256+iz);if(!group)continue;
      for(const o of group)if(!downUntil&&!o.down&&touches(o,.17))topple(o,p.a+(p.v<0?PI:0));
    }
  for(const o of crowd){
    if(downUntil||o.dead||o.grace>playTime||abs(p.x-o.x)>4||abs(p.z-o.z)>4||!touches(o,.24))continue;
    if(abs(p.v)<9){
      o.x+=Math.sign(o.x-p.x||1)*1.6;o.grace=playTime+2;
    }else{
      o.dead=true;o.at=playTime;p.v*=.65;
      cleanDrive=0;alertCity(3);notify('En fotgängare omkom · polis på väg');
    }
  }
}
const drivers=[];
function takeCar(o){
  if(!o||o.gone>playTime||driving()||duel||dist(o,avatar)>5)return;
  o.gone=Infinity;avatar.dents=[];
  if(network.state==='live'&&!network.host)network.send({t:'ride',i:traffic.indexOf(o)});
  const side=rotate(-1.64,0,o.a);
  drivers.push({x:o.x+side[0],z:o.z+side[1],a:o.a-PI/2,at:playTime,style:1+o.color%6});
  Object.assign(avatar,{x:o.x,z:o.z,a:o.a,v:0,model:o.model,color:o.color,loan:true,
    integrity:100,y:0,vy:0,steering:0,braking:0});
  camYaw=o.a;lookTimeout=drift=0;
  alertCity(2);notify('Bil övertagen · '+catalog[o.model].name);
}

function cityStep(dt){
  streetContacts();if(downUntil)return;
  for(const o of falling)if(playTime-o.at>45&&dist(o,avatar)>56){
    o.down=false;setStanding(o,true);falling.delete(o);
  }
  for(let i=drivers.length-1;i>=0;i--){
    const o=drivers[i];
    if(slipping(o)){o.at+=dt;continue}
    if(playTime-o.at>5){drivers.splice(i,1);continue}
    const x=o.x+sin(o.a)*dt*2.7,z=o.z-cos(o.a)*dt*2.7;
    if(!blocked(x,z,.3)){o.x=x;o.z=z}
  }
  patrolStep(dt);
  if(driving()&&!duel&&onRoad(avatar)&&!wanted){
    cleanDrive+=abs(avatar.v)*dt;
    if(cleanDrive>=850){cleanDrive-=850;transact(45,'Skadefri körning');persist();notify('Skadefri körning · +45 S')}
  }
}
function drawCityLife(list,c){
  drawPursuit(list,c);
  for(let o of falling)if(dist(avatar,o)<114&&inView(c,o.x,o.z,14,16))
    list.push([tiltObject(o),o.x,.12,o.z,0]);
  for(let o of drivers)if(slipping(o))drawFall(o,list,o.style);else list.push([pedestrian(o.style,floor(playTime*9)%10),o.x,.1,o.z,o.a]);
  if(driving()&&avatar.integrity<55&&!downUntil){
    const [x,z]=rotate(.38,-1.69,avatar.a);
    for(let i=0;i<4;i++){
      const t=(playTime*1.14+i/4)%1,r=.082+.225*t;
      extras.oval(avatar.x+x+sin(playTime*4+i)*.09,.84+t*1.38,avatar.z+z+t*.35,r,r*.75,r,
        avatar.integrity<20?0x414655:0x9ca5ac,0,6);
    }
  }
}
