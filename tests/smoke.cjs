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
