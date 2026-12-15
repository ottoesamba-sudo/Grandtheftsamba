const pageNames={talk:'Samtal',venue:'På plats',prism:'Prismat',vital:'Hälsa & butik'};
const puzzleIcons=['◆','●','▲','■'];
let puzzle=null,dialogue=null;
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
    if(n.dead)continue;
    let d=dist(avatar,n);
    if(d<best){best=d;o=n}
  }
  return o;
}
function actionLabel(){
  if(duel||entry||downUntil)return '';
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
  if(app||entry||duel||downUntil||photoMode||!started||driving())return;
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
function dNearGoal(){return job&&job.stage===0&&dist(avatar,job.route.points[0])<9.6}
function beginPuzzle(j=null,place=null){
  if(duel||!j&&!place)return;
  const length=place?4:4+j.route.k;
  puzzle={j,place,index:0,pattern:Array.from({length},()=>floor(Math.random()*4))};
  phone('prism');
}
function prismPage(){
  if(!puzzle)return '';
  const {index,pattern,place,j}=puzzle;
  return card(place?.name||j.route.title,para('Välj formerna från vänster till höger. Vid fel börjar följden om.')+
    '<div class="symbols">'+pattern.map((v,k)=>'<b class="'+(k<index?'ok':k===index?'next':'')+'">'+puzzleIcons[v]+'</b>').join('')+'</div>'+
    '<div class="tiles">'+puzzleIcons.map((s,i)=>btn(s,'symbol:'+i)).join('')+'</div>')+btn('Avbryt','abort','wide');
}
function selectShape(i){
  if(!puzzle||app!=='prism')return;
  let {pattern,index,place,j}=puzzle;
  if(pattern[index]!==i){puzzle.index=0;tone(123,.19);phone('prism');return}
  tone(450+index*87,.14);
  if(++puzzle.index<pattern.length)return phone('prism');
  puzzle=null;phone('');
  if(j&&j===job){
    j.solved=true;j.declined=false;stepJob();alertCity(2);
    notify('Prismat klart · kör till nästa port');
  }else if(place&&insidePlace()===place){
    const amount=place.type==='bank'?340:place.type==='gem'?235:135;
    place.until=playTime+150;
    transact(amount,'Kupp · '+place.name);alertCity(2);persist();
    notify('Kupp klar · +'+cost(amount));
  }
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
    card('Minikupp',para('Klara symbolpusslet för en belöning och en polisjakt.')+btn('Acceptera kupp','mini','wide')))+btn('Tillbaka','resume','wide');
}
function showJobs(capers){
  const cards=routes.map((r,i)=>{
    if(!!r.heist!==capers)return '';
    const done=save.done.includes(i),active=job?.i===i;
    return card((done?'✓ ':'')+r.title,para(r.desc)+para(cost(done?round(r.pay*.5):r.pay)+(r.limit?'  ·  '+r.limit+' s':'')+
      (save.best[i]?'  ·  Rekord '+save.best[i].toFixed(1)+' s':''))+
      btn(active?'Fortsätt':done?'Spela igen':'Tacka ja','job:'+i,active?'':'primary'),active);
  }).join('');
  return '<h2>'+(capers?'Kupper · '+(save.done.length-tourDone())+' / '+heists.length:'Turnén · '+tourDone()+' / '+tourCount)+'</h2>'+
    para(capers?'Kör till första porten, lös symbolpusslet och nå målet i tid.':'Välj själv när du vill börja. Varje slutfört uppdrag ger pengar.')+
    (job?btn('Avbryt '+job.route.title,'stop','wide')+'<br><br>':'')+cards;
}
function menuAction(op,value,i){
  const place=insidePlace();
  switch(op){
    case 'trip':replenishRides();travel(i);return true;
    case 'offer':phone('missions');$('inside').querySelector('[data-do="job:'+i+'"]')?.scrollIntoView({block:'center'});return true;
    case 'abort':if(puzzle?.j)setJob(null);puzzle=null;phone('');return true;
    case 'symbol':selectShape(i);return true;
    case 'cycle':
      if(network.state==='live'&&!network.host){notify('Värden styr tiden');return true}
      save.cycle=['auto','day','night'][i];
      if(i)save.hour=i===1?12:22;
      break;
    case 'repair':repair();phone('car');return true;
    case 'mini':
      if(place&&!(place.until>playTime)&&!driving())beginPuzzle(null,place);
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
