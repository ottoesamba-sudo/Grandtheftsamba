const canvas=$('sea'),gpu=renderer(canvas,atlasCanvas()),gl=gpu.gl;
const world=city(gl);setupPopulation();replenishRides();
const carShapes=new Map(),cars=new Map(),people=new Map(),extras=new Mesh(),rigs=new Map();
function vehicle(m,c,detailed=true){
  const key=m*10+c+(detailed?0:100);
  if(!cars.has(key)){
    // Repaint a typed copy. New traffic colours never trigger another
    // complete wheel, trim and body construction in the middle of a frame.
    const variant=m+(detailed?0:catalog.length);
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
    if(detailed)mesh.source=mesh.data;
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
  const mesh=o===avatar?leadMesh:partnerMesh,hasToy=o===avatar?toyOut:o.toy;
  const rig=hasToy?(toyRig??=character(0,true,true)):getRig(style,true);
  if(mesh.toy!==hasToy){mesh.toy=hasToy;mesh.still=-1}
  const swim=atSea(o),dance=o===avatar&&danceUntil>playTime;
  const speed=dance?6:abs(o.v),cycle=dance?playTime*9:o===avatar?o.step:playTime*min(11.9,speed*2.48);
  if(!speed&&!o.y&&!swim&&mesh.still===style)return mesh;
  mesh.still=!speed&&!o.y&&!swim?style:-1;
  pose(rig,cycle,min(1,speed*.6),clamp((speed-4.25)/3,0,1),min(1,o.y*2),mesh);
  if(swim)swimPose(mesh,speed>0?cycle*.57:playTime*.4);
  return mesh.upload(gl,true);
}
function circle(b,p,y,r,w,color){
  for(let i=0;i<36;i++){
    let v=(a,l)=>[p.x+cos(a*tau/36)*l,y,p.z+sin(a*tau/36)*l];
    b.quad(v(i,r),v(i+1,r),v(i+1,r-w),v(i,r-w),color,5);
  }
}
const rideModels=new Map(),damagedBody=new Mesh(),nearPeople=new Map();
let lastDamage='',toyRig;
function bodyFor(o,riding,full=true){
  if(o.model>=5){
    let key=o.model*100+o.color*2+Number(riding);
    if(!rideModels.has(key))rideModels.set(key,transport(o.model,o.color,riding).upload(gl));
    return rideModels.get(key);
  }
  const mesh=vehicle(o.model,o.color,full);
  if(o!==avatar||!full)return mesh;
  const tuning=o.loan?{}:save.tuning[o.model]||{},dents=o.dents||[];
  if(!dents.length&&!tuning.stripe)return mesh;
  const key=[o.model,o.color,tuning.stripe,tuning.reverse,...dents].join(',');
  if(lastDamage===key)return damagedBody;
  lastDamage=key;
  const data=damagedBody.data=mesh.source.slice();
  for(let i=0;i<data.length;i+=12){
    const x=data[i],y=data[i+1],z=data[i+2];
    if(tuning.stripe&&data[i+9]===4&&abs(x)<.31&&y>.56){
      data.set(tuning.reverse?[1,.92,.72]:[.07,.08,.11],i+6);
    }
    for(const angle of dents){
      const X=sin(angle)*1.46,Z=-cos(angle)*2.29;
      const d=(x-X)**2+(z-Z)**2+(y-.61)**2;
      if(d>1.17)continue;
      const f=1-d/1.17;
      data[i]-=sin(angle)*f*.28;data[i+2]+=cos(angle)*f*.36;
      data[i+1]+=.092*sin(x*17+z*13)*f;
      if(data[i+9]===4&&f>.22){
        let k=sin((x+z)*14+y*37)>.48?.64:.23;
        data.set([k,k*.92,k*.89],i+6);
      }
    }
  }
  return damagedBody.upload(gl,true);
}
function swimPose(mesh,cycle){
  const a=mesh.data;
  for(let i=0;i<a.length;i+=12){
    const x=a[i],y=a[i+1],z=a[i+2],arm=abs(x)>.195&&y>.65;
    let angle=-1.24;
    if(arm)angle+=cycle+Math.sign(x)*PI/2;
    const c=cos(angle),s=sin(angle);
    a[i+1]=c*(y-1.355)-s*z+max(0,y-1.52)*.69;
    a[i+2]=s*(y-1.355)+c*z;
    let ny=a[i+4],nz=a[i+5];
    a[i+4]=ny*c-nz*s;a[i+5]=ny*s+nz*c;
  }
}
// Splash effects run on simulation time, including the recovery animation.
const jets=[],pools=[],clerks=venues.filter(v=>v.type!=='house').map(v=>({x:v.x,z:v.z+4.78,style:1+v.i%6}));
const slipping=n=>n.rise>playTime;
let nextSpray=0,spraySerial=0;
function spray(){
  if(!started||app||photoMode||!toyOut||duel||entry||downUntil||driving()||atSea(avatar)||playTime<nextSpray)return;
  avatar.a=camYaw;danceUntil=0;
  nextSpray=playTime+.41;spraySerial++;
  jets.push({x:avatar.x,z:avatar.z,y:groundLevel(avatar)+avatar.y+1.32,a:camYaw,d:0});
  tone(825,.09,.028);tone(524,.12,.021,'sine',.055);
}
function waterPoint(j,d){
  const [x,z]=rotate(.24,-d,j.a);
  return [j.x+x,j.y+.068*d-.016*d*d,j.z+z];
}
function tickSpray(dt){
  if(held.has('r')||held.has('spray'))spray();
  while(pools.length&&playTime-pools[0].at>1.45)pools.shift();
  for(let i=jets.length-1;i>=0;i--){
    const j=jets[i];let done=false;
    const end=j.d+dt*23;
    while(j.d<end&&!done){
      const [u,,v]=waterPoint(j,j.d);
      j.d=min(end,j.d+.16);
      const [x,y,z]=waterPoint(j,j.d),floorY=groundLevel({x,z});
      done=blocked(x,z,.045)||walkingObstacle(x,z,u,v)||nearSolid(x,z,.05,u,v)||y<=floorY||j.d>14;
      if(!done&&y<floorY+1.97){
        outer:for(const group of [crowd,residents,drivers,clerks])for(const n of group){
          if(n.dead||abs(x-n.x)>.8||hypot(x-n.x,z-n.z)>.64)continue;
          done=true;
          if(!j.remote&&(!n.rise||playTime>=n.rise+.85)){
            n.rise=playTime+2.35;n.fallAngle=n.a??j.a+PI;
            alertCity(7);notify('Någon halkade! Polisen är på väg');
            tone(312,.16,.03);
          }
          break outer;
        }
      }
      if(done){
        pools.push({x,z,y:floorY+.04,at:playTime});
        jets.splice(i,1);
      }
    }
  }
}
function drawSpray(){
  for(const j of jets){
    const from=max(.85,j.d-3.1);
    if(j.d<=from)continue;
    for(let i=0;i<8;i++){
      const d=mix(from,j.d,i/8),p=waterPoint(j,d),q=waterPoint(j,mix(from,j.d,(i+1)/8));
      extras.rod(p,q,.028+i*.005,.035+i*.005,i%3?0x39cfff:0xbbfaff,5,5);
      q[0]+=.116*sin(d*7);q[1]-=.11;
      extras.oval(...q,.04,.045,.04,0xaafaff,5,4);
    }
  }
  for(const p of pools){
    const t=playTime-p.at,r=min(1,.25+t*4)*(1-t/1.45);
    extras.oval(p.x,p.y,p.z,r,.019,r*.72,0x33b7dc,3,9);
    if(t<.48)for(let i=0;i<11;i++){
      const a=i*2.4,d=t*(1.35+i%3*.55);
      extras.oval(p.x+d*cos(a),p.y+(.48-t)*t*(7+i%5),p.z+d*sin(a),.053,.091,.053,i%2?0xa9ffff:0x42caff,5,4);
    }
  }
}
const falls=[];
let fallCount=0;
function drawFall(n,list,style){
  const t=2.35-(n.rise-playTime),f=min(1,t/.42,(2.35-t)/.73);
  const a=f*f*(3-2*f)*1.48,c=cos(a),s=sin(a);
  const b=falls[fallCount++]??=new Mesh();
  const data=pose(getRig(style,false),1.3+t*4,.62*f,0,f,b).data;
  let low=Infinity;
  for(let i=0;i<data.length;i+=12){
    const y=data[i+1]-.86,z=data[i+2],ny=data[i+4],nz=data[i+5];
    data[i+1]=y*c-z*s;data[i+2]=z*c+y*s;
    data[i+4]=ny*c-nz*s;data[i+5]=nz*c+ny*s;
    low=min(low,data[i+1]);
  }
  list.push([b.upload(gl,true),n.x,groundLevel(n)+.025-low,n.z,n.fallAngle]);
}
function drawCitizen(o,list,style,step){
  if(slipping(o))return drawFall(o,list,style);
  const key=style+(step?10:0);
  let mesh=nearPeople.get(key);
  if(!mesh){mesh=new Mesh();nearPeople.set(key,mesh)}
  const frame=step?floor(playTime*20):0;
  if(mesh.gait!==frame){
    mesh.gait=frame;
    pose(getRig(style,true),frame*.49,step,0,0,mesh).upload(gl,!!step);
  }
  list.push([mesh,o.x,.1,o.z,step?o.a:atan2(avatar.x-o.x,o.z-avatar.z)]);
}
function drawActors(c=getView()){
  fallCount=0;
  const list=[],p=avatar;
  const renderPlayer=(o,style=0)=>{
    let swim=o.model<0&&atSea(o),height=swim?-.51:groundLevel(o);
    const dance=o===avatar&&danceUntil>playTime&&!driving();
    let mesh=o.model<0?animated(o,style):bodyFor(o,true);
    if(o.model===6)height+=.049*sin(playTime*2.7);
    if(dance)height+=.08*abs(sin(playTime*6));
    list.push([mesh,o.x,height+o.y,o.z,o.a+(dance?.42*sin(playTime*5):0),o.roll||0,o.steering||0,o.braking||0]);
    if(o.model<0&&!swim)extras.plane(o.x,groundLevel(o)+.014,o.z,.59,.46,0x141820,12);
  };
  if(!started){list.push([bodyFor({model:save.model,color:save.colors[save.model]},true),242,0,42,0]);return list}
  const reach=gl?(high?146:104):(high?96:74);
  for(const group of [traffic,parked])for(const o of group){
    const d=(o.x-p.x)**2+(o.z-p.z)**2;
    if(o.hiddenByHost||o.gone>playTime||d>reach*reach||!inView(c,o.x,o.z,plane(o)?7:4))continue;
    const full=d<(gl?(high?324:144):64);
    list.push([bodyFor(o,false,full),o.x,groundLevel(o),o.z,o.a,playTime*(o.v||0)]);
  }
  for(const o of crowd)if(!o.dead&&dist(p,o)<(gl?(high?66:49):38)&&inView(c,o.x,o.z,1,2)){
    if(slipping(o)||dist(p,o)<5&&gl)drawCitizen(o,list,1+o.style,dialogue===o&&app==='talk'?0:1);
    else list.push([pedestrian(1+o.style,floor((playTime*o.v*5.95+o.x+400)%10)),o.x,.1,o.z,o.a]);
  }
  for(const o of residents)if(dist(p,o)<42&&inView(c,o.x,o.z,1,2))drawCitizen(o,list,o.style,0);
  for(const o of clerks)if(dist(o,p)<28&&inView(c,o.x,o.z,1,2))drawCitizen(o,list,o.style,0);
  if(!downUntil||!burst)renderPlayer(p);
  if(friend&&dist(p,friend)<reach&&inView(c,friend.x,friend.z,6,friend.y+3))renderPlayer(friend,3);
  drawCityLife(list,c);drawWildlife(list);effects();
  drawSpray();
  if(entry&&entry.o.model<5){
    const {o,sign}=entry,a=o.a,pt=rotate(sign*1.04,-.76,a),q=rotate(sign*(1.04+sin(PI*entry.t)*1.06),.42,a);
    const door=(v,y)=>[o.x+v[0],y,o.z+v[1]];
    extras.quad(door(pt,.19),door(q,.19),door(q,.88),door(pt,.88),paints[o.color],4);
    extras.quad(door(pt,.88),door(q,.88),door(q,1.31),door(pt,1.23),0x11334a,3);
  }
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
  let car=driving(),h=plane()?p.y+1.6:boat()?.84:atSea(p)?-.18:car?1.06:1.28+p.y*.41;
  // A light shoulder view exposes the character's hand during the timer.
  const shift=waterRun ? .54*min(1,(10-waterRun.time)*2.5,waterRun.time*2.5) : 0;
  let dir=[sin(camYaw+shift),0,-cos(camYaw+shift)],distance=(plane()?15:car?7.4+abs(p.v)*.036:4.18-shift*1.35)*zoom*(aspect<.94?1.24:1);
  let dy=(plane()?5+p.y*.036:car?2.03:.84-shift*.45)+camPitch*distance;
  let from=[p.x,h,p.z],aim=add(from,dir.map(v=>v*(car?3.5:1.7)));
  aim[1]-=camPitch*2;
  let eye=add(from,[-dir[0]*distance,dy,-dir[2]*distance]);
  eye[1]=max(.39,eye[1]);
  for(let d=.28;d<distance;d+=.33){
    let x=p.x-dir[0]*d,z=p.z-dir[2]*d;
    if(p.y<3&&blocked(x,z,.24)){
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
  if(app||!started||photoMode||downUntil)return;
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
  const hint=actionLabel();
  $('interact').hidden=!hint||canShop();$('interact').textContent=hint;
  updateWaterHud();
  $('wanted').hidden=!wanted;
  if(wanted){
    $('heatStars').textContent='★'.repeat(wanted)+'☆'.repeat(6-wanted);
    $('wanted').ariaLabel='Efterlyst · '+wanted+' av 6 stjärnor';
    $('heatHint').textContent=closeTime>0?'Stoppas · '+Math.ceil(max(0,1.8-closeTime))+' s':
      remaining<8?'Avtar':['','Patrull','Förstärkning','Biljakt','Helikopter','Militär','Maxnivå'][wanted];
    $('wanted').classList.toggle('critical',wanted>=5);
  }
  $('condition').textContent=car?(plane()?'Höjd '+round(p.y)+' m · ':'')+catalog[p.model].name+' · '+round(condition())+' %':'Ork · '+round(stamina)+' %';
  $('condition').classList.toggle('low',car&&condition()<35);
  $('hurt').style.opacity=String(clamp((1-save.hp/100)*.53+max(0,1-(playTime-redAt))*.44,0,1));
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
    $('keys').textContent=car?'WASD  Kör  ·  E  Gå ur  ·  Mellanslag  Bromsa  ·  ← →  Kamera  ·  R  Radio  ·  P  Mobil':'WASD  Gå   ·   E  Kliv in   ·   Skift  Spring   ·   F  Interagera   ·   Q  Vattenpistol  ·  R  Spruta   ·   H  Medkit   ·   P  Mobil';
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
  const club=insidePlace()?.type==='club';
  if(active&&(driving()&&save.radio||club)&&now>nextBeat){
    let fast=save.radio===2||club,n=(fast?[0,7,10,14,3,7,10,3]:[0,4,7,11,7,4,2,7])[beat%8];
    let bass=(fast?[110,130.81,98,87.31]:[130.81,110,87.31,98])[floor(beat/8)%4];
    if(beat%2===0){tone(bass,.32,.052,'triangle');tone(57,.11,.08)}
    if(beat%4!==2)tone(2*bass*2**(n/12),.23,.032,'sine',.04);
    if(beat%4===2)tone(181,.08,.034,'triangle');
    if(beat%2)tone(4219,.036,.009,'square');
    if(beat%8===0)for(let degree of [0,4,7])tone(2*bass*2**(degree/12),.86,.014);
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

  if(multi)phone('online');else notify(job?'Följ de gröna portarna':'Välj uppdrag i mobilen');
}
$('kit').onclick=kitAction;$('shop').onclick=openVital;
$('interact').onclick=interact;$('water').onclick=toggleWater;
$('condition').onclick=()=>{if(driving())phone('car')};
$('play').onclick=()=>start();$('multi').onclick=()=>start(true);
$('help').onclick=()=>phone('guide');$('device').onclick=()=>phone('home');
$('mapKey').onclick=()=>phone('map');$('pause').onclick=()=>phone('pause');
$('mission').onclick=()=>phone(duel?'online':job?.route.heist?'heists':'missions');$('enter').onclick=beginEntry;
$('close').onclick=()=>phone('');$('home').onclick=$('bar').onclick=()=>phone(started?'home':'');
$('overlay').onclick=e=>{if(e.target===$('overlay'))phone('')};
$('snap').onclick=shoot;$('cancelPhoto').onclick=hidePhoto;
onkeydown=e=>{
  if(downUntil||entry)return;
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
    if(k==='q')return toggleWater();
    if(k==='f')return interact();
    if(k==='r'&&!driving())spray();
    if(k==='r'&&driving())return phone('radio');
    if(k==='h')return kitAction();
    if(k==='b')return openVital();
    if(k==='e')beginEntry();if(k===' ')jump();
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
for(let [id,k] of [['joystick','joy'],['gas','w'],['spray','spray'],['brake','s'],['hand',' ']]){
  const b=$(id);
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,k);b.classList.add('pressed');
    if(k==='joy'){pad=b.getBoundingClientRect();joy(e)}else{held.add(k);if(k===' ')jump();if(k==='spray')spray()}
  };
  b.onpointermove=e=>{if(touches.get(e.pointerId)==='joy')joy(e)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    if(!touches.delete(e.pointerId))return;
    b.classList.remove('pressed');held.delete(k);
    if(k==='joy'){pad=null;stick.x=stick.y=0;$('nub').style.transform='none'}
  };
}
$('spray').onclick=e=>{if(!e.detail)spray()};
canvas.onpointerdown=e=>{
  if(!started||app)return;
  canvas.setPointerCapture(e.pointerId);sight={moved:0,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType==='touch'};
};
canvas.onpointermove=e=>{
  if(!sight||sight.id!==e.pointerId)return;
  sight.moved+=hypot(e.clientX-sight.x,e.clientY-sight.y);
  const factor=save.steer*(sight.touch?1:-1);
  camYaw+=(e.clientX-sight.x)*.00435*factor;camPitch=clamp(camPitch-(e.clientY-sight.y)*.00186*factor,-.22,.72);
  sight.x=e.clientX;sight.y=e.clientY;lookTimeout=driving()?.84:2.45;
};
canvas.onpointerup=e=>{if(sight?.id===e.pointerId&&sight.moved<8&&e.button===0)spray()};
canvas.onlostpointercapture=()=>sight=null;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();persist();notify('Grafiken pausades. Väntar på återställning…',30000)});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
document.addEventListener('contextmenu',e=>{if(!e.target.matches('textarea,input'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetInput();persist();sound()}
  else{lastTime=performance.now();if(waterRun)waterRun.stamp=lastTime;if(started)enableAudio()}
});
let lastWatch=0,idleKey='',lastTime=performance.now(),lag=0,renderTime=0,qualityTime=lastTime;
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
    while(lag>=1/120){step(1/120,0);lag-=1/120}
    if(waterRun)syncWaterClock(performance.now());
    network.tick(dt,now);
  }
  if(app&&now-lastWatch>250){lastWatch=now;tickClock()}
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
if(save.done.length)$('continue').textContent=tourDone()+' av 8 uppdrag klara  ·  '+cost(save.cash);
requestAnimationFrame(frame);
