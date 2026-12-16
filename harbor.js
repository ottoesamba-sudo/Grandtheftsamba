// Public interiors, airport, transport and wildlife built in world coordinates.
const venues=[
  ['Banco Azul','bank',185.8,25.8,0x297979,'BANCO'],
  ['Ouro','gem',-105.8,-134.2,0xb17937,'OURO'],
  ['Sol Mat','food',105.8,-54.2,0xe06844,'SOL MAT'],
  ['Bossa','club',34,275,0xbc49ae,'BOSSA'],
  ['Onda Juicebar','juice',-185.8,25.8,0x36a689,'ONDA'],
  ['Oficina 77','garage',-25.8,-134.2,0xee753c,'OFICINA'],
  ['Villa Mar','house',-292,275,0x529cb6,'VILLA'],
  ['Casa Rosa','house',-322,275,0xdf8498,'ROSA'],
  ['Banco Oeste','bank',-294,-54.2,0x19618b,'BANCO'],
  ['Luar','gem',105.8,185.8,0x654b93,'LUAR'],
  ['Fruta Juicebar','juice',205,275,0x34a69e,'FRUTA'],
  ['Mat & Mer','food',-94,275,0xefa354,'MERCADO']
].map(([name,type,x,z,color,sign],i)=>({name,type,x,z,color,sign,i,entry:point(x,z-10)}));
for(const [i,v] of [venues[1],venues[9],venues[8]].entries()){
  const h=heists[i];h.place=v;h.points[0]=v.entry;
}
const runway=p=>p.x>=-470&&p.x<=-105&&abs(p.z+281)<10;
const onPier=p=>p.x>=297&&p.x<=320&&abs(p.z-104)<2.8;
const boat=(p=avatar)=>p.model===6,plane=(p=avatar)=>p.model===7;
const groundCar=(p=avatar)=>p.model>=0&&p.model<6;
const landingSpots=[
  ['Strandvägen',242,42],['Motorcykel',251,32],['Sportbilar',-358,40],
  ['Flygplats',-414,-276],['Båthamn',318,103],
  ['Villakvarter',-292,265],['Bairro Alto',-435,-79],['Västhamnen',-480,160],
  ...venues.map(v=>[v.name,v.x,v.entry.z]),
  ['Strandpromenaden',254.75,41,0],['Helikopterplattan',-303,-303,PI*1.22],['Banddepån',-481,-202,-.59]
];
locations.push(...landingSpots.slice(3,5),...landingSpots.slice(6,7),...landingSpots.slice(8));
const moorings=[],residents=[
  ['Lia','Fotograf','Den rosa villan är finast i kvällsljus. Jag behöver en bild från fyren.',255,35,3],
  ['Nico','Fartälskare','Vela S står ofta på motorarenan i väster. Vill du testa ett varv?',-356,46,6],
  ['Lua','DJ','Jag spelar på Bossa. Kom in och dansa när solen har gått ner!',35,268,2],
  ['João','Sjöman','Det blå vattnet börjar vid bryggan. Jag har ett bud till marinan.',312,105,4],
  ['Isa','Pilot','Fortsätt rakt fram på banan när du gasar. Jag spanar alltid efter fyren.',-421,-275,5],
  ['Teo','Mekaniker','Jag fixar motorer och grepp här på Oficina. Kom in och välj vilken bil du vill trimma.',-22,-140,1]
].map(([name,job,line,x,z,style])=>({name,job,line,x,z,style}));
function insidePlace(p=avatar){
  return venues.find(v=>abs(p.x-v.x)<8.7&&abs(p.z-v.z)<7.2);
}
function wall(b,x,y,z,w,h,d,color,k=0){
  b.box(x,y,z,w,h,d,color,k);
  barriers.push({x,z,w:w*.5,d:d*.5,top:y+h/2});
}
function buildWaterfront(bake){
  for(const v of venues){
    const m=new Mesh(),{x,z,color,type}=v;
    const night=type==='club',home=type==='house',light=night?0x1d1b32:0xf2e5cf;
    const box=(dx,y,dz,w,h,d,c,k)=>m.box(x+dx,y,z+dz,w,h,d,c,k);
    const solid=(dx,y,dz,w,h,d,c,k)=>wall(m,x+dx,y,z+dz,w,h,d,c,k);
    box(0,.045,0,18,.16,14,night?0x232035:0xafa59b);
    solid(0,2.4,6.9,18,4.9,.26,light);
    for(const s of [-1,1]){
      solid(8.9*s,2.4,0,.29,4.9,14,light);
      solid(s*5.45,2.36,-6.9,7.1,4.68,.24,color);
      box(s*5.37,2.25,-7.07,5.7,2.6,.12,0x245474,2);
      box(s*1.94,2,-7.1,.14,4,.21,0xffeca9,5);
      box(s*5.3,.24,-7.28,6.8,.51,.55,light);
      box(s*5.3,1.92,-7.19,.13,3.8,.07,light);
      box(s*7.7,4.41,0,.17,.1,12,color,5);
      solid(6.7*s,1.11,.3,1.4,2.18,7,night?0x48235d:0x324657);
      for(let j=0;j<5;j++)for(let row=0;row<3;row++){
        box(6.7*s,.65+row*.63,j*1.24-2,.98,.41,.76,paints[(row+j+v.i)%8],night?5:0);
        box(6.7*s,.4+row*.63,j*1.24-2,1.64,.08,1.24,light);
      }
    }
    box(0,4.9,0,18.75,.41,14.7,night?0x151723:light);
    box(0,4.1,-7.21,18.9,1.42,.51,color);
    sign(m,x,4.1,z-7.5,6.9,.63,PI,13+v.i);
    box(0,4.6,-7.6,18.8,.085,.12,0xffecb2,5);
    solid(0,.62,3.56,8,1.18,1.38,color);
    box(0,1.27,3.56,8.2,.11,1.5,light);
    box(0,2.89,6.68,6.4,1.6,.08,color,5);
    sign(m,x,2.89,z+6.6,6,.71,PI,13+v.i);
    if(type==='bank'){
      for(const s of [-1,1]){
        for(const dx of [2.57,8.12]){
          const X=x+s*dx;
          m.rod([X,.13,z-8],[X,4.2,z-8],.31,.24,0xffefcb,10);
          m.box(X,3.88,z-8,.87,.29,.88,0xeccba1);
          m.box(X,.19,z-8,.85,.39,.86,0xeccba1);
          barriers.push({x:X,z:z-8,w:.33,d:.33});
        }
        box(s*2.35,1.62,3.38,1.04,.57,.18,0x123644);
        box(s*2.35,1.62,3.27,.83,.4,.03,0x73c8be,5);
        box(s*2.35,1.41,3.41,.11,.32,.11,0x16293d);
      }
      box(0,4.95,-7.7,19,.35,2.82,0xfae7ca);
      box(0,5.25,-7.7,17,.32,2.7,0xccb187);
      m.tri([x-8,5.41,z-9],[x+8,5.41,z-9],[x,7.12,z-9],0xffe6c6);
    }
    if(type==='food'||type==='juice'){
      for(let k=-13;k<=13;k++){
        const X=x+k*.66,c=k%2?color:0xffeec4;
        m.quad([X-.33,3.61,z-7.35],[X-.33,3.16,z-9.15],[X+.33,3.16,z-9.15],[X+.33,3.61,z-7.35],c);
        box(k*.66,3.03,-9.15,.66,.28,.09,c);
      }
      for(let j=-4;j<=4;j++){
        box(j*.73,1.43,3.41,.68,.22,.85,0xba7a44);
        for(let k=0;k<3;k++)m.oval(x+j*.73+(k-1)*.19,1.62,z+3.3,.118,.123,.117,[0xff7443,0x82c153,0xffbf45][(j+4)%3],0,5);
      }
    }
    if(type==='garage'){
      for(let s of [-1,1])for(let n=0;n<3;n++)m.rod([x+4.8*s,.14+n*.47,z+2],[x+4.8*s,.58+n*.47,z+2],.63,.63,0x171b26,12);
      for(let s of [-1,1])barriers.push({x:x+4.8*s,z:z+2,w:.62,d:.62});
    }
    if(type==='gem')for(let j=-3;j<=3;j++){
      const X=x+j;
      m.rod([X,1.32,z+3.46],[X,1.57,z+3.46],.035,.24,paints[(j+5)%8],6,5);
      m.rod([X,1.57,z+3.46],[X,1.71,z+3.46],.24,.146,0x94edff,6,5);
    }
    if(night){
      for(const s of [-1,1])for(let i=0;i<5;i++){
        box(s*(3+i*1.11),2.26,-7.23,.09,2.55-.21*i,.06,i%2?0x59ddff:0xff57ce,5);
        box(s*(3+i*1.11),4.52,0,.066,.09,12,i%2?0x59ddff:0xff57ce,5);
      }
      m.oval(x,3.87,z,.71,.71,.71,0xff72cf,4,12);
      for(let i=-4;i<=4;i++)for(let j=-4;j<=1;j++)
        m.plane(x+i*1.12,.131,z+j*1.12,1,1,paints[(i*3+j+24)%8],5);
    }
    if(home){
      box(0,5.62,0,16,1.1,11,0xdf8c64);box(0,6.56,0,12,1,7,0xb86447);
      box(0,7.25,0,8,.6,3,0x994833);
      m.plane(x,.06,z+12,14,6,0x2ad5d5,6);
      for(const s of [-1,1])palm(m,x+s*10,z-9,8);
    }
    bake(m,x,z);
  }
  // An airstrip with centreline, runway lights and a control tower.
  for(let i=0;i<5;i++){
    const x=-433+i*74,m=new Mesh();
    m.plane(x,.021,-281,74,20,0x394252);
    for(let n=-3;n<=3;n++){
      m.plane(x+n*10,.034,-281,5.6,.3,0xfff0cc,5);
      for(let s of [-1,1])m.box(x+n*10,.085,-281+s*9.4,.33,.15,.25,0x90fdff,5);
    }
    if(i===1){
      wall(m,x,8,-298,6,16,6,0xe1e6e2);
      m.box(x,17,-298,11,4,9,0x194659,2);
      m.box(x,19.26,-298,12,.55,10,0xeff4f4);
      m.box(x,20,-298,.47,1.1,.47,0xff412e,5);
    }
    bake(m,x,-281);
  }
  for(const x of [-308,-244]){
    const pad=new Mesh();
    pad.rod([x,-.099,-297],[x,.065,-297],5.9,5.9,0x435063,22);
    for(const s of [-1,1])pad.box(x+s*1.43,.076,-297,.51,.022,5,0xffef9f);
    pad.box(x,.076,-297,2.97,.022,.54,0xffef9f);
    bake(pad,x,-297);
  }
  const pier=new Mesh();
  for(let n=0;n<35;n++)pier.box(297+n*.67,.035,104,.644,.22,5.55,0xad7241);
  for(let n=0;n<6;n++)for(const dz of [-2.46,2.46])
    pier.rod([298+n*4,-1,104+dz],[298+n*4,.58,104+dz],.16,.16,0x594a38);
  bake(pier,309,104);
}
function transport(model,color,ride=false){
  const b=new Mesh(),c=paints[color],steel=0x9ca5b3;
  if(model===5){
    for(let z of [-.79,.79]){
      b.rod([-.122,.35,z],[.122,.35,z],.333,.333,black,16);
      b.rod([-.13,.35,z],[.13,.35,z],.215,.215,steel,14,4);
      b.rod([-.137,.35,z],[.137,.35,z],.157,.157,black,14);
      for(let s of [-1,1])b.rod([s*.14,.35,z],[s*.14,.81,z*.49],.041,.041,steel,7,4);
    }
    b.oval(0,.68,-.18,.24,.31,.52,c,4);
    b.box(0,.78,.35,.37,.11,.73,black);
    b.oval(0,.68,.62,.22,.11,.37,c,4);
    b.box(0,.74,.92,.3,.071,.061,0xff1739,5);
    b.rod([-.39,1,-.49],[.39,1,-.49],.033,.033,black);
    b.oval(0,.94,-.66,.163,.16,.17,0xf5ffd9,5);
    if(ride){
      b.oval(0,1.19,-.056,.236,.452,.18,0x217785,13);
      b.oval(0,1.69,-.21,.175,.186,.188,0x15213c,4);
      b.oval(0,1.73,-.315,.17,.09,.134,0x435979,3);
      for(const s of [-1,1]){
        b.rod([s*.157,1.43,-.1],[s*.336,1.03,-.48],.086,.053,0x217785,7,13);
        b.rod([s*.153,.88,.18],[s*.31,.64,-.25],.12,.088,0x252a3b,7,13);
        b.rod([s*.31,.64,-.25],[s*.245,.36,.15],.09,.075,0x252a3b,7,13);
        b.box(s*.26,.31,.085,.16,.13,.29,0xf4ebda);
      }
    }
  }else if(model===6){
    const pearl=0xfff6e8,navy=0x10243d,teak=0xb46a3d,leather=0xd79860;
    const sections=[[2.68,1.08],[2.28,1.19],[.48,1.22],[-.89,1.15],[-1.88,.96],[-2.64,.6],[-3.13,.14],[-3.2,.018]];
    const edge=(z,w,s,k,y)=>[s*w*k,y+.062*max(0,-z-1),z];
    for(const s of [-1,1]){
      const bands=[[0,-.59],[.83,-.12],[.95,.28],[.96,.333],[1,.68],[1,.735],[.98,.83],[.85,.85],[.85,.44]];
      for(let j=1;j<bands.length;j++){
        const rows=sections.map(([z,w])=>[edge(z,w,s,...bands[j-1]),edge(z,w,s,...bands[j])]);
        b.surface(rows,[0,navy,pearl,c,navy,chrome,c,pearl,pearl][j],4,false);
      }
      for(let i=3;i<7;i++){
        const rail=k=>edge(...sections[k],s,.93,1.01);
        b.rod(rail(i),rail(i+1),.024,.024,chrome,6,4);
        b.rod(rail(i),edge(...sections[i],s,.93,.81),.019,.019,chrome,5);
      }
      b.oval(s*1.1,.856,-.94,.081,.044,.127,s<0?0xff3042:0x42ff89,5,6);
      b.box(s*.52,.84,.21,.69,.19,.75,leather);
      b.box(s*.52,1.09,.53,.67,.67,.19,pearl);
      b.box(s*.52,1.17,.637,.51,.37,.036,leather);
      b.box(s*.52,1.41,.532,.46,.17,.21,leather);
      b.box(s*.52,.667,.2,.39,.39,.38,navy);
      b.box(s*.54,.898,1.94,.958,.187,1.17,pearl);
      for(let j=0;j<5;j++)b.box(s*.54,1.016,1.5+j*.22,.95,.092,.203,leather);
      b.box(s*.54,.352,2.875,.98,.14,.445,teak);
      b.loft([[-.29,.17,.1,3,s*.45],[.26,.19,.16,3,s*.45],[.44,.307,.28,2.97,s*.45],[.91,.307,.27,2.97,s*.45],[1,.23,.22,2.97,s*.45],[1.02,.01,.01,2.97,s*.45]],navy,4,10);
      b.box(s*.45,.74,3.239,.37,.059,.027,c,5);
      const a=[0,.92,-1.03],d=[0,1.48,-.59],e=[s*.999,.9,-.79],f=[s*.92,1.41,-.39],g=[s*1.07,.88,.64];
      b.quad(a,d,f,e,0x21445d,3);b.tri(e,f,g,0x194061,3);
      for(const [u,v] of [[d,f],[f,g],[e,f]])b.rod(u,v,.026,.026,chrome,6,4);
    }
    for(let i=3;i<7;i++){
      const deck=(j,s)=>edge(...sections[j],s,.862,.842);
      b.quad(deck(i,-1),deck(i,1),deck(i+1,1),deck(i+1,-1),pearl);
      b.quad(deck(i,-.23),deck(i,.23),deck(i+1,.23),deck(i+1,-.23),c,4);
    }
    b.box(0,.39,1,1.98,.12,3.3,teak);
    b.box(0,.32,2.66,2.13,1.03,.095,navy);
    b.box(0,.731,-.663,2,.52,.45,navy);
    b.rod([-.52,1,-.49],[-.52,1.124,-.295],.061,.052,chrome,7);
    b.rod([-.52,1.12,-.33],[-.52,1.134,-.293],.168,.168,black,12);
    if(ride){
      b.oval(-.52,1.255,.148,.258,.398,.157,0x18477d,13,10);
      b.oval(-.52,1.757,.114,.145,.186,.157,0xb36a47,14,10);
      b.oval(-.52,1.86,.13,.16,.118,.165,0x342220,0,10);
      for(const s of [-1,1]){
        const elbow=[-.52+s*.277,1.195,.017];
        b.rod([-.52+s*.19,1.477,.13],elbow,.103,.08,0x18477d,7);
        b.rod(elbow,[-.52+s*.15,1.195,-.306],.072,.053,0xb36a47,7,14);
      }
    }
  }else{
    b.rod([0,1.13,-3.46],[0,1.13,3.69],.61,.224,0xfaf1d5,14);
    b.oval(0,1.12,-3.39,.616,.61,.867,c,4);
    b.oval(0,1.53,-1.7,.58,.55,1.18,0x132738,3,14);
    b.box(0,.97,-.43,10.48,.153,1.354,c,4);
    b.box(0,1.165,3.31,4.04,.148,1,0xfef1d8);
    b.tri([0,1.24,2],[0,2.91,3.68],[0,1.24,3.76],c);
    for(let s of [-1,1]){
      b.box(s*5.19,1.068,-.44,.15,.31,1.35,s<0?0xfc3752:0x43ff83,5);
      b.rod([s*2,.98,-1.77],[s*2,.98,.29],.394,.288,0xf5f2e7,12);
      b.rod([s*2,.98,-1.79],[s*2,.98,-1.76],.29,.29,black,12);
      b.rod([s*.84,.24,-.26],[s*.44,.968,-.26],.052,.052,steel);
      b.rod([s*.77,.237,-.26],[s*.97,.237,-.26],.23,.23,black,10);
    }
    b.rod([-.091,.204,2.9],[.091,.204,2.9],.21,.21,black,10);
    b.rod([0,.204,2.9],[0,1,2.9],.054,.054,steel);
  }
  return b;
}
function groundLevel(o){
  if(boat(o))return -.48;
  if(insidePlace(o))return .134;
  if(onPier(o))return .146;
  if(runway(o))return .025;
  if(onRoad(o))return 0;
  if(o.x< -489||o.x>261||abs(o.z)>249){
    return -.085-.47*clamp(max(o.x-296,-o.x-516,abs(o.z)-296)/11,0,1);
  }
  return .1;
}
