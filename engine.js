// Samba • tiny WebGL 2 renderer. Y up, north is -Z, turns clockwise.
const $ = id => document.getElementById(id);
const {sin, cos, atan2, PI, hypot, abs, min, max, floor, round, sqrt, exp} = Math;
const tau=2*PI, clamp=(x,a,b)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const delta=(a,b)=>atan2(sin(b-a),cos(b-a)), dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const sub=(a,b)=>a.map((v,i)=>v-b[i]), add=(a,b)=>a.map((v,i)=>v+b[i]);
const norm=a=>{let n=hypot(...a)||1;return a.map(v=>v/n)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const paint=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];
const rotate=(x,z,a)=>[x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)];
function camera(eye,aim,aspect,fov,ortho=0){
  let f=norm(sub(aim,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f);
  let y=ortho?1/ortho:1/Math.tan(fov*.5),x=y/aspect,near=.16,far=1150;
  let p=ortho?2/(far-near):(far+near)/(far-near),q=ortho?-(far+near)/(far-near):-2*near*far/(far-near);
  let m=[];
  for(let i=0;i<3;i++)m.push(r[i]*x,u[i]*y,f[i]*p,ortho?0:f[i]);
  m.push(-dot(eye,r)*x,-dot(eye,u)*y,q-dot(eye,f)*p,ortho?1:-dot(eye,f));
  return {m,f,r,u,x,y,eye};
}
function project(c,pos){
  let v=sub(pos,c.eye),w=dot(v,c.f);
  return [dot(v,c.r)*c.x/max(.01,w),dot(v,c.u)*c.y/max(.01,w),w];
}

const vert=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tint;
layout(location=3) in float kind;
layout(location=4) in vec2 uv;
uniform mat4 vp;
uniform vec3 offset;
uniform vec2 rot;
uniform vec3 wheels;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
out vec3 pos,N,col;
out vec2 st;
flat out int type;
void main(){
  mat2 r=mat2(rot.x,rot.y,-rot.y,rot.x);
  pos=position;N=normal;col=tint;st=uv;type=int(kind+.5);
  if(abs(uv.y)>1.3){
    vec3 hub=vec3(sign(pos.x)*.946,uv.x,uv.y);
    pos-=hub;mat2 spin=turn(-wheels.x/uv.x);
    pos.yz=spin*pos.yz;N.yz=spin*N.yz;
    if(uv.y<0.){mat2 steer=turn(wheels.y);pos.xz=steer*pos.xz;N.xz=steer*N.xz;}
    pos+=hub;
  }
  if(type==5&&pos.z>2.&&abs(pos.x)<1.17&&tint.r>tint.g*2.)col+=wheels.z*vec3(.39,.17,.13);
  pos.xz=r*pos.xz;pos+=offset;N.xz=r*N.xz;
  gl_Position=vp*vec4(pos,1.);
}`;
const skyCode=`
uniform vec3 sun,eye;
uniform float time,day;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 sky(vec3 d){
  float h=clamp(d.y,0.,1.),s=clamp(dot(d,sun),0.,1.);
  vec3 horizon=mix(vec3(.133,.133,.226),vec3(.99,.757,.578),day);
  vec3 zenith=mix(vec3(.027,.047,.106),vec3(.075,.343,.605),day);
  vec3 c=mix(horizon,zenith,1.-exp(-h*3.5));
  c+=vec3(.52,.233,.047)*pow(s,8.)*day+vec3(.65,.39,.188)*pow(s,190.)*day;
  return c;
}
vec3 grade(vec3 col){
  col=max(vec3(.0),col);
  col=(col-.36)*vec3(1.09,1.076,1.075)+vec3(.371,.38,.394);
  return min(col,vec3(.85))+max(col-.85,vec3(0.))/(1.+max(col-.85,vec3(0.))*6.4);
}
`;
const skyVert=`#version 300 es
out vec2 coord;
void main(){
  coord=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(coord,1.,1.);
}`;
const skyFrag=`#version 300 es
precision highp float;
in vec2 coord;
out vec4 outColor;
uniform vec3 front,rightV,upV;
`+skyCode+`
void main(){
  vec3 d=normalize(front+coord.x*rightV+coord.y*upV);
  vec3 c=sky(d);
  vec2 p=d.xz/max(.015,d.y)*vec2(.86,2.77)+time*.007;
  float cloud=noise(p)*.49+noise(p*2.35)*.28+noise(p*5.2)*.15+noise(p*11.)*.08;
  float w=smoothstep(.435,.76,cloud)*smoothstep(.025,.25,d.y);
  vec3 cloudLight=mix(vec3(1.08,.917,.759),vec3(.45,.497,.626),smoothstep(.51,.89,cloud));
  c=mix(c,cloudLight,w*.81*day);
  c=grade(c);
  c+=smoothstep(.99944,.99962,dot(d,sun))*vec3(1.,.94,.76)*(.5+day);
  c+=step(.998,hash(floor(d.xy*540.)))*(1.-day)*.55*smoothstep(.04,.44,d.y);
  outColor=vec4(c,1.);
}`;
const frag=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 pos,N,col;
in vec2 st;
flat in int type;
uniform mat4 lightVP;
uniform sampler2DShadow depthTex;
uniform sampler2D signs;
uniform float shadows;
uniform vec3 headlamp;
uniform vec2 beam;
out vec4 outColor;
`+skyCode+`
// Cheap environment model. Direction, horizon and building silhouettes
// vary in world space so the highlights travel along a moving car.
vec3 environment(vec3 r){
  float a=atan(r.z,r.x),h=max(.0,r.y);
  vec2 uv=vec2(4.3*a+.038*(pos.x+pos.z),h*11.);
  float outline=hash(vec2(floor(uv.x),3.7))*.53+.072;
  float coast=smoothstep(165.,252.,pos.x)*smoothstep(-.4,.15,r.x);
  float skyline=1.-smoothstep(outline-.009,outline+.009,h+coast);
  vec3 city=mix(vec3(.055,.105,.165),vec3(.345,.387,.435),hash(floor(uv*vec2(3.,1.))));
  vec3 distant=mix(sky(r),city*(.48+.65*day),skyline);
  vec3 ground=vec3(.08,.084,.093)+.115*exp(-abs(r.y)*6.);
  return mix(ground,distant,smoothstep(-.055,.024,r.y));
}
float shade(vec3 n){
  if(shadows<.5)return 1.;
  vec3 p=(lightVP*vec4(pos+n*.036,1.)).xyz*.5+.5;
  float edge=max(abs(p.x-.5),abs(p.y-.5));
  if(edge>.497)return 1.;
  p.z-=.000107;
  vec2 q=vec2(.00043,.00017);
  float lit=(texture(depthTex,p+vec3(q,0.))+texture(depthTex,p-vec3(q,0.))
       +texture(depthTex,p+vec3(q.y,-q.x,0.))+texture(depthTex,p+vec3(-q.y,q.x,0.)))*.25;
  return mix(lit,1.,smoothstep(.39,.497,edge));
}
void main(){
  vec3 V=eye-pos;
  float len=length(V); V/=max(.001,len);
  vec3 n=normalize(N); if(dot(V,n)<0.)n=-n;
  float rim=pow(clamp(1.-dot(n,V),0.,1.),3.);
  vec3 R=reflect(-V,n),c=col,extra=vec3(0.);
  float spec=0.,glow=0.,exponent=55.;
  if(type==1){
    vec2 g=abs(mod(pos.xz+40.,80.)-40.);
    float road=min(g.x,g.y),l=max(g.x,g.y);
    float grit=hash(floor(pos.xz*87.))-.5;
    float stain=noise(pos.xz*.39)*.77+.23*noise(pos.xz*1.82);
    c=vec3(.205,.219,.243)+grit*.136*(1.-smoothstep(8.,65.,len))+(stain-.52)*.116;
    if(l>8.6 && road<7.9){
      float a=clamp(fwidth(road)*.53,.014,.29);
      float stripe=1.-smoothstep(.071-a,.071+a,abs(road-.18));
      c=mix(c,vec3(.99,.67,.204),stripe*(.85+.22*grit));
      float e=min(abs(road-7.35),mod(l,6.)<3.?abs(road-3.78):9.);
      float mark=1.-smoothstep(.089-a,.089+a,e);
      if(l>9.&&l<11.6&&mod(road,1.3)<.66)mark=1.;
      c=mix(c,vec3(.91,.889,.829),mark*(.77+.28*grit));
      c*=1.-.145*smoothstep(.75,.99,abs(cos(road*1.67)));
      c*=1.-.34*smoothstep(7.46,8.,road);
    }
    spec=.106+stain*.12;exponent=24.;
    extra+=day*rim*(.076+.33*stain)*sky(R);
  }else if(type==2){
    vec2 g=vec2((pos.x+pos.z)*.46,pos.y*.328),a=fract(g);
    float room=hash(floor(g)),mullion=min(a.x,1.-a.x);
    vec3 env=environment(R);
    c=mix(col*.58,env,.33+.38*rim);
    c+=vec3(.025,.036,.035)*(room*2.-1.);
    c*=.77+.23*smoothstep(.09,.65,a.y);
    if(room>.67&&day<.66){
      c=mix(c,vec3(.995,.77,.482),1.-day);glow=.96-day;
    }
    if(mullion<.019||a.y<.066){c=vec3(.11,.138,.145);glow=0.;}
    else if(a.y<.08||mullion<.029)c+=.145;
    else if(room<.281&&a.y>.33)c*=.91+.035*sin(a.y*95.);
    spec=.36;
  }else if(type==3){
    c=mix(vec3(.034,.079,.114),environment(R),.28+.47*rim);
    c+=vec3(.02,.02,.025)*noise(R.xz*31.);
    glow=.62;spec=.87;exponent=165.;
  }else if(type==4){
    vec3 env=environment(R);
    c*=.87+.105*n.y;
    extra+=env*(.096+.44*rim)*(.26+.74*day);
    extra+=day*vec3(1.,.82,.52)*pow(max(0.,dot(R,sun)),27.)*.33;
    spec=1.65;exponent=165.;
  }else if(type==5)glow=1.;
  else if(type==6){
    vec2 p=pos.xz;
    float wave=noise(p*vec2(.72,2.38)+time*.6)+.48*noise(p*vec2(1.6,4.7)-time*.61);
    n=normalize(vec3(.10*sin(wave*9.),1.,.15*cos(wave*7.)));
    float edge=max(abs(pos.z)-307.,max(pos.x-307.,-pos.x-527.));
    c=mix(vec3(.073,.693,.64),vec3(.014,.229,.39),smoothstep(0.,64.,edge+wave*6.));
    c=mix(c,sky(reflect(-V,n)),.53*pow(max(0.,1.-V.y),3.));
    c+=vec3(.85,.76,.58)*smoothstep(.91,1.05,wave)*(.1+.8*pow(max(0.,dot(-V.xz,normalize(sun.xz))),18.));
    c+=.36*(1.-smoothstep(.1,2.3,abs(edge-1.6*wave)));
    glow=.37;spec=1.5;exponent=125.;
  }else if(type==7){
    float wet=smoothstep(.12,.55,-pos.y);
    c*=.87+.09*hash(floor(pos.xz*18.))+.13*noise(pos.xz*.55);
    c*=mix(vec3(1.),vec3(.69,.75,.81),wet);
    spec=.43*wet;
  }
  else if(type==8){c=texture(signs,st).rgb;glow=.67;}
  else if(type==9){glow=1.-day;}
  else if(type==10){c*=.89+.081*step(.023,min(fract(pos.x*.6),fract(pos.z*.6)))+.04*hash(floor(pos.xz*29.));}
  else if(type==11){spec=.05;c+=.023*rim;}
  else if(type==12){
    vec2 r=st*2.-1.;
    if(dot(r,r)>.998)discard;
    c=vec3(.096,.099,.125)*(.74+.26*dot(r,r));
  }else if(type==13){
    // Woven fabric, contact folds and a velvet-like rim.
    float fold=noise(vec2((pos.x+pos.z)*9.,pos.y*32.));
    float thread=hash(floor((pos.xz+pos.y)*322.));
    c*=.76+.39*fold+.093*thread;
    extra+=vec3(.11,.132,.146)*rim;
  }else if(type==14){
    c*=.974+.044*noise((pos.xz+pos.y)*122.);
    extra+=c*vec3(.32,.23,.118)*(.29+rim);
    spec=.07;exponent=18.;
  }else if(type==15){
    c*=.84+.43*noise(vec2((pos.x+pos.z)*125.,pos.y*14.));
    spec=.085;extra+=.064*rim;
  }else if(type==16){
    float rock=noise(pos.xz*.33+pos.y*.056)*.33+noise(pos.xz*.065)*.67;
    c=mix(vec3(.047,.182,.126),vec3(.373,.396,.309),smoothstep(.27,.93,rock));
  }else if(type==17){
    c*=.68+.54*noise(pos.xz*3.);
    extra+=day*c*.34*pow(max(dot(-V,sun),.0),5.);
  }
  if(type==18){
    c*=.77+.22*noise(vec2((pos.x+pos.z)*3.,pos.y*19.))+.11*sin(pos.y*38.);
  }
  float lit=shade(n);
  float light=lit*max(0.,dot(n,sun));
  vec3 ambient=mix(vec3(.215,.237,.389),vec3(.61,.699,.815),day)*(.82+.16*n.y);
  ambient+=.078*vec3(1.,.61,.39)*max(0.,-n.y);
  vec3 rgb=c*(ambient+day*light*vec3(1.,.716,.421));
  rgb+=spec*pow(max(0.,dot(normalize(V+sun),n)),exponent)*lit*day;
  rgb=mix(rgb,c,glow)+extra;
  if(day<.83&&headlamp.y>0.&&len<52.){
    vec2 gap=pos.xz-headlamp.xz;
    float forward=dot(gap,beam),side=abs(dot(gap,vec2(beam.y,-beam.x)));
    float cone=1.-smoothstep(.76,1.,abs(side-.72)/max(.2,forward*.35));
    cone*=smoothstep(1.85,3.8,forward)*(1.-smoothstep(8.,35.,forward));
    cone*=1.-smoothstep(1.05,2.95,pos.y);
    rgb+=cone*c*vec3(.96,.945,.80)*(1.-day);
  }
  float fog=1.-exp(-.00245*len-.000002*len*len);
  if(type==16)fog=.48+.31*smoothstep(350.,670.,len)-.108*clamp(pos.y/120.,0.,1.);
  vec3 haze=mix(sky(-V),vec3(.59,.693,.792),.28*day);
  rgb=mix(rgb,haze,fog);
  // Warm scattered sunlight along the coast, attenuated at night.
  rgb+=day*vec3(.113,.058,.021)*pow(max(0.,dot(-V,sun)),9.);
  outColor=vec4(grade(rgb),1.);
}`;

class Mesh {
  constructor(){this.data=[];this.count=0}
  tri(a,b,c,color,k=0,uv=null){
    const n=norm(cross(sub(b,a),sub(c,a))),rgb=paint(color);
    for(let i=0;i<3;i++){
      const v=i===0?a:i===1?b:c;
      this.data.push(...v,...n,...rgb,k,uv?uv[i][0]:0,uv?uv[i][1]:0);
    }
  }
  quad(a,b,c,d,col,k=0,uv=null){
    this.tri(a,b,c,col,k,uv);
    this.tri(a,c,d,col,k,uv&&[uv[0],uv[2],uv[3]]);
  }
  plane(x,y,z,w,d,col,k=0){
    w/=2;d/=2;
    this.quad([x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],col,k,k===12?[[0,0],[0,1],[1,1],[1,0]]:null);
  }
  box(x,y,z,w,h,d,col,k=0){
    w/=2;h/=2;d/=2;
    const ring=t=>[[x-w,t,z-d],[x+w,t,z-d],[x+w,t,z+d],[x-w,t,z+d]];
    let a=ring(y-h),b=ring(y+h);
    this.quad(...b,col,k); this.quad(...a,col,k);
    this.join(a,b,col,k);
  }
  join(a,b,col,k=0){
    for(let i=0;i<a.length;i++){
      let j=(i+1)%a.length;
      this.quad(a[i],a[j],b[j],b[i],col,k);
    }
  }
  rod(a,b,ra,rb,color,sides=7,k=0){
    let axis=norm(sub(b,a)),u=norm(cross(axis,abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);
    let ring=(p,r)=>Array.from({length:sides},(_,i)=>p.map((x,j)=>x+r*(u[j]*cos(i*tau/sides)+v[j]*sin(i*tau/sides))));
    let A=ring(a,ra),B=ring(b,rb);
    this.join(A,B,color,k);
    for(let i=1;i<sides-1;i++){
      this.tri(A[0],A[i],A[i+1],color,k);this.tri(B[0],B[i],B[i+1],color,k);
    }
  }
  // Indexed rings with area-independent normals. Smooth each continuous
  // surface separately, keeping seams crisp between glass, paint and rubber.
  surface(rings,color,k=0,wrap=true){
    const n=rings[0].length,end=rings.length-1;
    const normals=rings.map((row,i)=>row.map((p,j)=>{
      const next=wrap?(j+1)%n:min(j+1,n-1),prev=wrap?(j+n-1)%n:max(0,j-1);
      const tangent=sub(row[next],row[prev]);
      const along=sub(rings[min(end,i+1)][j],rings[max(0,i-1)][j]);
      return norm(cross(tangent,along));
    }));
    const rgb=paint(color),emit=(i,j)=>this.data.push(...rings[i][j],...normals[i][j],...rgb,k,0,0);
    for(let i=0;i<end;i++)for(let j=0;j<(wrap?n:n-1);j++){
      const l=(j+1)%n;
      emit(i,j);emit(i,l);emit(i+1,l);emit(i,j);emit(i+1,l);emit(i+1,j);
    }
  }
  // [elevation, half width, depth radius, centre Z, centre X].
  loft(rows,color,k=0,n=12){
    this.surface(rows.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
      const a=i*tau/n;return [x+w*sin(a),y,z-d*cos(a)];
    })),color,k);
  }
  oval(x,y,z,w,h,d,color,k=0,n=10){
    const r=max(4,round(n*.55)),rows=[];
    for(let i=0;i<=r;i++){
      const a=(i/r-.5)*3.135;
      rows.push([y+h*sin(a),w*cos(a),d*cos(a),z,x]);
    }
    this.loft(rows,color,k,n);
  }
  upload(gl,dynamic=false){
    const buffer=this.data instanceof Float32Array?this.data:new Float32Array(this.data);
    this.data=[];
    if(!gl){this.dynamic=dynamic;this.dirty=true;this.cpu=buffer;return this}
    if(!this.vao){
      this.vao=gl.createVertexArray();this.buf=gl.createBuffer();
      gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
      [3,3,3,1,2].forEach((size,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,size,gl.FLOAT,false,48,[0,12,24,36,40][i]);
      });
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
    gl.bufferData(gl.ARRAY_BUFFER,buffer,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    this.count=buffer.length/12;return this;
  }
}

