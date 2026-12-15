const canvas=$('sea'),gpu=renderer(canvas,atlasCanvas()),gl=gpu.gl;
const world=city(gl);setupPopulation();
const carShapes=new Map(),cars=new Map(),people=new Map(),extras=new Mesh(),rigs=new Map();
function vehicle(m,c,detailed=true){
  const key=m*10+c+(detailed?0:100);
  if(!cars.has(key)){
    // Repaint a typed copy. New traffic colours never trigger another
    // complete wheel, trim and body construction in the middle of a frame.
    const variant=m+(detailed?0:3);
    if(!carShapes.has(variant)){
      const b=automobile(m,0,detailed),data=new Float32Array(b.data);
      const offsets=[],red=paint(paints[0]).map(Math.fround);
      for(let j=6;j<data.length;j+=12)
        if(data[j]===red[0]&&data[j+1]===red[1]&&data[j+2]===red[2])offsets.push(j);
      carShapes.set(variant,{data,offsets});
    }
    const {data,offsets}=carShapes.get(variant);
    const mesh=new Mesh();mesh.data=c?data.slice():data;
    if(c){
      const tint=paint(paints[c]);
      for(const j of offsets)mesh.data.set(tint,j);
    }
    cars.set(key,mesh.upload(gl));
  }
  return cars.get(key);
}
function getRig(style,close){
  const key=style+(close?100:0);
  if(!rigs.has(key))rigs.set(key,character(style,close));
  return rigs.get(key);
}
function pedestrian(style,step){
  // Reuse a limited set of gait poses for the distant crowd.
  let key=style*16+step;
  if(!people.has(key))people.set(key,pose(getRig(style,false),step*tau/10,1).upload(gl));
  return people.get(key);
}
const leadMesh=new Mesh(),partnerMesh=new Mesh();
function animated(o,style){
  const mesh=o===avatar?leadMesh:partnerMesh,rig=getRig(style,true);
  const speed=abs(o.v),cycle=o===avatar?o.step:playTime*min(11.9,speed*2.48);
  if(!speed&&!o.y&&mesh.still===style)return mesh;
  mesh.still=!speed&&!o.y?style:-1;
  pose(rig,cycle,min(1,speed*.6),clamp((speed-4.25)/3,0,1),min(1,o.y*2),mesh);
  return mesh.upload(gl,true);
}
function circle(b,p,y,r,w,color){
  for(let i=0;i<36;i++){
    let v=(a,l)=>[p.x+cos(a*tau/36)*l,y,p.z+sin(a*tau/36)*l];
    b.quad(v(i,r),v(i+1,r),v(i+1,r-w),v(i,r-w),color,5);
  }
}
function starMesh(){
  const m=new Mesh();
  for(let i=0;i<10;i++){
    const vertex=j=>{
      const a=j*PI/5,r=j%2?.28:.59;
      return [sin(a)*r,cos(a)*r,0];
    };
    m.tri([0,0,.2],vertex(i),vertex(i+1),i%2?0xff416e:0xff8e89,5);
    m.tri([0,0,-.2],vertex(i+1),vertex(i),0xff416e,5);
  }
  m.oval(0,0,.21,.115,.115,.07,0xfff6bf,5,6);
  return m.upload(gl);
}
const starModel=starMesh();
function drawPulse(list,c){
  if(driving()||atSea(avatar))return;
  for(const s of stars){
    if(s.until>playTime||dist(s,avatar)>42||!inView(c,s.x,s.z,1,3))continue;
    const a=atan2(s.x-c.eye[0],c.eye[2]-s.z);
    list.push([starModel,s.x,2.1+.08*sin(playTime*3+s.z),s.z,a]);
  }
  if(!flash)return;
  const age=playTime-flash.at;
  if(age>.38){flash=null;return}
  const {from,to,bonus}=flash;
  if(age<.165){
    const w=1-age/.165;
    extras.rod(from,to,.041*w,.089*w,0xffefb5,5,5);
    extras.oval(...from,.15*w,.15*w,.15*w,0xffae41,5,6);
  }
  if(bonus){
    for(let i=0;i<11;i++){
      const a=i*tau/11,d=age*4.2,size=.14*(1-age/.38);
      extras.box(to[0]+sin(a)*d,to[1]+cos(a)*d+age,to[2]+sin(a*3)*d,size,size*2,size,i%2?0xff5377:0xffdc65,5);
    }
  }
}
// Short synthesized pop and bright falling pitch for the arcade pulse.
let noiseClip;
function pulseSound(){
  if(!audio||!save.sound)return;
  if(!noiseClip){
    noiseClip=audio.createBuffer(1,round(audio.sampleRate*.15),audio.sampleRate);
    const data=noiseClip.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*exp(-i*6/data.length);
  }
  const src=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=noiseClip;gain.gain.value=.18;src.connect(gain);gain.connect(audio.destination);src.start();
  const o=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(810,t);o.frequency.exponentialRampToValueAtTime(76,t+.097);
  env.gain.setValueAtTime(.15,t);env.gain.exponentialRampToValueAtTime(.001,t+.16);
  o.connect(env);env.connect(audio.destination);o.start();o.stop(t+.17);
}

