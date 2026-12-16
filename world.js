// Fixed-step game simulation shared by desktop and touch controls.
const point=(x,z)=>({x,z});
const routes=[
  ['Strandbudet','Leverera en filmrulle till pariserhjulet.',230,0,[[242,-4],[242,-85],[242,-162]]],
  ['Sista färjan','Hämta en passagerare vid torget och kör till hamnen.',330,0,[[161,-160],[80,-80],[0,0],[0,240],[-80,240]]],
  ['Sjöbris','Slå tiden längs den södra kajen. Klockan startar vid första porten.',410,49,[[-80,240],[80,240],[240,240],[240,80],[160,80]]],
  ['Hälsning från fyren','Ta ett foto vid fyren med mobilens kamera.',300,0,[[160,-240],[181,-254]],'photo'],
  ['Genom parken','Parkera vid parken och nå utsiktsplatsen till fots.',370,0,[[80,-80],[40,-54],[21,-21]],'foot'],
  ['Västra slingan','Kör genom gamla stan och slå klockan.',570,65,[[0,0],[-160,0],[-160,80],[-240,80],[-240,-160],[0,-160]]],
  ['Festivalnatten','Kör utrustningen från marknaden till strandfesten.',480,0,[[0,-80],[-80,0],[-80,160],[80,160],[160,80],[240,80]]],
  ['Costa Grand Prix','Sista loppet går runt hela ön. Håll farten genom kurvorna.',950,109,[[240,0],[240,-240],[0,-240],[-240,-240],[-240,0],[-240,240],[0,240],[240,240],[240,0]]]
].map(([title,desc,pay,limit,points,mode])=>({title,desc,pay,limit,points:points.map(p=>point(...p)),mode}));
const tourCount=routes.length;
const heists=[
  ['Prisma',720,80,[[240,0],[160,0],[160,80],[-80,80],[-320,80],[-360,40]],'Hämta prismat och kör det till motorarenan.'],
  ['Nattglöd',980,92,[[-360,-160],[-400,-240],[-480,-240],[-480,80],[-400,160],[-240,240],[80,240]],'Kör nattens stjärna från Luar till marinan.'],
  ['Guldvågen',1450,106,[[-480,160],[-480,0],[-160,0],[-160,-160],[80,-160],[240,-160],[240,240]],'Hämta festivalguldet och nå festen i söder.']
].map(([title,pay,limit,points,desc],k)=>({title,pay,limit,points:points.map(p=>point(...p)),desc,heist:true,k}));
routes.push(...heists);
const tourDone=()=>save.done.filter(i=>i<tourCount).length;
const duelRoute={title:'Strandduellen',points:[[240,-80],[240,-160],[80,-160],[80,0],[240,0],[240,-80]].map(p=>point(...p))};
const tokens=[[252,-160],[187,-261],[-183,-184],[-138,106],[20,-54],[215,104],[-240,0],[0,240],[80,80],[283,58],[-80,-80],[160,240]].map(p=>point(...p));
const locations=[['Stranden',241,40],['Pariserhjulet',258,-160],['Fyren',180,-257],['Marinan',-80,242],['Solparken',40,-57],['Centrum',0,0],['Marknaden',-160,80]];
locations.push(['Motorarenan',-360,40],['Observatoriet',-360,-160],['Västhamnen',-480,160],['Västra kajen',-480,-80]);
function district({x,z}){
  if(z< -263&&x< -102)return 'Aeroporto';
  if(z>253&&x< -275||z>161&&x> -400&&x< -240)return 'Vila Mar';
  if(x< -395&&z< -70)return 'Bairro Alto';
  if(x<-249)return z>=80?'Porto Oeste':z< -80?'Mirante':'Nova Costa';
  return z<-246?'Farol':x>249?'Praia Azul':z>=200?'Marina':x>=199?'Costa do Sol':x<-117?'Vila Velha':z<-120?'Norte':'Centro';
}
// Vital kiosks stand along the west pavements. The map points to the counter.
const shops=[
  ['Costa do Sol',231,27],['Norte',71,-133],['Vila Velha',-169,-187],
  ['Centro',-89,53],['Marina',71,212]
].map(([name,x,z])=>({name,x,z}));
const kitPrice=25,kitLimit=5,kitHeal=50;
function nearestShop(){
  let best=shops[0],distance=dist(avatar,best);
  for(let i=1;i<shops.length;i++){
    let d=dist(avatar,shops[i]);
    if(d<distance){best=shops[i];distance=d}
  }
  return best;
}
const canShop=()=>!duel&&abs(avatar.v)<3&&dist(avatar,nearestShop())<=7;
function buyKit(){
  if(!canShop())return notify('Stanna vid butikens gröna plustecken');
  if(save.kits>=kitLimit)return notify('Väskan är full');
  if(save.cash<kitPrice)return notify('Du behöver '+cost(kitPrice-save.cash)+' till');
  save.kits++;transact(-kitPrice,'Vital · medkit');persist();
  tone(720,.1);tone(950,.14,.045,'sine',.08);
  notify('Medkit köpt  ·  −'+cost(kitPrice));
}
function heal(){
  if(save.hp>=100)return notify('Du har redan full hälsa');
  if(save.kits<=0)return notify('Köp medkits vid ett grönt plus på kartan');
  const hp=min(100-save.hp,kitHeal);
  save.hp+=hp;save.kits--;persist();
  tone(500,.13);tone(760,.17,.055,'sine',.09);
  notify('Medkit  ·  +'+hp+' HP');
}
function impact(speed){
  if(duel)return;
  dent(clamp(round(speed*.86),5,50));
  if(downUntil||speed<12)return;
  const damage=clamp(round((speed-8)*1.25),6,45);
  save.hp=max(0,save.hp-damage);
  redAt=playTime;
  if(!save.hp)return loseLife(false);
  notify('Krock  ·  −'+damage+' HP'+(save.kits?'  ·  Tryck på väskan':''));
  persist();
}

