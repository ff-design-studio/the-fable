// Um d20 desenhado em canvas 2D, sem biblioteca. As faces opostas somam 21, como num dado de verdade.
const G=(1+Math.sqrt(5))/2,len=v=>Math.hypot(...v),norm=v=>v.map(n=>n/len(v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(m,v)=>m.map(row=>dot(row,v)),times=(a,b)=>a.map(row=>[0,1,2].map(i=>row[0]*b[0][i]+row[1]*b[1][i]+row[2]*b[2][i]));
const DOTS=[];for(const a of [-1,1])for(const b of [-G,G])DOTS.push([0,a,b],[a,b,0],[b,0,a]);
const FACES=[];
for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
  const [a,b,c]=[DOTS[i],DOTS[j],DOTS[k]],near=(p,q)=>Math.abs(len(p.map((n,x)=>n-q[x]))-2)<.01;
  if(near(a,b)&&near(b,c)&&near(a,c)){const mid=a.map((n,x)=>(n+b[x]+c[x])/3),n=norm(mid),up=norm(a.map((v,x)=>v-mid[x]));FACES.push({dots:[a,b,c].map(norm),mid:mid.map(v=>v/len(a)),n,up,right:cross(up,n)});}
}
{let next=1;const order=[1,19,3,17,5,15,14,8,12,10];for(const f of FACES)if(!f.value){f.value=order[next++-1];FACES.find(o=>dot(o.n,f.n)<-.99).value=21-f.value;}}
const spin=(axis,angle)=>{const [x,y,z]=norm(axis),c=Math.cos(angle),s=Math.sin(angle),t=1-c;return [[t*x*x+c,t*x*y-s*z,t*x*z+s*y],[t*x*y+s*z,t*y*y+c,t*y*z-s*x],[t*x*z-s*y,t*y*z+s*x,t*z*z+c]];};
const facing=value=>{const f=FACES.find(o=>o.value===value);return [f.right,f.up,f.n];},LIGHT=norm([-.45,.75,.6]);
export const calm=matchMedia('(prefers-reduced-motion:reduce)');

export function criarDado(canvas,{value=20}={}){
  const ink=canvas.getContext('2d'),size=canvas.width,R=size*.44;let turn=facing(value),frame=0,rolling=false,seen=false,idle=true;
  function draw(m,lift=0){
    ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,size,size);const cy=size/2-lift*size*.05,k=R*(1-lift*.12),at=v=>{const p=mul(m,v),far=1+p[2]*.12;return [size/2+p[0]*k*far,cy-p[1]*k*far];};
    for(const f of FACES){
      const n=mul(m,f.n);if(n[2]<=.04)continue;
      const lit=Math.max(0,dot(n,LIGHT)),shine=lit**14*.5,mix=(a,b)=>Math.round(a+(b-a)*lit),[a,b,c]=f.dots.map(at);
      ink.setTransform(1,0,0,1,0,0);ink.beginPath();ink.moveTo(...a);ink.lineTo(...b);ink.lineTo(...c);ink.closePath();
      ink.fillStyle=`rgb(${mix(92,240)+shine*40},${mix(22,96)+shine*160},${mix(8,34)+shine*140})`;ink.fill();ink.strokeStyle='#3a0f05';ink.lineWidth=size*.009;ink.lineJoin='round';ink.stroke();
      const r=mul(m,f.right),u=mul(m,f.up),[x,y]=at(f.mid);ink.setTransform(r[0],-r[1],-u[0],u[1],x,y);
      ink.fillStyle=n[2]>.9?'#fff4e6':`rgba(255,236,212,${.25+n[2]*.7})`;ink.font=`900 ${R*.36}px "Londrina Solid",sans-serif`;ink.textAlign='center';ink.textBaseline='middle';ink.fillText(f.value,0,R*.03);
      if(f.value===6||f.value===9)ink.fillRect(-R*.07,R*.19,R*.14,R*.028);
    }
  }
  const began=performance.now(),rest=()=>{
    if(!seen||rolling||!idle||calm.matches)return void(frame=0);
    const t=(performance.now()-began)/1000;draw(times(spin([.3,1,.15],Math.sin(t*.5)*.32),times(spin([1,0,.2],Math.cos(t*.4)*.18),turn)));frame=requestAnimationFrame(rest);
  };
  const wake=()=>{if(!frame&&seen&&!rolling)frame=requestAnimationFrame(rest);};
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake();}).observe(canvas);
  draw(turn);document.fonts?.load('900 40px "Londrina Solid"').then(()=>{if(!frame)draw(turn);});
  return {
    get rolando(){return rolling;},
    rolar(result=1+Math.floor(Math.random()*20),time=1500){
      if(rolling)return Promise.resolve(null);turn=facing(result);if(calm.matches){draw(turn);return Promise.resolve(result);}
      rolling=true;cancelAnimationFrame(frame);frame=0;const axis=[Math.random()-.5,Math.random()+.4,Math.random()-.5],wide=16+Math.random()*6,start=performance.now();
      return new Promise(done=>{const step=now=>{
        const t=Math.min(1,(now-start)/time),left=(1-t)**3;draw(times(spin(axis,wide*left),turn),Math.abs(Math.sin(t*Math.PI*3))*(1-t));
        if(t<1)requestAnimationFrame(step);else{rolling=false;idle=false;draw(turn);done(result);setTimeout(()=>{idle=true;wake();},2600);}
      };requestAnimationFrame(step);});
    }
  };
}