function drawActors(c=getView()){
  const list=[],p=avatar;
  const renderPlayer=(o,style=0)=>{
    let swim=atSea(o),height=swim?-1.84:(onRoad(o)?0:.1);
    let mesh=o.model<0?animated(o,style):vehicle(o.model,o.color);
    list.push([mesh,o.x,height+o.y,o.z,o.a,o.roll||0,o.steering||0,o.braking||0]);
    if(o.model<0&&!swim)extras.plane(o.x,height+.014,o.z,.59,.46,0x141820,12);
  };
  if(!started){list.push([vehicle(save.model,save.colors[save.model]),242,0,42,0]);return list}
  const reach=gl?(high?146:104):(high?96:74);
  for(const group of [traffic,parked])for(const o of group){
    const d=(o.x-p.x)**2+(o.z-p.z)**2;
    if(d>reach*reach||!inView(c,o.x,o.z))continue;
    const full=d<(gl?(high?324:144):64);
    list.push([vehicle(o.model,o.color,full),o.x,0,o.z,o.a,playTime*(o.v||0)]);
  }
  for(const o of crowd)if(dist(p,o)<(gl?(high?66:49):38)&&inView(c,o.x,o.z,1,2))
    list.push([pedestrian(1+o.style,floor((playTime*o.v*5.95+o.x+400)%10)),o.x,.1,o.z,o.a]);
  renderPlayer(p);if(friend&&dist(p,friend)<reach&&inView(c,friend.x,friend.z))renderPlayer(friend,3);
  if(!photoMode){
    drawPulse(list,c);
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
  let dy=(car?2.03:.84)+camPitch*distance;
  let from=[p.x,h,p.z],aim=add(from,dir.map(v=>v*(car?3.5:1.7)));
  aim[1]-=camPitch*2;
  let eye=add(from,[-dir[0]*distance,dy,-dir[2]*distance]);
  eye[1]=max(.39,eye[1]);
  for(let d=.28;d<distance;d+=.33){
    let x=p.x-dir[0]*d,z=p.z-dir[2]*d;
    if(blocked(x,z,.24)){
      eye=[p.x-dir[0]*(d-.25),h+max(.18,dy*d/distance),p.z-dir[2]*(d-.25)];break;
    }
  }
  return camera(eye,aim,aspect,(aspect<.94?1.22:.98)+abs(p.v)*.0023);
}
let scale=1,high=true,sampleTime=0,frames=0,frameRate=0,fastWindows=0;
function resetQuality(){
  scale=[1.04,.78,2][save.graphics];high=save.graphics===2||!started;
  sampleTime=frames=fastWindows=0;
}
function resolution(dt){
  if(dt>0){
    sampleTime+=dt;frames++;
    if(sampleTime>=.72){
      frameRate=round(frames/sampleTime);
      if(save.graphics===0){
        // Drop cost rapidly on a slow device. Require three sustained
        // samples before paying for more pixels or a shadow pass again.
        if(frameRate<43){
          fastWindows=0;
          if(high)high=false;
          else scale=max(.67,scale-(frameRate<30?.19:.09));
        }else if(frameRate>=56){
          if(++fastWindows>=3){
            if(!high&&scale>=1.04)high=true;
            else scale=min(1.38,scale+.08);
            fastWindows=0;
          }
        }else fastWindows=0;
      }
      frames=0;sampleTime=0;
    }
  }
  const pixels=gl?[1760000,680000,3550000]:[304000*min(1.55,scale*scale),152000,780000];
  const budget=!gl&&!started?950000:pixels[save.graphics];
  let factor=min(window.devicePixelRatio||1,scale,sqrt(budget/(innerWidth*innerHeight)));
  let w=max(2,round(innerWidth*factor)),h=max(2,round(innerHeight*factor));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function draw(time){
  let light=started?clamp(sin((save.hour-6)*PI/12)*1.8+.22,.085,1):1;
  let c=getView();
  gpu.render(c,time,light,world,drawActors(c),high,started&&driving()?avatar:null,save.graphics===2);
  return c;
}
let lastHud=0,wasDriving,lastCamera;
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
  if(now-lastHud<82&&wasDriving===car)return;lastHud=now;
  $('shop').hidden=!canShop();
  $('pulse').hidden=car||atSea(p)||!!duel;
  if($('hp').textContent!==String(save.hp)){
    $('hp').textContent=String(save.hp);
    $('hpBar').style.width=save.hp+'%';
    $('health').classList.toggle('low',save.hp<=35);
  }
  if($('kitCount').textContent!==String(save.kits))$('kitCount').textContent=String(save.kits);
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
    $('keys').textContent=car?'WASD  Kör     ·     E  Gå ur     ·     Mellanslag  Handbroms     ·     P  Mobil     ·     M  Karta':'WASD  Gå   ·   E  Kliv in   ·   Skift  Spring   ·   F  Arkadskott   ·   H  Medkit   ·   P  Mobil';
    $('enter').innerHTML=icon(car?'door':'car');$('enter').ariaLabel=car?'Gå ur':'Kliv in';
    $('hand').innerHTML=icon(car?'drift':'jump');$('hand').ariaLabel=car?'Handbroms':'Hoppa';
    $('gas').hidden=$('brake').hidden=!car;
  }
  $('enter').style.opacity=car||nearVehicle()?1:.5;
  drawMap($('radar'),false);
}

