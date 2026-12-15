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
    let p=this.peer;this.peer=null;this.link=null;this.code='';this.state='off';
    this.error=reason;this.incoming=this.requested=false;this.host=false;
    friend=null;roomPosts.length=0;duel=null;p?.destroy();this.redraw();
    if(reason)notify(reason,4500);
  },
  async connect(code=''){
    if(this.state!=='off')return;
    if(code&&!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){
      this.error='Koden ska ha åtta tecken.';this.redraw();return;
    }
    const token=++this.seq;
    this.host=!code;this.code=code||uid();this.error='';this.state='joining';this.redraw();
    const prefix='sambacoast-v1-';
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
          clearTimeout(this.waiting);this.state='live';
          if(!this.host&&dist(avatar,{x:242,z:42})<2)avatar.x=238;
          notify('Din vän är här!');this.redraw();this.sendState();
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
    let packet={t:'move',x,z,a,y,v,model,color};
    if(this.host){
      packet.hour=save.hour;
      packet.cars=traffic.map(c=>[round(c.x*10),round(c.z*10)]);
    }
    this.send(packet);
  },
  receive(o){
    if(!o||typeof o!=='object')return;
    if(o.t==='move'){
      let {x,z,a,y,v,model,color}=o;
      if(![x,z,a,y,v,model,color].every(Number.isFinite)||abs(x)>378||abs(z)>378||
        !Number.isInteger(model)||model< -1||model>2||!Number.isInteger(color)||color<0||color>=8)return;
      let state={x,z,a,y:clamp(y,0,3),v:clamp(v,-18,60),model,color};
      if(!friend||dist(friend,state)>14)friend={...state};
      friend.to=state;
      if(!this.host&&Number.isFinite(o.hour)){
        save.hour=clamp(o.hour,0,24);
        if(Array.isArray(o.cars)&&o.cars.length===traffic.length)o.cars.forEach((v,i)=>{
          if(Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&abs(n)<2500)){
            traffic[i].x=v[0]/10;traffic[i].z=v[1]/10;
          }
        });
      }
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
    friend.a+=delta(friend.a,t.a)*e;friend.model=t.model;friend.color=t.color;
  }
};
window.addEventListener('pagehide',()=>network.leave());
