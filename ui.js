const paths={
  kit:'M3 7h18v13H3zM8 7V4h8v3M9 13.5h6M12 10.5v6',
  heart:'M12 21 3.9 13A5.88 5.88 0 0 1 12 4.5 5.88 5.88 0 0 1 20.1 13Z',
  trips:'M3 9 21 3l-6 18-3-8-9-4z',
  wallet:'M3 7l14-4v4M3 7h18v13H3zM21 11h-7v5h7M17 13.5h.3',
  clock:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 6v6l4 2',
  heists:'M2 9l5-6h10l5 6-10 12zM2 9h20M12 21 8 9l4-6 4 6-4 12',

  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
  pause:'M8 5v14M16 5v14',back:'M15 5l-7 7 7 7',x:'M5 5l14 14M19 5L5 19',
  gas:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2zM10 6v12M14 6v12',
  brake:'M4 6h16q2 0 2 2v8q0 2-2 2H4q-2 0-2-2V8q0-2 2-2M7 10v4M12 10v4M17 10v4',
  drift:'M6 15h12l2-7H4l2 7ZM5 8l2-4h10l2 4M8 16q-5 2-2 4M16 16q-5 2-2 4',
  door:'M4 20V9l6-6h10v17zM5 10h14M14 14h2',
  car:'M3 16v-6l3-6h12l3 6v6H3ZM3 10h18M5 17v2M19 17v2M6 13h2M16 13h2',
  map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
  missions:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
  online:'M15 20v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4q6 3 0 7M17 14q4 1 4 6',
  feed:'M2 12q0-9 10-9t10 9q0 9-10 9l-5-1-5 2 1-6-1-4M7 10h10M7 14h6',
  camera:'M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v11q0 1-2 1H4q-2 0-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  radio:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l11-2',
  settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  guide:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9q0-3 3-3t3 3q0 2-3 3v2M12 17v.2',
  arrow:'M4 12h16M14 6l6 6-6 6',jump:'M12 20V4M5 11l7-7 7 7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const apps={
  map:['Karta','#0da985'],missions:['Uppdrag','#eb8b38'],feed:['Onda','#ed5377'],
  camera:['Kamera','#293956'],car:['Garage','#3679d8'],online:['Vänner','#7853e2'],
  trips:['Resor','#d4613d'],heists:['Kupper','#98366b'],wallet:['Plånbok','#17795e'],clock:['Klocka','#233046'],
  radio:['Radio','#de5549'],settings:['Val','#5a7784'],guide:['Guide','#18728e']
};
const timeText=()=>[floor(save.hour),floor((save.hour%1)*60)].map(n=>String(n).padStart(2,'0')).join(':');
const cost=x=>x.toLocaleString('sv-SE')+' S';
function notify(s,ms=2800){
  $('toast').textContent=s;$('toast').hidden=false;toastEnd=performance.now()+ms;
}
const placeMarks={
  bank:['$','Bank','#167262'],gem:['◆','Smycken','#96521c'],food:['M','Mat','#ba412d'],
  juice:['J','Juice','#378035'],club:['♫','Klubb','#94369d'],garage:['V','Verkstad','#325eac'],house:['⌂','Villa','#675282']
};
function mapKey(){
  return '<div class="mapLegend">'+Object.values(placeMarks).map(([m,title,c])=>
    '<span><i style="background:'+c+'">'+m+'</i>'+title+'</span>').join('')+'</div>';
}
function drawMap(el,big){
  let g=el.getContext('2d'),n=el.width,k=n/(big?918:205);
  let p=big?point(-102,0):avatar;
  g.setTransform(k,0,0,k,n/2-p.x*k,n/2-p.z*k);
  g.fillStyle='#13566a';g.fillRect(p.x-500,p.z-500,1000,1000);
  g.fillStyle='#b8a585';g.fillRect(-527,-307,834,614);
  g.fillStyle='#283b48';g.fillRect(-489,-249,738,498);
  g.fillStyle='#3d7a66';for(let a of parks)g.fillRect(a.x-31,a.z-31,62,62);
  g.fillStyle='#354c5a';for(let a of blocks)g.fillRect(a.x-a.w,a.z-a.d,2*a.w,2*a.d);
  g.fillStyle='#86939b';
  for(let i=-480;i<=240;i+=80)g.fillRect(i-6,-246,12,492);
  for(let i=-240;i<=240;i+=80)g.fillRect(-486,i-6,732,12);
  g.fillStyle='#192837';g.fillRect(-470,-291,365,20);g.fillRect(297,101,22,6);
  for(let v of venues){g.fillStyle='#'+v.color.toString(16).padStart(6,'0');g.fillRect(v.x-9,v.z-7,18,14)}
  const line=pathTo(avatar,target());
  if(line.length){
    g.beginPath();for(let {x,z} of line)g.lineTo(x,z);g.lineJoin='round';
    g.lineWidth=big?8:4.3;g.strokeStyle='#143738';g.stroke();g.lineWidth=big?5:2.8;g.strokeStyle='#6bffd4';g.stroke();
  }
  function dotAt(v,col,r=6){
    g.fillStyle=col;g.beginPath();g.arc(v.x,v.z,big?r*1.6:r*.8,0,tau);g.fill();g.strokeStyle='#142a35';g.lineWidth=big?3:1.2;g.stroke();
  }
  if(big){
    g.font='bold 19px sans-serif';g.textAlign='center';
    for(let [s,x,z] of [['FLYGPLATS',-310,-275],['MIRANTE',-361,-135],['BAIRRO ALTO',-387,-191],['PORTO OESTE',-389,135],['VILA VELHA',-141,-130],['CENTRO',36,44],['MARINA',-49,286],['FAROL',135,-266]]){
      g.fillStyle='#132738';g.fillText(s,x,z+2);g.fillStyle='#fff';g.fillText(s,x,z);
    }
  }
  tokens.forEach((v,i)=>{if(!save.found.includes(i))dotAt(v,'#ffd44d',4)});
  for(let s of shops){
    if(!big&&dist(s,p)>110)continue;
    let a=big?10:6;
    dotAt(s,'#008166',big?9:10);
    g.fillStyle='#b4ffdf';g.fillRect(s.x-a,s.z-a*.27,2*a,a*.54);g.fillRect(s.x-a*.27,s.z-a,a*.54,2*a);
  }
  for(let o of patrols)if(o.active||!o.heavy)dotAt(o,o.heavy?'#aab862':o.active?'#ff5366':'#599aff',o.heavy?6:4);
  for(let o of flyers)if(o.y>1){
    dotAt(o,'#f2edfc',8);
    g.strokeStyle='#4b457a';g.lineWidth=big?3.2:1.75;
    const r=big?7:4;
    g.beginPath();g.moveTo(o.x-r,o.z-r);g.lineTo(o.x+r,o.z+r);g.moveTo(o.x-r,o.z+r);g.lineTo(o.x+r,o.z-r);g.stroke();
  }
  for(let o of officers)if(o.phase==='chase')dotAt(o,'#79d4ff',3.3);
  for(let o of parked)if(o.model>=5)dotAt(o,'#ffc399',5);
  // Draw at a fixed display size on the large map. The same badges are
  // used in the map key and on the rotating player's local radar.
  const radius=big?17:9;
  for(const v of venues){
    if(!big&&dist(v,p)>120)continue;
    const [glyph,,color]=placeMarks[v.type];
    const loc=v.entry;
    g.beginPath();g.arc(loc.x,loc.z,radius,0,tau);
    g.fillStyle=color;g.fill();g.lineWidth=big?2.75:1.55;g.strokeStyle='#e3f7ff';g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';
    g.font='900 '+(big?21:12)+'px Arial,sans-serif';
    g.fillText(glyph,loc.x,loc.z+.65);
  }
  if(personal)dotAt(personal,'#a69bff');
  if(friend)dotAt(friend,'#ff9348',7);
  if(target())dotAt(target(),'#76ffce',8);
  g.save();g.translate(avatar.x,avatar.z);g.rotate(avatar.a);
  if(big)g.scale(2,2);
  g.beginPath();g.moveTo(0,-10);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath();
  g.strokeStyle='#092037';g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.fill();g.restore();
}
const btn=(text,action,style='')=>'<button class="'+style+'" data-do="'+action+'">'+text+'</button>';
const card=(title,body,active=false)=>'<section class="'+(active?'active':'')+'"><h3>'+title+'</h3>'+body+'</section>';
const para=text=>'<p>'+text+'</p>';
const defaultPosts=[
  {id:'CAFE',who:'Clube do Sol',text:'Följ de gula prickarna på kartan. Det finns tolv solmärken på ön, värda 90 S styck!'},
  {id:'AZUL',who:'Lia • Costa Azul',text:'Testa strandvägen när solen går ner. Mobilens kamera tar bilder direkt i spelet.'}
];
let draft='',picture='';
function renderPosts(){
  const list=$('posts');if(!list)return;
  list.replaceChildren();
  for(let post of [...roomPosts,...save.posts,...defaultPosts]){
    const el=document.createElement('section'),title=document.createElement('h3'),p=document.createElement('p');
    title.textContent=post.who;p.textContent=post.text;el.append(title,p);
    if(post.photo){let img=document.createElement('img');img.src=post.photo;img.alt='Foto från Costa Azul';el.append(img)}
    const like=document.createElement('button'),inRoom=roomPosts.includes(post);
    const yes=inRoom?post.liked:save.likes.includes(post.id);
    like.textContent=(yes?'♥':'♡')+'  '+(Number(!!yes)+Number(!!post.likedByFriend));
    if(yes)like.style.color='#ff8095';
    like.onclick=()=>{
      if(inRoom){post.liked=!yes;network.send({t:'like',id:post.id,yes:!yes})}
      else{save.likes=save.likes.filter(id=>id!==post.id);if(!yes)save.likes.push(post.id);persist()}
      renderPosts();
    };
    el.append(like);list.append(el);
  }
}
function onlinePage(){
  let n=network;
  if(['local','prepare','offer','answer'].includes(n.state))return localPage();
  if(n.state==='off')return card('Spela med en vän',para('Skapa ett privat rum för två eller skriv in din väns rumskod.')+
    btn('Skapa rum','host','primary wide')+'<input autocomplete="off" placeholder="Rumskod" aria-label="Rumskod" id="code" maxlength="8">'+btn('Anslut','join','wide')+
    (n.error?para(n.error):''))+
    (window.RTCPeerConnection?btn('Samma wifi · utan rumskod','local','wide'):'')+
    (window.BroadcastChannel?btn('Två fönster på en enhet','windows','wide'):'')+
    para('Rumskoder för internet använder PeerJS och WebRTC. Dela bara koden med en vän du känner. Direktanslutning kan visa din IP-adress för den andra spelaren.');
  let html=n.state==='waiting'?card('Väntar på en vän','<h2 class="code">'+n.code+'</h2>'+btn('Kopiera kod','copy','primary wide')+para(n.code.startsWith('L-')?'Öppna spelet i ett andra fönster i samma webbläsare och ange koden i Vänner. Bara värdens framsteg sparas.':'Din vän öppnar Vänner och anger koden. Du kan köra under tiden.')):
    n.state==='joining'?card('Ansluter…',para('Letar efter rummet.')):
    card('Två spelare anslutna',(n.code.startsWith('L-')?para('Lokalt rum · endast värden sparar framsteg. Ladda om gästens fönster för att återgå till vanligt spel.'):'')+para('Orange prick visar din vän. Dela nya inlägg i Onda eller kör Strandduellen.')+
      btn('Hitta min vän','locate')+(duel?btn('Avbryt lopp','endrace'):n.requested?para('Väntar på svar…'):n.host?btn('Bjud in till lopp','invite','primary'):n.incoming?btn('Acceptera lopp','accept','primary'):para('Värden kan bjuda in till lopp.'))+
      para('Ett lopp avbryter ditt nuvarande uppdrag.'));
  return html+btn('Lämna rummet','leave','wide');
}
function vitalPage(){
  const s=nearestShop(),d=round(dist(avatar,s)),here=canShop();
  const status='<div class="vitalHead"><i>'+icon('kit')+'</i><div><b>VITAL</b><br>'+s.name+' · '+d+' m</div></div>';
  const content=card('Medkit',para('Återställer upp till 50 HP. Du kan bära fem medkits.')+
    '<div class="vitalStats"><b>'+save.hp+' HP</b><span>'+save.kits+' / '+kitLimit+' i väskan</span><b>'+cost(save.cash)+'</b></div>'+
    (here?btn('Köp medkit · '+cost(kitPrice),'buyKit','primary wide'):
    para(duel?'Butiken öppnar efter loppet.':d<=7?'Stanna för att handla.':'Stanna vid butikens gröna plustecken för att handla. Ett medkit kostar '+cost(kitPrice)+'.'))+
    (save.kits?btn('Använd medkit','heal','wide'):''));
  return status+content+(here||duel?'':btn('Visa närmaste butik på GPS','shopGPS','primary wide')+
    (job?para('GPS till butiken avbryter ditt uppdrag.'):''));
}
function openVital(){
  if(started&&!app&&!photoMode)phone('vital');
}
function kitAction(){
  if(!started||app||photoMode)return;
  if(save.kits&&save.hp<100)heal();else openVital();
}

