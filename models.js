// Original models. Geometry is generated once per model or city block.
let seed=1234567;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(random()*a.length)];
const paints=[0xff4728,0x04c3bd,0xffbe24,0x323d57,0xe8ecf1,0xc45eff,0x4f80fa,0xb8f342];
const catalog=[
  {name:'Brisa GT',speed:43,acc:11,cost:0,grip:1},
  {name:'Serra 4×4',speed:36,acc:9,cost:540,grip:.91},
  {name:'Raio RS',speed:56,acc:15,cost:1260,grip:1.06},
  {name:'Vela S',speed:62,acc:17,cost:1650,grip:1.12},
  {name:'Falcão XR',speed:71,acc:19,cost:2400,grip:1.16},
  {name:'Moto R',speed:52,acc:17,cost:420,grip:1.19},
  {name:'Maré',speed:29,acc:7,cost:0,grip:.63},
  {name:'Aero 7',speed:69,acc:10,cost:0,grip:.52}
];
const asphalt=0x424554,black=0x121826,chrome=0xcad3dc;
// A fastback, a sport utility and a track coupe. Each shell is lofted from
// shaped sections, with separate pillars, reflectors, wheels and trim.
// A second, much smaller mesh for traffic beyond the near field.
function trafficCar(model,paintId){
  const b=new Mesh(),color=paints[paintId],suv=model===1;
  const h=suv?1.12:model===2?.8:.9,l=suv?1.55:.64;
  let shell=(y,x,f,r)=>[[-x,y,f],[x,y,f],[x,y,r],[-x,y,r]];
  const base=shell(.18,.92,-2.16,2.18),belt=shell(h,.94,-1.69,2.15);
  b.join(base,shell(h-.18,1,-2.28,2.27),color,4);
  b.join(shell(h-.18,1,-2.28,2.27),belt,color,4);b.quad(...belt,color,4);
  const roof=shell(h+(suv?.71:.55),.71,-.43,l);
  b.join(shell(h,.86,-1.24,suv?2:1.75),roof,0x162437,3);b.quad(...roof,color,4);
  for(let side of [-1,1]){
    for(let z of [-1.4,1.4]){
      let at=x=>[side*x,.36,z];
      b.rod(at(.78),at(1.05),.37,.37,black,7);
      b.rod(at(1.05),at(1.06),.225,.225,0x9ca5af,6);
    }
    b.box(side*.6,h-.23,2.27,.64,.105,.044,0xfa3826,5);
    b.box(side*.64,h-.25,-2.28,.52,.11,.08,0xffefcb,5);
    b.rod([side*.72,h+.53,l],[side*.87,h,1.75],.065,.11,color,4);
  }
  b.plane(0,.026,0,1.94,4.24,black,12);return b;
}
// Two coachbuilt cars. Cross sections run nose to tail, with a separate
// canopy, rear deck, side intakes, diffuser, brakes and moving wheel hubs.
function exotic(model,paintId,detailed){
  const b=new Mesh(),body=paints[paintId],wing=model===4,carbon=0x121924;
  const shape=wing?
    [[-2.43,.82,.22,.35],[-2.25,1.02,.37,.52],[-1.42,1.04,.68,.78],
     [-.63,.93,.74,.72],[.06,.96,.72,.68],[1.3,1.07,.83,.94],[2.12,1.01,.82,.90],[2.33,.91,.72,.74]]:
    [[-2.27,.64,.34,.39],[-2.03,.96,.48,.56],[-1.42,1.02,.70,.81],
     [-.84,.93,.80,.78],[.31,.91,.76,.76],[1.42,1.05,.82,.88],[1.94,.97,.74,.79],[2.18,.78,.62,.65]];
  const rows=shape.map(([z,w,y,h])=>[[0,y,z],[w*.54,y+.014,z],[w*.81,h,z],[w,h-.095,z],
    [w*.96,.17,z],[w*.74,.105,z],[-w*.74,.105,z],[-w*.96,.17,z],[-w,h-.095,z],[-w*.81,h,z],[-w*.54,y+.014,z]]);
  b.surface(rows,body,4);
  const nose=shape[0][0],rear=shape.at(-1)[0],r=.358,top=wing?1.14:1.28;
  for(let row of [rows[0],rows.at(-1)])for(let i=0;i<row.length;i++)
    b.tri([0,.27,row[0][2]],row[i],row[(i+1)%row.length],body,4);
  function lid(z,w,h){
    return [[-w,.71,z],[-w*.82,h-.052,z],[-w*.55,h,z],[0,h+.025,z],[w*.55,h,z],[w*.82,h-.052,z],[w,.71,z]];
  }
  const cover=[lid(wing?-1.35:-1.17,.76,.72),lid(wing?-.42:-.25,.78,top),lid(.48,.805,top-.014),lid(wing?1.42:1.65,.78,.83)];
  b.surface(cover,0x102436,3,false);
  b.box(0,top+.02,.08,1.02,.035,wing?.82:.63,wing?carbon:body,4);
  b.box(0,.24,rear,1.69,.2,.11,carbon);
  b.box(0,.52,rear+.014,1.46,.27,.11,carbon);
  b.box(0,.143,nose,1.85,.057,.15,carbon);
  b.box(0,.124,rear,1.8,.047,.18,carbon);
  b.box(0,.51,rear+.078,.38,.102,.016,0xe4ddca);
  for(let s of [-1,1]){
    let side=s===1?4:2;
    for(let j=0;j<3;j++)b.rod(cover[j][side],cover[j+1][side],.03,.033,body,5,4);
    b.rod([s*.557,top,.28],[s*.824,.72,.65],.039,.044,carbon,5,4);
    b.rod([s*.71,.81,-.77],[s*1.044,.89,-.82],.04,.06,body,6,4);
    b.box(s*.977,.158,.02,.127,.097,2.1,carbon);
    b.tri([s*1.008,.26,.95],[s*.978,.35,-.3],[s*1.034,.747,.91],carbon);
    b.rod([s*.95,.31,-.57],[s*1.025,.71,.96],.029,.041,body,5,4);
    b.rod([s*.37,.39,nose-.014],[s*.91,.59,-2.015],.031,.055,0xdcf8ff,5,5);
    b.rod([s*.45,.314,nose-.015],[s*.91,.59,-2.009],.013,.028,0xd7faff,5,5);
    if(wing){
      b.rod([s*.068,.606,rear+.079],[s*.837,.643,rear+.055],.035,.051,0xff271d,5,5);
      b.box(s*.603,1,1.96,.053,.49,.21,carbon);
      b.box(s*1.014,1.226,2,.045,.198,.375,body,4);
      b.box(s*.67,.335,rear+.064,.32,.073,.115,0x455976,4);
    }else{
      for(let x of [.45,.71]){
        b.rod([s*x,.519,rear+.05],[s*x,.519,rear+.11],.104,.104,0xff2e27,12,5);
        b.rod([s*x,.519,rear+.11],[s*x,.519,rear+.12],.069,.069,0x581b20,10);
      }
    }
    for(let z of [-1.42,1.42]){
      const at=(x,y=r,Z=z)=>[s*x,y,Z],N=detailed?20:8;
      const wheelStart=b.data.length;
      b.rod(at(.76),at(1.075),r,r,0x10141b,N,11);
      b.rod(at(1.074),at(1.086),.281,.281,wing?0xc7a065:chrome,N,4);
      b.rod(at(1.086),at(1.09),.253,.253,carbon,N,4);
      if(detailed)for(let k=0;k<8;k++){
        const a=tau*k/8;
        b.rod(at(1.093),at(1.093,r+.26*cos(a),z+.26*sin(a)),.03,.015,wing?0xc7a065:chrome,4,4);
      }
      for(let j=wheelStart;j<b.data.length;j+=12){b.data[j+10]=r;b.data[j+11]=z}
    }
  }
  if(wing)b.box(0,1.234,2,2.065,.054,.336,carbon,4);
  for(let i=-3;i<=3;i++)b.box(i*.219,.18,rear+.075,.036,.16,.19,carbon);
  for(let i=0;i<5;i++)b.box(0,.847-i*.009,1.5+i*.12,.91,.024,.054,carbon);
  b.plane(0,.018,0,1.9,4.24,carbon,12);
  return b;
}

