// Original models. Geometry is generated once per model or city block.
let seed=1234567;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(random()*a.length)];
const paints=[0xff4728,0x04c3bd,0xffbe24,0x323d57,0xe8ecf1,0xc45eff,0x4f80fa,0xb8f342];
const catalog=[
  {name:'Brisa GT',speed:43,acc:11,cost:0},
  {name:'Serra 4×4',speed:36,acc:9,cost:540},
  {name:'Raio RS',speed:56,acc:15,cost:1260}
];
const asphalt=0x424554,black=0x121826,chrome=0xcad3dc;
function automobile(model,paintId){
  let b=new Mesh(),color=paints[paintId],suv=model===1,race=model===2;
  let wheel=suv?.414:.345,base=wheel-.11,top=suv?1.12:race?.77:.87;
  // Eight-point sections with bevelled corners.
  const profile=(y,w,front,back,r=.21)=>[
    [-w+r,y,front],[w-r,y,front],[w,y,front+r],[w,y,back-r],
    [w-r,y,back],[-w+r,y,back],[-w,y,back-r],[-w,y,front+r]];
  let bottom=profile(base,.91,-2.16,2.13),belt=profile(base+.14,1.005,-2.26,2.22),
    ledge=profile(top-.13,1,-2.22,2.2),deck=profile(top,.945,-2.05,2.09);
  b.join(bottom,belt,black); b.join(belt,ledge,color,4);b.join(ledge,deck,color,4);
  function lid(a,c,k){for(let i=1;i<7;i++)b.tri(a[0],a[i],a[i+1],c,k)}
  lid(deck,color,4);
  let glass=profile(top,.916,-1.29,suv?2:1.55,.14),roofH=top+(suv?.77:race?.48:.565);
  let roof=profile(roofH,.751,suv?-.71:-.49,suv?1.77:.92,.14);
  b.join(glass,roof,0x102335,3);
  b.join(roof,profile(roofH+.057,.73,suv?-.68:-.46,suv?1.75:.91,.14),color,4);
  lid(profile(roofH+.057,.73,suv?-.68:-.46,suv?1.75:.91,.14),race?black:color,4);
  for(let i of [1,2,3,4,5,6,7,0])b.rod(glass[i],roof[i],.039,.042,color,4,4);
  for(let side of [-1,1]){
    b.rod([side*.918,top,.29],[side*.76,roofH,.29],.042,.044,black,4);
    b.box(side*.993,top-.215,.135,.034,.045,.255,chrome);
    b.box(side*1.013,top+.035,-.835,.27,.12,.17,color,4);
    b.box(side*.986,base+.105,0,.082,.14,2.06,black);
    for(let z of [-1.43,1.38]){
      let p=(x,y=wheel,d=z)=>[side*x,y,d];
      b.rod(p(.78),p(1.05),wheel,wheel,0x171921,16);
      b.rod(p(1.052),p(1.063),wheel*.73,wheel*.73,chrome,14,4);
      b.rod(p(1.064),p(1.067),wheel*.63,wheel*.63,black,14);
      for(let i=0;i<6;i++)b.rod(p(1.075),p(1.075,wheel+wheel*.66*cos(tau*i/6),z+wheel*.66*sin(tau*i/6)),.039,.016,chrome,4,4);
      b.rod(p(1.07),p(1.085),.075,.075,chrome,8);
    }
    b.box(side*.61,top-.217,-2.246,.486,.103,.057,0xf5fbff,5);
    b.box(side*.65,top-.214,2.22,.44,.135,.048,0x670e20);
    b.box(side*.65,top-.208,2.248,.41,.068,.015,0xff1d29,5);
    b.box(side*.69,base+.038,2.208,.224,.117,.141,black);
    b.rod([side*.69,base+.04,2.205],[side*.69,base+.04,2.29],.07,.062,chrome,10);
    if(race)b.box(side*.57,top+.12,1.944,.042,.28,.14,black);
    if(suv)b.box(side*.64,roofH+.083,.55,.08,.08,2.29,black);
  }
  if(race)b.box(0,top+.26,1.94,2.14,.058,.31,black);
  b.box(0,top-.24,-2.24,.67,.15,.067,black);
  b.box(0,base+.116,-2.246,1.64,.11,.08,black);
  b.box(0,top-.205,2.212,.92,.063,.029,race?0xff1523:black,race?5:0);
  b.box(0,top-.32,2.232,.417,.126,.024,0xf4eee1);
  for(let j=-3;j<=3;j++)b.box(j*.047,top-.318,2.248,.03,.066,.007,black);
  b.box(0,top-.196,2.241,.106,.066,.011,chrome,4);
  b.plane(0,.026,0,1.98,4.22,0x242432);
  return b;
}

