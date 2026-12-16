// One invited friend. No accounts, microphone, contacts or real camera.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>alphabet[v%32]).join('');
function loadPeer(){
  if(window.Peer)return Promise.resolve();
  return new Promise((ok,fail)=>{
    let script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    script.referrerPolicy='no-referrer';
    script.onload=()=>window.Peer?ok():fail();script.onerror=fail;
    document.head.appendChild(script);
  });
}
let friend=null;
const roomPosts=[];
const network={
  state:'off',host:false,code:'',error:'',link:null,peer:null,seq:0,waiting:0,
  incoming:false,requested:false,next:0,
  redraw(){if(app==='online')phone('online')},
  leave(reason=''){
    this.seq++;clearTimeout(this.waiting);
    let p=this.peer;this.peer=null;this.link=null;this.code=this.ticket='';this.state='off';
    this.error=reason;this.incoming=this.requested=false;this.host=false;
    for(const c of traffic)c.hiddenByHost=false;
    friend=null;roomPosts.length=0;duel=null;p?.destroy();this.redraw();
    if(reason)notify(reason,4500);
  },
  connected(){
    clearTimeout(this.waiting);this.state='live';this.ticket='';this.next=0;
    if(!this.host&&dist(avatar,{x:242,z:42})<2)avatar.x=238;
    notify('Din vän är här!');this.redraw();this.sendState();
  },
  async connect(code=''){
    if(this.state!=='off')return;
    if(/^L-[A-HJ-NP-Z2-9]{6}$/.test(code))return windowRoom(code);
    if(code&&!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){
      this.error='Koden ska ha åtta tecken.';this.redraw();return;
    }
    const token=++this.seq;
    this.host=!code;this.code=code||uid();this.error='';this.state='joining';this.redraw();
    const prefix='sambacoast-v4-';
    const fail=msg=>{if(token===this.seq)this.leave(msg)};
    this.waiting=setTimeout(()=>fail('Ingen kontakt. Prova ett annat nätverk.'),24000);
    try{
      await loadPeer();if(token!==this.seq)return;
      const peer=this.peer=new window.Peer(prefix+(code?uid():this.code),{secure:true,debug:0});
      const bind=conn=>{
        if(this.link||token!==this.seq){conn.on('open',()=>conn.close());return}
        this.link=conn;
        conn.on('open',()=>{
          if(token!==this.seq)return conn.close();
          this.connected();
        });
        conn.on('data',data=>{if(token===this.seq&&this.state==='live')this.receive(data)});
        conn.on('close',()=>fail('Din vän lämnade rummet'));
        conn.on('error',()=>fail('Kontakten bröts'));
      };
      peer.on('open',()=>{
        if(token!==this.seq)return;
        if(!code){
          clearTimeout(this.waiting);this.state='waiting';this.redraw();
        }else bind(peer.connect(prefix+code,{reliable:true,serialization:'json'}));
      });
      peer.on('connection',conn=>{
        if(this.host&&conn.peer.startsWith(prefix)&&!this.link)bind(conn);
        else conn.on('open',()=>conn.close());
      });
      peer.on('error',e=>fail(e.type==='peer-unavailable'?'Hittade inte rummet. Kontrollera koden.':'Anslutningen misslyckades. Prova igen.'));
      peer.on('disconnected',()=>{if(this.state!=='live')fail('Rummet stängdes')});
    }catch{fail('Onlinetjänsten kunde inte nås. Kontrollera internet.')}
  },
  send(packet){
    if(!this.link?.open)return;
    try{this.link.send(packet)}catch{this.leave('Kontakten bröts')}
  },
  sendState(){
    if(this.state!=='live'||this.link?.bufferSize>3)return;
    const {x,z,a,y,v,model,color}=avatar;
    let packet={t:'move',x,z,a,y,v,model,color,toy:toyOut,splash:spraySerial};
    if(this.host){
      packet.hour=save.hour;packet.cycle=save.cycle;
      packet.cars=traffic.map(c=>[round(c.x*10),round(c.z*10),c.gone?1:0,c.way,round(c.a*100)]);
    }
    this.send(packet);
  },
  receive(o){
    if(!o||typeof o!=='object')return;
    if(o.t==='move'){
      let {x,z,a,y,v,model,color}=o;
      if(![x,z,a,y,v,model,color].every(Number.isFinite)||x< -595||x>489||abs(z)>442||
        !Number.isInteger(model)||model< -1||model>=catalog.length||!Number.isInteger(color)||color<0||color>=8)return;
      let state={x,z,a,toy:model===-1&&o.toy===true,y:clamp(y,0,110),v:clamp(v,-18,75),model,color};
      if(!friend||dist(friend,state)>14)friend={...state};
      // Friends see the stream. Police and pedestrians belong to each local city.
      if(Number.isSafeInteger(o.splash)){
        if(state.toy&&friend.splash!=null&&friend.splash!==o.splash&&
           !(friend.cool>playTime)&&dist(avatar,state)<48&&!duel){
          jets.push({x,z,a,y:groundLevel(state)+state.y+1.32,d:0,remote:true});
          friend.cool=playTime+.3;
        }
        friend.splash=o.splash;
      }
      friend.to=state;
      if(!this.host&&Number.isFinite(o.hour)){
        save.hour=clamp(o.hour,0,23.999);if(['day','night','auto'].includes(o.cycle))save.cycle=o.cycle;
        if(Array.isArray(o.cars)&&o.cars.length===traffic.length)o.cars.forEach((v,i)=>{
          if(Array.isArray(v)&&v.length===5&&Number.isInteger(v[3])&&v[3]>=0&&v[3]<traffic[i].path.length&&v.every(n=>Number.isFinite(n)&&abs(n)<4900)){
            traffic[i].x=v[0]/10;traffic[i].z=v[1]/10;
            traffic[i].way=v[3];traffic[i].a=v[4]/100;
            traffic[i].hiddenByHost=!!v[2];
          }
        });
      }
    }else if(o.t==='ride'&&this.host&&Number.isInteger(o.i)&&traffic[o.i]&&friend&&dist(traffic[o.i],friend)<12){
      traffic[o.i].gone=Infinity;
    }else if(o.t==='post'){
      if(typeof o.text!=='string'||typeof o.id!=='string'||!/^[A-Z2-9]{8}$/.test(o.id))return;
      if(roomPosts.some(p=>p.id===o.id))return;
      let photo=typeof o.photo==='string'&&o.photo.length<65000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(o.photo)?o.photo:'';
      roomPosts.unshift({id:o.id,who:'Din vän',text:o.text.slice(0,160),photo});
      roomPosts.splice(16);
      if(app==='feed')renderPosts();else notify('Nytt inlägg på Onda');
    }else if(o.t==='like'){
      let post=roomPosts.find(p=>p.id===o.id);if(post)post.likedByFriend=!!o.yes;
      if(app==='feed')renderPosts();
    }else if(o.t==='race'&&!this.host&&!duel){
      this.incoming=true;this.redraw();notify('Inbjudan till lopp · öppna Vänner',5200);
    }else if(o.t==='accept'&&this.host&&this.requested&&!duel){
      this.requested=false;this.send({t:'go'});startRace(true);
    }else if(o.t==='go'&&!this.host&&this.requested&&!duel){
      this.incoming=this.requested=false;startRace(false);
    }else if(o.t==='finish'&&duel)finishRace(false);
    else if(o.t==='cancel'&&duel){duel=null;notify('Loppet avbröts')}
  },
  tick(dt,now){
    if(this.state!=='live')return;
    if(now>this.next){this.next=now+82;this.sendState()}
    if(!friend)return;
    let t=friend.to,e=1-exp(-dt*17);
    for(let k of ['x','z','y','v'])friend[k]=mix(friend[k],t[k],e);
    friend.a+=delta(friend.a,t.a)*e;friend.model=t.model;friend.color=t.color;friend.toy=t.toy;
  }
};
window.addEventListener('pagehide',()=>network.leave());