function phone(page){
  if(downUntil&&page)return;
  if(app==='feed'&&$('caption'))draft=$('caption').value;
  if(waterRun&&network.state!=='live'&&!page)waterRun.stamp=performance.now();
  app=page;resetInput();$('overlay').hidden=!app;
  paused=app==='pause';
  $('hud').hidden=!!app||!started||photoMode;
  if(!page)return;
  if(page==='camera'){
    photoMode=true;phone('');$('photo').hidden=false;return;
  }
  let home=page==='home';
  $('home').style.visibility=home||!started||paused?'hidden':'visible';
  $('phone').classList.toggle('wall',home);
  $('phTime').textContent=timeText();$('signal').textContent=network.state==='live'?'● 2 online':'AZUL  ▰';
  $('ptitle').textContent=pageNames[page]?pageNames[page]:home?'':paused?(network.state==='live'?'Spelmeny':'Paus'):apps[page][0];
  let html='',area=$('inside');
  switch(page){
    case 'home':
      html='<section class="widget"><strong>'+timeText()+'</strong>'+para(district(avatar)+'  ·  '+cost(save.cash))+'</section><div class="apps">'+
        Object.entries(apps).map(([k,[name,col]])=>btn('<i style="background:'+col+'">'+icon(k)+'</i>'+name,k)).join('')+'</div>';break;
    case 'trips':html=para('Res till fots direkt till en plats. Din bil står kvar.')+
      '<div class="triplist">'+landingSpots.map(([name],i)=>btn(name,'trip:'+i)).join('')+'</div>';break;
    case 'wallet':html=walletPage();break;
    case 'clock':html=clockPage();break;
    case 'talk':html=talkPage();break;
    case 'venue':html=placePage();break;
    case 'vital':html=vitalPage();break;
    case 'guide':
      html=card('Välkommen till Costa Azul',para('Välj Uppdrag eller Kupper och tacka ja för att börja. Du kan också köra fritt. Resor tar dig till fordon och butiker. Dina framsteg sparas på den här enheten.'))+
        card('Vital · Medkits',para('Krockar i hög fart kostar HP. Stanna vid ett grönt plus och tryck på Butik eller B. Ett medkit kostar 25 S och ger upp till 50 HP. Tryck på väskan eller H för att läka. Vid noll HP förlorar du upp till 50 S och kommer tillbaka vid närmaste Vital.'))+
        card('Fordon',para('Välj Resor och gå fram till ett fordon. Använd dörrknappen eller E. Ett flygplan lyfter när du håller gasen intryckt. Bromsa över land för att gå ner. Båtar finns vid bryggan.'))+
        card('Verkstad och radio',para('Tryck på fordonets skick för att reparera. Gå in på Oficina 77 för uppgraderingar. Välj en station i Radio när du kör.'))+
        card('I stan',para('Gå in genom en öppen entré och tryck på platsens namn. Prata med personer via F eller pratknappen. Banken tar emot insättningar. Bossa har dansgolv och juice.'))+
        card('Vattenpistol',para('Ta fram den med Q till fots. Vrid kameran och tryck på Spruta eller håll R. När någon halkar kommer polisen.'))+
        card('Vattenkupp',para('Gå in i en butik eller bank till fots och tryck på Vattenkupp eller Q. Håll dig i lokalen i 10 sekunder för att få pengarna. Om du lämnar lokalen avbryts kuppen.'))+
        card('Polis',para('Gula stjärnor visar hur intensiv jakten är. Flera händelser under samma jakt höjer nivån. Från fyra stjärnor ansluter en helikopter och från fem kommer militärens bandfordon.'))+
        card('Pekskärm',para('Styr med vänster tumme. Håll den gröna pedalen för gas. Bromsa och håll kvar för att backa. Handbromsen hjälper i snäva svängar. Stanna och tryck på dörren för att gå ur. Dra över spelvärlden för att se dig omkring.'))+
        card('Till fots',para('Använd styrspaken för att springa. Du kan simma vid stranden eller gå till en parkerad bil och trycka på dörren.'))+
        card('Tangentbord',para('WASD styr. Vänster- och högerpil vrider kameran. Mellanslag är handbroms eller hopp. Skift gör att du springer. Dra för att rotera kameran. E byter färdsätt, M öppnar kartan, P öppnar mobilen och Esc pausar.'));break;
    case 'map':
      html='<canvas id="bigMap" width="640" height="640"></canvas>'+mapKey()+
        btn(icon('kit')+' Närmaste butik · '+round(dist(avatar,nearestShop()))+' m','shopGPS','primary wide')+
        para('Grönt plus • Vital medkits\nTryck på en symbol för GPS till entrén. Tryck på kartan för att välja ett eget mål. Det avbryter ditt pågående uppdrag.')+
        para('Gul • Solmärken '+save.found.length+'/12\nLila • Egen bil     Orange • Vän')+
        (wp?btn('Ta bort mål','clear'): '')+locations.map(([s],i)=>btn(s,'nav:'+i)).join('');break;
    case 'missions':case 'heists':html=showJobs(page==='heists');break;
    case 'car':
      html='<h2>'+cost(save.cash)+'</h2>'+
        card('Skick · '+round(condition())+' %', (repairFee()?btn(condition()<20&&save.cash<repairFee()?'Nödhjälp':'Reparera · '+cost(repairFee()),'repair','primary'):'')+btn('Till verkstaden','trip:'+landingSpots.findIndex(([s])=>s==='Oficina 77')))+
        para('Välj lack. Du hittar motorcyklar, båtar och flygplan i Resor.')+
        '<section>'+paints.map((n,i)=>'<button aria-label="Lack '+(i+1)+'" style="background:#'+n.toString(16).padStart(6,'0')+'" class="swatch '+(i===save.colors[save.model]?'selected':'')+'" data-do="paint:'+i+'"></button>').join('')+'</section>'+
        catalog.slice(0,6).map((c,i)=>card(c.name,para(round(c.speed*3.6)+' km/h  ·  '+['Sportkupé','Terrängbil','Tävlingsbil','Supersport','Hyperbil','Motorcykel'][i])+
          btn(save.owned.includes(i)?'Hämta bilen':'Köp för '+cost(c.cost),'get:'+i,'primary'),save.model===i)).join('');break;
    case 'feed':
      html=card('Onda',para(network.state==='live'?'Nya inlägg delas med din vän tills ni lämnar rummet. Äldre lokala inlägg delas aldrig.':'Bara du ser dina lokala inlägg. Anslut en vän för att dela nya inlägg.')+
        (picture?'<img alt="Ditt foto" src="'+picture+'">'+btn('Ta bort bilden','discard'):'')+
        '<textarea id="caption" maxlength="160" rows="2" placeholder="Vad händer i Costa Azul?"></textarea>'+
        btn(icon('camera')+' Foto','camera')+btn(network.state==='live'?'Dela med vän':'Publicera lokalt','post','primary'))+'<div id="posts"></div>';break;
    case 'online':html=onlinePage();break;
    case 'radio':
      html=card('Rádio Costa',para('Originalmusik från ön. Välj station för att växla rytm.')+
        ['Av','Sol FM  •  104 BPM','Noite  •  126 BPM'].map((s,i)=>btn(s,'music:'+i,'wide '+(save.radio===i?'primary':''))).join(''));break;
    case 'settings':
      html=card('Grafik'+(frameRate?' · '+frameRate+' bilder/s':''),para('Auto anpassar skärpa och skuggor. Sparläge minskar belastningen och begränsar spelet till 30 bilder/s.')+
        ['Auto','Sparläge','Hög'].map((s,i)=>btn(s,'gfx:'+i,save.graphics===i?'primary':'')).join(''))+
        card('Styrkänslighet',para('Gäller både kameran och bilen.')+[[.78,'Mjuk'],[1,'Direkt'],[1.23,'Snabb']].map(([v,s])=>btn(s,'steer:'+v,save.steer===v?'primary':'')).join(''))+
        card('Spelvärld',btn(save.sound?'Ljud på':'Ljud av','sound')+btn('Byt kameravstånd','zoom')+btn('Dag och natt','clock')+btn('Tillbaka till vägen','reset'))+
        card('Framsteg',para(tourDone()+' av 8 uppdrag · '+save.found.length+' av 12 solmärken · '+save.owned.length+' av 6 fordon'));break;
    case 'pause':
      html=card('Costa Azul',para(district(avatar)+'  ·  '+cost(save.cash))+(network.state==='live'?para('Spelet fortsätter medan du är online.'):'')+
        btn('Fortsätt','resume','primary wide')+btn('Inställningar','settings','wide')+btn('Så spelar du','guide','wide')+btn('Tillbaka till vägen','reset','wide')+btn('Till startmenyn','quit','wide'));break;
  }
  area.innerHTML=html;area.scrollTop=0;tickClock();
  if(page==='map'){
    drawMap($('bigMap'),true);
    $('bigMap').onclick=e=>{
      let r=e.currentTarget.getBoundingClientRect();
      const tap=point(((e.clientX-r.left)/r.width-.5)*918-102,((e.clientY-r.top)/r.height-.5)*918);
      const nearest=venues.reduce((a,v)=>dist(v.entry,tap)<dist(a.entry,tap)?v:a);
      navigate(dist(tap,nearest.entry)<max(21,918/r.width*12)?nearest.entry:point(clamp(tap.x,-528,350),clamp(tap.z,-325,325)));
    };
  }
  if(page==='feed'){$('caption').value=draft;renderPosts()}
}
function navigate(pos){
  if(duel||waterRun)return notify('Slutför loppet eller kuppen först');
  setJob(null);wp=pos;phone('');
  const place=venues.find(v=>v.entry===pos);
  notify(place?'GPS · '+place.name:'GPS aktiverad');
}
function postNow(){
  let text=$('caption').value.trim().slice(0,160);
  if(!text&&!picture)return notify('Skriv en text eller ta ett foto');
  let post={text,photo:picture,id:uid(),who:'Du • '+district(avatar)};
  if(network.state==='live'){
    network.send({t:'post',...post});roomPosts.unshift(post);roomPosts.splice(16);
  }else{
    save.posts.unshift(post);save.posts.splice(14);
    save.likes=save.likes.filter(id=>[...save.posts,...defaultPosts].some(p=>p.id===id));persist();
  }
  $('caption').value=draft=picture='';phone('feed');
}
$('inside').onclick=async e=>{
  let el=e.target.closest('button[data-do]');if(!el)return;
  let [op,value]=el.dataset.do.split(':'),i=Number(value);
  if(apps[op])return phone(op);
  if(waterRun&&['get','reset','job','stop','quit','nav','shopGPS','trip'].includes(op))return notify('Avbryt kuppen först');
  if(duel&&['get','reset','job','stop','clear','paint'].includes(op))return notify('Slutför loppet först');
  if(menuAction(op,value,i))return;
  switch(op){
    case 'shopGPS':return navigate(nearestShop());
    case 'buyKit':if(app==='vital'){buyKit();phone('vital')}return;
    case 'heal':if(app==='vital'){heal();phone('vital')}return;
    case 'resume':return phone('');
    case 'quit':network.leave();started=false;phone('');$('splash').hidden=false;persist();return;
    case 'job':
      if(job?.i!==i)setJob(i);
      phone('');return notify('Uppdrag valt · '+routes[i].title);
    case 'stop':setJob(null);return phone('');
    case 'clear':wp=null;return phone('');
    case 'nav':return navigate(venues.find(v=>v.name===locations[i][0])?.entry||point(...locations[i].slice(1)));
    case 'paint':save.colors[save.model]=i;if(driving()&&!avatar.loan)avatar.color=i;if(personal)personal.color=i;break;
    case 'get':
      if(avatar.y>1||entry)return notify('Landa först');
      if(!save.owned.includes(i)){
        if(save.cash<catalog[i].cost)return notify('Du behöver '+cost(catalog[i].cost-save.cash)+' till');
        transact(-catalog[i].cost,'Garage · '+catalog[i].name);save.owned.push(i);
      }
      save.model=i;summon();persist();phone('');return notify(catalog[i].name+' är här!');
    case 'reset':summon();return phone('');
    case 'hour':if(network.state==='live'&&!network.host)return notify('Värden styr tiden');save.hour=(save.hour+6)%24;break;
    case 'sound':save.sound=!save.sound;break;
    case 'zoom':zoom=zoom===1?1.38:1;return phone('');
    case 'steer':save.steer=i;break;
    case 'gfx':save.graphics=i;resetQuality();break;
    case 'music':save.radio=i;if(i)save.sound=true;break;
    case 'local':case 'ticketCopy':case 'ticketCreate':case 'ticketJoin':case 'ticketAnswer':
      return localRoom(op,$('ticket')?.value);
    case 'windows':return windowRoom();
    case 'host':return network.connect();
    case 'join':{let code=$('code').value.toUpperCase().trim();return code?network.connect(code):notify('Ange en rumskod')}
    case 'copy':try{await navigator.clipboard.writeText(network.code);notify('Kod kopierad')}catch{notify('Rumskod · '+network.code)}return;
    case 'locate':if(friend)return navigate(point(friend.x,friend.z));return;
    case 'leave':return network.leave();
    case 'invite':network.requested=true;network.send({t:'race'});break;
    case 'accept':network.requested=true;network.send({t:'accept'});break;
    case 'endrace':network.send({t:'cancel'});duel=null;break;
    case 'discard':picture='';break;
    case 'post':return postNow();
  }
  persist();phone(app);
};
