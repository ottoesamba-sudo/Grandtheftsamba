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
const duelRoute={title:'Strandduellen',points:[[240,-80],[240,-160],[80,-160],[80,0],[240,0],[240,-80]].map(p=>point(...p))};
const tokens=[[252,-160],[187,-261],[-183,-184],[-138,106],[20,-54],[215,104],[-240,0],[0,240],[80,80],[283,58],[-80,-80],[160,240]].map(p=>point(...p));
const locations=[['Stranden',241,40],['Pariserhjulet',258,-160],['Fyren',180,-257],['Marinan',-80,242],['Solparken',40,-57],['Centrum',0,0],['Marknaden',-160,80]];
function district({x,z}){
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
  save.kits++;save.cash-=kitPrice;persist();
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
  if(duel||speed<12)return;
  const damage=clamp(round((speed-8)*1.25),6,45);
  save.hp=max(0,save.hp-damage);
  if(!save.hp){
    const s=nearestShop();
    save.hp=100;avatar.v=0;
    summon();
    Object.assign(avatar,{x:s.x+5,z:s.z,a:0});
    camYaw=0;hitDelay=2;
    if(job?.route.limit)setJob(job.i);
    notify('Tillbaka vid Vital · full hälsa',3500);
  }else notify('Krock  ·  −'+damage+' HP'+(save.kits?'  ·  Tryck på väskan':''));
  persist();
}

// The arcade game is local. Only floating bonus stars react to a pulse.
const stars=[];
for(const shop of shops)for(const d of [14,-14,-26])
  stars.push({x:shop.x+(d===-26?14:7),z:shop.z+d,until:0});
for(let i=-5;i<=5;i++)stars.push({x:254,z:36*i+12,until:0});
let flash=null;
function pulse(){
  if(!started||app||driving()||atSea(avatar)||photoMode||duel)return;
  if(flash&&playTime-flash.at<.28)return;
  const o=avatar,dx=sin(camYaw),dz=-cos(camYaw);
  const from=[o.x-dz*.32,o.y+1.23,o.z+dx*.32];
  const view=getView();
  let selected=null,best=1.5;
  for(const s of stars){
    if(s.until>playTime||dist(o,s)>28)continue;
    const [x,y,z]=project(view,[s.x,2.1,s.z]);
    const score=hypot(x,y);
    if(z<4||abs(x)>.94||abs(y)>.92||score>best)continue;
    selected=s;best=score;
  }
  const to=selected?[selected.x,2.1,selected.z]:[o.x+dx*8,o.y+1.55,o.z+dz*8];
  flash={from,to,at:playTime,bonus:!!selected};
  pulseSound();
  if(selected){
    selected.until=playTime+24;save.cash+=10;persist();
    tone(950,.16,.045,'sine',.11);tone(1350,.14,.03,'sine',.19);
    notify('Stjärnträff   +10 S',1050);
  }
}