function patrolCar(detailed=true){
  const m=detailed?automobile(0,4,true,true):trafficCar(0,4);
  const blue=0x1048a4,yellow=0xc9ef46,navy=0x11253f;
  m.box(0,1.56,0,1.31,.074,.37,navy);
  m.box(0,1.625,0,1.26,.08,.28,0xb7eaff,4);
  m.box(0,.37,2.351,1.65,.17,.055,blue);
  m.box(0,.334,-2.36,1.37,.155,.05,navy);
  for(const s of [-1,1]){
    m.box(s*.435,1.671,0,.487,.124,.28,0x126bfb,5);
    m.box(s*.373,.41,-2.397,.24,.065,.022,0x2d99fd,5);
    m.box(s*.988,.563,-.04,.061,.335,1.92,blue,4);
    m.box(s*1.014,.772,-.042,.029,.064,1.91,yellow,4);
    for(let k=0;k<6;k++){
      m.box(s*1.024,.55+(k%2?-.078:.078),-.825+.31*k,.023,.153,.31,yellow,4);
      m.rod([s*(k*.118+.15),.289,2.39],[s*(k*.118+.235),.452,2.39],.043,.044,k%2?yellow:0xef423f,4,5);
    }
    m.rod([s*.315,.75,-2.075],[s*.368,.919,-1.23],.072,.09,blue,5,4);
    if(detailed){
      m.box(s*.39,.994,.239,.49,.42,.19,navy);
      m.box(s*.39,1.236,.239,.28,.198,.119,navy);
      m.box(s*.929,.836,1.4,.044,.085,.815,blue,4);
    }
  }
  if(detailed){
    m.box(0,.918,-.81,1.58,.086,.328,navy);
    m.rod([0,1.433,.524],[0,1.984,.69],.013,.005,navy,5);
  }
  return m;
}
function seatedOfficer(){
  const m=new Mesh();
  m.oval(0,1.033,0,.221,.208,.142,0x132843,13,9);
  m.oval(0,1.248,-.036,.102,.127,.099,0xc18965,14,9);
  m.oval(0,1.348,-.036,.117,.059,.111,0x142444,0,8);
  m.box(0,1.336,-.147,.18,.021,.132,0x121f37);
  m.box(0,1.264,-.131,.176,.045,.02,0x13181f);
  for(const s of [-1,1])m.box(s*.14,1.066,-.113,.056,.195,.054,0xc9ef46);
  return m;
}
function coastHelicopter(){
  const b=new Mesh(),navy=0x19375f,white=0xe6edf3,gold=0xd4f448;
  // Cross sections follow the canopy, cabin and tail fairing.
  const stations=[[-2.97,.055,-.45,.09],[-2.81,.59,-.355,.449],[-2.28,.97,-.147,.822],
    [-1.46,1.164,.029,1.087],[-.74,1.19,.015,1.16],[.88,1.174,.015,1.151],
    [1.71,.937,.119,.98],[2.68,.454,.434,.47],[3.14,.33,.544,.34]];
  const pt=([z,w,y,h],i,r=1)=>[w*sin(i*PI/10)*r,y+h*cos(i*PI/10)*r,z];
  const shell=(a,last,start,end,col,k=4)=>b.surface(stations.slice(a,last+1).map(row=>
    Array.from({length:end-start+1},(_,i)=>pt(row,start+i))),col,k,false);
  shell(0,4,-6,6,0x173652,3);shell(4,7,-6,6,white);
  shell(0,7,6,7,gold,5);shell(0,7,7,13,navy);
  shell(0,7,13,14,gold,5);shell(7,8,0,20,navy);
  for(const i of [-5,0,5])for(let j=0;j<4;j++)
    b.rod(pt(stations[j],i),pt(stations[j+1],i),.036,.039,white,5);
  for(let i=-6;i<6;i++)b.rod(pt(stations[4],i),pt(stations[4],i+1),.045,.045,white,5);
  b.oval(0,1.061,.464,.757,.485,1.42,navy,4,11);
  for(const s of [-1,1]){
    b.rod([s*.413,1.121,.25],[s*.413,1.15,1.98],.336,.228,white,10,4);
    b.rod([s*.413,1.15,1.976],[s*.413,1.15,2.03],.176,.176,black,10);
    b.rod([s*.44,.946,-.61],[s*.44,1.18,-.51],.247,.248,navy,9);
    b.box(s*1.202,-.081,.312,.049,.04,.274,chrome);
    b.rod([s*1.113,-.43,.07],[s*1.133,-.43,.07],.18,.18,navy,6);
    b.rod([s*1.128,-.43,.07],[s*1.145,-.43,.07],.112,.112,gold,6);
  }
  b.rod([0,.323,1.46],[0,1.176,7.176],.62,.159,white,10,4);
  b.rod([0,.688,3.83],[0,1.068,6.52],.438,.221,navy,10);
  b.rod([0,1.22,0],[0,1.92,0],.118,.107,chrome,9,4);
  b.rod([0,1.85,0],[0,1.997,0],.316,.337,navy,9);
  b.box(0,1.305,5.935,2.283,.078,.561,navy);
  for(let s of [-1,1]){
    const x=.081*s;
    b.quad([x,.62,6.88],[x,1.14,6.04],[x,2.57,6.72],[x,2.57,7.19],navy,4);
    b.quad([x*1.04,2.15,6.51],[x*1.04,2.15,7.13],[x*1.04,2.29,7.16],[x*1.04,2.29,6.575],gold,5);
  }
  b.rod([0,.66,6.88],[0,2.55,7.1],.12,.09,navy,6);
  b.box(0,2.544,6.921,.174,.14,.536,0xff4630,5);
  b.rod([-.12,1.37,7.04],[.179,1.37,7.04],.163,.165,chrome,8);
  for(let s of [-1,1]){
    b.box(s*1.136,.206,.08,.157,.883,1.46,0x152f46,3);
    b.box(s*1.162,-.242,.265,.133,.154,1.331,gold,5);
    b.box(s*1.21,.274,.07,.053,1,.065,white);
    b.rod([s*1.11,-1.65,-1.76],[s*1.11,-1.65,1.798],.064,.075,navy,7);
    b.rod([s*1.11,-1.65,-1.76],[s*1.11,-1.43,-2.09],.065,.048,navy,6);
    for(let z of [-1,1])b.rod([s*.62,-.69,z],[s*1.11,-1.65,z],.086,.072,navy,6);
    b.oval(s*1.18,.04,.84,.105,.104,.102,s===1?0x23ffa1:0xff3420,5,6);
  }
  b.oval(0,-.977,-1.39,.246,.21,.272,0xfff0ac,5,7);
  return b;
}
function rotor(){
  const b=new Mesh();
  for(let s of [-1,1]){
    b.box(s*2.7,0,0,5.3,.063,.248,0x152033);
    b.box(0,0,s*2.7,.248,.063,5.3,0x152033);
    b.box(s*5.38,0,0,.27,.078,.248,0xe7d641);
    b.box(0,0,s*5.38,.248,.078,.27,0xe7d641);
  }
  return b;
}
function armoredCrawler(){
  const b=new Mesh(),leaf=0x69795a,dark=0x333e32,clay=0xacaa77;
  const plate=(y,w,front,rear,k)=>[[-w+k,y,front],[w-k,y,front],[w,y,front+k],
    [w,y,rear-k],[w-k,y,rear],[-w+k,y,rear],[-w,y,rear-k],[-w,y,front+k]];
  function panel(lower,upper,color){
    b.join(lower,upper,color);
    for(let i=1;i<7;i++)b.tri(upper[0],upper[i],upper[i+1],color);
  }
  panel(plate(.25,1.17,-2.14,2.38,.26),plate(.91,1.49,-2.872,2.69,.25),dark);
  panel(plate(.92,1.55,-2.872,2.71,.18),plate(1.432,1.42,-1.63,2.46,.34),leaf);
  panel(plate(1.44,1.22,-1.17,1.78,.53),plate(1.83,1.28,-1.31,1.74,.44),dark);
  panel(plate(1.83,1.28,-1.31,1.74,.44),plate(2.218,.954,-.88,1.345,.44),leaf);
  for(let j=0;j<9;j++)b.box(0,1.46,1.815+j*.07,1.64,.049,.044,black);
  for(let s of [-1,1]){
    b.box(s*.555,1.59,1.785,.51,.22,.21,clay);
    b.box(s*1.245,1.757,.683,.228,.383,.97,0x545e45);
    b.box(s*.963,1.022,-2.649,.48,.187,.178,black);
    b.box(s*.963,1.031,-2.744,.39,.105,.068,0xffe6b2,5);
    for(let j=0;j<5;j++)b.box(s*1.675,.779,-1.98+j,.064,.175,.84,0x394135);
    for(let j=0;j<7;j++){
      b.box(s*1.286,.19+j*.117,-2.39-j*.066,.722,.089,.165,0x272b2c);
      b.box(s*1.286,.19+j*.117,2.39+j*.066,.722,.089,.165,0x272b2c);
    }
    b.rod([s*1.49,1.38,-1.61],[s*1.51,1.38,-1.61],.15,.15,clay,6);
    b.box(s*.86,.975,2.706,.38,.115,.052,0xf55032,5);
  }
  b.rod([0,2.18,.42],[0,2.33,.42],.569,.529,clay,9);
  b.box(0,1.876,-1.263,1.299,.155,.145,0x192325,3);
  b.box(0,2.427,.3,.92,.19,.276,0x599aff,5);
  for(let s of [-1,1]){
    b.box(s*1.274,.55,0,.689,.86,4.92,0x191f20);
    for(let i=0;i<7;i++){
      const z=2.28-i*.76;
      b.rod([s*1.57,.514,z],[s*1.636,.514,z],.375,.381,dark,10);
      b.rod([s*1.632,.514,z],[s*1.642,.514,z],.253,.259,leaf,8);
      b.rod([s*1.638,.514,z],[s*1.65,.514,z],.105,.105,clay,7);
      b.box(s*1.549,1.16,z,.144,.49,.712,[leaf,dark,leaf,clay,leaf,leaf,dark][i]);
    }
    for(let i=0;i<19;i++)b.box(s*1.272,.142,-2.54+i*.282,.745,.221,.217,0x212823);
    b.box(s*1.627,1.216,-.76,.024,.094,.515,0xe8e3c9);
    b.box(s*1.329,1.516,1.98,.411,.22,1.02,clay);
    b.rod([s*.62,1.73,1.11],[s*.68,2.966,1.219],.023,.014,black,5);
  }
  b.plane(0,.021,0,3.47,5.56,black,12);
  return b;
}

