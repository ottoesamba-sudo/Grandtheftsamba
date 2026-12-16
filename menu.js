const pageNames={talk:'Samtal',venue:'På plats',vital:'Hälsa & butik'};
let toyOut=false,waterRun=null,dialogue=null;
const canSplash=v=>v&&v.type!=='garage'&&v.type!=='club';
const payout=v=>v.type==='bank'?340:v.type==='gem'?235:135;
function stowToy(){
  toyOut=false;waterRun=null;
}
function toggleWater(){
  if(!started||duel||photoMode||downUntil||entry||driving()||atSea(avatar))return;
  if(waterRun){stowToy();notify('Kupp avbruten');return}
  const v=insidePlace();
  if(canSplash(v)){
    if(v.until>playTime){stowToy();return notify('Nästa kupp här om '+Math.ceil(v.until-playTime)+' s')}
    if(job?.route.heist&&job.stage===0&&job.route.place!==v)
      return notify('Gå till '+job.route.place.name+' för den valda kuppen');
    waterRun={place:v,time:10,stamp:performance.now(),amount:payout(v),mission:job?.route.place===v&&job.stage===0?job:null};
    danceUntil=0;toyOut=true;phone('');tone(596,.15);
  }else{
    toyOut=!toyOut;tone(toyOut?690:370,.1);
    if(toyOut)notify('Tryck på Spruta eller håll R');
  }
}
// The physics clock caps long frames. The event clock counts all foreground
// time, without counting time paused in the phone or spent in another tab.
function syncWaterClock(now){
  if(!waterRun)return;
  const elapsed=max(0,now-waterRun.stamp);
  waterRun.stamp=now;
  tickWater(elapsed/1000);
}
function tickWater(dt){
  if(!toyOut)return;
  if(driving()||atSea(avatar)||duel||downUntil){stowToy();return}
  const run=waterRun;
  if(!run)return;
  if(insidePlace()!==run.place){stowToy();notify('Du lämnade lokalen · kuppen avbröts');return}
  const before=Math.ceil(run.time);
  run.time=max(0,run.time-dt);
  if(run.time>1e-7){
    if(before!==Math.ceil(run.time))tone(460+(10-before)*32,.08,.028);
    return;
  }
  const {place,mission,amount}=run;
  stowToy();
  place.until=playTime+150;
  transact(amount,'Vattenkupp · '+place.name);
  if(mission&&mission===job){mission.stage=1;mission.elapsed=0}
  alertCity(place.type==='bank'?6:place.type==='gem'?5:4);
  persist();tone(860,.14);tone(1190,.2,.04,'sine',.09);
  notify('+'+cost(amount)+'  ·  '+(mission?'Ta ett fordon och följ portarna':'Kupp klar'));
}
function updateWaterHud(){
  const v=insidePlace(),show=!duel&&!driving()&&!entry&&!downUntil&&!atSea(avatar);
  $('spray').hidden=!show||!toyOut;
  const el=$('water');
  el.hidden=!show;$('countdown').hidden=!waterRun;
  if(!show)return;
  const action=waterRun?'Avbryt kupp':canSplash(v)&&!(v.until>playTime)?'Vattenkupp':toyOut?'Lägg undan':'Vattenpistol';
  if($('waterText').textContent!==action)$('waterText').textContent=action;
  el.classList.toggle('on',toyOut);
  if(waterRun){
    const t=waterRun.time;
    $('runName').textContent=waterRun.place.name+'  ·  +'+cost(waterRun.amount);
    $('runSec').textContent=Math.ceil(t)+' s';
    $('runFill').style.transform='scaleX('+(1-t/10)+')';
  }
}
const locals=[
  ['Bia','Konstnär','Jag målar helst när himlen är rosa. Kolla in husen i Bairro Alto.'],
  ['Leo','Surfare','Vågorna är lugna vid östra bryggan. Har du provat att simma ut?'],
  ['Malu','Musiker','Jag letar efter en ny basgång. Testa Noite på bilradion!'],
  ['Davi','Samlare','Jag har hittat ett solmärke vid fyren. Det finns elva till någonstans.'],
  ['Caio','Cyklist','Det finns två hojar vid strandvägen. Den turkosa är min favorit.'],
  ['Nina','Arkitekt','Min favoritbyggnad här är den stora kupolen i Mirante.']
];
function nearbyPerson(){
  if(driving()||atSea(avatar))return null;
  let best=3.9,o;
  for(let group of [residents,crowd])for(let n of group){
    if(n.dead||slipping(n))continue;
    let d=dist(avatar,n);
    if(d<best){best=d;o=n}
  }
  return o;
}
function actionLabel(){
  if(duel||entry||downUntil||waterRun)return '';
  const v=insidePlace();
  if(v&&!driving())return v.name;
  if(avatar.model>=0)return '';
  const n=nearbyPerson();
  if(n)return 'Prata med '+(n.name||locals[n.style][0]);
  const car=nearVehicle();
  if(car)return car.occupied?'Ta över bilen':'Kliv i '+catalog[car.model].name;
  return '';
}
function interact(){
  if(app||entry||duel||downUntil||waterRun||photoMode||!started||driving())return;
  if(insidePlace())return phone('venue');
  dialogue=nearbyPerson();
  if(dialogue)return phone('talk');
  if(nearVehicle())beginEntry();
}
function talkPage(){
  if(!dialogue)return '';
  const n=dialogue;
  const [name,work,line]=n.name?[n.name,n.job,n.line]:locals[n.style];
  const mission=[3,2,6,1,3,7][n.style%6];
  return card(name+' · '+work,para(line)+btn('Visa '+routes[mission].title,'offer:'+mission,'wide primary')+btn('Vi ses!','resume','wide'));
}
function clockPage(){
  return '<div class="clockface '+(save.hour<6||save.hour>=18?'moon':'')+'"><small>COSTA AZUL</small><strong id="watch">'+timeText()+'</strong><span>Speltid</span></div>'+
    card('Dygn',para('Välj löpande speltid eller lås ljuset vid dag eller natt.')+
      ['Auto','Dag','Natt'].map((s,i)=>btn(s,'cycle:'+i,save.cycle===['auto','day','night'][i]?'primary':'')).join(''))+
    card('Lokal tid', '<h2 id="localTime"></h2>'+para('Klockan på din enhet'));
}
function tickClock(){
  if(!app)return;
  const str=timeText();
  if($('phTime').textContent!==str)$('phTime').textContent=str;
  if(app==='clock'){
    const now=new Date(),actual=[now.getHours(),now.getMinutes(),now.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':');
    if($('watch'))$('watch').textContent=str;
    if($('localTime'))$('localTime').textContent=actual;
  }
}
function walletPage(){
  const clean=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const item=row=>'<div class="receipt"><span>'+clean(row.at)+' · '+clean(row.label)+'</span><b class="'+(row.amount>0?'plus':'minus')+'">'+(row.amount>0?'+':'')+cost(row.amount)+'</b></div>';
  return '<div class="bankcard"><small>SAMBA &nbsp; / &nbsp; AZUL</small><h2>'+cost(save.cash)+'</h2>Bank '+cost(save.bank)+' · Smycken '+save.gems+'</div>'+
    card('Konto',para('Intjänat '+cost(save.earned)+'  ·  Utgifter '+cost(save.spent))+
    para('Besök en bank för att sätta in eller ta ut pengar. Kör 850 m på vägen utan skador för 45 S.'))+
    card('Historik',save.ledger.length?save.ledger.map(item).join(''):para('Dina transaktioner visas här.'));
}
function workshop(){
  const i=save.model,t=save.tuning[i]||{};
  return card('Verkstad · '+catalog[i].name,para('Välj din egen bil i Garage. Uppgraderingar sparas för varje modell.')+
    (t.motor?para('✓ Sportmotor'):btn('Sportmotor · 200 S','upgrade:motor','wide'))+
    (t.grip?para('✓ Sportdäck'):btn('Sportdäck · 110 S','upgrade:grip','wide'))+
    (t.stripe?btn('Byt racingrand','stripe','wide'):btn('Racingrand · 65 S','upgrade:stripe','wide'))+
    btn('Garage','car','primary wide'));
}
function placePage(){
  const v=insidePlace();
  if(!v)return para('Gå in genom entrén först.');
  const buttons={
    bank:btn('Sätt in 50 S','deposit')+btn('Ta ut 50 S','withdraw')+para('Bankkonto · '+cost(save.bank)),
    food:btn('Måltid · 15 S','food','primary')+para('Ger upp till 35 HP och full ork.'),
    juice:btn('Färsk juice · 8 S','juice','primary')+para('Ger full ork och upp till 15 HP.'),
    club:btn('Dansa','dance','primary')+btn('DJ-båset','radio')+btn('Juice · 8 S','juice'),
    gem:btn('Köp smycke · 70 S','gem')+btn('Sälj · 60 S','sell')+para('I väskan · '+save.gems),
    house:btn('Vila','rest','primary')+para('Vila en stund och återfå orken.'),
    garage:workshop()
  };
  return card(v.name,para('Kontanter · '+cost(save.cash))+buttons[v.type])+
    (v.type==='garage'||v.type==='club'?'':v.until>playTime?para('Nästa kupp om '+Math.ceil(v.until-playTime)+' s'):
    card('Vattenkupp · +'+cost(payout(v)),para('Stanna i lokalen i 10 sekunder när du har tagit fram vattenpistolen. Sedan får du pengarna och polisen börjar jaga dig.')+btn('Ta fram vattenpistolen','mini','wide primary')))+btn('Tillbaka','resume','wide');
}
function showJobs(capers){
  const cards=routes.map((r,i)=>{
    if(!!r.heist!==capers)return '';
    const done=save.done.includes(i),active=job?.i===i;
    return card((done?'✓ ':'')+r.title,para((r.heist?r.place.name+' · ':'')+r.desc)+para(cost(done?round(r.pay*.5):r.pay)+(r.limit?'  ·  '+r.limit+' s':'')+
      (save.best[i]?'  ·  Rekord '+save.best[i].toFixed(1)+' s':''))+
      btn(active?'Fortsätt':done?'Spela igen':'Tacka ja','job:'+i,active?'':'primary'),active);
  }).join('');
  return '<h2>'+(capers?'Kupper · '+(save.done.length-tourDone())+' / '+heists.length:'Turnén · '+tourDone()+' / '+tourCount)+'</h2>'+
    para(capers?'Gå in i lokalen och ta fram vattenpistolen. Efter 10 s får du pengar. Följ sedan portarna med bil eller motorcykel för en extra belöning.':'Välj själv när du vill börja. Varje slutfört uppdrag ger pengar.')+
    (job?btn('Avbryt '+job.route.title,'stop','wide')+'<br><br>':'')+cards;
}
function menuAction(op,value,i){
  const place=insidePlace();
  switch(op){
    case 'trip':replenishRides();travel(i);return true;
    case 'offer':phone('missions');$('inside').querySelector('[data-do="job:'+i+'"]')?.scrollIntoView({block:'center'});return true;
    case 'cycle':
      if(network.state==='live'&&!network.host){notify('Värden styr tiden');return true}
      save.cycle=['auto','day','night'][i];
      if(i)save.hour=i===1?12:22;
      break;
    case 'repair':repair();phone('car');return true;
    case 'mini':
      if(app==='venue'&&canSplash(place)&&!driving())toggleWater();
      return true;
    case 'deposit':case 'withdraw':case 'food':case 'juice':case 'gem':case 'sell':case 'dance':case 'rest':case 'upgrade':case 'stripe':{
      if(!place||app!=='venue'||duel)return true;
      if(op==='deposit'&&save.cash>=50){save.cash-=50;save.bank+=50}
      else if(op==='withdraw'&&save.bank>=50){save.cash+=50;save.bank-=50}
      else if(op==='gem'&&transact(-70,place.name))save.gems++;
      else if(op==='sell'&&save.gems){save.gems--;transact(60,place.name)}
      else if(op==='dance'){danceUntil=playTime+15;phone('');return true}
      else if(op==='rest')stamina=100;
      else if((op==='food'||op==='juice')&&transact(op==='food'?-15:-8,place.name)){
        stamina=100;save.hp=min(100,save.hp+(op==='food'?35:15));notify(save.hp+' HP · full ork');
      }else if(op==='upgrade'||op==='stripe'){
        const spec=save.tuning[save.model]??={};
        if(op==='stripe')spec.reverse=!spec.reverse;
        else if(!spec[value]&&transact(-({motor:200,grip:110,stripe:65})[value],'Oficina · '+catalog[save.model].name))spec[value]=true;
        else{notify('För lite pengar');return true}
      }else{notify('Kontrollera saldo eller innehåll i väskan');return true}
      break;
    }
    default:return false;
  }
  persist();phone(app);return true;
}
