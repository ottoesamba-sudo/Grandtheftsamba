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
console.log(avatar,job.stage);assert(avatar.z<30);held.clear();avatar.v=0;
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