function automobile(model,paintId,detailed=true,openCabin=false){
  if(model>=3)return exotic(model,paintId,detailed);
  if(!detailed)return trafficCar(model,paintId);
  const b=new Mesh(),color=paints[paintId],suv=model===1,race=model===2;
  const tire=0x141720,trim=0x151b26,alloy=0x89969f;
  const R=suv?.404:.352,clearance=suv?.29:.174,axle=suv?1.39:1.425;
  const lift=suv?.212:race?-.082:0,w=suv?1.028:1.006;
  const Z=suv?2.267:2.315;
  const rearH=.946+lift;
  // Beltline, wheel shoulders and a folded lower sill, front to rear.
  const stations=[
    [-Z,.762,.612],[-Z+.048,.88,.649],[-2.08,.975,.727],[-1.79,1,.826],
    [-1.46,1.014,.865],[-1.17,.992,.886],[-.817,.969,.872],[-.34,.957,.873],
    [.3,.959,.892],[.83,.976,.925],[1.21,1.003,.94],[1.46,1.016,.944],
    [1.81,1.01,.935],[2.075,.964,.948],[Z-.051,.893,.948],[Z,.786,.946]
  ];
  const rings=stations.map(([z,width,h])=>{
    let x=width*w,H=h+lift;
    return [[0,H,z],[.52*x,H+.011,z],[.76*x,H+.035,z],[.875*x,H+.04,z],
      [.955*x,H-.002,z],[x,H-.093,z],[.991*x,H-.159,z],[.978*x,H-.222,z],
      [.97*x,clearance+.14,z],[.958*x,clearance+.055,z],[.898*x,clearance,z],[0,clearance,z],
      [-.898*x,clearance,z],[-.958*x,clearance+.055,z],[-.97*x,clearance+.14,z],
      [-.978*x,H-.222,z],[-.991*x,H-.159,z],[-x,H-.093,z],[-.955*x,H-.002,z],[-.875*x,H+.04,z],
      [-.76*x,H+.035,z],[-.52*x,H+.011,z]];
  });
  b.surface(rings,color,4);
  for(const a of [rings[0],rings.at(-1)])for(let i=0;i<a.length;i++){
    b.tri([0,(a[0][1]+clearance)*.5,a[0][2]],a[i],a[(i+1)%a.length],color,4);
  }
  const roof=1.425+lift+(suv?.173:race?-.036:0);
  const cowl=-1.24,head=suv?-.68:-.392,trunk=suv?1.947:1.717;
  const end=suv?1.56:race?.468:.62;
  // Longitudinal curved glazing. Taper around the roof on both axes.
  function windowRow(z,y,x,rise,bulge){
    return Array.from({length:11},(_,i)=>{
      let f=i/5-1;return [x*f,y+rise*(1-f*f),z+bulge*(1-f*f)];
    });
  }
  let front=[windowRow(cowl,.878+lift,.853,.024,-.077),
    windowRow(mix(cowl,head,.58),mix(.878+lift,roof,.66),.757,.05,-.069),
    windowRow(head,roof,.673,.044,-.029)];
  let back=[windowRow(end,roof-.005,.682,.043,.018),
    windowRow(mix(end,trunk,.59),mix(roof,.947+lift,.5),.742,.044,.035),
    windowRow(trunk,.936+lift,.805,.045,.089)];
  if(!openCabin)b.surface(front,0x10202d,3,false);
  b.surface(back,0x0d1d2b,3,false);
  b.surface([front[2],windowRow(.04,roof+.027,.688,.046,.006),back[0]],race?0x202431:color,4,false);
  for(let s of [-1,1]){
    let sideGlass=[front[0][s<0?0:10],front[1][s<0?0:10],front[2][s<0?0:10],
      [s*.688,roof+.027,.04],back[0][s<0?0:10],back[1][s<0?0:10],back[2][s<0?0:10]];
    let belt=sideGlass.map((v,i)=>[s*(i<2?.852:.866),mix(.85,.935,i/6)+lift,v[2]]);
    if(!openCabin)b.surface([sideGlass,belt],0x102436,3,false);
    const stroke=(list,width,c,kind=4)=>{
      for(let i=1;i<list.length;i++)b.rod(list[i-1],list[i],width,width,c,5,kind);
    };
    stroke(sideGlass.slice(0,5),.037,color);stroke(belt,.021,trim);
    stroke(sideGlass.slice(4),suv?.069:.056,color);
    for(let j=4;j<6;j++){
      const p=sideGlass[j],q=sideGlass[j+1];
      let f=[p[0]+s*.035,p[1],p[2]],g=[q[0]+s*.035,q[1],q[2]];
      b.quad(f,g,[s*.91,back[2][0][1],q[2]],[s*.89,.927+lift,p[2]],color,4);
    }
    b.rod([s*.699,roof+.01,.29],[s*.88,.87+lift,.28],.036,.054,trim,5);
    if(suv){
      b.rod([s*.54,roof+.098,-.48],[s*.54,roof+.073,1.34],.04,.04,alloy,6,4);
      b.rod([s*.699,roof,1.12],[s*.87,.93+lift,1.12],.028,.03,trim,4);
    }
    b.rod([s*.846,.908+lift,-.826],[s*1.04,.965+lift,-.83],.04,.034,trim,5);
    b.oval(s*1.032,.987+lift,-.845,.128,.058,.099,color,4,8);
    b.oval(s*1.035,.989+lift,-.793,.113,.046,.052,0x223346,3,7);
    b.rod([s*.96,.79+lift,.39],[s*.97,.802+lift,.63],.014,.018,chrome,5,4);
    b.rod([s*.94,clearance+.019,-.96],[s*.958,clearance+.016,.98],.049,.056,trim,5);
    // Recessed red tail strips rounding the rear fenders.
    const red=0xff2521;
    stroke([[s*.317,rearH-.143,Z+.006],[s*.794,rearH-.143,Z+.008],[s*.897,rearH-.123,Z-.045],[s*.976,rearH-.086,2.01]],.076,0x410813,0);
    for(let y of [-.114,-.165]){
      stroke([[s*.34,rearH+y,Z+.078],[s*.787,rearH+y,Z+.081],[s*.923,rearH+y+.019,Z+.019],[s*1.025,rearH+y+.048,2.024]],.016,red,5);
    }
    stroke([[s*.379,.524+lift,-Z-.022],[s*.787,.568+lift,-Z-.027],[s*.938,.65+lift,-2.14]],.068,trim,0);
    stroke([[s*.386,.563+lift,-Z-.078],[s*.765,.604+lift,-Z-.078],[s*.954,.693+lift,-2.148]],.019,0xe5faff,5);
    for(let z of [-axle,axle]){
      const at=(x,y=R,l=z)=>[s*x,y,l];
      let N=26;
      const wheelRing=(x,r)=>Array.from({length:N},(_,i)=>at(x,R+r*cos(tau*i/N),z+r*sin(tau*i/N)));
      const width=w+.059;
      const wheelStart=b.data.length;
      b.surface([wheelRing(.762,R*.85),wheelRing(.782,R),wheelRing(width-.04,R),wheelRing(width,R-.032),
        wheelRing(width+.006,R*.785),wheelRing(width-.021,R*.71)],tire,11);
      b.surface([wheelRing(width-.012,R*.757),wheelRing(width+.007,R*.71),wheelRing(width-.015,R*.648)],chrome,4);
      b.rod(at(width-.051),at(width-.03),R*.66,R*.66,0x363845,N,4);
      const wheelEnd=b.data.length;
      {
        // Wheel arch lip and brake caliper.
        let arch=(x,r)=>Array.from({length:15},(_,j)=>{
          let a=-1.92+3.84*j/14;return at(x,R+r*cos(a),z+r*sin(a));
        });
        b.surface([arch(w+.026,R+.005),arch(w+.036,R+.033),arch(w+.008,R+.059)],suv?trim:color,4,false);
        b.box(s*(width-.018),R,z+.165,.026,.186,.08,0xff3d26);
      }
      const spokes=b.data.length;
      for(let i=0;i<5;i++){
        const a=tau*i/5;
        let hub=at(width+.01,R+.048*cos(a),z+.048*sin(a));
        for(let u of [-1,1]){
          const v=a+.2*u;
          b.rod(hub,at(width+.008,R+R*.705*cos(v),z+R*.705*sin(v)),.028,.015,0xc0c4c6,4,4);
        }
      }
      b.rod(at(width+.01),at(width+.028),.07,.064,alloy,8,4);
      // Signed axle position and radius reserve the UVs of moving parts.
      for(let i=wheelStart;i<b.data.length;i+=12)if(i<wheelEnd||i>=spokes){
        b.data[i+10]=R;b.data[i+11]=z;
      }
    }
    if(race)b.box(s*.596,rearH+.126,2.035,.035,.23,.162,trim);
    b.rod([s*.49,.876+lift,-1.34],[s*.662,.764+lift,-2.035],.015,.009,color,4,4);
  }
  b.box(0,.387+lift,-Z,.99,.157,.052,black);
  b.box(0,clearance+.062,-Z+.026,1.62,.107,.173,trim);
  b.box(0,clearance+.074,Z-.021,1.544,.175,.094,trim);
  b.box(0,rearH-.155,Z+.006,.722,.092,.026,trim);
  b.box(0,rearH-.14,Z+.023,.65,.027,.014,0xd0221c,5);
  b.oval(0,rearH-.145,Z+.041,.06,.044,.02,chrome,4,8);
  // Shallow curved rear valance with a crease along the upper edge.
  const fascia=(h,l,w)=>Array.from({length:15},(_,j)=>{
    let x=j/7-1;
    return [x*w,h,Z+l-.058*x**4];
  });
  const a=clearance+.131;
  b.surface([fascia(a,.035,.92),fascia(a+.052,.066,.947),
    fascia(a+.109,.076,.959),fascia(a+.144,.049,.95),
    fascia(a+.176,.017,.93),fascia(a+.19,.003,.9)],color,4,false);
  b.surface([fascia(a-.129,.065,.887),fascia(a-.034,.093,.912),fascia(a+.022,.084,.924)],trim,11,false);
  for(let s of [-1,1]){
    b.box(s*.66,a+.084,Z+.077,.255,.029,.026,0xb21414,5);
    b.box(s*.297,rearH-.321,Z+.011,.013,.126,.019,0x512322);
    b.rod([s*.674,a-.046,Z+.052],[s*.674,a-.046,Z+.14],.081,.081,chrome,12,4);
    b.rod([s*.674,a-.046,Z+.142],[s*.674,a-.046,Z+.148],.064,.062,0x11151e,12);
    b.rod([s*.273,rearH-.38,Z+.043],[s*.442,rearH-.244,Z+.004],.007,.005,trim,5);
    {
      b.rod([s*.97,.825+lift,.682],[s*.953,clearance+.128,.786],.006,.007,0x343030,4);
      b.rod([s*.969,.815+lift,-.83],[s*.953,clearance+.128,-.846],.006,.007,0x343030,4);
    }
  }
  for(let i=-2;i<=2;i++)b.box(i*.17,a-.073,Z+.093,.021,.123,.078,trim);
  b.box(0,rearH-.33,Z+.005,.492,.159,.023,0x171828);
  b.box(0,rearH-.33,Z+.019,.419,.119,.012,0xf3efe4);
  // Embossed AZUL 77 plate.
  const letters=['010101111101101','111001010100111','101101101101111','100100100100111','111001010010010','111001010010010'];
  letters.forEach((letter,j)=>{
    for(let i=0;i<letter.length;i++)if(letter[i]==='1')b.box((j-2.5)*.056+(i%3-1)*.012,rearH-.327+(2-floor(i/3))*.014,Z+.029,.012,.014,.006,black);
  });
  if(race)b.box(0,rearH+.256,2.032,2.08,.045,.344,trim);
  else b.rod([-.815,rearH+.058,2.191],[.815,rearH+.058,2.191],.034,.034,color,5,4);
  b.plane(0,.023,0,1.93,4.24,0x191b25,12);
  return b;
}

