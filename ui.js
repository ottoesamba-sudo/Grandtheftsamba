const paths={
  kit:'M3 7h18v13H3zM8 7V4h8v3M9 13.5h6M12 10.5v6',
  heart:'M12 21 3.9 13A5.88 5.88 0 0 1 12 4.5 5.88 5.88 0 0 1 20.1 13Z',
  spark:'M14 2 4 14h7l-1 8 10-12h-7z',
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
  radio:['Radio','#de5549'],settings:['Val','#5a7784'],guide:['Guide','#18728e']
};
const timeText=()=>[floor(save.hour),floor((save.hour%1)*60)].map(n=>String(n).padStart(2,'0')).join(':');
const cost=x=>x.toLocaleString('sv-SE')+' S';
function notify(s,ms=2800){
  $('toast').textContent=s;$('toast').hidden=false;toastEnd=performance.now()+ms;
}
function drawMap(el,big){
  let g=el.getContext('2d'),n=el.width,k=n/(big?680:205);
  let p=big?point(0,0):avatar;
  g.setTransform(k,0,0,k,n/2-p.x*k,n/2-p.z*k);
  g.fillStyle='#13566a';g.fillRect(p.x-500,p.z-500,1000,1000);
  g.fillStyle='#b8a585';g.fillRect(-287,-307,594,614);
  g.fillStyle='#283b48';g.fillRect(-249,-249,498,498);
  g.fillStyle='#3d7a66';for(let a of parks)g.fillRect(a.x-31,a.z-31,62,62);
  g.fillStyle='#354c5a';for(let a of blocks)g.fillRect(a.x-a.w,a.z-a.d,2*a.w,2*a.d);
  g.fillStyle='#86939b';
  for(let i=-240;i<=240;i+=80){g.fillRect(i-6,-246,12,492);g.fillRect(-246,i-6,492,12)}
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
    for(let [s,x,z] of [['VILA VELHA',-141,-130],['CENTRO',36,44],['MARINA',-49,286],['FAROL',135,-266]]){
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
  if(n.state==='off')return card('Spela med en vän',para('Skapa ett privat rum för två eller skriv in din väns rumskod.')+
    btn('Skapa rum','host','primary wide')+'<input autocomplete="off" placeholder="Rumskod" aria-label="Rumskod" id="code" maxlength="8">'+btn('Anslut','join','wide')+
    (n.error?para(n.error):''))+para('Ansluter via PeerJS och WebRTC. Dela bara koden med en vän du känner. Direktanslutning kan visa din IP-adress för den andra spelaren.');
  let html=n.state==='waiting'?card('Väntar på en vän','<h2 class="code">'+n.code+'</h2>'+btn('Kopiera kod','copy','primary wide')+para('Din vän öppnar Vänner och anger koden. Du kan köra under tiden.')):
    n.state==='joining'?card('Ansluter…',para('Letar efter rummet.')):
    card('Två spelare anslutna',para('Orange prick visar din vän. Dela nya inlägg i Onda eller kör Strandduellen.')+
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
  if(app==='feed'&&$('caption'))draft=$('caption').value;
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
  $('ptitle').textContent=page==='vital'?'Hälsa & butik':home?'':paused?(network.state==='live'?'Spelmeny':'Paus'):apps[page][0];
  let html='',area=$('inside');
  switch(page){
    case 'home':
      html='<section class="widget"><strong>'+timeText()+'</strong>'+para(district(avatar)+'  ·  '+cost(save.cash))+'</section><div class="apps">'+
        Object.entries(apps).map(([k,[name,col]])=>btn('<i style="background:'+col+'">'+icon(k)+'</i>'+name,k)).join('')+'</div>';break;
    case 'vital':html=vitalPage();break;
    case 'guide':
      html=card('Välkommen till Costa Azul',para('Följ de gröna portarna. Du tjänar S på uppdrag och gula solmärken. Köp bilar i garaget. Dina framsteg sparas på den här enheten.'))+
        card('Vital · Medkits',para('Krockar i hög fart kostar HP. Stanna vid ett grönt plus och tryck på Butik eller B. Ett medkit kostar 25 S och ger upp till 50 HP. Tryck på väskan eller H för att läka. Vid noll HP kommer du tillbaka vid närmaste butik.'))+
        card('Stjärnjakt',para('Gå ur bilen vid strandvägen eller en butik. Tryck på blixten eller F för ett arkadskott. Rosa stjärnor i närheten ger 10 S per träff.'))+
        card('Pekskärm',para('Styr med vänster tumme. Håll den gröna pedalen för gas. Bromsa och håll kvar för att backa. Handbromsen hjälper i snäva svängar. Stanna och tryck på dörren för att gå ur. Dra över spelvärlden för att se dig omkring.'))+
        card('Till fots',para('Använd styrspaken för att springa. Du kan simma vid stranden eller gå till en parkerad bil och trycka på dörren.'))+
        card('Tangentbord',para('WASD eller piltangenter styr. Mellanslag är handbroms eller hopp. Skift gör att du springer. Dra för att rotera kameran. E byter färdsätt, M öppnar kartan, P öppnar mobilen och Esc pausar.'));break;
    case 'map':
      html='<canvas id="bigMap" width="640" height="640"></canvas>'+
        btn(icon('kit')+' Närmaste butik · '+round(dist(avatar,nearestShop()))+' m','shopGPS','primary wide')+
        para('Grönt plus • Vital medkits\nTryck på kartan eller välj en plats för att sätta ett mål. Det avbryter ditt pågående uppdrag.')+
        para('Gul • Solmärken '+save.found.length+'/12\nLila • Egen bil     Orange • Vän')+
        (wp?btn('Ta bort mål','clear'): '')+locations.map(([s],i)=>btn(s,'nav:'+i)).join('');break;
    case 'missions':
      html='<h2>Turnén · '+save.done.length+' / '+routes.length+'</h2>'+para(save.done.length===8?'Hela turnén är klar! Försök slå dina bästa tider.':'Välj ett uppdrag. Du kan även köra fritt.')+
        (job?btn('Avbryt uppdrag','stop','wide')+'<br><br>':'')+
        routes.map((r,i)=>{
          const done=save.done.includes(i),active=job?.i===i;
          return card((done?'✓ ':'')+(i+1)+'. '+r.title,para(r.desc)+para(cost(done?round(r.pay*.5):r.pay)+(r.limit?'  ·  '+r.limit+' s':'')+
            (save.best[i]?'  ·  Rekord '+save.best[i].toFixed(1)+' s':''))+
            btn(active?'Fortsätt':done?'Spela igen':'Starta','job:'+i,active?'primary':''),active);
        }).join('');break;
    case 'car':
      html='<h2>'+cost(save.cash)+'</h2>'+para('Välj färg på din bil. Hämta den till närmaste väg.')+
        '<section>'+paints.map((n,i)=>'<button aria-label="Lack '+(i+1)+'" style="background:#'+n.toString(16).padStart(6,'0')+'" class="swatch '+(i===save.colors[save.model]?'selected':'')+'" data-do="paint:'+i+'"></button>').join('')+'</section>'+
        catalog.map((c,i)=>card(c.name,para(round(c.speed*3.6)+' km/h  ·  '+['Sportkupé','Terrängbil','Tävlingsbil'][i])+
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
        card('Spelvärld',btn(save.sound?'Ljud på':'Ljud av','sound')+btn('Byt kameravstånd','zoom')+btn('Byt tid på dygnet','hour')+btn('Tillbaka till vägen','reset'))+
        card('Framsteg',para(save.done.length+' av 8 uppdrag · '+save.found.length+' av 12 solmärken · '+save.owned.length+' av 3 bilar'));break;
    case 'pause':
      html=card('Costa Azul',para(district(avatar)+'  ·  '+cost(save.cash))+(network.state==='live'?para('Spelet fortsätter medan du är online.'):'')+
        btn('Fortsätt','resume','primary wide')+btn('Inställningar','settings','wide')+btn('Så spelar du','guide','wide')+btn('Tillbaka till vägen','reset','wide')+btn('Till startmenyn','quit','wide'));break;
  }
  area.innerHTML=html;area.scrollTop=0;
  if(page==='map'){
    drawMap($('bigMap'),true);
    $('bigMap').onclick=e=>{
      let r=e.currentTarget.getBoundingClientRect();
      navigate(point(clamp(((e.clientX-r.left)/r.width-.5)*680,-305,310),clamp(((e.clientY-r.top)/r.height-.5)*680,-310,310)));
    };
  }
  if(page==='feed'){$('caption').value=draft;renderPosts()}
}
function navigate(pos){
  if(duel)return notify('Slutför loppet först');
  setJob(null);wp=pos;phone('');notify('GPS aktiverad');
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
  if(duel&&['get','reset','job','stop','clear','paint'].includes(op))return notify('Slutför loppet först');
  switch(op){
    case 'shopGPS':return navigate(nearestShop());
    case 'buyKit':if(app==='vital'){buyKit();phone('vital')}return;
    case 'heal':if(app==='vital'){heal();phone('vital')}return;
    case 'resume':return phone('');
    case 'quit':network.leave();started=false;phone('');$('splash').hidden=false;persist();return;
    case 'job':if(job?.i!==i)setJob(i);return phone('');
    case 'stop':setJob(null);return phone('');
    case 'clear':wp=null;return phone('');
    case 'nav':return navigate(point(...locations[i].slice(1)));
    case 'paint':save.colors[save.model]=i;if(driving()&&!avatar.loan)avatar.color=i;if(personal)personal.color=i;break;
    case 'get':
      if(!save.owned.includes(i)){
        if(save.cash<catalog[i].cost)return notify('Du behöver '+cost(catalog[i].cost-save.cash)+' till');
        save.cash-=catalog[i].cost;save.owned.push(i);
      }
      save.model=i;summon();persist();phone('');return notify(catalog[i].name+' är här!');
    case 'reset':summon();return phone('');
    case 'hour':if(network.state==='live'&&!network.host)return notify('Värden styr tiden');save.hour=(save.hour+6)%24;break;
    case 'sound':save.sound=!save.sound;break;
    case 'zoom':zoom=zoom===1?1.38:1;return phone('');
    case 'steer':save.steer=i;break;
    case 'gfx':save.graphics=i;resetQuality();break;
    case 'music':save.radio=i;if(i)save.sound=true;break;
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