const saveKey='samba.v1';
function readProgress(){
  try{return JSON.parse(localStorage.getItem(saveKey))||{}}catch{return {}}
}
const save=Object.assign({cash:100,hp:100,kits:0,done:[],owned:[0],model:0,colors:[0,1,2],found:[],best:{},sound:true,radio:0,graphics:0,steer:1,posts:[],likes:[],hour:16.5},readProgress());
save.hp=Number.isInteger(save.hp)?clamp(save.hp,1,100):100;
save.kits=Number.isInteger(save.kits)?clamp(save.kits,0,kitLimit):0;
let storageWarning=false;
function persist(){
  try{localStorage.setItem(saveKey,JSON.stringify(save))}
  catch{if(!storageWarning){storageWarning=true;notify('Kunde inte spara på enheten')}}
}
const avatar={x:242,z:42,a:0,v:0,model:save.model,color:save.colors[save.model],y:0,vy:0,step:0};
const parked=[],traffic=[],crowd=[];
let personal=null,started=false,paused=false,app='',photoMode=false,playTime=0;
let job=null,wp=null,camYaw=0,camPitch=0,lookTimeout=0,drift=0,hitDelay=0,zoom=1;
let duel=null,toastEnd=0;
const held=new Set(),stick={x:0,y:0};
const driving=()=>avatar.model>=0;
const onLand=p=>p.x>=-280&&p.x<=302&&abs(p.z)<=302;
const atSea=p=>!onLand(p);
const street=v=>clamp(round(v/80)*80,-240,240);
const onRoad=p=>min(abs(p.x-street(p.x)),abs(p.z-street(p.z)))<8&&max(abs(p.x),abs(p.z))<=248;
function nearestRoad(p){
  let x=clamp(p.x,-240,240),z=clamp(p.z,-240,240);
  return abs(x-street(x))<abs(z-street(z))?point(street(x),z):point(x,street(z));
}
function setupPopulation(){
  for(let i=0;i<32;i++){
    let z=-206+floor(i/7)*80;
    parked.push({x:i%7*80-240+6,z,a:0,model:i%3,color:(i+2)%8});
  }
  for(let i=0;i<39;i++){
    let horizontal=i%2,dir=i%4<2?1:-1,lane=(i%7-3)*80+(horizontal?dir:-dir)*2.22;
    let pos=random()*480-240;
    let car={x:horizontal?pos:lane,z:horizontal?lane:pos,a:horizontal?dir*PI/2:dir<0?0:PI,
      v:9+random()*5,model:i%5===1?1:i%7===1?2:0,color:i%8};
    if(dist(car,avatar)>24)traffic.push(car);
  }
  for(let i=0;i<75;i++){
    let dir=i%2===0?1:-1;
    crowd.push({x:i%4===0?254:(i%6-3)*80+10.2,z:random()*471-235,a:dir===1?PI:0,v:1.04+random(),style:i%6});
  }
}
function blocked(x,z,r){
  for(const a of blocks)if(abs(a.x-x)<a.w+r&&abs(a.z-z)<a.d+r)return true;
  for(const a of barriers)if(abs(a.x-x)<a.w+r&&abs(a.z-z)<a.d+r)return true;
  return false;
}
function nearVehicle(){
  let best=4.9,v=null;
  for(let o of parked){let d=dist(o,avatar);if(d<best){best=d;v=o}}
  return v;
}
function toggleCar(){
  if(duel)return notify('Slutför loppet först');
  const p=avatar;
  if(driving()){
    if(abs(p.v)>3)return notify('Stanna bilen för att gå ur');
    let exit;
    for(let i of [-1,1,0,2]){
      let [x,z]=rotate(i===0||i===2?0:i*1.77,i===0?3.1:i===2?-3.1:0,p.a);
      if(!blocked(p.x+x,p.z+z,.36)){exit=point(p.x+x,p.z+z);break}
    }
    if(!exit)return notify('Flytta bilen en bit');
    let car={x:p.x,z:p.z,a:p.a,model:p.model,color:p.color};
    if(p.loan==null)personal=car;
    else car.loan=p.loan;
    parked.push(car);Object.assign(p,exit,{model:-1,v:0,loan:null,y:0,vy:0});
    camYaw=p.a;notify('Till fots · blixten eller F för stjärnjakt');
  }else{
    let car=nearVehicle();
    if(!car)return notify('Gå närmare en parkerad bil');
    parked.splice(parked.indexOf(car),1);
    Object.assign(p,car,{loan:car===personal?null:true,v:0,y:0,vy:0});
    if(car===personal)personal=null;
    camYaw=p.a;notify(catalog[p.model].name);
  }
  drift=0;
}
function summon(model=save.model){
  if(duel)return;
  if(personal){parked.splice(parked.indexOf(personal),1);personal=null}
  if(avatar.loan){
    parked.push({x:avatar.x,z:avatar.z,a:avatar.a,model:avatar.model,color:avatar.color,loan:true});
  }
  let pos=nearestRoad(avatar);
  const a=pos.x===street(pos.x)?0:PI/2;
  if(a===0)pos.x+=2;else pos.z+=2;
  Object.assign(avatar,pos,{a,v:0,model,color:save.colors[model],y:0,vy:0,loan:null});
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
  if(!j)return wp?(shops.includes(wp)?'Butik · Vital':'Egen markering'):'Välj uppdrag i mobilen';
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
  if(j.route.limit&&!driving())return;
  j.stage++;tone(560,.12);
  if(j.stage<j.route.points.length)return;
  if(duel){finishRace(true);return}
  const i=j.i,r=j.route,first=!save.done.includes(i);
  if(first)save.done.push(i);
  if(r.limit)save.best[i]=min(save.best[i]||Infinity,j.elapsed);
  let cash=first?r.pay:round(r.pay*.5);save.cash+=cash;
  job=null;persist();tone(880,.31);
  notify((save.done.length===routes.length&&first?'Hela turnén klar! ':r.title+' klar! ')+'+'+cash+' S',4400);
  if(first&&i+1<routes.length&&!save.done.includes(i+1))setJob(i+1);
}
function startRace(host){
  wp=null;job=null;summon();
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
  if(!driving()&&avatar.y<=0&&onLand(avatar))avatar.vy=5.1;
}
function updateTraffic(dt){
  for(let c of traffic){
    let x=sin(c.a),z=-cos(c.a);
    let dx=avatar.x-c.x,dz=avatar.z-c.z,along=dx*x+dz*z;
    if(abs(dx*z-dz*x)<2.05&&along>0&&along<6)continue;
    c.x+=dt*c.v*x;c.z+=dt*c.v*z;
    if(abs(c.x)>247)c.x=-Math.sign(c.x)*246.9;
    if(abs(c.z)>247)c.z=-Math.sign(c.z)*246.9;
  }
  for(let c of crowd){
    c.z-=cos(c.a)*dt*c.v;
    if(abs(c.z)>239)c.a=c.z>0?0:PI;
  }
}
function step(dt){
  let p=avatar;
  playTime+=dt;
  save.hour=(save.hour+dt*.031)%24;
  let j=current();
  if(duel&&duel.count>0)duel.count-=dt;
  else if(j&&(j.stage>0||duel)){
    j.elapsed+=dt;
    if(j.route.limit&&j.elapsed>j.route.limit){setJob(j.i);notify('Tiden är ute · kör till första porten igen')}
  }
  updateTraffic(dt);
  const key=(a,b)=>held.has(a)||held.has(b)?1:0;
  let gas=clamp(key('w','arrowup')-key('s','arrowdown')-stick.y,-1,1);
  let turn=clamp(key('d','arrowright')-key('a','arrowleft')+stick.x,-1,1);
  const slide=key(' ','shift');
  if(app||photoMode||duel?.count>0){turn=0;gas=0}
  lookTimeout-=dt;hitDelay-=dt;
  let dx=0,dz=0;
  if(driving()){
    let car=catalog[p.model],speed=abs(p.v),road=onRoad(p),top=road?car.speed:p.model===1?29:17;
    let brake=gas*p.v<0;
    const kick=1+.38*max(0,1-speed/15);
    p.v+=gas*(brake?37:car.acc*kick)*dt;
    let friction=slide?21:gas?.78:6.25;
    p.v=Math.sign(p.v)*max(0,abs(p.v)-friction*dt);
    if(p.v>top)p.v=max(top,p.v-dt*21);
    p.v=max(-12,p.v);
    const yawRate=slide?2.67:2.06/(1+speed*.019);
    const steer=turn*save.steer*clamp(abs(p.v)/2.6,0,1)*Math.sign(p.v)*yawRate;
    p.steering=mix(p.steering||0,turn*.34,1-exp(-dt*22));
    p.braking=slide||brake?1:0;
    p.a+=steer*dt;
    drift=mix(drift,slide?steer*.195:turn*speed*.0008,1-exp(-dt*12));
    dx=sin(p.a-drift)*p.v*dt;dz=-cos(p.a-drift)*p.v*dt;
    if(lookTimeout<0)camYaw+=delta(camYaw,p.a-drift*.32)*(1-exp(-11.5*dt));
  }else{
    let mag=min(1,hypot(turn,gas)),running=slide||hypot(stick.x,stick.y)>.82;
    p.v=(onLand(p)?running?7.4:4.2:3.15)*mag;
    if(mag>.01){
      let dir=camYaw+atan2(turn,gas);
      p.a+=delta(p.a,dir)*(1-exp(-dt*29));dx=sin(dir)*p.v*dt;dz=-cos(dir)*p.v*dt;
      p.step+=dt*min(11.9,p.v*2.48);
    }
    p.vy-=dt*12;p.y=max(0,p.y+p.vy*dt);if(!p.y)p.vy=0;
  }
  if(lookTimeout<0)camPitch*=exp(-dt*4);
  let radius=driving()?1.4:.35;
  function can(x,z){return !blocked(x,z,radius)&&(driving()?onLand({x,z}):abs(x)<=377&&abs(z)<=377)}
  let old=point(p.x,p.z),hit=false;
  if(can(p.x+dx,p.z))p.x+=dx;else hit=abs(dx)>.01;
  if(can(p.x,p.z+dz))p.z+=dz;else hit=hit||abs(dz)>.01;
  if(driving()){
    for(let arr of [parked,traffic])for(let o of arr){
      if(abs(o.x-p.x)>5||abs(o.z-p.z)>5)continue;
      let x=p.x-o.x,z=p.z-o.z;
      if(abs(x*cos(o.a)+z*sin(o.a))<1.88&&abs(-x*sin(o.a)+z*cos(o.a))<3.82&&dist(o,p)<dist(o,old)){
        Object.assign(p,old);hit=true;break;
      }
    }
    if(hit){
      if(abs(p.v)>6&&hitDelay<=0){tone(73,.24);hitDelay=.85;impact(abs(p.v))}
      p.v*=-.16;drift=0;
    }
  }
  if(driving()&&!hit)p.roll=((p.roll||0)+p.v*dt)%900;
  tokens.forEach((v,i)=>{
    if(!save.found.includes(i)&&dist(v,p)<3.35){
      save.found.push(i);save.cash+=90;persist();tone(990,.26);
      notify('Solmärke '+save.found.length+' / '+tokens.length+'   +90 S');
    }
  });
  stepJob();
}

// Street routes for the minimap and mobile GPS.
function pathTo(a,b){
  if(!b)return [];
  let A=nearestRoad(a),B=nearestRoad(b),v=A.x===street(A.x),w=B.x===street(B.x);
  let path=[a,A];
  if(v!==w)path.push(v?point(A.x,B.z):point(B.x,A.z));
  else if(v&&A.x!==B.x){let z=street((A.z+B.z)*.5);path.push(point(A.x,z),point(B.x,z))}
  else if(!v&&A.z!==B.z){let x=street((A.x+B.x)*.5);path.push(point(x,A.z),point(x,B.z))}
  return [...path,B,b];
}