// Character geometry uses metres. Local frames below are the bind pose for
// the hips, shoulders, knees and elbows. Every sleeve and shoe moves with
// its limb. Animation reuses this geometry without rebuilding triangles.
const outfits=[
  [0x166d72,0x243249,0xa96a49,0x211c1c,0xe3e6dc],
  [0xce603b,0x1d2b37,0x78422e,0x201c1a,0xe7dcd3],
  [0xffe6c6,0x92614d,0xc68a60,0x4c3021,0x382935],
  [0x345891,0x273753,0x9b593a,0x19191b,0xececed],
  [0x272228,0x446585,0xe0a680,0x664026,0xf6e6c2],
  [0xcb9972,0x3c3942,0x683824,0x1c1515,0xe7d6ca],
  [0x496847,0x5b4743,0xbf8467,0x39211e,0x1c1d23],
  [0x193254,0x142744,0xb27351,0x121b25,0x111921]
];
function character(style,close,toy=false){
  let b=new Mesh(),parts=[];
  const [shirt,denim,skin,hair,shoes]=outfits[style],n=close?14:7;
  const dark=(c,f)=>paint(c).reduce((a,v)=>a*256+round(v*255*f),0);
  const rib=dark(shirt,.62),stitch=dark(denim,.58),sole=dark(shoes,.75);
  const body=(rows,c,k=13)=>b.loft(rows,c,k,n);
  const part=(type,s=0)=>parts.push({type,s,end:b.data.length});
  const chain=(vs,r,c,k=13)=>{for(let i=1;i<vs.length;i++)b.rod(vs[i-1],vs[i],r,r,c,5,k)};
  // Pelvis, waist, rib cage, collarbones, neck and jaw.
  body([[.795,.109,.089],[.86,.165,.132,.007],[.947,.17,.129,.006],[1,.148,.111]],denim);
  part('hip');
  body([[.918,.175,.128],[.946,.18,.137],[.981,.178,.133],[1.013,.184,.146,.008],
    [1.052,.17,.14,.006],[1.112,.166,.123],[1.21,.18,.13,-.004],[1.29,.201,.137,-.009],
    [1.36,.222,.133,-.006],[1.423,.214,.114,0],[1.462,.157,.096,.008],[1.5,.073,.073]],shirt);
  body([[.918,.177,.132],[.936,.18,.136],[.952,.183,.141],[.96,.179,.137]],rib);
  body([[1.418,.085,.085],[1.48,.073,.077,-.002],[1.565,.065,.069,-.021],[1.605,.08,.075,-.024]],skin,14);
  body([[1.451,.121,.113],[1.473,.108,.107],[1.497,.085,.088],[1.49,.072,.077]],rib);
  if(close){
    // A folded hood, zip, contrasting piping and two patch pockets.
    b.oval(0,1.411,.103,.155,.076,.084,dark(shirt,.93),13,14);
    b.oval(0,1.431,.11,.13,.055,.084,rib,13,12);
    body([[1.246,.03,.022,.129],[1.284,.116,.044,.126],[1.378,.141,.064,.117],[1.423,.14,.055,.106]],shirt);
    chain([[0,.942,-.141],[0,1.01,-.143],[0,1.11,-.129],[0,1.31,-.15],[0,1.415,-.125],[0,1.473,-.11]],.005,0xa2a596,4);
    for(let s of [-1,1]){
      chain([[s*.04,1.467,-.115],[s*.055,1.376,-.141],[s*.062,1.263,-.142]],.004,0xf4dbb8);
      chain([[s*.141,1.099,-.078],[s*.086,1.031,-.117],[s*.043,.986,-.135]],.007,rib);
      chain([[s*.136,1.274,.091],[s*.14,1.201,.082],[s*.156,1.12,.055]],.003,rib);
      chain([[s*.135,1.055,.091],[s*.077,1.043,.133],[s*.012,1.021,.151]],.005,dark(shirt,.8));
    }
  }
  if(style===7){
    b.box(0,1.22,0,.384,.359,.289,0x0b1c36);
    for(let s of [-1,1]){
      b.box(s*.13,1.254,.149,.059,.283,.022,0xcaf840,5);
      b.box(s*.13,1.254,-.149,.059,.283,.023,0xcaf840,5);
      b.box(s*.145,1.454,0,.091,.022,.097,0x1a2841);
    }
    b.box(0,1.27,.161,.31,.069,.018,0xe6f4f4,5);
    b.box(0,1,-.002,.383,.087,.299,0x16202d);
    b.box(.061,1.31,-.161,.057,.086,.024,0xffd350,5);
  }
  part('torso');
  body([[1.534,.038,.045,-.061],[1.55,.064,.071,-.053],[1.576,.083,.086,-.041],
    [1.624,.098,.098,-.036],[1.665,.101,.102,-.029],[1.696,.1,.111,-.024],
    [1.743,.09,.099,-.022],[1.782,.055,.071,-.018],[1.794,.007,.01,-.018]],skin,14);
  const longer=style===2||style===5;
  body([[1.703,.102,.116,-.021],[1.741,.107,.116,-.016],[1.788,.087,.104,-.013],
    [1.807,.052,.061,-.018],[1.814,.004,.003,-.019]],hair,15);
  b.oval(0,1.692,.043,.1,.122,.069,hair,15,close?15:6);
  if(longer)b.oval(0,1.644,.114,.09,.159,.059,hair,15,8);
  if(close){
    for(let j=0;j<9;j++){
      const a=j*2.39;
      b.oval(.063*cos(a),1.78+.019*sin(j*1.7),-.03+.068*sin(a),.044,.034,.052,hair,15,7);
    }
    for(let s of [-1,1]){
      b.oval(s*.1,1.623,-.012,.018,.034,.019,skin,14,7);
      b.oval(s*.09,1.691,-.02,.022,.048,.077,hair,15,8);
      b.oval(s*.04,1.647,-.128,.021,.0064,.004,0xc9ae97,14,8);
      b.oval(s*.04,1.647,-.132,.007,.0068,.004,0x2d1f1b,0,6);
      chain([[s*.018,1.664,-.135],[s*.045,1.669,-.127],[s*.065,1.664,-.113]],.005,hair);
      chain([[s*.014,1.619,-.143],[s*.007,1.606,-.149]],.005,dark(skin,.77));
    }
    b.oval(0,1.627,-.133,.014,.028,.017,skin,14,8);
    b.oval(0,1.601,-.132,.018,.01,.016,skin,14,8);
    b.oval(0,1.58,-.127,.031,.005,.006,dark(skin,.59),14,9);
    b.oval(0,1.554,-.082,.054,.022,.035,skin,14,9);
  }
  if(style===7){
    b.oval(0,1.769,-.013,.121,.083,.147,0x182940,13,9);
    b.box(0,1.754,-.158,.205,.023,.132,0x0b1222);
    b.box(0,1.789,-.154,.037,.041,.013,0xffdc5d,5);
  }
  part('head');
  for(let s of [-1,1]){
    let arm=(rows,c,k=13)=>body(rows.map(([y,w,d,z,x])=>[y,w,d,z,x*s]),c,k);
    arm([[1.07,.062,.065,.011,.245],[1.115,.067,.067,.01,.244],[1.18,.068,.071,.003,.244],
      [1.243,.074,.082,0,.24],[1.339,.079,.095,0,.224],[1.393,.079,.087,0,.209],
      [1.427,.056,.066,0,.199],[1.446,.021,.034,0,.189]],shirt);
    if(close){
      chain([[s*.275,1.404,.008],[s*.302,1.333,.009],[s*.315,1.221,.009],[s*.307,1.125,.011]],.009,0xe7dbc0);
      arm([[1.125,.067,.069,.01,.244],[1.133,.071,.073,.011,.244],[1.14,.067,.068,.01,.244]],dark(shirt,.82));
    }
    part('upper',s);
    arm([[.853,.042,.042,0,.247],[.879,.048,.048,0,.247],[.912,.056,.061,0,.252],
      [1.03,.065,.068,.008,.252],[1.096,.07,.07,.01,.244],[1.13,.061,.061,.012,.246]],shirt);
    arm([[.824,.041,.046,0,.246],[.866,.045,.047,0,.247],[.875,.044,.049,0,.247]],rib);
    arm([[.695,.016,.028,-.024,.235],[.724,.027,.039,-.012,.244],[.775,.029,.045,-.005,.247],
      [.811,.034,.04,0,.246],[.854,.03,.03,0,.247]],skin,14);
    if(close){
      b.oval(s*.228,.772,-.042,.016,.04,.019,skin,14,7);
      chain([[s*.314,1.112,.011],[s*.315,1.038,.008],[s*.304,.91,0]],.008,0xe7dbc0);
      if(s===-1){
        arm([[.803,.039,.043,0,.246],[.831,.038,.045,0,.246]],0x262529);
        b.oval(s*.286,.816,0,.011,.022,.025,0xceba93,4,7);
      }
    }
    if(toy&&s===1){
      // A bright fish-shaped water toy, animated as part of the hand.
      const aqua=0x13dfec,orange=0xff9527;
      b.oval(.25,.74,-.103,.074,.105,.089,orange,0,9);
      b.oval(.25,.715,-.169,.101,.207,.108,aqua,4,12);
      b.oval(.25,.842,-.209,.083,.126,.102,0xffd937,4,9);
      b.rod([.25,.592,-.162],[.25,.476,-.162],.072,.061,orange,10);
      b.rod([.25,.479,-.162],[.25,.448,-.162],.075,.075,0xffe059,10);
      for(const s of [-1,1]){
        b.oval(.25+s*.088,.655,-.183,.023,.04,.039,0xffffff,0,7);
        b.oval(.25+s*.105,.648,-.188,.013,.025,.023,0x10233c,0,7);
        b.tri([.25+s*.08,.79,-.17],[.25+s*.16,.88,-.11],[.25+s*.075,.71,-.152],orange,4);
      }
    }
    part('lower',s);
    arm([[.407,.074,.075,0,.094],[.467,.081,.082,-.006,.095],[.535,.078,.084,-.006,.095],
      [.625,.084,.093,-.012,.094],[.768,.095,.114,0,.09],[.872,.095,.117,.012,.087],[.924,.081,.108,0,.087]],denim);
    if(close){
      chain([[s*.183,.862,0],[s*.18,.741,0],[s*.171,.531,0],[s*.174,.47,0]],.004,stitch);
      chain([[s*.041,.838,.106],[s*.059,.758,.112],[s*.113,.741,.108],[s*.149,.758,.078],[s*.142,.84,.105]],.003,stitch);
    }
    part('thigh',s);
    arm([[.106,.057,.055,.007,.096],[.146,.071,.068,.005,.097],[.178,.061,.069,-.002,.097],
      [.209,.068,.073,.008,.097],[.245,.065,.069,.015,.097],[.338,.077,.081,.021,.096],
      [.423,.078,.075,-.004,.095],[.457,.083,.084,-.008,.094],[.491,.073,.077,-.005,.096]],denim);
    if(close){
      chain([[s*.174,.466,0],[s*.168,.337,.013],[s*.161,.235,.017],[s*.165,.158,0]],.004,stitch);
      arm([[.113,.065,.067,0,.097],[.137,.07,.068,.002,.097],[.145,.066,.067,.003,.096]],dark(denim,.83));
    }
    part('shin',s);
    arm([[.009,.061,.139,-.062,.097],[.031,.066,.148,-.062,.097],[.057,.068,.151,-.061,.097]],sole);
    arm([[.052,.067,.152,-.063,.097],[.077,.066,.147,-.058,.097],[.1,.059,.11,-.025,.097],
      [.145,.059,.079,.005,.097],[.16,.041,.046,.006,.097]],shoes);
    if(close){
      for(let j=0;j<3;j++)b.box(s*.097,.103+j*.009,-.126+j*.019,.071,.009,.011,sole);
      b.box(s*.097,.076,.078,.069,.032,.011,rib);
    }
    part('shoe',s);
  }
  return {data:new Float32Array(b.data),parts,toy};
}
function pose(rig,cycle,stride,run=0,air=0,b=new Mesh()){
  const a=rig.data;
  if(!b.skin||b.skin.length!==a.length)b.skin=new Float32Array(a.length);
  const out=b.data=b.skin;
  const wave=sin(cycle)*stride,bob=(.5-.5*cos(2*cycle))*stride*(.041+.029*run);
  let start=0,low=1;
  for(let {type,s,end} of rig.parts){
    let alpha=0,beta=0,ox=0,oy=0,oz=0,tx=0,ty=bob,tz=0;
    const turn=(.086+.12*run)*wave;
    if(type==='torso'||type==='head'){
      beta=type==='torso'?turn:turn*.18;
      alpha=-(.033+.154*run)*stride;
      if(type==='head'){tz=.63*sin(alpha);alpha*=.15;oy=1.5}else oy=.95;
    }else if(type==='hip'){
      beta=-.09*wave;
    }else if(type==='upper'||type==='lower'){
      const shoulder=rig.toy&&s===1?.92:(.38+.35*run)*wave*s+.065;
      alpha=shoulder;oy=1.37;ox=s*.229;
      tz=s*.221*sin(turn)-.07*run;
      if(type==='lower'){
        ty+=.26*(1-cos(shoulder));tz-=.26*sin(shoulder);oy=1.11;
        if(rig.toy&&s===1)alpha=1.69;
        else alpha+=.218+(.29+.36*run)*stride+.08*sin(cycle+1.4)*s*stride;
      }
    }else{
      const swing=wave*s,back=max(0,-cos(cycle)*s)*stride;
      const hip=-(.414+.31*run)*swing+back*.25+air*.32;
      const knee=hip-(.17+.73*back+.54*back*run)*stride-air*.63;
      alpha=hip;oy=.864;
      if(type!=='thigh'){
        oy=.453;
        ty+=.411*(1-cos(hip));tz-=.411*sin(hip);alpha=knee;
        if(type==='shoe'){
          ty+=.333*(1-cos(knee));tz-=.333*sin(knee);oy=.12;
          alpha=clamp(knee*.48,-.79,.1);
        }
      }
      ty-=stride*.044;
    }
    let cp=cos(alpha),sp=sin(alpha),cq=cos(beta),sq=sin(beta);
    for(let i=start;i<end;i+=12){
      let x=a[i]-ox,y=a[i+1]-oy,z=a[i+2]-oz,h=y*sp+z*cp;
      out[i]=x*cq-h*sq+ox+tx;out[i+1]=y*cp-z*sp+oy+ty;out[i+2]=h*cq+x*sq+oz+tz;
      x=a[i+3];y=a[i+4];z=a[i+5];h=y*sp+z*cp;
      out[i+3]=x*cq-h*sq;out[i+4]=y*cp-z*sp;out[i+5]=h*cq+x*sq;
      for(let j=6;j<12;j++)out[i+j]=a[i+j];
    }
    if(type==='shoe')for(let j=start+1;j<end;j+=12)low=min(low,out[j]);
    start=end;
  }
  // Stabilize the planted foot while allowing a short flight on a sprint.
  const shift=.009-low+run*.036*abs(wave);
  for(let i=1;i<out.length;i+=12)out[i]+=shift;
  return b;
}