// Built-in synthesizer. Nothing is downloaded or played before user input.
let audio,osc,engineVolume,nextBeat=0,beat=0,enginePitch=-1,engineGain=-1;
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
  const volume=active&&driving()?.025+abs(avatar.v)*.0007:0;
  const pitch=54+abs(avatar.v)*2.1+(abs(avatar.v)%12)*4;
  if(volume!==engineGain)engineVolume.gain.setTargetAtTime(engineGain=volume,now,.06);
  if(volume&&pitch!==enginePitch)osc.frequency.setTargetAtTime(enginePitch=pitch,now,.08);
  if(active&&save.radio&&now>nextBeat){
    let fast=save.radio===2,n=(fast?[0,7,10,14,3,7,10,3]:[0,4,7,11,7,4,2,7])[beat%8];
    let bass=(fast?[110,130.81,98,87.31]:[130.81,110,87.31,98])[floor(beat/8)%4];
    if(beat%2===0){tone(bass,.32,.052,'triangle');tone(57,.11,.08)}
    if(beat%4!==2)tone(2*bass*2**(n/12),.23,.032,'sine',.04);
    beat++;nextBeat=now+30/(fast?126:104);
  }
}

const touches=new Map();
let sight=null,pad=null;
function resetInput(){
  held.clear();stick.x=stick.y=0;sight=pad=null;touches.clear();
  $('nub').style.transform='none';document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
}
function hidePhoto(){photoMode=false;$('photo').hidden=true;phone('')}
function shoot(){
  if(gl)draw(playTime);
  const c=document.createElement('canvas');c.width=404;c.height=clamp(round(404*canvas.height/canvas.width),180,475);
  c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
  picture=c.toDataURL('image/jpeg',.69);
  if(picture.length>=65000)picture=c.toDataURL('image/jpeg',.39);
  stepJob(true);hidePhoto();phone('feed');tone(690,.07);
}
function start(multi=false){
  renderTime=-1000;started=true;$('splash').hidden=true;$('hud').hidden=false;
  enableAudio();
  resetQuality();
  if(!job&&!wp&&!save.done.includes(0))setJob(0);
  if(multi)phone('online');else notify(job?'Följ de gröna portarna':'Välj uppdrag i mobilen');
}
$('kit').onclick=kitAction;$('shop').onclick=openVital;
$('pulse').onpointerdown=e=>{e.preventDefault();pulse()};
$('pulse').onclick=e=>{if(!e.detail)pulse()};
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
  if(!e.repeat){
    if(k==='f')return pulse();
    if(k==='h')return kitAction();
    if(k==='b')return openVital();
    if(k==='e')toggleCar();if(k===' ')jump();
  }
  held.add(k);
};
onkeyup=e=>held.delete(e.key.toLowerCase());
onblur=resetInput;
if(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')});
function joy(e){
  if(!pad)return;
  const r=pad.width*.31;
  const x=(e.clientX-pad.left-pad.width*.5)/r,y=(e.clientY-pad.top-pad.height*.5)/r;
  const l=max(1,hypot(x,y));
  const raw=clamp(x,-1,1),drive=Math.sign(raw)*max(0,(abs(raw)-.045)/.955);
  stick.x=driving()?drive*(.68+.32*abs(drive)):x/l;stick.y=driving()?0:y/l;
  $('nub').style.transform='translate('+stick.x*r+'px,'+stick.y*r+'px)';
}
for(let [id,k] of [['joystick','joy'],['gas','w'],['brake','s'],['hand',' ']]){
  const b=$(id);
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,k);b.classList.add('pressed');
    if(k==='joy'){pad=b.getBoundingClientRect();joy(e)}else{held.add(k);if(k===' ')jump()}
  };
  b.onpointermove=e=>{if(touches.get(e.pointerId)==='joy')joy(e)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    if(!touches.delete(e.pointerId))return;
    b.classList.remove('pressed');held.delete(k);
    if(k==='joy'){pad=null;stick.x=stick.y=0;$('nub').style.transform='none'}
  };
}
canvas.onpointerdown=e=>{
  if(!started||app)return;
  canvas.setPointerCapture(e.pointerId);sight={x:e.clientX,y:e.clientY,id:e.pointerId};
};
canvas.onpointermove=e=>{
  if(!sight||sight.id!==e.pointerId)return;
  const factor=save.steer;
  camYaw-=(e.clientX-sight.x)*.00435*factor;camPitch=clamp(camPitch+(e.clientY-sight.y)*.00186*factor,-.22,.72);
  sight.x=e.clientX;sight.y=e.clientY;lookTimeout=driving()?.84:2.45;
};
canvas.onlostpointercapture=()=>sight=null;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();persist();notify('Grafiken pausades. Väntar på återställning…',30000)});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
document.addEventListener('contextmenu',e=>{if(!e.target.matches('textarea,input'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetInput();persist();sound()}
  else{lastTime=performance.now();if(started)enableAudio()}
});
let idleKey='',lastTime=performance.now(),lag=0,renderTime=0,qualityTime=lastTime;
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  if(!$('toast').hidden&&now>toastEnd)$('toast').hidden=true;
  const online=network.state==='live';
  // Input and physics keep running when the renderer skips a frame.
  const playing=started&&(!app||online);
  const dt=clamp((now-lastTime)/1000,0,.18);
  lastTime=now;
  if(playing){
    lag+=dt;
    while(lag>=1/120){step(1/120);lag-=1/120}
    network.tick(dt,now);
  }
  sound();
  // No repeated 3D work behind the phone or under the start screen.
  const signature=playing?'':[innerWidth,innerHeight,started,save.graphics,save.hour,save.model,save.colors[save.model],zoom,avatar.x,avatar.z,photoMode].join(',');
  if(!playing&&signature===idleKey)return;
  const interval=playing?(save.graphics===1?31:save.graphics===0?13:0):65;
  if(now-renderTime<interval||gpu.waiting?.()){
    if(playing&&lastCamera&&(now-lastHud>=82||wasDriving!==driving()))hud(lastCamera,now);
    return;
  }
  renderTime=now;
  const resumed=idleKey!=='';
  idleKey=playing?'':signature;
  if(playing)resolution(resumed?0:clamp((now-qualityTime)/1000,.003,.24));
  else{resolution(0);sampleTime=frames=0;}
  qualityTime=now;
  lastCamera=draw(started?playTime:now*.001);hud(lastCamera,now);
}
resetQuality();resolution(0);draw(0);
$('play').disabled=$('multi').disabled=false;
$('play').innerHTML=(save.done.length?'Fortsätt':'Spela')+icon('arrow');
$('multi').innerHTML=icon('online')+'Spela med en vän';
if(save.done.length)$('continue').textContent=save.done.length+' av 8 uppdrag klara  ·  '+cost(save.cash);
requestAnimationFrame(frame);
