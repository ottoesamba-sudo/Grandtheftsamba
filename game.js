const canvas=$('sea'),gpu=renderer(canvas,atlasCanvas()),gl=gpu.gl;
const world=city(gl);setupPopulation();
const cars=new Map(),people=new Map(),extras=new Mesh();
function vehicle(m,c){
  const key=m*10+c;
  if(!cars.has(key))cars.set(key,automobile(m,c).upload(gl));
  return cars.get(key);
}
function pedestrian(style,step){
  let key=style*16+step;
  if(!people.has(key))people.set(key,person(sin(step*tau/10),[0x16b59a,0xe5643a,0xeee7d9,0x2989bf][style]).upload(gl));
  return people.get(key);
}
function circle(b,p,y,r,w,color){
  for(let i=0;i<36;i++){
    let v=(a,l)=>[p.x+cos(a*tau/36)*l,y,p.z+sin(a*tau/36)*l];
    b.quad(v(i,r),v(i+1,r),v(i+1,r-w),v(i,r-w),color,5);
  }
}
function drawActors(){
  const list=[],p=avatar;
  const renderPlayer=(o,style=0)=>{
    let swim=atSea(o),height=swim?-1.84:(onRoad(o)?0:.1);
    let mesh=o.model<0?pedestrian(style,abs(o.v)<.1?0:floor((o.step||playTime*10)*1.6)%10):vehicle(o.model,o.color);
    list.push([mesh,o.x,height+o.y,o.z,o.a]);
  };
  if(!started){list.push([vehicle(save.model,save.colors[save.model]),242,0,42,0]);return list}
  for(let o of traffic)if(dist(p,o)<154)list.push([vehicle(o.model,o.color),o.x,0,o.z,o.a]);
  for(let o of parked)if(dist(p,o)<132)list.push([vehicle(o.model,o.color),o.x,0,o.z,o.a]);
  for(let o of crowd)if(dist(p,o)<77)list.push([pedestrian(1+o.style,floor((playTime*o.v*6)%10)),o.x,.1,o.z,o.a]);
  renderPlayer(p);if(friend)renderPlayer(friend,3);
  if(!photoMode){
    const t=target(),C=0x65ffcd;
    if(t&&dist(t,p)<230){
      let r=driving()?6:3;
      circle(extras,t,onLand(t)?.18:-.43,r,.42,C);
      for(let s of [-1,1]){
        let a=atan2(t.z-p.z,t.x-p.x);
        let x=t.x+sin(a)*s*r,z=t.z-cos(a)*s*r;
        extras.box(x,1.56,z,.14,3.15,.14,C,5);
      }
    }
    tokens.forEach((v,i)=>{
      if(save.found.includes(i)||dist(v,p)>95)return;
      let a=playTime*2,y=1.5+sin(a+i)*.15;
      let ring=j=>[v.x+sin(a)*sin(j*PI/6)*.52,y+.52*cos(j*PI/6),v.z+cos(a)*sin(j*PI/6)*.52];
      for(let j=0;j<12;j++)extras.rod(ring(j),ring(j+1),.084,.084,0xffd442,4,5);
      extras.rod([v.x,y-.23,v.z],[v.x,y+.23,v.z],.17,.17,0xffa41b,5,5);
    });
  }
  if(extras.data.length)list.push([extras.upload(gl,true),0,0,0,0]);
  return list;
}
function getView(){
  let aspect=canvas.width/canvas.height,p=avatar;
  if(!started){
    if(aspect<1)return camera([237.7,1.64,49],[241.4,3.5,42],aspect,1.11);
    return camera([237.7,1.8,47.9],[240.7,2.1,42],aspect,aspect>1.75?.83:.89);
  }
  let car=driving(),h=atSea(p)?-.16:car?1.06:1.28+p.y*.41;
  let dir=[sin(camYaw),0,-cos(camYaw)],distance=(car?7.4+abs(p.v)*.036:4.18)*zoom*(aspect<.94?1.24:1);
  let dy=(car?2.36:1.08)+camPitch*distance;
  let from=[p.x,h,p.z],aim=add(from,dir.map(v=>v*(car?3.5:1.7)));
  aim[1]-=camPitch*2;
  let eye=add(from,[-dir[0]*distance,dy,-dir[2]*distance]);
  for(let d=.28;d<distance;d+=.33){
    let x=p.x-dir[0]*d,z=p.z-dir[2]*d;
    if(blocked(x,z,.24)){
      eye=[p.x-dir[0]*(d-.25),h+max(.18,dy*d/distance),p.z-dir[2]*(d-.25)];break;
    }
  }
  return camera(eye,aim,aspect,(aspect<.94?1.22:.98)+abs(p.v)*.0023);
}
let scale=1,high=true,sampleTime=0,frames=0;
function resetQuality(){
  scale=[1,.72,1.6][save.graphics];high=save.graphics!==1;sampleTime=0;frames=0;
}
function resolution(dt){
  sampleTime+=dt;frames++;
  if(sampleTime>2){
    let fps=frames/sampleTime;
    if(save.graphics===0){
      if(fps<34){scale=max(.63,scale-.12);if(fps<25||scale<.76)high=false}
      if(fps>53){scale=min(1.3,scale+.06);if(scale>1.13)high=true}
    }
    frames=0;sampleTime=0;
  }
  let factor=min(window.devicePixelRatio||1,scale,sqrt((seat?(gl?535000:155000):!gl?(save.graphics===2?680000:save.graphics===1?150000:325000):save.graphics===2?2600000:1500000)/(innerWidth*innerHeight)));
  let w=max(2,round(innerWidth*factor)),h=max(2,round(innerHeight*factor));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function draw(time){
  let light=started?clamp(sin((save.hour-6)*PI/12)*1.8+.22,.085,1):1;
  let c=getView();
  gpu.render(c,time,light,world,drawActors(),high&&(!seat||save.graphics===2));
  return c;
}
let lastHud=0,wasDriving;
function hud(c,now){
  if(app||!started||photoMode)return;
  const p=avatar,t=target(),v=abs(p.v),car=driving();
  function tag(id,v,y,label){
    let el=$(id);el.hidden=!v;if(!v)return;
    let [x,h,d]=project(c,[v.x,y,v.z]);
    el.style.left=clamp(d<0?x<0?6:94:50+x*50,8,92)+'%';
    el.style.top=clamp(d<0?49:50-h*50,25,61)+'%';
    let str=(d<=0||abs(x)>.91?x<0?'‹  ':'›  ':'')+label+round(dist(v,p))+' m';
    if(el.textContent!==str)el.textContent=str;
  }
  tag('marker',t,3.95,'');tag('ally',friend,2.68,'Vän  ');
  if(now-lastHud<80)return;lastHud=now;
  let j=current();
  $('cash').textContent=cost(save.cash);$('clock').textContent=timeText();
  $('district').textContent=district(p);
  $('task').textContent=j?.route.title||(wp?'GPS':'Fri körning');
  $('hint').textContent=taskHint()+(j?.route.limit?'  ·  '+Math.ceil(j.route.limit-j.elapsed)+' s':'');
  $('speed').textContent=car?round(v*3.6):atSea(p)?'Simmar':'Till fots';
  $('unit').textContent=car?(p.v<-.2?'R  KM/H':'KM/H'):'';
  $('rpm').hidden=!car;
  if(car)$('rpm').firstElementChild.style.width=clamp(v/catalog[p.model].speed*100,0,100)+'%';
  if(wasDriving!==car){
    wasDriving=car;
    $('keys').textContent=car?'WASD  Kör     ·     E  Gå ur     ·     Mellanslag  Handbroms     ·     P  Mobil     ·     M  Karta':'WASD  Gå     ·     E  Kliv in     ·     Skift  Spring     ·     Mellanslag  Hoppa     ·     P  Mobil';
    $('enter').innerHTML=icon(car?'door':'car');$('enter').ariaLabel=car?'Gå ur':'Kliv in';
    $('hand').innerHTML=icon(car?'drift':'jump');$('hand').ariaLabel=car?'Handbroms':'Hoppa';
    $('gas').hidden=$('brake').hidden=!car;
  }
  $('enter').style.opacity=car||nearVehicle()?1:.5;
  drawMap($('radar'),false);
}

// Built-in synthesizer. Nothing is downloaded or played before user input.
let audio,osc,engineVolume,nextBeat=0,beat=0;
function enableAudio(){
  try{
    if(!audio){
      audio=new (window.AudioContext||window.webkitAudioContext)();
      osc=audio.createOscillator();osc.type='triangle';engineVolume=audio.createGain();
      engineVolume.gain.value=0;osc.connect(engineVolume);engineVolume.connect(audio.destination);osc.start();
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function tone(hz,duration,volume=.07,wave='sine',delay=0){
  if(!audio||!save.sound)return;
  const o=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay;
  o.type=wave;o.frequency.value=hz;o.connect(gain);gain.connect(audio.destination);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);o.start(start);o.stop(start+duration+.01);
}
function sound(){
  if(!audio||!engineVolume)return;
  let active=started&&!document.hidden&&save.sound&&!paused,now=audio.currentTime;
  engineVolume.gain.setTargetAtTime(active&&driving()?.025+abs(avatar.v)*.0007:0,now,.06);
  osc.frequency.setTargetAtTime(54+abs(avatar.v)*2.1+(abs(avatar.v)%12)*4,now,.08);
  if(active&&save.radio&&now>nextBeat){
    let fast=save.radio===2,n=(fast?[0,7,10,14,3,7,10,3]:[0,4,7,11,7,4,2,7])[beat%8];
    let bass=(fast?[110,130.81,98,87.31]:[130.81,110,87.31,98])[floor(beat/8)%4];
    if(beat%2===0){tone(bass,.32,.052,'triangle');tone(57,.11,.08)}
    if(beat%4!==2)tone(2*bass*2**(n/12),.23,.032,'sine',.04);
    beat++;nextBeat=now+30/(fast?126:104);
  }
}

const touches=new Map();
let sight=null;
function resetInput(){
  held.clear();stick.x=stick.y=0;sight=null;touches.clear();
  $('nub').style.transform='none';document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
}
function hidePhoto(){photoMode=false;$('photo').hidden=true;phone('')}
function shoot(){
  draw(playTime);
  const c=document.createElement('canvas');c.width=404;c.height=clamp(round(404*canvas.height/canvas.width),180,475);
  c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
  picture=c.toDataURL('image/jpeg',.69);
  if(picture.length>=65000)picture=c.toDataURL('image/jpeg',.39);
  stepJob(true);hidePhoto();phone('feed');tone(690,.07);
}
function start(multi=false){
  started=true;$('splash').hidden=true;$('hud').hidden=false;
  if(!seat)enableAudio();
  resetQuality();
  if(!job&&!wp&&!save.done.includes(0))setJob(0);
  if(multi)phone('online');else notify(job?'Följ de gröna portarna':'Välj uppdrag i mobilen');
}
$('play').onclick=()=>start();$('multi').onclick=()=>start(true);
$('help').onclick=()=>phone('guide');$('device').onclick=()=>phone('home');
$('mapKey').onclick=()=>phone('map');$('pause').onclick=()=>phone('pause');
$('mission').onclick=()=>phone(duel?'online':'missions');$('enter').onclick=toggleCar;
$('close').onclick=()=>phone('');$('home').onclick=$('bar').onclick=()=>phone(started?'home':'');
$('overlay').onclick=e=>{if(e.target===$('overlay'))phone('')};
$('snap').onclick=shoot;$('cancelPhoto').onclick=hidePhoto;
onkeydown=e=>{
  let k=e.key.toLowerCase();
  if(k==='escape'){
    if(photoMode)hidePhoto();else phone(app?'':started?'pause':'');return;
  }
  if(e.target.matches('input,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(!started){if(k==='enter'&&!app)start();return}
  if(k==='p'||k==='m'){if(!e.repeat&&!photoMode)phone(app?'':k==='p'?'home':'map');return}
  if(app)return;
  if(photoMode){if(k==='enter')shoot();return}
  if(k===' '||k.startsWith('arrow'))e.preventDefault();
  if(!e.repeat){if(k==='e')toggleCar();if(k===' ')jump()}
  held.add(k);
};
onkeyup=e=>held.delete(e.key.toLowerCase());
onblur=resetInput;
if(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')});
function joy(e){
  let rect=$('joystick').getBoundingClientRect(),r=rect.width*.32;
  let x=(e.clientX-rect.left-rect.width*.5)/r,y=(e.clientY-rect.top-rect.height*.5)/r;
  let l=max(1,hypot(x,y));
  stick.x=clamp(x/(driving()?1:l),-1,1);stick.y=driving()?0:y/l;
  $('nub').style.transform='translate('+stick.x*r+'px,'+stick.y*r+'px)';
}
for(let [id,k] of [['joystick','joy'],['gas','w'],['brake','s'],['hand',' ']]){
  const b=$(id);
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,k);b.classList.add('pressed');
    if(k==='joy')joy(e);else{held.add(k);if(k===' ')jump()}
  };
  b.onpointermove=e=>{if(touches.get(e.pointerId)==='joy')joy(e)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    if(!touches.delete(e.pointerId))return;
    b.classList.remove('pressed');held.delete(k);
    if(k==='joy'){stick.x=stick.y=0;$('nub').style.transform='none'}
  };
}
canvas.onpointerdown=e=>{
  if(!started||app)return;
  canvas.setPointerCapture(e.pointerId);sight={x:e.clientX,y:e.clientY,id:e.pointerId};
};
canvas.onpointermove=e=>{
  if(!sight||sight.id!==e.pointerId)return;
  camYaw-=(e.clientX-sight.x)*.006;camPitch=clamp(camPitch+(e.clientY-sight.y)*.0025,-.22,.72);
  sight.x=e.clientX;sight.y=e.clientY;lookTimeout=2.45;
};
canvas.onlostpointercapture=()=>sight=null;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();persist();notify('Grafiken pausades. Väntar på återställning…',30000)});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
document.addEventListener('contextmenu',e=>{if(!e.target.matches('textarea,input'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetInput();persist();sound()}
  else{lastTime=performance.now();if(started)enableAudio()}
});
let lastTime=performance.now(),lag=0,renderTime=0;
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  if(!$('toast').hidden&&now>toastEnd)$('toast').hidden=true;
  const online=network.state==='live';
  if((!started||app&&!online)&&now-renderTime<(gl?65:240))return;
  if((save.graphics===1||!gl||seat)&&now-renderTime<31)return;
  let dt=clamp((now-lastTime)/1000,0,.12);lastTime=renderTime=now;
  if(started&&(!app||online)){
    lag+=dt;
    while(lag>=1/60){step(1/60);lag-=1/60}
    network.tick(dt,now);resolution(dt);
  }else{
    resolution(0);sampleTime=frames=0;
  }
  sound();
  const c=draw(started?playTime:now*.001);hud(c,now);
}
resetQuality();resolution(0);draw(0);
$('play').disabled=$('multi').disabled=false;
$('play').innerHTML=(save.done.length?'Fortsätt':'Spela')+icon('arrow');
$('multi').innerHTML=icon('online')+'Spela med en vän';
if(save.done.length)$('continue').textContent=save.done.length+' av 8 uppdrag klara  ·  '+cost(save.cash);
requestAnimationFrame(frame);