const labels=['COSTA','SOL','AZUL','LITORAL','OCEANO','BOSSA','MARINA','ROSA','MERCADO','BRISA','CAFÉ 77','PRAIA'];
const accents=[0xf76f53,0x037a84,0x22599b,0xde8a34,0x165866,0xb3436b];
function atlasCanvas(){
  let c=document.createElement('canvas');c.width=512;c.height=(13+venues.length)*128;let ctx=c.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  [...labels,'VITAL',...venues.map(v=>v.sign)].forEach((v,i)=>{
    ctx.fillStyle=i>=13?'#'+venues[i-13].color.toString(16).padStart(6,'0'):i===12?'#006f69':'#'+accents[i%6].toString(16).padStart(6,'0');ctx.fillRect(0,i*128,512,128);
    ctx.font='italic 900 85px Arial, sans-serif';ctx.fillStyle='#fffae5';ctx.fillText(v,256,i*128+69,462);
  });
  return c;
}
function sign(b,x,y,z,w,h,dir,id){
  let [u,v]=rotate(w/2,0,dir),a=(id+.02)/(13+venues.length),c=(id+.98)/(13+venues.length);
  b.quad([x-u,y+h,z-v],[x+u,y+h,z+v],[x+u,y-h,z+v],[x-u,y-h,z-v],0xffffff,8,[[0,a],[1,a],[1,c],[0,c]]);
}
// Record mutable spans in the existing city batches. A falling object only
// needs two small range edits, all other meshes remain on the device.
const scenery=new Map(),falling=new Set();
function cell(x,z){return floor(x/16)*256+floor(z/16)}
function propStart(b,x,z,h,type){
  const o={x,z,h,type,ranges:[{m:b,first:b.data.length}]};
  if(b.lod)o.ranges.push({m:b.lod,first:b.lod.data.length});
  return o;
}
function propEnd(o){
  o.ranges=o.ranges.filter(r=>(r.end=r.m.data.length)>r.first);
  for(const r of o.ranges)r.data=new Float32Array(r.m.data.slice(r.first,r.end));
  const key=cell(o.x,o.z);
  if(!scenery.has(key))scenery.set(key,[]);
  scenery.get(key).push(o);
}
function palm(b,x,z,h){
  const o=propStart(b,x,z,h,'palm');
  buildPalm(b,x,z,h);propEnd(o);
}
function streetLamp(b,X,Z,i){
  const o=propStart(b,X,Z,6.6,'lamp');
  b.rod([X,.05,Z],[X,6.6,Z],.112,.074,0x3e4950,6);
  b.box(X+i*1.25,6.6,Z,2.65,.117,.18,0x414753);
  b.box(X+i*2.39,6.513,Z,1.24,.157,.427,0xffea9f,9);
  b.box(X,3.4,Z+.11,1.94,.65,.108,0x137669);
  b.box(X,4.02,Z-.15,.42,.97,.358,black);
  for(let l=0;l<3;l++)b.rod([X,4.31-.29*l,Z+.024],[X,4.31-.29*l,Z+.055],.094,.093,l===0?0xff482e:0x302929,7,l===0?5:0);
  propEnd(o);
}
function buildPalm(b,x,z,h){
  let lean=random()*1.8-1,y=h*.48,tip=[x+lean,h,z];
  const high=x>215&&abs(z)<244;
  if(b.lod){
    const m=b.lod;
    m.rod([x,0,z],tip,.21,.17,0x816451,4,18);
    for(let l=0;l<9;l++){
      let a=l*2.39+lean,U=cos(a),V=sin(a),L=h*(.37+(l%3)*.06);
      let end=[tip[0]+U*L,h+(l%3===0?.81:-1.04),z+V*L];
      const mid=s=>[tip[0]+U*L*.55+.67*V*s,h+.87,z+V*L*.55-.67*U*s];
      m.tri(tip,mid(1),mid(-1),0x357440,17);
      m.tri(end,mid(-1),mid(1),0x296037,17);
    }
  }
  b.rod([x,0,z],[x+lean*.24,y,z],.234,.15,0x816451,7,18);
  b.rod([x+lean*.24,y,z],tip,.15,.111,0x97795c,7,18);
  b.rod([x+lean,h-.54,z],tip,.18,.326,0x62542d,6);
  for(let j=0;j<11;j++){
    let a=j*2.39+lean,dx=cos(a),dz=sin(a),l=(.33+random()*.23)*h;
    let color=pick([0x286443,0x265634,0x54783b,0x496832,0x35693c,0x4c7736]);
    let highLeaf=j%3===0?2.54:.83;
    const v=(f,r=0,d=0)=>[tip[0]+l*dx*f-dz*r,h+f*highLeaf+sin(f*3.4)*1.23-f*f*1.86-d,z+l*dz*f+dx*r];
    if(high){
      for(let k=0;k<11;k++){
        let f=k/11,n=f+1/11,w=.53*sin(.23+2.86*f);
        for(let s of [-1,1]){
          let k1=.28+w*.37+.074*sin(4*k+j);
          b.quad(v(f),v(f+.113,s*w,k1),v(n+.068,s*.74*w,k1+.073),v(n),color,17);
          b.tri(v(f),v(f+.162,s*1.09*w,k1+.15),v(f+.032),color,17);
        }
      }
    }else{
      for(let k=0;k<4;k++){
        let i=k*.25,n=i+.25;
        for(let s of [-1,1])b.quad(v(i),v(i+.07,s*.46*sin(i*3+.4),.21),v(n,s*.46*sin(n*PI),.28),v(n),color,17);
      }
    }
  }
}
function building(b,x,z,w,d,h,side){
  let facade=pick([0xffdbad,0xe6ece7,0xdc967a,0xefb3a5,0xf7ebd8,0x93c7c8,0xe6d6c6]);
  let glass=pick([0x15516e,0x1e415e,0x2a7084,0x496580]);
  let style=floor(random()*3),trim=pick(accents);
  if(b.lod){
    const m=b.lod;
    m.box(x,h*.5,z,w,h,d,glass,2);
    m.box(x,h,z,w+.65,.7,d+.65,facade);
    m.box(x,4.154,z,w+.21,.51,d+.21,facade);
    for(let side of [-1,1])m.box(x+side*w*.42,h*.5,z,1.09,h,d+.37,facade);
    if(style===0||h<19)for(let y=4.5;y<h;y+=3.4)m.box(x,y,z,w+1,.51,d+1,facade);
  }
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
  if(x>120||Math.abs(z)<60){
    // Shopfronts with inset windows, door jambs, awnings and a canopy.
    for(let j=-2;j<=2;j++){
      b.box(x+w*.5-.19,1.51,z+j*d*.17,.25,2.88,.085,chrome,4);
      b.box(x+j*w*.17,1.51,z+side*(d*.5-.19),.085,2.88,.25,chrome,4);
    }
    b.box(x+w*.5+.52,3.98,z,1.67,.147,d*.91,trim);
    b.box(x,3.98,z+side*(d*.5+.48),w*.89,.15,1.59,trim);
    b.box(x+w*.5+1.23,3.89,z,.14,.12,d*.885,0xffdb94,9);
    b.box(x,.253,z+side*(d*.5-.097),w-.2,.33,.41,facade);
  }
  let id=floor(random()*labels.length);
  sign(b,x,3.31,z+(d*.5+.024)*side,8,.95,side===1?0:PI,id);
  sign(b,x+w*.5+.024,3.31,z,8,.95,-PI/2,(id+1)%12);
}

