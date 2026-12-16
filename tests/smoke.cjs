const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function instance(){
let nodes={},loop,seq=0,local={};
const gl=new Proxy({}, {get(o,name){
 if(name.toUpperCase()==name)return name;
 return (...args)=>{
   if(name.startsWith('create'))return ++seq;
   if(name==='getProgramParameter')return args[1]==='ACTIVE_UNIFORMS'?0:true;
   if(name==='getShaderParameter')return true;
   if(name==='checkFramebufferStatus')return 'FRAMEBUFFER_COMPLETE';
   if(name==='bufferData')assert(args[1].every(Number.isFinite));
   if(name==='uniformMatrix4fv')assert(args[2].every(Number.isFinite));
 }
}});
const ref=id=>nodes[id]??=( {id,value:'',dataset:{},style:{},firstElementChild:{style:{}},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},replaceChildren(){},getContext:()=>gl,toDataURL:()=>'data:image/jpeg;base64,aa',getBoundingClientRect:()=>({width:200,height:200,top:0,left:0})});
const ctx=vm.createContext({document:{getElementById:ref,querySelectorAll:()=>[],createElement:()=>ref('tmp'),body:ref('body'),addEventListener(){}},localStorage:{getItem:k=>local[k],setItem:(k,v)=>local[k]=v},navigator:{maxTouchPoints:3},devicePixelRatio:2,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:true}),crypto,atob,btoa,BroadcastChannel,console,performance,setTimeout,clearTimeout,addEventListener(){},requestAnimationFrame:f=>loop=f,assert});
ctx.window=ctx;
for(let file of ['engine.js','software.js','models.js','world.js','harbor.js','rides.js','citylife.js','pursuit.js','menu.js','online.js','ui.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
let doIt=code=>vm.runInContext(code,ctx);
doIt('start();frame(performance.now()+40)');return doIt
}
let a=instance(),b=instance();
a(`held.add('w');for(let i=0;i<130;i++)step(1/60);
assert(avatar.z<30);held.clear();avatar.v=0;
toggleCar();assert(!driving());jump();step(1/60);assert(avatar.y>0);toggleCar();assert(driving());
for(let k of Object.keys(apps)){phone(k);if(photoMode)shoot();phone('')}
phone('feed');$('caption').value='Hej';postNow();assert(save.posts.length===1);phone('');
for(let i=0;i<tourCount;i++){
 setJob(i);
 for(let [k,d] of routes[i].points.entries()){
   assert(!blocked(d.x,d.z,.35),'Blocked '+i+' '+k);
   Object.assign(avatar,d);if(i===4&&k===1)avatar.model=-1;if(i===5)avatar.model=0;
   stepJob(true);
 }
 assert(save.done.includes(i));
}
console.log(save.cash,save.done.length,'missions');assert.equal(save.done.length,8);
for(let pt of tokens)assert(!blocked(pt.x,pt.z,.1),'token '+JSON.stringify(pt));
summon();assert(driving());frame(performance.now()+250)`);
a('network.state="live";network.host=true');b('network.state="live"');
a('network').link={open:true,send:o=>b('network').receive(JSON.parse(JSON.stringify(o)))};
b('network').link={open:true,send:o=>a('network').receive(JSON.parse(JSON.stringify(o)))};
a('network.sendState()');b('network.sendState()');
b('assert(!!friend);phone("feed");$("caption").value="Onda!";postNow()');
a('assert.equal(roomPosts[0].text,"Onda!");network.requested=true;network.send({t:"race"})');
b('assert(network.incoming);network.requested=true;network.send({t:"accept"})');
a('assert(duel);duel.count=0;for(let p of duelRoute.points){Object.assign(avatar,p);stepJob()}');
b('assert(!duel)');console.log('Pass');

// A tap must take effect on the next physics step, including between draws.
a(`
  phone('');setJob(null);Object.assign(avatar,{x:242,z:42,v:0,a:0,model:0});
  camYaw=0;stick.x=stick.y=0;held.clear();
  const finger=(pointerId,clientX=100,clientY=100)=>({pointerId,clientX,clientY,preventDefault(){}});
  for(const name of ['joystick','gas','brake'])$(name).setPointerCapture=()=>{};
  $('gas').onpointerdown(finger(1));
  $('joystick').onpointerdown(finger(2,155));step(1/120);
  assert(avatar.v>0&&avatar.a>0&&camYaw>0);
  $('joystick').onpointercancel(finger(2));assert.equal(stick.x,0);assert(held.has('w'));
  $('gas').onpointerup(finger(1));assert(!held.has('w'));
  const turnAt=s=>{
    avatar.a=0;avatar.v=11;stick.x=.7;save.steer=s;step(1/120);return avatar.a;
  };
  assert(turnAt(1.23)>turnAt(1)&&turnAt(1)>turnAt(.78));
  save.steer=1;stick.x=0;avatar.v=15;
  $('brake').onpointerdown(finger(3));step(1/120);assert(avatar.v<14.75);
  $('brake').onpointerup(finger(3));
  assert.equal(held.size,0);
  for(let i=0;i<7;i++){
    const rig=getRig(i,i===0);
    for(let stride of [0,1]){
      const posed=pose(rig,1.3,stride,stride);
      assert(posed.data.every(Number.isFinite));
      let low=Infinity,top=-Infinity;
      for(let j=1;j<posed.data.length;j+=12){low=min(low,posed.data[j]);top=max(top,posed.data[j])}
      assert(low>=0&&low<.06&&top>1.45&&top<1.95);
    }
  }
  for(let model=0;model<catalog.length;model++)assert(automobile(model,0).data.every(Number.isFinite));
`);
assert(!/iframe|splitLink|split\.js/.test(fs.readFileSync('index.html','utf8')));
assert(!/iframe/.test(fs.readFileSync('duo.html','utf8')));
console.log('Touch, steering, single view and animation checks passed.');

// Vital shops, save migration, impact cooldown, respawn, performance.
b(`
  network.leave();phone('');setJob(null);
  assert.equal(100,save.hp);assert.equal(save.kits,0);
  assert.equal(shops.length,5);
  for(const s of shops){
    assert(!blocked(s.x,s.z,.35));
    Object.assign(avatar,{x:s.x+5,z:s.z,v:0,model:0});
    assert(canShop());assert.equal(nearestShop(),s);
    assert(vitalPage().includes('Köp medkit'));
    assert(!blocked(avatar.x,avatar.z,1.4));
  }
  save.cash=24;buyKit();assert.equal(save.kits,0);
  save.cash=200;for(let i=0;i<6;i++)buyKit();
  assert.equal(save.cash,75);assert.equal(save.kits,5);
  heal();assert.equal(save.kits,5);
  avatar.v=12;assert(!canShop());avatar.v=0;
  impact(9);assert.equal(save.hp,100);
  impact(35);assert.equal(save.hp,66);
  kitAction();assert.equal(save.hp,100);assert.equal(save.kits,4);
  save.hp=4;const wallet=save.cash;impact(18);assert.equal(save.hp,0);assert(downUntil);assert.equal(save.cash,wallet-50);for(let n=0;n<380;n++)step(1/120);assert.equal(save.hp,100);
  assert(canShop());assert.equal(readProgress().hp,100);
  assert.equal(readProgress().kits,4);
  save.hp=27;heal();assert.equal(save.hp,77);
  assert.equal(readProgress().kits,3);
  const oldCash=save.cash;
  Object.assign(avatar,{x:242,z:42,v:0,a:0,model:0});
  assert(!canShop());buyKit();assert.equal(save.cash,oldCash);
  toggleCar();assert(!driving());
  draw(playTime);hud(getView(),10000);
  assert.equal($('shop').hidden,true);
  phone('vital');assert($('inside').innerHTML.includes('GPS'));
  navigate(nearestShop());assert(shops.includes(wp));
  Object.assign(avatar,{x:235,z:27,v:0});stepJob();
  assert(!wp);hud(getView(),11000);
  assert.equal($('shop').hidden,false);
  $('shop').onclick();assert($('inside').innerHTML.includes('Köp medkit'));
  phone('');summon();
  // Drive directly into the front of the kiosk.
  hitDelay=0;Object.assign(avatar,{x:231.97,z:27,v:21,a:-PI/2});
  const hp=save.hp;step(1/120);assert(save.hp<hp);
  const after=save.hp;avatar.v=21;step(1/120);assert.equal(save.hp,after);
  camYaw=camPitch=0;save.steer=1;canvas.setPointerCapture=()=>{};
  canvas.onpointerdown({pointerId:6,clientX:0,clientY:0});
  canvas.onpointermove({pointerId:6,clientX:100,clientY:100});
  assert(abs(camYaw)<.45&&abs(camPitch)<.2);canvas.onlostpointercapture();
  resetQuality();const startScale=scale;
  for(let i=0;i<24;i++)resolution(.052);
  assert(scale<startScale&&!high);
  let c=getView(),visible=pickWorld(c,world,244,86);
  assert(visible.length<world.length);
  assert(vehicle(0,0,false).count<vehicle(0,0,true).count*.1);
  assert.equal(vehicle(1,4).count,vehicle(1,0).count);
`);
console.log('Shops, health, driving impacts, respawn, camera and level of detail passed.');
const play=instance();
play(`
  assert.equal(job,null);assert.equal(wp,null);
  assert.equal(catalog.length,8);
  const simulate=t=>{for(let k=0;k<round(t*120);k++)step(1/120)};
  for(let i=0;i<landingSpots.length;i++){
    const [label,x,z]=landingSpots[i];
    assert(!blocked(x,z,.3),label+' blocked');
  }
  for(const v of venues) {
    for(let i=v.entry.z;i<=v.z+1;i+=.3)assert(!blocked(v.x,i,.34),'Door blocked '+v.name);
  }
  for(let [x,z,i] of [[-414,-276,7],[318,103,6],[251,32,5],[-358,40,3]]){
    const id=landingSpots.findIndex(([,a,b])=>a===x&&b===z);
    travel(id);assert.equal(avatar.model,-1);
    let veh=nearVehicle();assert(veh,'No vehicle '+i);
    if(i===3)assert(veh.model===3||veh.model===4);else assert.equal(veh.model,i);
    beginEntry();assert(entry);simulate(.7);assert(driving());
    const from={...avatar};
    held.add('w');simulate(i===7?4:.93);held.clear();draw(playTime);
    assert(dist(avatar,from)>1.2,'No movement '+i);
    if(i===7)assert(avatar.y>5,'Takeoff');
    if(i===6)assert(atSea(avatar));
    avatar.v=0;avatar.y=0;toggleCar();
    resetAlert();
  }
  console.log('Vehicles, dock, runway and doors OK');
  // Freely selected timed capers and non-automatic progression.
  summon();avatar.model=0;
  for(let r of heists){
    setJob(routes.indexOf(r));
    Object.assign(avatar,r.points[0]);stepJob();assert.equal(job.stage,0);
    toggleCar();Object.assign(avatar,{x:r.place.x,z:r.place.z,model:-1});
    const old=save.cash;
    toggleWater();assert(waterRun);assert(toyOut);
    draw(playTime);simulate(9.9);assert.equal(job.stage,0);assert.equal(old,save.cash);
    simulate(.1);assert(!waterRun);assert.equal(old+payout(r.place),save.cash);
    assert.equal(job.stage,1);assert(wanted);summon();
    for(let t of r.points.slice(1)){
      assert(!blocked(t.x,t.z,1.3));Object.assign(avatar,t);stepJob();
    }
    assert.equal(job,null);resetAlert();
  }
  const bank=venues[0];
  travel(landingSpots.findIndex(([n])=>n===bank.name));
  held.add('w');simulate(1.95);held.clear();simulate(.05);
  assert.equal(insidePlace(),bank);interact();assert.equal(app,'venue');
  const before=save.cash;menuAction('deposit');assert.equal(save.cash,before-50);
  menuAction('withdraw');assert.equal(save.cash,before);menuAction('mini');
  assert(waterRun);assert.equal(app,'');simulate(1.25);
  Object.assign(avatar,bank.entry);simulate(.05);assert(!waterRun);assert.equal(save.cash,before);
  avatar.z=bank.z;toggleWater();simulate(9.99);assert.equal(save.cash,before);simulate(.02);
  assert.equal(save.cash,before+340);assert.equal(wanted,3);
  toggleWater();assert(!waterRun);resetAlert();
  phone('clock');menuAction('cycle','1',1);step(.1);assert.equal(save.hour,12);
  menuAction('cycle','2',2);step(.1);assert.equal(save.hour,22);
  phone('');travel(0);assert(!driving());
  for(const type of ['palm','lamp']){
    const o=[...scenery.values()].flat().find(p=>p.type===type);
    topple(o,0);assert(!o.down);
    avatar.model=5;topple(o,0);assert(!o.down);
    assert(walkingObstacle(o.x,o.z,o.x+1,o.z));
    avatar.model=0;avatar.integrity=100;topple(o,0);assert(o.down);
    assert(tiltObject(o).count>0);avatar.model=-1;
    playTime+=1;assert(tiltObject(o).count>0);
  }
  resetAlert();
  const t=traffic[0];Object.assign(avatar,{x:t.x,z:t.z+2.5,v:0,model:-1});
  takeCar(t);assert.equal(avatar.loan,true);assert(t.gone>playTime);assert(wanted);
  const prior=save.cash;avatar.integrity=1;damageAt=-10;dent(13);
  assert(burst&&downUntil);assert.equal(save.cash,prior-50);simulate(3.2);
  assert(!burst&&!downUntil);assert.equal(save.hp,100);
  const original=camYaw;held.add('arrowright');simulate(.2);held.clear();assert(camYaw>original);
  travel(0);camYaw=0;canvas.setPointerCapture=()=>{};
  canvas.onpointerdown({pointerId:6,clientX:0,clientY:0,pointerType:'touch'});
  canvas.onpointermove({pointerId:6,clientX:120,clientY:0});assert(camYaw>0);
  Object.assign(avatar,{x:310,z:-45,model:-1,a:0});
  assert(atSea(avatar));draw(playTime);
  held.add('shift');held.add('w');simulate(.8);assert(stamina<100);held.clear();draw(playTime);
  assert(nearSolid(323,118,1,326,118));
  friend={model:4,x:311,z:100,a:0,y:0};
  assert(nearSolid(312,100,.42,314,100));
  // The collision must stop movement, including a rotated friend's vehicle.
  Object.assign(avatar,{x:316,z:100,v:4,model:-1});
  friend.a=PI/2;
  for(let n=0;n<200;n++)moveBody(avatar,-.04,0,1/120);
  assert(avatar.x>313.4&&avatar.x<313.7);
  friend=null;
  save.cash=14;save.bank=100;loseLife(false);assert.equal(save.cash,0);assert.equal(save.bank,100);
  simulate(3.2);
  travel(landingSpots.findIndex(([s])=>s==='Oficina 77'));
  held.add('w');simulate(1.7);held.clear();interact();assert.equal(app,'venue');
  save.cash=500;
  for(const key of ['motor','grip','stripe'])menuAction('upgrade',key);
  assert.equal(save.cash,125);assert(readProgress().tuning[save.model].grip);
  phone('');summon();damageAt=-5;dent(11);assert(avatar.dents.length);
  assert(bodyFor(avatar,true).count>0);avatar.v=0;repair();assert.equal(avatar.integrity,100);
  assert.equal(avatar.dents.length,0);
  assert.throws(()=>decodeTicket('bad','A'));
  const description='v=0'+String.fromCharCode(10)+'m=application 9 test';
  assert.equal(decodeTicket('AZUL-A-'+btoa(description),'A').sdp,description);
  console.log('Clock, pursuits, entry, death, structures, swim, cash, heists and controls OK');
`);

// Real BroadcastChannel connection with a host and a separate guest context.
async function windowTest(){
  async function until(fn){
    const limit=performance.now()+2400;
    while(!fn()){
      assert(performance.now()<limit,'Local room timed out');
      await new Promise(resolve=>setTimeout(resolve,10));
    }
  }
  try{
    a("network.leave();phone('online');windowRoom()");
    const code=a('network.code');
    assert.match(code,/^L-[A-Z2-9]{6}$/);
    b("phone('online');network.connect('"+code+"')");
    await until(()=>a('!!friend')&&b('!!friend'));
    a("assert(network.host);assert.equal(network.state,'live');network.requested=true;network.send({t:'race'})");
    await until(()=>b("network.incoming"));
    b("assert(localGuest);network.requested=true;network.send({t:'accept'})");
    await until(()=>a('!!duel')&&b('!!duel'));
    b('network.leave()');
    await until(()=>a("network.state==='off'"));
    console.log('Two-window invitation, data exchange, race and leave passed.');
  }finally{a('network.leave()');b('network.leave()')}
}


// Full simulation with a persistent fleet, including all six alert levels.
play(`
  resetAlert();phone('');held.clear();
  assert(new Set(venues.map(v=>district(v))).size>=5);
  for(const v of venues){
    travel(landingSpots.findIndex(q=>q[0]===v.name));
    held.add('w');simulate(1.95);held.clear();simulate(.05);
    assert.equal(insidePlace(),v,'Entry '+v.name);
  }
  phone('map');
  const pin=venues[1].entry;
  $('bigMap').onclick({currentTarget:$('bigMap'),clientX:200*((pin.x+102)/918+.5),clientY:200*(pin.z/918+.5)});
  assert.equal(wp,pin);
  const coords=()=>JSON.stringify([...patrols,...flyers,...traffic].map(o=>[o.x,o.z,o.a]));
  const beforePolice=coords();
  for(let [kind,level] of [[1,1],[2,2],[3,3],[4,2],[5,2],[6,3]]){
    resetAlert();alertCity(kind);assert.equal(wanted,level);
    assert.equal(coords(),beforePolice);
  }
  resetAlert();
  for(let level of [3,4,5,5,6]){
    alertCity(6);assert.equal(wanted,level);
    assert.equal(flyers.filter(o=>o.active).length,level===6?2:level>=4?1:0);
    assert.equal(patrols.filter(o=>o.active&&o.heavy).length,max(0,level-4));
  }
  assert.equal(coords(),beforePolice);
  assert.equal(patrols.filter(o=>o.active&&!o.heavy).length,7);
  for(const item of [patrolCar(true),patrolCar(false),seatedOfficer(),armoredCrawler(),rotor(),coastHelicopter()])
    assert(item.data.every(Number.isFinite));
  const fleetObjects=[...patrols,...flyers,...traffic];
  let prev=fleetObjects.map(o=>point(o.x,o.z));
  const origin=flyers[0].x;
  for(let k=0;k<180;k++){
    step(1/120);
    fleetObjects.forEach((o,i)=>{
      assert(dist(prev[i],o)<.6,'Vehicle jumped');
      prev[i].x=o.x;prev[i].z=o.z;
    });
  }
  assert(flyers[0].y>5&&flyers[0].x!==origin);
  hud(getView(),100000);assert.equal($('heatStars').textContent,'★★★★★★');
  resetAlert();assert.equal(wanted,0);
  // Watch a full response on foot, from the curb into the shop.
  Object.assign(avatar,{x:bank.x,z:bank.z,model:-1,v:0});
  Object.assign(patrols[0],{x:bank.x,z:0,a:PI/2,v:0,officer:null});
  const baseline=save.cash;
  alertCity(6);
  let outside=false,inside=false;
  for(let k=0;k<1500&&wanted;k++){
    step(1/120);
    if(officers.some(n=>n.phase==='exit'))outside=true;
    if(officers.some(n=>insidePlace(n)===bank&&n.phase==='chase'))inside=true;
  }
  assert(outside&&inside,'Officer never passed through the door');
  assert.equal(wanted,0);assert.equal(save.cash,max(baseline-150,0));
  for(const car of traffic)for(const [i,p] of car.path.entries()){
    const next=car.path[(i+1)%car.path.length];
    assert(onRoad(p)&&onRoad(point((p.x+next.x)/2,(p.z+next.z)/2)));
  }
  // A slow frame only simulates 180 ms of motion but the timer still
  // represents 10 seconds of foreground play, with a single payout.
  const testShop=venues[2];testShop.until=0;
  Object.assign(avatar,{x:testShop.x,z:testShop.z,model:-1,v:0});
  const funds=save.cash;
  toggleWater();const clockStart=waterRun.stamp;
  for(let i=1;i<=19;i++){
    for(let k=0;k<21;k++)step(1/120,0);
    syncWaterClock(clockStart+500*i);
  }
  assert(waterRun);assert.equal(save.cash,funds);
  syncWaterClock(clockStart+9999);assert.equal(save.cash,funds);
  syncWaterClock(clockStart+10000);assert.equal(save.cash,funds+135);
  syncWaterClock(clockStart+10500);assert.equal(save.cash,funds+135);
  console.log('Slow frames still pay exactly once after 10 seconds.');
  console.log('Six stars, patrol continuity, officers on foot, street loops and GPS passed.');
`);

instance()(`
  const sim=t=>{for(let k=0;k<round(t*120);k++)step(1/120)};
  travel(landingSpots.findIndex(([s])=>s==='Strandpromenaden'));
  toggleWater();updateWaterHud();assert(!$('spray').hidden);
  const lia=residents[0];
  barriers.push({x:255,z:38,w:2,d:.2});
  spray();sim(.55);assert.equal(wanted,0);assert(!slipping(lia));barriers.pop();
  const button=$('spray');button.setPointerCapture=()=>{};
  const e={pointerId:5,preventDefault(){}};
  button.onpointerdown(e);button.onpointerup(e);
  sim(.12);assert.equal(jets.length,1);draw(playTime);
  sim(.24);assert(slipping(lia));assert.equal(wanted,1);assert(patrols.some(o=>o.active));
  draw(playTime);assert(fallCount>0);
  const end=lia.rise;sim(.2);spray();sim(.4);assert.equal(lia.rise,end);
  sim(1.7);assert(!slipping(lia));assert.equal(heat,2);
  stowToy();updateWaterHud();assert($('spray').hidden);
  resetAlert();Object.assign(avatar,{x:242,z:42,model:-1});
  heat=46;dispatch();
  const heavy=patrols.find(o=>o.heavy&&o.active),f=flyers[0];
  assert(heavy.x>0);
  for(let i=0;i<60*20;i++){
    playTime+=1/60;drivePatrol(heavy,1/60);flyPatrol(f,1/60);
  }
  assert(dist(heavy,avatar)<12);assert(dist(f,avatar)<37&&f.y>=7);
  resetAlert();for(let i=0;i<60*26;i++)flyPatrol(f,1/60);
  assert.equal(f.y,0);assert(dist(f,point(f.base,-297))<.25);
  console.log('Spray, wall, slip, recovery, dispatch, tracked arrival and landing passed.');
`);

// Run after synchronous physics tests so channel messages can be delivered.
windowTest().catch(e=>{console.error(e);process.exitCode=1});
