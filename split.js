// Both seats use the standard multiplayer packets. Their transport is scoped
// to the same-origin parent page and does not connect to a signaling server.
if(seat){
  const tell=msg=>parent.postMessage(msg,location.origin);
  const localKey=e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.target.matches('textarea,input'))return;
    if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault();
    if(!e.repeat)tell({kind:'input',key:e.key.toLowerCase(),down:e.type==='keydown'});
  };
  onkeydown=onkeyup=localKey;
  onblur=()=>{resetInput();tell({kind:'clear'})};
  onmessage=e=>{
    if(e.origin!==location.origin||e.source!==parent||!e.data)return;
    const d=e.data;
    if(d.kind==='begin'){
      if(!started)start();
      network.link={open:true,send:packet=>tell({kind:'game',packet})};
      network.host=seat===1;network.state='live';
      avatar.x=seat===1?238:242;
      if(seat===2)avatar.color=1;
      network.sendState();notify('Spelare '+seat+' · fri körning');
    }else if(d.kind==='key'){
      if(!d.down){held.delete(d.key);return}
      if(app||photoMode||held.has(d.key))return;
      if(d.key==='e')toggleCar();
      if(d.key===' ')jump();
      held.add(d.key);
    }else if(d.kind==='game')network.receive(d.packet);
    else if(d.kind==='race'){
      if(photoMode)hidePhoto();
      startRace(seat===1);if(seat===2)avatar.color=1;
    }else if(d.kind==='clear')resetInput();
  };
  document.addEventListener('pointerdown',()=>enableAudio(),{once:true});
  tell({kind:'ready'});
}