// The striped canopy, illuminated signs and folded bags are all geometry.
function kiosk(b,s){
  const x=s.x-2.27,z=s.z,teal=0x006f69,mint=0x52ffce,ivory=0xfff4db;
  b.box(x,.22,z,3.54,.26,6.45,0x354858);
  b.box(x,1.81,z,3.12,3,6.05,teal);
  b.box(x+1.57,1.96,z,.045,1.72,5.63,0x15344a,2);
  b.box(x+1.56,1.17,z,.63,.14,5.85,ivory);
  b.box(x+1.61,.71,z,.14,.77,5.75,0x005050);
  for(let j=-4;j<=4;j++){
    b.box(x+1.28,3.03,z+j*.702,2.37,.17,.702,j%2?ivory:0x15c499);
    b.box(x+2.42,2.9,z+j*.702,.1,.23,.702,j%2?ivory:0x15c499);
  }
  for(const d of [-1,1]){
    b.box(x+1.61,1.83,z+d*2.88,.18,2.93,.19,ivory);
    b.box(x+1.7,1.49,z+d*1.98,.28,.46,.66,0x12aa86);
    b.box(x+1.85,1.5,z+d*1.98,.04,.3,.085,ivory,5);
    b.box(x+1.85,1.5,z+d*1.98,.04,.085,.3,ivory,5);
    b.box(x+1.54,4,z+d*2.87,.14,2,.14,0x374a5e);
    b.box(x+1.54,4.52,z+d*2.87,1.61,1.61,.24,teal);
    b.box(x+1.54,4.52,z+d*3.01,1.05,.33,.06,mint,5);
    b.box(x+1.54,4.52,z+d*3.01,.33,1.05,.06,mint,5);
  }
  b.box(x+1.56,3.87,z,.19,1.25,4.96,teal);
  sign(b,x+1.67,3.87,z,3.34,.49,-PI/2,12);
  for(let d of [-1,1]){
    b.box(x+1.69,3.87,z+2*d,.04,.74,.225,mint,5);
    b.box(x+1.69,3.87,z+2*d,.04,.225,.74,mint,5);
  }
  b.box(x+1.62,2.79,z,.085,.057,5.53,mint,5);
  barriers.push({x,z,w:1.75,d:3.18});
}