// An optional, server-free data channel for two devices on the same Wi-Fi.
// Only the two players exchange the temporary connection descriptions.
function localPage(){
  const n=network;
  const paste='<textarea id="ticket" rows="3" maxlength="16000" aria-label="Anslutningstext" placeholder="Klistra in texten här"></textarea>';
  const copy='<textarea id="inviteText" rows="2" readonly aria-label="Din anslutningstext">'+n.ticket+'</textarea>'+
    btn('Kopiera text','ticketCopy','wide');
  let body;
  if(n.state==='local'){
    body=para('En av er skapar en inbjudan och skickar den privat. Den andra klistrar in texten nedan.')+
      btn('Skapa inbjudan','ticketCreate','primary wide')+paste+btn('Svara på inbjudan','ticketJoin','wide');
  }else if(n.state==='prepare')body=para('Förbereder anslutningen…');
  else if(n.state==='offer')body=para('Skicka hela texten till din vän. Klistra sedan in svaret här.')+
    copy+paste+btn('Anslut med svaret','ticketAnswer','primary wide');
  else body=para('Skicka hela svarstexten till din vän. Vänta sedan på anslutningen.')+copy;
  return card('Samma wifi',body)+para('Dela bara med någon du känner. Texten kan innehålla din lokala IP-adress. Gäller i fem minuter. Båda behöver hålla spelet öppet.')+
    btn('Avbryt','leave','wide');
}
function decodeTicket(input,role){
  const code=input.replace(/\s/g,'');
  if(!code.startsWith('AZUL-'+role+'-')||code.length>16000)throw Error();
  const sdp=atob(code.slice(7));
  if(!sdp.startsWith('v=0')||!/\nm=application /.test(sdp)||/\nm=(audio|video) /.test(sdp))throw Error();
  return {type:role==='A'?'offer':'answer',sdp};
}
async function localRoom(op,input=''){
  const n=network;
  if(op==='local'&&n.state==='off'){
    n.seq++;n.error='';n.ticket='';n.state='local';n.redraw();return;
  }
  if(op==='ticketCopy'){
    try{await navigator.clipboard.writeText(n.ticket);notify('Kopierat')}
    catch{$('inviteText')?.select();notify('Markera och kopiera texten')}
    return;
  }
  const token=n.seq,valid=()=>token===n.seq;
  let remote;
  if(op==='ticketJoin'||op==='ticketAnswer'){
    try{remote=decodeTicket(input,op==='ticketJoin'?'A':'B')}
    catch{return notify('Kontrollera att hela texten kom med')}
  }
  const fail=()=>{if(valid())n.leave('Ingen direktkontakt. Kontrollera ert wifi.')};
  try{
    if(op==='ticketAnswer'&&n.state==='offer'){
      n.state='prepare';n.redraw();
      clearTimeout(n.waiting);n.waiting=setTimeout(fail,23000);
      await n.peer.pc.setRemoteDescription(remote);return;
    }
    if(n.state!=='local'||!['ticketCreate','ticketJoin'].includes(op))return;
    n.host=op==='ticketCreate';n.state='prepare';n.redraw();
    const pc=new RTCPeerConnection({iceServers:[]});
    n.peer={pc,destroy:()=>pc.close()};
    n.waiting=setTimeout(fail,300000);
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')fail()};
    const bind=ch=>{
      if(!valid()||n.link||ch.label!=='azul'){ch.close();return}
      n.link={get open(){return ch.readyState==='open'},get bufferSize(){return ch.bufferedAmount/16000},send:data=>ch.send(JSON.stringify(data))};
      ch.onmessage=e=>{
        if(!valid()||n.state!=='live'||typeof e.data!=='string'||e.data.length>68000)return;
        try{n.receive(JSON.parse(e.data))}catch{}
      };
      ch.onclose=()=>{if(valid())n.leave('Din vän lämnade rummet')};
      ch.onerror=fail;
      ch.onopen=()=>{if(valid())n.connected()};
    };
    if(n.host)bind(pc.createDataChannel('azul'));
    else{
      pc.ondatachannel=e=>bind(e.channel);
      await pc.setRemoteDescription(remote);
    }
    const desc=n.host?await pc.createOffer():await pc.createAnswer();
    await pc.setLocalDescription(desc);
    if(pc.iceGatheringState!=='complete')await new Promise(ok=>{
      const timer=setTimeout(ok,4500);
      pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);ok()}};
    });
    if(!valid()||n.state==='live')return;
    n.ticket='AZUL-'+(n.host?'A':'B')+'-'+btoa(pc.localDescription.sdp);
    n.state=n.host?'offer':'answer';n.redraw();
  }catch{fail()}
}

