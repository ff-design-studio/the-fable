// O palco da história: a chama ondula, a névoa anda, e o fogo queima um mundo para mostrar o próximo conforme a página rola.
// É a própria arte deformada por um shader, na mesma técnica da entrada do aplicativo. Sem WebGL, ou com menos movimento, as artes só se alternam.
import {calm} from './dado.js';

// onde: a luz de cada arte, de 0 a 1. É dela que o fogo sai. foco: o ponto que não pode sair do quadro.
const PLACES={entrada:{onde:[.64,.36],foco:[.72,.62],cor:[1,.42,.1]},terror:{onde:[.9,.36],foco:[.8,.6],cor:[.45,1,.75]},medieval:{onde:[.74,.27],foco:[.72,.5],cor:[1,.74,.28]},farol:{onde:[.66,.16],foco:[.76,.55],cor:[1,.8,.36]},cosmos:{onde:[.87,.49],foco:[.76,.5],cor:[.62,.58,1]},escalada:{onde:[.865,.6],foco:[.8,.6],cor:[1,.45,.12]}};
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+19.)*.15;}`;
const SCENE=[`attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`,`precision highp float;varying vec2 v;
uniform sampler2D artA,artB;uniform vec4 viewA,viewB;uniform vec3 from,glow;uniform float time,burn,flame,box;${NOISE}
vec3 look(sampler2D art,vec4 view,float lit){
  vec2 uv=view.xy+v*view.zw,push=vec2(0);float fire=0.,w1=0.,w2=0.;
  if(lit>.5){ // a crina da mula: firme no pescoço, solta na ponta
    const float R=1.5556;const vec2 NECK=vec2(.977,.405),FLOW=vec2(.788,-.615);vec2 q=vec2(uv.x*R,uv.y)-NECK;
    float t=dot(q,FLOW),s=dot(q,vec2(-FLOW.y,FLOW.x)),wide=.03+.36*clamp(t,0.,.7);fire=smoothstep(wide,wide*.45,abs(s))*smoothstep(.0,.07,t);
    w1=fbm(vec2(t*7.-time*.95,s*6.+time*.12))-.5;w2=fbm(vec2(t*13.-time*1.7,s*11.+4.))-.5;
    push=(vec2(-FLOW.y,FLOW.x)*(w1*.075+w2*.03)+FLOW*w2*.05)*fire*(.22+smoothstep(0.,.5,t));push.x/=R;
  }
  vec3 c=texture2D(art,uv+push).rgb;c*=1.+fire*max(w1*.55+w2*.35,-.1);
  float light=dot(c,vec3(.4,.4,.2)),mist=fbm(vec2(uv.x*3.2-time*.035,uv.y*5.+time*.012))-.45;
  return c+c*mist*.7*smoothstep(.06,.3,light)*smoothstep(.3,.6,uv.y)*(1.-fire);
}
void main(){
  vec3 c=look(artA,viewA,flame);
  if(burn>0.){
    vec2 d=(v-from.xy)*vec2(box,1.);float edge=burn*from.z-length(d)+(fbm(v*vec2(box,1.)*5.+vec2(0.,time*.25))-.5)*.42;
    vec3 next=look(artB,viewB,0.);float ash=smoothstep(-.16,0.,edge);c*=1.-ash*.85;c=mix(c,next,smoothstep(0.,.03,edge));
    float rim=exp(-abs(edge)*34.),halo=exp(-abs(edge)*7.);c+=glow*(rim*1.3+halo*.28)+vec3(1.,.9,.7)*pow(rim,5.)*.9;
  }
  gl_FragColor=vec4(c,1.);
}`];
const SPARKS=[`attribute vec4 a;varying float shine,heat;uniform float time,px;${NOISE}
void main(){float life=6.+a.y*8.,age=fract(time/life+a.x),k=floor(time/life+a.x),r=h(vec2(a.z*9.,k));
  vec2 p=vec2(.2+r*1.,1.06-age*(.6+a.w*.6))+vec2(n(vec2(age*5.+a.x*40.,a.z*9.))-.5,0.)*.22;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);
  gl_PointSize=px*(1.8+5.*a.y*a.y);shine=smoothstep(0.,.12,age)*smoothstep(1.,.45,age)*(.55+.45*sin(time*(3.+a.z*6.)+a.x*40.));heat=1.-age;}`,
`precision mediump float;varying float shine,heat;uniform vec3 glow;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,.1,d)*shine;gl_FragColor=vec4(mix(glow,vec3(1.,.85,.6),heat*.7)*a,0.);}`];

const root=document.querySelector('.historia'),stage=root.querySelector('.historia-palco'),canvas=root.querySelector('canvas'),panels=[...root.querySelectorAll('.painel')],first=stage.querySelector('img');
const nameOf=src=>src.match(/(?:fundo|mundo)-(\w+)/)[1],scenes=[{img:first,name:'entrada',panel:panels[0]}];
for(const panel of panels){if(!panel.dataset.arte)continue;const img=new Image();img.alt='';img.className='historia-arte';img.decoding='async';scenes.push({img,panel,name:nameOf(panel.dataset.arte),src:panel.dataset.arte});}
for(const s of scenes)Object.assign(s,PLACES[s.name]);

// Onde a leitura está: qual mundo e quanto do próximo já queimou.
let tall=1,marks=[],here=0;
function measure(){tall=innerHeight;marks=scenes.map(s=>s.panel.offsetTop);place();}
function where(){
  const y=scrollY-root.offsetTop;let i=0;while(i<scenes.length-1&&y>marks[i+1]-tall*.1)i++;
  const next=scenes[i+1];if(!next)return {i,burn:0};
  return {i,burn:Math.min(1,Math.max(0,(y-(marks[i+1]-tall*.85))/(tall*.75)))};
}
// Em tela estreita, a última arte mostra o grupo: o dado de verdade já está ali.
const viewOf=(s,w,h)=>{const foco=w/h<.8&&s.name==='escalada'?[.6,.6]:s.foco;const art=s.img.naturalWidth/s.img.naturalHeight,box=w/h,vw=Math.min(1,box/art),vh=Math.min(1,art/box),clamp=(n,max)=>Math.min(max,Math.max(0,n));return [clamp(foco[0]-vw/2,1-vw),clamp(foco[1]-vh/2,1-vh),vw,vh];};
// O dado de verdade fica em cima do dado pintado na última arte.
function place(){
  const last=scenes.at(-1);if(!last.img.naturalWidth||innerWidth<=600)return;
  const v=viewOf(last,innerWidth,stage.clientHeight);root.style.setProperty('--dado-x',Math.min(84,(last.onde[0]-v[0])/v[2]*100)+'%');
}
let loading=false;
export function loadAll(){
  if(loading)return;loading=true;
  scenes.slice(1).forEach(s=>{s.img.src=s.src;stage.insertBefore(s.img,canvas);s.ready=s.img.decode().then(()=>{s.ok=true;place();dirty=true;},()=>{});});
}
function simple(){const {i,burn}=where(),show=burn>.5?i+1:i;if(show!==here){here=show;scenes.forEach((s,n)=>s.img.classList.toggle('ativa',n===show));}}

let dirty=true,running=false,gl=null,kit=null;
function setup(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return false;
  const program=codes=>{const p=gl.createProgram();codes.forEach((code,i)=>{const s=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);});gl.linkProgram(p);const cache={};return {p,a:gl.getAttribLocation(p,'a'),at:name=>cache[name]??=gl.getUniformLocation(p,name)};};
  const buffer=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b;};
  kit={scene:program(SCENE),sparks:program(SPARKS),quad:buffer([-1,-1,1,-1,-1,1,1,1]),count:70,seeds:buffer(Array.from({length:280},Math.random))};return true;
}
function texture(s){
  if(s.tex)return s.tex;s.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s.img);
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return s.tex;
}
let last=0,began=performance.now();
function draw(now){
  if(!running)return;requestAnimationFrame(draw);
  // Fogo e névoa vivem bem com 30 quadros por segundo; quando a página rola, a tela acompanha o dedo.
  if(!dirty&&now-last<31)return;last=now;dirty=false;
  const ratio=Math.min(devicePixelRatio,1.5),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);
  let {i,burn}=where();const A=scenes[i].ok?scenes[i]:scenes[0],B=scenes[i+1]?.ok?scenes[i+1]:null;if(!B)burn=0;
  const time=(now-began)/1000+40,use=(p,data,size)=>{gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,data);gl.enableVertexAttribArray(p.a);gl.vertexAttribPointer(p.a,size,gl.FLOAT,false,0,0);gl.uniform1f(p.at('time'),time);};
  const {scene,sparks}=kit,va=viewOf(A,w,h),box=w/h,at=[(A.onde[0]-va[0])/va[2],(A.onde[1]-va[1])/va[3]],reach=Math.max(...[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>Math.hypot((x-at[0])*box,y-at[1])))+.3;
  const ta=texture(A),tb=B?texture(B):ta;gl.disable(gl.BLEND);use(scene,kit.quad,2);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tb);gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(scene.at('artA'),0);gl.uniform1i(scene.at('artB'),1);gl.uniform4fv(scene.at('viewA'),va);gl.uniform4fv(scene.at('viewB'),B?viewOf(B,w,h):va);gl.uniform3f(scene.at('from'),at[0],at[1],reach);gl.uniform3fv(scene.at('glow'),A.cor);
  gl.uniform1f(scene.at('burn'),burn);gl.uniform1f(scene.at('flame'),A===scenes[0]?1:0);gl.uniform1f(scene.at('box'),box);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use(sparks,kit.seeds,4);gl.uniform1f(sparks.at('px'),h/900);gl.uniform3fv(sparks.at('glow'),(burn>.5?B:A).cor);gl.drawArrays(gl.POINTS,0,kit.count);
  canvas.classList.add('pronta');
}
export function historia(){
  measure();addEventListener('resize',()=>{measure();dirty=true;});
  const near=new IntersectionObserver(([e])=>{const on=e.isIntersecting&&!!kit;if(on&&!running){running=true;dirty=true;requestAnimationFrame(draw);}else if(!on)running=false;});
  addEventListener('scroll',()=>{dirty=true;if(scrollY>8)loadAll();if(!kit)simple();},{passive:true});
  const start=async()=>{
    try{await first.decode();scenes[0].ok=true;if(!calm.matches)setup();}catch(error){kit=null;console.warn('História sem efeito:',error.message);}
    canvas.addEventListener('webglcontextlost',()=>{kit=null;running=false;canvas.classList.remove('pronta');here=-1;simple();});
    near.observe(root);if(!kit)simple();
  };
  void start();
  // As outras artes esperam a página terminar de abrir.
  const later=()=>setTimeout(loadAll,600);document.readyState==='complete'?later():addEventListener('load',later);
  setTimeout(measure,400);
}
