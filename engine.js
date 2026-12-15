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
out vec3 pos,N,col;
out vec2 st;
flat out int type;
void main(){
  mat2 r=mat2(rot.x,rot.y,-rot.y,rot.x);
  pos=position; pos.xz=r*pos.xz; pos+=offset;
  N=normal; N.xz=r*N.xz;
  col=tint; st=uv; type=int(kind+.5);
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
  float h=clamp(d.y,0.,1.),s=max(0.,dot(d,sun));
  vec3 horizon=mix(vec3(.245,.159,.315),vec3(1.,.774,.626),day);
  vec3 zenith=mix(vec3(.026,.05,.15),vec3(.12,.48,.73),day);
  vec3 c=mix(horizon,zenith,smoothstep(0.,1.,pow(h,.52)));
  c+=vec3(.38,.178,.045)*pow(s,9.)*day+vec3(.6,.56,.36)*pow(s,270.)*day;
  return c;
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
  vec2 p=d.xz/max(.025,d.y)*vec2(1.6,3.8)+time*.009;
  float cloud=noise(p)*.57+noise(p*2.35)*.28+noise(p*5.2)*.15;
  c=mix(c,vec3(1.,.865,.77),smoothstep(.47,.81,cloud)*.68*day*smoothstep(.02,.25,d.y));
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
out vec4 outColor;
`+skyCode+`
float shade(vec3 n){
  if(shadows<.5)return 1.;
  vec3 p=(lightVP*vec4(pos+n*.065,1.)).xyz*.5+.5;
  float edge=max(abs(p.x-.5),abs(p.y-.5));
  if(edge>.497)return 1.;
  float lit=texture(depthTex,p-vec3(0.,0.,.00024));
  return mix(lit,1.,smoothstep(.39,.497,edge));
}
void main(){
  vec3 V=eye-pos;
  float len=length(V); V/=max(.001,len);
  vec3 n=normalize(N); if(dot(V,n)<0.)n=-n;
  vec3 c=col;
  float spec=0.,glow=0.;
  if(type==1){
    // Bitumen, painted markings and drainage lines.
    float road=min(abs(mod(pos.x+40.,80.)-40.),abs(mod(pos.z+40.,80.)-40.));
    float l=max(abs(mod(pos.x+40.,80.)-40.),abs(mod(pos.z+40.,80.)-40.));
    float s=pos.x+pos.z-road;
    float grit=hash(floor(pos.xz*48.))-.5;
    c+=grit*.083*(1.-smoothstep(8.,65.,len))+(noise(pos.xz*.25)-.5)*.045;
    if(l>8.6 && road<7.9){
      if(abs(road-.18)<.075)c=vec3(.99,.74,.29);
      if(abs(road-7.35)<.09 || (abs(road-3.78)<.08 && mod(l,6.)<3.))c=vec3(.89,.88,.84);
      if(l>9.&&l<11.6&&mod(road,1.3)<.66)c=vec3(.91,.89,.83);
      c*=1.-.085*smoothstep(.6,.95,abs(sin(road*1.67)));
    }
    spec=.065;
  }else if(type==2 || type==3){
    // Window grids or curved automotive glass.
    bool tower=type==2;
    vec2 g=vec2((pos.x+pos.z)*.46,pos.y*.328);
    vec2 a=fract(g);
    if(tower && (a.x<.043 || a.y<.09))c*=.59;
    else{
      vec3 R=reflect(-V,n);
      c=mix(c,sky(R),tower?.36:.28)+vec3(.04,.056,.07)*noise(R.xz*12.);
      if(tower && hash(floor(g))>.73 && day<.66){
        c=vec3(1.,.77,.44);glow=1.-day;
      }
    }
    spec=.55;
  }else if(type==4){
    vec3 R=reflect(-V,n);
    float rim=pow(1.-abs(dot(n,V)),3.);
    c=mix(c,sky(R),.075+.43*rim)+.13*smoothstep(.02,.08,R.y);
    spec=1.;
  }else if(type==5)glow=1.;
  else if(type==6){
    vec2 p=pos.xz;
    float wave=noise(p*vec2(.65,2.1)+time*.6)+.48*noise(p*vec2(1.6,4.7)-time*.61);
    n=normalize(vec3(.10*sin(wave*9.),1.,.15*cos(wave*7.)));
    float edge=max(abs(pos.z)-307.,max(pos.x-307.,-pos.x-285.));
    c=mix(vec3(.11,.77,.71),vec3(.025,.31,.52),smoothstep(0.,64.,edge+wave*6.));
    c=mix(c,sky(reflect(-V,n)),.45*pow(1.-V.y,3.));
    c+=vec3(.65)*smoothstep(.91,1.05,wave)*(.1+.8*pow(max(0.,dot(-V.xz,normalize(sun.xz))),18.));
    c+=.36*(1.-smoothstep(.1,2.3,abs(edge-1.6*wave)));
    glow=.46; spec=1.;
  }else if(type==7)c*=.92+.11*hash(floor(pos.xz*11.))+.07*noise(pos.xz*.6);
  else if(type==8){ c=texture(signs,st).rgb;glow=.67; }
  else if(type==9){glow=1.-day;}
  else if(type==10){c*=.9+.1*step(.024,min(fract(pos.x*.6),fract(pos.z*.6)));}
  float light=shade(n)*max(0.,dot(n,sun));
  vec3 ambient=mix(vec3(.26,.26,.45),vec3(.61,.67,.81),day)*(.82+.18*n.y);
  vec3 rgb=c*(ambient+day*light*vec3(.76,.6,.38));
  rgb+=spec*pow(max(0.,dot(normalize(V+sun),n)),55.)*light*day;
  rgb=mix(rgb,c,glow);
  float fog=1.-exp(-.0022*len-.0000037*len*len);
  outColor=vec4(mix(rgb,sky(-V),fog),1.);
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
    this.quad([x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],col,k);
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
  upload(gl,dynamic=false){
    if(!gl){this.cpu=new Float32Array(this.data);this.data.length=0;return this}
    if(!this.vao){
      this.vao=gl.createVertexArray();this.buf=gl.createBuffer();
      gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
      [3,3,3,1,2].forEach((size,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,size,gl.FLOAT,false,48,[0,12,24,36,40][i]);
      });
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.data),dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    this.count=this.data.length/12;this.data.length=0;return this;
  }
}