// Two windows in the same browser profile. No remote signalling involved.
// The guest must never overwrite the host's local save.
function windowRoom(code=''){
  const n=network;
  if(n.state!=='off')return;
  if(!window.BroadcastChannel)return notify('Webbläsaren stöder inte lokala rum');
  n.error='';n.host=!code;n.code=code||'L-'+uid().slice(0,6);
  const token=++n.seq,self=uid();
  let other,channel;
  try{channel=new BroadcastChannel('samba-v3-'+n.code)}
  catch{return n.leave('Det gick inte att skapa ett lokalt rum')}
  const send=(kind,data)=>channel.postMessage({kind,data,self,to:other});
  n.peer={destroy(){if(other)send('bye');channel.close()}};
  n.state=n.host?'waiting':'joining';
  channel.onmessage=({data:m})=>{
    if(token!==n.seq||!m||m.self===self||m.to&&m.to!==self||other&&other!==m.self)return;
    const host=n.host&&m.kind==='hello',guest=!n.host&&m.kind==='welcome'&&m.to===self;
    if((host||guest)&&!other){
      other=m.self;
      if(host)send('welcome');else localGuest=true;
      n.link={open:true,send:data=>send('packet',data)};
      n.connected();
    }else if(other&&m.kind==='bye')n.leave('Din vän lämnade rummet');
    else if(other&&m.kind==='packet')n.receive(m.data);
  };
  if(code){
    n.waiting=setTimeout(()=>{if(n.seq===token)n.leave('Inget ledigt rum i samma webbläsare')},5000);
    send('hello');
  }
  n.redraw();
}
