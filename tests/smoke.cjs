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
const ctx=vm.createContext({document:{getElementById:ref,querySelectorAll:()=>[],createElement:()=>ref('tmp'),body:ref('body'),addEventListener(){}},localStorage:{getItem:k=>local[k],setItem:(k,v)=>local[k]=v},navigator:{maxTouchPoints:3},devicePixelRatio:2,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:true}),crypto,console,performance,setTimeout,clearTimeout,addEventListener(){},requestAnimationFrame:f=>loop=f,assert});
ctx.window=ctx;
for(let file of ['engine.js','software.js','models.js','world.js','online.js','ui.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
let doIt=code=>vm.runInContext(code,ctx);
doIt('start();frame(performance.now()+40)');return doIt
}
let a=instance(),b=instance();
a(`held.add('w');for(let i=0;i<130;i++)step(1/60);
assert(avatar.z<30);held.clear();avatar.v=0;
toggleCar();assert(!driving());jump();step(1/60);assert(avatar.y>0);toggleCar();assert(driving());
for(let k of Object.keys(apps)){phone(k);if(photoMode)shoot();phone('')}
phone('feed');$('caption').value='Hej';postNow();assert(save.posts.length===1);phone('');
for(let i=0;i<routes.length;i++){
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
  for(let model=0;model<3;model++)assert(automobile(model,0).data.every(Number.isFinite));
`);
assert(!/iframe|splitLink|split\.js/.test(fs.readFileSync('index.html','utf8')));
assert(!/iframe/.test(fs.readFileSync('duo.html','utf8')));
console.log('Touch, steering, single view and animation checks passed.');

// Vital shops, save migration, impact cooldown, arcade bonuses, performance.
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
  save.hp=4;impact(18);assert.equal(save.hp,100);
  assert(canShop());assert.equal(readProgress().hp,100);
  assert.equal(readProgress().kits,4);
  save.hp=27;heal();assert.equal(save.hp,77);
  assert.equal(readProgress().kits,3);
  const oldCash=save.cash;
  Object.assign(avatar,{x:242,z:42,v:0,a:0,model:0});
  assert(!canShop());buyKit();assert.equal(save.cash,oldCash);
  pulse();assert.equal(flash,null);
  toggleCar();pulse();assert(flash?.bonus);
  assert.equal(save.cash,oldCash+10);
  pulse();assert.equal(save.cash,oldCash+10);
  draw(playTime);hud(getView(),10000);
  assert.equal($('pulse').hidden,false);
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
console.log('Shops, health, driving impacts, stars, camera and level of detail passed.');