function person(phase,shirt=0x11acb0){
  let b=new Mesh(),skin=0xb87552,pants=0x28304a;
  function section(y,w,d){return [[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]}
  b.join(section(.84,.183,.127),section(1.393,.244,.146),shirt);
  b.join(section(1.393,.244,.146),section(1.453,.12,.086),shirt);
  b.box(0,1.291,.15,.225,.04,.01,0xfff0cd);
  b.box(0,1.231,.15,.13,.024,.01,0xfff0cd);
  b.rod([0,1.39,0],[0,1.55,0],.081,.084,skin);
  b.rod([0,1.5,-.026],[0,1.76,-.032],.113,.142,skin,10);
  b.rod([0,1.681,-.02],[0,1.812,-.013],.15,.128,0x281e27,10);
  b.box(0,1.66,-.139,.246,.059,.052,black);
  b.box(0,1.681,.081,.235,.123,.097,0x281e27);
  for(let s of [-1,1]){
    let swing=phase*s;
    let hip=[s*.103,.877,0],knee=[s*.119,.487,-.20*swing-.047],foot=[s*.12,.111+.139*max(0,swing),-.396*swing];
    b.rod(hip,knee,.118,.092,pants);b.rod(knee,foot,.092,.063,pants);
    b.box(foot[0],foot[1]-.029,foot[2]-.064,.153,.143,.286,0xebe4da);
    let shoulder=[s*.233,1.37,0],elbow=[s*.28,1.108,.072+.145*swing],hand=[s*.266,.886,-.044+.31*swing];
    b.rod(shoulder,elbow,.103,.078,shirt);b.rod(elbow,hand,.068,.056,skin);
    b.box(...hand,.1,.132,.115,skin);
  }
  return b;
}

const labels=['COSTA','SOL','AZUL','LITORAL','OCEANO','BOSSA','MARINA','ROSA','MERCADO','BRISA','CAFÉ 77','PRAIA'];
const accents=[0xf76f53,0x037a84,0x22599b,0xde8a34,0x165866,0xb3436b];
function atlasCanvas(){
  let c=document.createElement('canvas');c.width=512;c.height=1536;let ctx=c.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  labels.forEach((v,i)=>{
    ctx.fillStyle='#'+accents[i%6].toString(16).padStart(6,'0');ctx.fillRect(0,i*128,512,128);
    ctx.font='italic 900 85px Arial, sans-serif';ctx.fillStyle='#fffae5';ctx.fillText(v,256,i*128+69,462);
  });
  return c;
}
function sign(b,x,y,z,w,h,dir,id){
  let [u,v]=rotate(w/2,0,dir),a=(id+.02)/12,c=(id+.98)/12;
  b.quad([x-u,y+h,z-v],[x+u,y+h,z+v],[x+u,y-h,z+v],[x-u,y-h,z-v],0xffffff,8,[[0,a],[1,a],[1,c],[0,c]]);
}
function palm(b,x,z,h){
  let lean=random()*1.8-1,y=h*.48,tip=[x+lean,h,z];
  b.rod([x,0,z],[x+lean*.24,y,z],.245,.164,0x85624d,6);
  b.rod([x+lean*.24,y,z],tip,.164,.13,0x97795c,6);
  b.rod([x+lean,h-.54,z],tip,.28,.38,0x71612b,6);
  for(let j=0;j<11;j++){
    let a=j*2.39+lean,dx=cos(a),dz=sin(a),l=(.33+random()*.23)*h;
    let color=pick([0x248461,0x13705a,0x438852,0x48804a,0x267451,0x5b974b]);
    let high=j%3===0?2.45:.73;
    const v=(f,r=0,d=0)=>[tip[0]+l*dx*f-dz*r,h+f*high+sin(f*3.4)*1.11-f*f*1.86-d,z+l*dz*f+dx*r];
    for(let k=0;k<4;k++){
      let i=k*.25,n=i+.25;
      for(let s of [-1,1])b.quad(v(i),v(i+.07,s*.48*sin(i*3+.4),.21),v(n,s*.47*sin(n*PI),.28),v(n),color);
    }
  }
}

function building(b,x,z,w,d,h,side){
  let facade=pick([0xffdbad,0xe6ece7,0xdc967a,0xefb3a5,0xf7ebd8,0x93c7c8,0xe6d6c6]);
  let glass=pick([0x15516e,0x1e415e,0x2a7084,0x496580]);
  let style=floor(random()*3),trim=pick(accents);
  b.box(x,2.15,z,w-.55,4.3,d-.55,0x244458,2);
  b.box(x,4.154,z,w+.14,.51,d+.14,facade);
  for(let i of [-1,1])for(let j of [-1,1])b.box(x+i*(w/2-.28),2,z+j*(d/2-.28),.63,4,.63,facade);
  b.box(x,(h+4.3)/2,z,w,h-4.3,d,glass,2);
  if(style===0||h<19){
    for(let y=4.5;y<h;y+=3.4)b.box(x,y,z,w+1,.51,d+1,facade);
    for(let i of [-1,1])b.box(x+i*(w*.39),h/2+2,z,1.66,h-4,d+.38,facade);
  }else if(style===1){
    for(let i=-2;i<=2;i++){
      b.box(x+i*w*.236,h/2+2,z,.49,h-4,d+.29,facade);
      b.box(x,h/2+2,z+i*d*.236,w+.29,h-4,.49,facade);
    }
  }else{
    b.box(x+w*.33,h/2+2,z,w*.23,h-4,d+.3,facade);
    b.box(x,h/2+2,z-d*.31,w+.5,h-4,d*.22,facade);
    for(let i=0;i<3;i++)b.box(x,h-1-i*.52,z,w+.27,.22,d+.27,trim,9);
  }
  b.box(x,h,z,w+.65,.7,d+.65,facade);
  b.box(x,h+1.6,z,w*.45,3.2,d*.4,0xbab9ad);
  if(random()<.29)b.rod([x,h,z],[x,h+7,z],.12,.08,chrome,5);
  let id=floor(random()*labels.length);
  sign(b,x,3.31,z+(d*.5+.024)*side,8,.95,side===1?0:PI,id);
  sign(b,x+w*.5+.024,3.31,z,8,.95,-PI/2,(id+1)%12);
}

const blocks=[],parks=[],barriers=[];
function city(gl){
  let world=[];
  function bake(b,x,z,far=false){
    b.x=x;b.z=z;b.far=far;world.push(b.upload(gl));
  }
  const sea=new Mesh();
  sea.plane(0,-.55,0,1900,1900,0x039fbd,6);
  sea.plane(10,-.1,0,594,614,0xf2d49e,7);
  sea.plane(0,0,0,498,498,asphalt,1);
  for(let i=0;i<25;i++){
    let a=tau*i/25,r=475+random()*158,h=54+random()*128;
    let x=cos(a)*r,z=sin(a)*r;
    if(x>350&&abs(z)<300)continue;
    sea.rod([x,-20,z],[x+18,h,z],145,14+random()*49,0x457b76,9);
  }
  bake(sea,0,0,true);
  for(let ix=-3;ix<3;ix++)for(let iz=-3;iz<3;iz++){
    let b=new Mesh(),x=ix*80+40,z=iz*80+40;
    b.box(x,-.063,z,64,.32,64,0xc5c2ba,10);
    const park=(ix===0&&iz===-1)||(ix===-2&&iz===1)||(ix===2&&iz===1)||(ix===-3&&iz===-3);
    if(park){
      parks.push({x,z});
      for(let i of [-1,1])for(let j of [-1,1]){
        b.plane(x+i*15,.114,z+j*15,26,26,0x65a557,7);
        for(let l=0;l<3;l++)palm(b,x+i*(8+random()*18),z+j*(7+random()*19),6+random()*4);
      }
      b.rod([x,.11,z],[x,.49,z],4,4,0xeee7d9,14);
      b.rod([x,.5,z],[x,.52,z],3.7,3.7,0x25bcc7,14);
      barriers.push({x,z,w:4,d:4});
    }else{
      for(let i of [-1,1])for(let j of [-1,1]){
        let w=18+random()*8,d=18+random()*7,X=x+i*14.2,Z=z+j*14.2;
        let h=10+random()**1.7*(ix===2?31:abs(x)<130?76:38);
        building(b,X,Z,w,d,h,j);
        blocks.push({x:X,z:Z,w:w/2,d:d/2});
      }
      for(let i of [-1,1]){
        palm(b,x+i*30,z,7+random()*3);
        palm(b,x,z+i*30,6+random()*3);
      }
    }
    for(let i of [-1,1]){
      const X=x+30*i,Z=z+i*26;
      b.rod([X,.05,Z],[X,6.6,Z],.112,.074,0x3e4950,6);
      b.box(X+i*1.25,6.6,Z,2.65,.117,.18,0x414753);
      b.box(X+i*2.39,6.513,Z,1.24,.157,.427,0xffea9f,9);
      b.box(X,3.4,Z+.11,1.94,.65,.108,0x137669);
    }
    bake(b,x,z);
  }
  for(let i=-3;i<3;i++){
    let z=i*80+40,b=new Mesh();
    b.box(255,-.092,z,14,.36,80,0xe0d5ba,10);
    b.box(261,.25,z,.55,.55,80,0xede4d8);
    for(let j=-4;j<4;j++){
      let Z=z+j*10+3;
      palm(b,251+random()*1.4,Z,7+random()*4.6);
      if(j%2===0)palm(b,264+random()*5,Z,5+random()*3.5);
      if(random()<.7){
        let X=276+random()*23,C=pick(paints);
        b.rod([X,-.12,Z],[X,2.36,Z],.058,.048,chrome,5);
        b.rod([X,2.01,Z],[X,2.68,Z],1.85,.15,C,10);
        b.box(X+.91,.068,Z,.87,.23,2,0xfcf2dc);
      }
    }
    bake(b,255,z);
  }
  for(let side of [-1,1]){
    let b=new Mesh();
    for(let i=-240;i<=240;i+=16){
      palm(b,i,side*(253+random()*5),6+random()*6);
      if(side<0)palm(b,-258,i,8+random()*3);
    }
    bake(b,0,side*253,true);
  }
  const bay=new Mesh();
  // Observation wheel and promenade.
  const X=278,Y=23,Z=-162;
  for(let s of [-1,1]){
    let pt=a=>[X+20*cos(a),Y+20*sin(a),Z+s*1.66];
    for(let j=0;j<32;j++){
      let a=j*tau/32,p=pt(a);
      bay.rod(p,pt(a+tau/32),.14,.14,0xffedd5,5,9);
      if(j%2===0){
        bay.rod([X,Y,Z],p,.095,.075,0xfff3e5,4);
        if(s===1)bay.box(p[0],p[1]-1,Z,2.46,2,2.87,paints[j/2%8]);
      }
    }
    bay.rod([X+s*9,0,Z+3],[X,Y,Z],.64,.34,0xf06940);
    bay.rod([X+s*9,0,Z-3],[X,Y,Z],.64,.34,0xf06940);
  }
  bay.rod([X,Y,Z-2],[X,Y,Z+2],2.42,2.42,0xff6742,12,5);
  for(let i=0;i<6;i++){
    let h=5*i;
    bay.rod([181,h,-272],[181,h+5,-272],5-i*.43,5-(i+1)*.43,i%2?0xf96145:0xfff0d7,16);
  }
  barriers.push({x:181,z:-272,w:5,d:5});
  bay.rod([181,30,-272],[181,33,-272],2,2,0xffee99,10,5);
  bay.rod([181,33,-272],[181,36,-272],3,.1,0x913640,12);
  for(let i=0;i<29;i++){
    let x=330+random()*100,z=random()*540-270;
    if(i>18){x=random()*488-244;z=330+random()*48}
    bay.rod([x,-.55,z],[x,1.1,z],2.4,3.4,0xfbefe2);
    bay.rod([x,.11,z],[x,16,z],.116,.073,chrome,5);
    bay.tri([x,16,z],[x+6,3,z-2],[x,3,z],0xffffff);
    bay.tri([x,14,z],[x-4,2,z+2],[x,2,z],pick([0xff7855,0xffffff,0x73c1d9]));
  }
  bake(bay,255,-160,true);
  return world;
}