const saveKey='samba.v1';
function readProgress(){
  try{return JSON.parse(localStorage.getItem(saveKey))||{}}catch{return {}}
}
const save=Object.assign({cash:100,bank:0,tuning:{},gems:0,ledger:[],earned:0,spent:0,cycle:'auto',condition:[],hp:100,kits:0,done:[],owned:[0],model:0,colors:[0,1,2],found:[],best:{},sound:true,radio:0,graphics:0,steer:1,posts:[],likes:[],hour:16.5},readProgress());
if(save.model>5)save.model=0;
save.colors=catalog.map((_,i)=>save.colors[i]??[0,1,2,5,2,1,1,0][i]);
save.condition=catalog.map((_,i)=>clamp(save.condition?.[i]??100,0,100));
save.hp=Number.isInteger(save.hp)?clamp(save.hp,1,100):100;
save.kits=Number.isInteger(save.kits)?clamp(save.kits,0,kitLimit):0;
let localGuest=false,storageWarning=false;
function persist(){
  if(localGuest)return;
  try{localStorage.setItem(saveKey,JSON.stringify(save))}
  catch{if(!storageWarning){storageWarning=true;notify('Kunde inte spara på enheten')}}
}
const avatar={x:242,z:42,a:0,v:0,model:save.model,color:save.colors[save.model],integrity:save.condition[save.model],y:0,vy:0,step:0};
const parked=[],traffic=[],crowd=[];
let personal=null,started=false,paused=false,app='',photoMode=false,playTime=0;
let job=null,wp=null,camYaw=0,camPitch=0,lookTimeout=0,drift=0,hitDelay=0,zoom=1;
let duel=null,toastEnd=0;
const held=new Set(),stick={x:0,y:0};
const driving=()=>avatar.model>=0;
const onLand=p=>(p.x>=-526&&p.x<=306&&abs(p.z)<=306)||onPier(p);
const atSea=p=>!onLand(p);
const street=(v,minRoad=-240)=>clamp(round(v/80)*80,minRoad,240);
const avenue=x=>street(x,-480);
const onRoad=p=>min(abs(p.x-avenue(p.x)),abs(p.z-street(p.z)))<8&&p.x>=-488&&p.x<=248&&abs(p.z)<=248;
function nearestRoad(p){
  let x=clamp(p.x,-480,240),z=clamp(p.z,-240,240);
  return abs(x-avenue(x))<abs(z-street(z))?point(avenue(x),z):point(x,street(z));
}
function setupPopulation(){
  for(let i=0;i<32;i++){
    let z=-206+floor(i/7)*80;
    parked.push({x:i%7*80-240+6,z,a:0,model:i%3,color:(i+2)%8});
  }
  parked.push({x:-354,z:38,a:0,model:3,color:5},{x:-366,z:38,a:0,model:4,color:2});
  // Closed street circuits have no wrap point. Start each car on a free lane.
  for(let i=0;i<48;i++){
    const path=trafficCircuit(i),cruise=9+random()*5;
    const car={path,occupied:true,id:i,v:cruise,cruise,look:0,
      model:i%11===1?3:i%17===2?4:i%5===1?1:i%7===1?2:0,color:i%8};
    for(let n=0;n<path.length;n++){
      const index=(i*17+n)%path.length;
      const a=path[index],b=path[(index+1)%path.length];
      if(dist(a,b)<35)continue;
      const x=mix(a.x,b.x,.25+.5*random()),z=mix(a.z,b.z,.25+.5*random());
      if(dist({x,z},avatar)<25||[...traffic,...patrols,...parked].some(o=>hypot(x-o.x,z-o.z)<8))continue;
      Object.assign(car,{x,z,a:atan2(b.x-a.x,a.z-b.z),way:(index+1)%path.length});
      traffic.push(car);break;
    }
  }
  for(let i=0;i<96;i++){
    let dir=i%2===0?1:-1;
    crowd.push({x:i>=75?-480+(i%3)*80+10.2:i%4===0?254:(i%6-3)*80+10.2,z:random()*471-235,a:dir===1?PI:0,v:1.04+random(),style:i%6});
  }
}
function blocked(x,z,r){
  for(const a of blocks)if(abs(a.x-x)<a.w+r&&abs(a.z-z)<a.d+r)return true;
  for(const a of barriers)if(abs(a.x-x)<a.w+r&&abs(a.z-z)<a.d+r)return true;
  return false;
}
function nearVehicle(){
  let best=6.4,v=null;
  for(let o of parked){let d=dist(o,avatar);if(d<best){best=d;v=o}}
  if(v&&v.model>=3&&best<=6.1)return v;
  for(let o of traffic){
    if(o.hiddenByHost||o.gone>playTime)continue;
    let d=dist(o,avatar);if(d<best){best=d;v=o}
  }
  return v;
}
function toggleCar(chosen=null){
  if(duel)return notify('Slutför loppet först');
  const p=avatar;
  if(driving()){
    if(p.y>1)return notify('Landa först');
    if(abs(p.v)>3)return notify('Stanna bilen för att gå ur');
    let exit;
    for(let i of [-1,1,0,2]){
      const [w,d]=sizeOf(p.model);
      let [x,z]=rotate(i===0||i===2?0:i*(w+.76),i===0?d+.85:i===2?-d-.85:0,p.a);
      if(!blocked(p.x+x,p.z+z,.36)&&!walkingObstacle(p.x+x,p.z+z)&&!nearSolid(p.x+x,p.z+z,.36,p.x,p.z)){exit=point(p.x+x,p.z+z);break}
    }
    if(!exit)return notify('Flytta bilen en bit');
    idleTransport();Object.assign(p,exit,{model:-1,v:0,loan:null,y:0,vy:0});
    camYaw=p.a;notify('Till fots · använd E vid ett fordon');
  }else{
    let car=chosen||nearVehicle();
    if(!car)return notify('Gå närmare en bil');
    if(car.occupied)return takeCar(car);
    if(!parked.includes(car))return;
    parked.splice(parked.indexOf(car),1);
    Object.assign(p,car,{dents:car.dents||[],integrity:car.integrity??100,loan:car===personal?null:true,v:0,y:0,vy:0});
    if(car===personal)personal=null;
    camYaw=p.a;notify(catalog[p.model].name);
  }
  drift=0;
}
function summon(model=save.model){
  if(duel||waterRun)return;
  stowToy();
  if(personal){parked.splice(parked.indexOf(personal),1);personal=null}
  if(driving()&&avatar.loan&&avatar.y<1){
    parked.push({x:avatar.x,z:avatar.z,a:avatar.a,model:avatar.model,color:avatar.color,integrity:avatar.integrity,dents:avatar.dents,loan:true});
  }
  let pos=nearestRoad(avatar);
  const a=pos.x===avenue(pos.x)?0:PI/2;
  // Garage deliveries use a free curb, away from moving lanes and junctions.
  const vertical=a===0,base=vertical?pos.z:pos.x;
  search:for(let offset of [0,6,-6,12,-12,18,-18,25,-25,32,-32,41,-41,54,-54,66,-66]){
    const s=clamp(base+offset,vertical?-234:-474,234);
    if(abs(s-round(s/80)*80)<12)continue;
    for(const side of [1,-1]){
      const x=vertical?pos.x+side*6.25:s,z=vertical?s:pos.z+side*6.25;
      if(blocked(x,z,1.3)||[...parked,...traffic,...patrols,...(friend?[friend]:[])].some(o=>!(o.gone>playTime)&&hypot(x-o.x,z-o.z)<4.9))continue;
      pos=point(x,z);break search;
    }
  }
  Object.assign(avatar,pos,{a,v:0,model,dents:[],integrity:save.condition[model],color:save.colors[model],y:0,vy:0,loan:null});
  camYaw=a;camPitch=0;drift=0;lookTimeout=0;
}
function setJob(index){
  if(duel)return;
  if(index==null){job=null;return}
  job={i:index,stage:0,elapsed:0,route:routes[index]};wp=null;
}
const current=()=>duel||job;
const target=()=>current()?.route.points[current().stage]||wp;
function lastStep(){
  let j=current();
  return j&&j.stage===j.route.points.length-1;
}
function taskHint(){
  let j=current();
  if(duel&&duel.count>0)return 'Start om '+Math.ceil(duel.count);
  if(!j)return wp?(shops.includes(wp)?'Butik · Vital':venues.find(v=>v.entry===wp)?.name||'Egen markering'):'Välj uppdrag i mobilen';
  if(j.route.heist){
    if(j.stage)return groundCar()?'Kör till port '+j.stage+' / '+(j.route.points.length-1):'Kliv i en bil eller på en motorcykel';
    return waterRun?'Vattenkupp':insidePlace()===j.route.place?'Ta fram vattenpistolen':'Gå in i '+j.route.place.name;
  }
  if(j.route.mode==='foot'&&j.stage>0&&driving())return 'Gå ur bilen och fortsätt till fots';
  if(lastStep()&&j.route.mode==='photo'&&dist(avatar,target())<15)return 'Ta en bild med mobilens kamera';
  return 'Port '+(j.stage+1)+' / '+j.route.points.length;
}
function stepJob(photo=false){
  let j=current(),p=target();if(!p)return;
  let d=dist(p,avatar);
  if(!j){if(d<6){wp=null;notify(shops.includes(p)?'Stanna vid det gröna plustecknet':'Framme vid markeringen')}return}
  if(duel&&duel.count>0)return;
  if(lastStep()&&j.route.mode==='photo'){if(!photo||d>15)return}
  else if(d>(driving()?9.6:5.7))return;
  if(j.route.mode==='foot'&&j.stage>0&&driving())return;
  if(j.route.limit&&!groundCar())return;
  if(j.route.heist&&j.stage===0)return;
  j.stage++;tone(560,.12);
  if(j.stage<j.route.points.length)return;
  if(duel){finishRace(true);return}
  const i=j.i,r=j.route,first=!save.done.includes(i);
  if(first)save.done.push(i);
  if(r.limit)save.best[i]=min(save.best[i]||Infinity,j.elapsed);
  let cash=first?r.pay:round(r.pay*.5);transact(cash,r.title);
  job=null;persist();tone(880,.31);
  notify((tourDone()===tourCount&&!r.heist&&first?'Hela turnén klar! ':r.title+' klar! ')+'+'+cash+' S',4400);
  
}
function startRace(host){
  stowToy();wp=null;job=null;resetAlert();summon();
  Object.assign(avatar,{x:host?238:242,z:42,a:0,v:0});camYaw=0;
  duel={route:duelRoute,stage:0,elapsed:0,count:3.3};
  phone('');notify('Strandduellen · följ portarna');
}
function finishRace(won){
  if(!duel)return;
  if(won)network.send({t:'finish'});
  notify(won?'Du vann Strandduellen!':'Din vän kom först!',4200);
  duel=null;
}
function jump(){
  if(!downUntil&&!entry&&!driving()&&avatar.y<=0&&onLand(avatar))avatar.vy=5.1;
}
// Sample rounded corners inside the intersections. The two travel directions
// follow opposite sides of the street, including around the corner.
function trafficCircuit(i){
  const w=2+(i*7%5),h=2+(i*5%4),x=-480+80*((i*11+floor(i/6))%(10-w)),z=-240+80*((i*3+floor(i/4))%(7-h));
  const pad=i%2?2.45:-2.45,lo=x-pad,hi=x+80*w+pad,top=z-pad,end=z+80*h+pad;
  const path=[];
  for(const [a,b,u] of [[hi-6,top+6,-1],[hi-6,end-6,0],[lo+6,end-6,1],[lo+6,top+6,2]]){
    for(let j=0;j<=5;j++){
      const q=PI*(u+j/5)/2;path.push(point(a+6*cos(q),b+6*sin(q)));
    }
  }
  return i%2?path.reverse():path;
}
function roadClear(c){
  const fx=sin(c.a),fz=-cos(c.a);
  const ahead=(o,stop,wide)=>{
    const x=o.x-c.x,z=o.z-c.z,along=x*fx+z*fz;
    return along>0&&along<stop&&abs(x*fz-z*fx)<wide;
  };
  if(avatar.y<2.6&&(ahead(avatar,7,2.1)||!driving()&&dist(c,avatar)<4.75))return false;
  if(friend&&friend.y<2.6&&ahead(friend,7,2.1))return false;
  for(const o of patrols)if(ahead(o,7.3,2.12))return false;
  for(const o of parked)if(ahead(o,6.6,1.94))return false;
  for(const o of traffic){
    if(c===o||o.gone||o.hiddenByHost||!ahead(o,7.3,2.12))continue;
    const parallel=abs(delta(c.a,o.a))<.5;
    if(parallel||o.id<c.id)return false;
  }
  return true;
}
function updateTraffic(dt){
  for(const c of traffic){
    if(entry?.o===c||c.gone||c.hiddenByHost)continue;
    if(playTime>=c.look){
      c.look=playTime+.085;
      c.clear=roadClear(c);
    }
    const p=c.path[c.way],d=dist(c,p);
    const target=c.clear?(d<8?min(c.cruise,7.2):c.cruise):0;
    c.v+=clamp(target-c.v,-40*dt,6.7*dt);
    const t=d>.001?min(1,c.v*dt/d):1;
    if(d>.001)c.a+=delta(c.a,atan2(p.x-c.x,c.z-p.z))*min(1,dt*17);
    c.x=mix(c.x,p.x,t);c.z=mix(c.z,p.z,t);
    if(t===1)c.way=(c.way+1)%c.path.length;
  }
  for(let c of crowd){
    if(c.dead){
      if(playTime-c.at<45||dist(avatar,c)<70)continue;
      c.dead=false;c.z=avatar.z<0?230:-230;
    }
    if(slipping(c))continue;
    if(dialogue===c&&app==='talk')continue;
    c.z-=cos(c.a)*dt*c.v;
    if(abs(c.z)>239)c.a=c.z>0?0:PI;
  }
}
function step(dt,waterDt=dt){
  let p=avatar;
  playTime+=dt;
  if(downUntil){
    if(playTime>=downUntil)respawn();
    return;
  }
  if(entry){animateEntry(dt);return}
  if(save.cycle==='auto')save.hour=(save.hour+dt*.031)%24;
  let j=current();
  if(duel&&duel.count>0)duel.count-=dt;
  else if(j&&(j.stage>0||duel)){
    j.elapsed+=dt;
    if(j.route.limit&&j.elapsed>j.route.limit){
      if(j.route.heist){setJob(null);notify('Tiden är ute · välj en ny kupp i mobilen')}
      else{setJob(j.i);notify('Tiden är ute · kör till första porten igen')}
    }
  }
  updateTraffic(dt);
  const key=(a,b)=>held.has(a)||held.has(b)?1:0;
  let gas=clamp(key('w','arrowup')-key('s','arrowdown')-stick.y,-1,1);
  let turn=clamp(Number(held.has('d'))-Number(held.has('a'))+stick.x,-1,1);
  const rotateKey=Number(held.has('arrowright'))-Number(held.has('arrowleft'));
  if(rotateKey&&!app){camYaw+=rotateKey*dt*1.98*save.steer;lookTimeout=1.4}
  const slide=key(' ','shift');
  if(app||photoMode||duel?.count>0){turn=0;gas=0}
  lookTimeout-=dt;hitDelay-=dt;
  let dx=0,dz=0;
  if(driving()){
    let car=catalog[p.model],speed=abs(p.v),road=onRoad(p)||boat()||plane()||runway(p),top=road?car.speed:p.model===1?29:17;
    const upgrades=p.loan||duel?{}:(save.tuning[p.model]||{});
    if(boat())top=car.speed;
    const health=duel?1:clamp((p.integrity??100)/100,0,1);
    top*=.39+.61*health;
    const grip=car.grip*(upgrades.grip?1.13:1)*(road?1:p.model===1?.92:.78);
    let brake=gas*p.v<0;
    const kick=1+.38*max(0,1-speed/15);
    p.v+=gas*(brake?37*grip:car.acc*(upgrades.motor?1.22:1)*kick*(.48+.52*health)*(1-.24*speed/car.speed))*dt;
    if(health===0)p.v=0;
    let friction=slide?21:gas?.78:6.25;
    p.v=Math.sign(p.v)*max(0,abs(p.v)-friction*dt);
    if(p.v>top)p.v=max(top,p.v-dt*21);
    p.v=max(-12,min(car.speed,p.v));
    if(plane()){flightStep(dt,gas);if(downUntil)return}
    const yawRate=slide?2.67:2.06*grip/(1+speed*.019);
    const steer=turn*save.steer*clamp(abs(p.v)/2.6,0,1)*Math.sign(p.v)*yawRate;
    p.steering=mix(p.steering||0,turn*.34,1-exp(-dt*22));
    p.braking=slide||brake?1:0;
    p.a+=steer*dt;
    drift=mix(drift,slide?steer*.215:turn*speed*.0016/grip,1-exp(-dt*11*grip));
    dx=sin(p.a-drift)*p.v*dt;dz=-cos(p.a-drift)*p.v*dt;
    if(lookTimeout<0)camYaw+=delta(camYaw,p.a-drift*.32)*(1-exp(-11.5*dt));
  }else{
    const mag=min(1,hypot(turn,gas)),swim=atSea(p);
    if(stamina>27)exhausted=false;
    const running=!exhausted&&mag>.1&&(slide||hypot(stick.x,stick.y)>.82);
    stamina=clamp(stamina+(running?-14:10)*dt,0,100);
    if(!stamina)exhausted=true;
    p.v=(swim?running?4.7:2.8:running?7.4:4.2)*mag;
    if(mag>.1)danceUntil=0;
    if(mag>.01){
      let dir=camYaw+atan2(turn,gas);
      p.a+=delta(p.a,dir)*(1-exp(-dt*29));dx=sin(dir)*p.v*dt;dz=-cos(dir)*p.v*dt;
      p.step+=dt*min(11.9,p.v*2.48);
    }
    if(toyOut&&!waterRun)p.a=camYaw;
    p.vy-=dt*12;p.y=max(0,p.y+p.vy*dt);if(!p.y)p.vy=0;
  }
  if(lookTimeout<0)camPitch*=exp(-dt*4);
  moveBody(p,dx,dz,dt);
  if(downUntil)return;
  if(toyOut)tickWater(waterDt);
  tickSpray(dt);
  cityStep(dt);if(downUntil)return;
  tokens.forEach((v,i)=>{
    if(!save.found.includes(i)&&dist(v,p)<3.35){
      save.found.push(i);transact(90,'Solmärke');persist();tone(990,.26);
      notify('Solmärke '+save.found.length+' / '+tokens.length+'   +90 S');
    }
  });
  stepJob();
}

// Street routes for the minimap and mobile GPS.
function pathTo(a,b){
  if(!b)return [];
  let A=nearestRoad(a),B=nearestRoad(b),v=A.x===avenue(A.x),w=B.x===avenue(B.x);
  let path=[a,A];
  if(v!==w)path.push(v?point(A.x,B.z):point(B.x,A.z));
  else if(v&&A.x!==B.x){let z=street((A.z+B.z)*.5);path.push(point(A.x,z),point(B.x,z))}
  else if(!v&&A.z!==B.z){let x=avenue((A.x+B.x)*.5);path.push(point(x,A.z),point(x,B.z))}
  return [...path,B,b];
}