const blocks=[],parks=[],barriers=[];
// The western expansion has its own docks, dome, and a public motor plaza.
function westSide(bake){
  for(let ix=-6;ix<-3;ix++)for(let iz=-3;iz<3;iz++){
    const b=new Mesh(),x=ix*80+40,z=iz*80+40;
    b.box(x,-.063,z,64,.32,64,iz>=1?0x897d6b:0xc9bb9a,10);
    if(ix===-6&&iz< -1){
      // A dense hillside quarter with stepped terraces and painted houses.
      for(let i=-2;i<=2;i++)for(let j of [-1,1]){
        const X=x+i*11,Z=z+j*14,h=5+((i+2+iz+j+9)%4)*2.8;
        b.box(X,h/2,Z,10.6,h,20,paints[(i+7+j)%8]);
        b.box(X,h,Z,11,.5,20.5,0xe7d2af);
        for(let l=0;l<h-2;l+=3)for(let k of [-1,1])
          b.box(X+k*2.6,l+1.9,Z+10.06*j,2.4,1.55,.09,0x243849,2);
        b.rod([X,h,Z],[X,h+2,Z],1.3,1.3,0x2d5872,8);
        blocks.push({x:X,z:Z,w:5.3,d:10,h});
      }
    }else if(ix===-6&&iz>=1){
      for(let n=-2;n<=2;n++)for(let j of [-1,1]){
        const X=x+14*j,Z=z+n*11;
        for(let l=0;l<(n===1?3:2);l++){
          b.box(X,1.8+l*3.35,Z,21,3.3,7,paints[(n+j+l+4)%8]);
          for(let f of [-1,1])b.box(X,2+l*3.35,Z+3.51*f,20,.14,.08,chrome);
        }
        blocks.push({x:X,z:Z,w:10.5,d:3.5,h:11});
      }
      for(let s of [-1,1])b.rod([x-25,.1,z+18*s],[x-24,29,z],.83,.56,0xffb120);
      b.box(x-25,28,z,54,1.34,1.69,0xffb120);
      b.box(x-28,30,z,6,4,4,0x176188,2);
      b.rod([x-48,28,z],[x-48,13,z],.086,.096,0x263346);
    }else if(iz===2){
      // Low courtyard houses on the avenue behind the two open waterfront villas.
      b.plane(x,.108,z,56,56,0x67935d,7);
      b.plane(x,.12,z,6,56,0xe3c8a9,10);
      b.plane(x,.119,z,56,6,0xe3c8a9,10);
      for(const i of [-1,1])for(const j of [-1,1]){
        const X=x+14*i,Z=z+14*j,col=i===j?0xeed6aa:0xe6a684;
        b.plane(X,.125,Z+10*j,17,7,0xdec7a6,10);
        b.box(X,1.93,Z,17,3.7,12,col);
        b.box(X,3.86,Z,18,.27,13,0xfff0d7);
        b.box(X+2*i,5.51,Z-j,12,3.2,9,0xffdfbc);
        b.box(X+2*i,7.19,Z-j,13,.44,10,0x7d423a);
        b.box(X+2*i,7.65,Z-j,10,.5,7,0xad6546);
        for(let l of [-1,1]){
          b.box(X+4*l,2,Z+j*6.05,4.2,2.1,.15,0x285065,2);
          b.box(X+2*i+3*l,5.54,Z+j*3.54,4.53,2.54,.12,0x285065,2);
          b.box(X+2*i+3*l,4.42,Z+j*5.48,5.94,.95,.09,0x24384a,3);
          b.box(X+2*i+3*l,4.92,Z+j*5.48,5.94,.07,.17,0xfef1de);
          b.box(X+l*7.95,1.9,Z+j*6.16,.33,3.8,.33,0xffefd7);
          b.box(X+l*1.41,2.28,Z+j*6.12,.12,.58,.17,0xfeb263,9);
        }
        b.box(X,1.49,Z+6.04*j,1.88,2.77,.17,0x744536);
        b.plane(X,.14,Z+11.24*j,3,9.5,0xf3ddbf,10);
        b.box(X-5*i,.49,Z+10*j,5,.75,1,0x386642);
        blocks.push({x:X,z:Z,w:8.5,d:6.25,h:8});
        barriers.push({x:X-5*i,z:Z+10*j,w:2.5,d:.5});
      }
    }else if(ix===-5&&iz===-2){
      b.rod([x,.07,z],[x,7,z],22,19,0x193442,24,2);
      b.oval(x,7,z,18,14,18,0xa7c8e8,4,24);
      b.rod([x,7,z],[x,7.44,z],19.5,19.5,0x41ecff,24,5);
      b.rod([x-2,15,z],[x-14,32,z-11],2.65,2.1,0x233d55,12);
      blocks.push({x,z,w:19,d:19,h:22});
    }else if(ix===-5&&iz===0){
      b.plane(x,.12,z,62,62,asphalt);
      for(let i of [-1,1]){
        b.box(x+i*21,4,z,1.3,8,1.3,0x192132);
        b.box(x+i*21,4,z+1,.7,8,.35,0xf84e80,5);
        barriers.push({x:x+i*21,z,w:.8,d:1.1});
      }
      b.box(x,8.5,z,44,2.4,1.34,0x141d2a);
      sign(b,x,8.5,z+.69,9,1,0,5);
      for(let n=-10;n<10;n++)for(let j=0;j<2;j++)
        b.plane(x+n*2+1,.131,z+j*2,2,2,(n+j)%2?0xf9f3de:black);
    }else{
      for(let s of [-1,1]){
        const h=iz<0?8+random()*11:14+random()*32;
        if(venues.some(v=>abs(v.x-x-14*s)<1&&abs(v.z-z)<18))continue;
        building(b,x+14*s,z,20,37,h,s);
        blocks.push({x:x+14*s,z,w:10,d:18.5,h});
      }
    }
    for(let s of [-1,1]){
      palm(b,x+s*27,z+22,8);palm(b,x+s*27,z-22,7);
      streetLamp(b,x+s*30,z+s*13,s);
    }
    bake(b,x,z);
  }
}