function renderer(canvas,atlas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)return softwareRenderer(canvas);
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
  let sun=norm([.58,.46,-.86]);
  function render(c,t,day,world,actors,high){
    let target=[round(c.eye[0]/8)*8,0,round(c.eye[2]/8)*8];
    let light=camera(add(target,sun.map(x=>x*390)),target,1,1,90);
    function scene(shader,matrix,list){
      const u=shader.u;
      gl.uniformMatrix4fv(u.vp,false,matrix);
      gl.uniform3f(u.offset,0,0,0);gl.uniform2f(u.rot,1,0);
      for(let o of list){gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.count)}
      for(let [o,x,y,z,a] of actors){
        gl.uniform3f(u.offset,x,y,z);gl.uniform2f(u.rot,cos(a),sin(a));
        gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.count);
      }
    }
    let lit=high&&supported&&day>.12;
    if(lit){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(0,0,S,S);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
      gl.useProgram(depth.program);
      scene(depth,light.m,world.filter(o=>!o.far&&hypot(o.x-target[0],o.z-target[2])<180));
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);
    function activate(s){
      gl.useProgram(s.program);
      let u=s.u;gl.uniform3fv(u.sun,sun);gl.uniform3fv(u.eye,c.eye);
      gl.uniform1f(u.time,t);gl.uniform1f(u.day,day);return u;
    }
    gl.disable(gl.DEPTH_TEST);
    let u=activate(sky);gl.bindVertexArray(null);
    gl.uniform3fv(u.front,c.f);gl.uniform3fv(u.rightV,c.r.map(x=>x/c.x));gl.uniform3fv(u.upV,c.u.map(x=>x/c.y));
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);
    u=activate(main);gl.uniformMatrix4fv(u.lightVP,false,light.m);gl.uniform1f(u.shadows,lit?1:0);
    const visible=world.filter(o=>{
      if(o.far)return true;
      let dx=o.x-c.eye[0],dz=o.z-c.eye[2],a=dx*c.f[0]+dz*c.f[2],b=dx*c.r[0]+dz*c.r[2];
      return a>-75&&abs(b)<(max(0,a)+85)/c.x+85&&hypot(dx,dz)<(high?415:290);
    });
    scene(main,c.m,visible);
  }
  return {gl,render};
}