// Culling and distance-based detail are shared between the two renderers.
// Include the vertical span of tall buildings when looking up or down.
function inView(c,x,z,r=3,h=4){
  const dx=x-c.eye[0],dz=z-c.eye[2];
  const depth=dx*c.f[0]+dz*c.f[2]+max(-c.eye[1]*c.f[1],(h-c.eye[1])*c.f[1]);
  return depth>-r&&abs(dx*c.r[0]+dz*c.r[2])*c.x<depth+r*sqrt(1+c.x*c.x);
}
function pickWorld(c,world,range,near){
  const result=[];
  for(const o of world){
    if(o.far){result.push(o);continue}
    const d=(o.x-c.eye[0])**2+(o.z-c.eye[2])**2;
    if(d>range*range||!inView(c,o.x,o.z,52,93))continue;
    result.push(o.lod&&d>near*near?o.lod:o);
  }
  return result;
}

function renderer(canvas,atlas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl)return cpuPipeline(canvas);
  const make=(v,f)=>{
    let program=gl.createProgram();
    for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const u={};
    for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
      let name=gl.getActiveUniform(program,i).name;u[name]=gl.getUniformLocation(program,name);
    }
    return {program,u};
  };
  const main=make(vert,frag),sky=make(skyVert,skyFrag),depth=make(vert,'#version 300 es\nprecision highp float;void main(){}');
  const T=gl.TEXTURE_2D,S=1536;
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T,tex);
  gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(T);
  gl.activeTexture(gl.TEXTURE0);
  let shadow=gl.createTexture();gl.bindTexture(T,shadow);
  gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,S,S,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,shadow,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const supported=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.useProgram(main.program);gl.uniform1i(main.u.signs,1);gl.uniform1i(main.u.depthTex,0);
  let sun=norm([.565,.295,-.86]);
  let shadowTime=-1,shadowX,shadowZ;
  function render(c,t,day,world,actors,high,car=null,ultra=false){
    let target=[round(c.eye[0]/8)*8,0,round(c.eye[2]/8)*8];
    let light=camera(add(target,sun.map(x=>x*390)),target,1,1,65);
    function scene(shader,matrix,list){
      const u=shader.u;
      gl.uniformMatrix4fv(u.vp,false,matrix);
      gl.uniform3f(u.offset,0,0,0);gl.uniform2f(u.rot,1,0);gl.uniform3f(u.wheels,0,0,0);
      for(let o of list){gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.count)}
      for(let [o,x,y,z,a,roll=0,steer=0,brake=0] of actors){
        gl.uniform3f(u.wheels,roll,steer,brake);
        gl.uniform3f(u.offset,x,y,z);gl.uniform2f(u.rot,cos(a),sin(a));
        gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.count);
      }
    }
    let lit=high&&supported&&day>.12;
    // Cache the light pass while the camera remains on the same grid square.
    if(!lit)shadowTime=-1;
    if(lit&&(ultra||abs(t-shadowTime)>=.049||shadowX!==target[0]||shadowZ!==target[2])){
      shadowTime=t;shadowX=target[0];shadowZ=target[2];
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(0,0,S,S);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
      gl.useProgram(depth.program);
      scene(depth,light.m,world.filter(o=>!o.far&&hypot(o.x-target[0],o.z-target[2])<154).map(o=>o.lod&&hypot(o.x-target[0],o.z-target[2])>98?o.lod:o));
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);
    function activate(s){
      gl.useProgram(s.program);
      let u=s.u;gl.uniform3fv(u.sun,sun);gl.uniform3fv(u.eye,c.eye);
      gl.uniform1f(u.time,t);gl.uniform1f(u.day,day);return u;
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
    let u=activate(main);gl.uniformMatrix4fv(u.lightVP,false,light.m);gl.uniform1f(u.shadows,lit?1:0);
    gl.uniform3f(u.headlamp,car?.x||0,car?1:0,car?.z||0);
    gl.uniform2f(u.beam,sin(car?.a||0),-cos(car?.a||0));
    const visible=pickWorld(c,world,ultra?415:high?335:244,ultra?166:high?116:86);
    // Render nearby opaque objects first for early depth rejection.
    visible.sort((a,b)=>(a.far?1e8:(a.x-c.eye[0])**2+(a.z-c.eye[2])**2)-(b.far?1e8:(b.x-c.eye[0])**2+(b.z-c.eye[2])**2));
    scene(main,c.m,visible);
    // Draw the sky only into uncovered pixels after opaque geometry.
    gl.depthFunc(gl.LEQUAL);
    u=activate(sky);gl.bindVertexArray(null);
    gl.uniform3fv(u.front,c.f);gl.uniform3fv(u.rightV,c.r.map(x=>x/c.x));gl.uniform3fv(u.upV,c.u.map(x=>x/c.y));
    gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  }
  return {gl,render};
}