function city(gl){
  let world=[];
  function bake(b,x,z,far=false){
    b.x=x;b.z=z;b.far=far;
    if(b.lod){Object.assign(b.lod,{x,z,far});b.lod.upload(gl)}
    world.push(b.upload(gl));
  }
  const sea=new Mesh();
  sea.plane(0,-.55,0,1900,1900,0x039fbd,6);
  // A continuous strip of wet sand, down to the actual height of the water.
  sea.plane(-110,-.1,0,812,592,0xf2d49e,7);
  const shore=(t,h)=>[[-516-t,h,-296-t],[-516-t,h,296+t],[296+t,h,296+t],[296+t,h,-296-t]];
  const inland=shore(0,-.1),surf=shore(11,-.57);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    sea.quad(inland[i],surf[i],surf[j],inland[j],0xf2d49e,7);
  }
  sea.plane(-120,0,0,738,498,asphalt,1);
  // Overlapping, irregular coastal ridges. Separate seed keeps the streets
  // and multiplayer population identical across detail settings.
  for(let i=0;i<25;i++){
    let a=tau*i/25,r=475+random()*158,h=54+random()*128;
    let x=cos(a)*r,z=sin(a)*r;
    if(x>350&&abs(z)<300)continue;
    if(x<0)x-=240;
    let peak=14+random()*49;
    const ridges=[],slices=30;
    for(let k=0;k<=11;k++){
      let f=k/11;
      ridges.push(Array.from({length:slices},(_,j)=>{
        let t=tau*j/slices,flute=.14*sin(7*t+i)+.09*sin(12*t+i)+.05*cos(3*t-k*.53);
        let width=(137*max(.0001,1-f)**.53+peak*.31*(1-f))*(1+flute);
        const rock=4*cos(k*8.46+j*27.3+i);
        const y=-18+f*h*.87+8*f*(1-f)*sin(t*5+i)+rock*(1-f);
        return [x+cos(t)*width+30*f*sin(i*1.6),y,z+sin(t)*width+8*f];
      }));
    }
    sea.surface(ridges.filter((_,k)=>k%2===0||k===11).map(row=>row.filter((_,k)=>k%2===0)),0x457b76,16);
  }
  bake(sea,0,0,true);
  for(let ix=-3;ix<3;ix++)for(let iz=-3;iz<3;iz++){
    let b=new Mesh(),x=ix*80+40,z=iz*80+40;
    b.lod=new Mesh();
    for(let m of [b,b.lod])m.box(x,-.063,z,64,.32,64,0xc5c2ba,10);
    const park=(ix===0&&iz===-1)||(ix===-2&&iz===1)||(ix===2&&iz===1)||(ix===-3&&iz===-3);
    if(park){
      parks.push({x,z});
      for(let i of [-1,1])for(let j of [-1,1]){
        for(const m of [b,b.lod])m.plane(x+i*15,.114,z+j*15,26,26,0x65a557,7);
        for(let l=0;l<3;l++)palm(b,x+i*(8+random()*18),z+j*(7+random()*19),6+random()*4);
      }
      b.rod([x,.11,z],[x,.49,z],4,4,0xeee7d9,14);
      b.rod([x,.5,z],[x,.52,z],3.7,3.7,0x25bcc7,14);
      barriers.push({x,z,w:4,d:4});
    }else{
      for(let i of [-1,1])for(let j of [-1,1]){
        let w=18+random()*8,d=18+random()*7,X=x+i*14.2,Z=z+j*14.2;
        let h=10+random()**1.7*(ix===2?31:abs(x)<130?76:38);
        if(venues.some(v=>abs(v.x-X)<1&&abs(v.z-Z)<1))continue;
        building(b,X,Z,w,d,h,j);
        blocks.push({x:X,z:Z,w:w/2,d:d/2,h});
      }
      for(let i of [-1,1]){
        palm(b,x+i*30,z,7+random()*3);
        palm(b,x,z+i*30,6+random()*3);
      }
    }
    for(let i of [-1,1]){
      const X=x+30*i,Z=z+i*26;
      streetLamp(b,X,Z,i);
    }
    bake(b,x,z);
  }
  for(let i=-3;i<3;i++){
    let z=i*80+40,b=new Mesh();
    b.lod=new Mesh();
    for(let m of [b,b.lod])m.box(255,-.092,z,14,.36,80,0xe0d5ba,10);
    b.box(261,.25,z,.55,.55,80,0xede4d8);
    b.box(248.38,.094,z,.42,.18,80,0xd7d5cb);
    for(let j=-2;j<2;j++){
      let B=z+j*20+8;
      if(Math.abs(B+160)<10)continue;
      for(let side of [-1,1])b.box(257,.31,B+side*.84,.51,.5,.12,0x42545b,4);
      for(let l=0;l<4;l++){
        b.box(256.7+l*.18,.585,B,.147,.079,2.3,0x976749);
        b.box(257.32+l*.048,.695+l*.132,B,.08,.102,2.3,0xb97f59);
      }
    }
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
  // Keep the peripheral palms in small spatial groups. Preserve the seed order.
  for(let side of [-1,1]){
    let b,w;
    for(let i=-240;i<=240;i+=16){
      if((i+240)%80===0){b=new Mesh();w=new Mesh();b.lod=new Mesh();w.lod=new Mesh()}
      palm(b,i,side*(253+random()*5),6+random()*6);
      if(side<0)palm(w,-498,i,8+random()*3);
      if((i+240)%80===64||i===240){
        const center=i===240?240:i-32;
        bake(b,center,side*256);
        if(side<0)bake(w,-498,center);
      }
    }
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
    for(const z of [Z+3,Z-3])barriers.push({x:X+s*9,z,w:.68,d:.68});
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
    if(x>307||z>307){barriers.push({x,z,w:3.1,d:3.1,top:15});moorings.push({x,z})}
    bay.rod([x,-.55,z],[x,1.1,z],2.4,3.4,0xfbefe2);
    bay.rod([x,.11,z],[x,16,z],.116,.073,chrome,5);
    bay.tri([x,16,z],[x+6,3,z-2],[x,3,z],0xffffff);
    bay.tri([x,14,z],[x-4,2,z+2],[x,2,z],pick([0xff7855,0xffffff,0x73c1d9]));
  }
  bake(bay,255,-160,true);
  for(const s of shops){
    const store=new Mesh();kiosk(store,s);bake(store,s.x,s.z);
  }
  westSide(bake);buildWaterfront(bake);
  return world;
}
