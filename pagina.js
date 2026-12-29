import {criarDado,calm} from './dado.js';
import {historia} from './historia.js';
const $=q=>document.querySelector(q),all=(q,run)=>[...document.querySelectorAll(q)].map(run);

/* ---- O computador de quem abriu ---- */
const system=navigator.userAgentData?.platform||navigator.platform||'';
// O iPad se apresenta como Mac; a tela de toque entrega.
const phone=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/i.test(system)&&navigator.maxTouchPoints>1),mine=/Win/i.test(system)?'windows':'mac';
function show(name){
  all('.passos-painel',panel=>{panel.hidden=panel.dataset.sistema!==name;});
  all('.abas button',tab=>{const on=tab.dataset.sistema===name;tab.setAttribute('aria-selected',on);tab.tabIndex=on?0:-1;});
}
$('.abas').hidden=false;all('.passos-painel',panel=>{panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','aba-'+panel.dataset.sistema);});
// Setas andam entre as abas, como em qualquer lista de abas.
function tabs(list,pick){
  const buttons=[...list.querySelectorAll('[role=tab]')];
  buttons.forEach((tab,i)=>{tab.addEventListener('click',()=>pick(tab));tab.addEventListener('keydown',event=>{const step={ArrowRight:1,ArrowLeft:-1}[event.key];if(!step)return;event.preventDefault();const next=buttons[(i+step+buttons.length)%buttons.length];pick(next);next.focus();});});
}
tabs($('.abas'),tab=>show(tab.dataset.sistema));show(mine);
all('.baixar',group=>{
  const first=group.querySelector(`[data-sistema=${mine}]`);group.prepend(first);
  group.querySelectorAll('.botao').forEach(link=>{link.classList.toggle('segundo',link!==first);link.addEventListener('click',()=>show(link.dataset.sistema));});
  group.hidden=phone;
});
all('.celular',box=>{box.hidden=!phone;});
all('[data-copiar]',copy=>copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);copy.textContent='Link copiado';}catch{copy.textContent='Copie o link na barra do navegador';}}));

/* ---- Barra do alto ---- */
const bar=$('.topo');new IntersectionObserver(([e])=>bar.classList.toggle('cheia',!e.isIntersecting),{rootMargin:'-80px 0px 0px'}).observe($('.abertura .nota'));
const links=new Map(all('.topo-links a',a=>[$(a.getAttribute('href')),a]));
const spy=new IntersectionObserver(list=>{for(const e of list)links.get(e.target).classList.toggle('aqui',e.isIntersecting);},{rootMargin:'-50% 0px -50% 0px'});for(const section of links.keys())spy.observe(section);

/* ---- História e dado ---- */
all('.verso',verse=>{const words=verse.textContent.split(' ');verse.replaceChildren(...words.flatMap((word,i)=>{const span=document.createElement('span');span.textContent=word;span.style.setProperty('--i',i);return [span,' '];}));});
const reading=new IntersectionObserver(list=>{for(const e of list)e.target.classList.toggle('lido',e.isIntersecting);},{rootMargin:'-22% 0px -26% 0px'});all('.painel .verso',v=>reading.observe(v.closest('.painel')));
historia();
const die=$('.dado'),d20=criarDado(die.querySelector('canvas')),luck=$('.sorte');
const fate=n=>n===20?'20 natural. A mesa inteira levanta.':n===1?'1. Falha crítica, e o mestre já está sorrindo.':n<8?`${n}. A porta range e alguém lá dentro escuta.`:n<15?`${n}. Dá para o gasto. A porta abre um palmo.`:`${n}. A porta abre sem um som.`;
die.addEventListener('click',async()=>{if(d20.rolando)return;die.classList.add('rolado');luck.textContent='';const n=await d20.rolar();if(n)luck.textContent=fate(n);});

/* ---- A noite no casarão ---- */
const night=$('.noite'),hit=criarDado($('.noite-dado canvas'),{value:18});let scene='1';
const steps=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting&&e.target.dataset.passo!==scene){scene=night.dataset.cena=e.target.dataset.passo;if(scene==='4')void hit.rolar(18,1400);}},{rootMargin:'-50% 0px -50% 0px'});all('.noite-passo',s=>steps.observe(s));
const rain=$('.noite-chuva'),pen=rain.getContext('2d'),drops=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),v:.9+Math.random()*.9,s:.4+Math.random()*.6}));let wet=false,before=0;
function pour(now){
  if(!wet)return;requestAnimationFrame(pour);const past=Math.min(.05,(now-before)/1000);if(past<.03)return;before=now;
  const w=rain.clientWidth,h=rain.clientHeight;if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h;}
  pen.clearRect(0,0,w,h);pen.strokeStyle='#b9c6e8';pen.lineWidth=1.1;pen.globalAlpha=.2;pen.beginPath();
  for(const d of drops){d.y+=d.v*past*1.5;d.x-=d.v*past*.16;if(d.y>1.05){d.y=-.05;d.x=Math.random()*1.15;}const x=d.x*w,y=d.y*h,l=26*d.s;pen.moveTo(x,y);pen.lineTo(x-l*.12,y+l);}pen.stroke();
}
new IntersectionObserver(([e])=>{wet=e.isIntersecting&&!calm.matches;night.classList.toggle('perto',wet);if(wet)requestAnimationFrame(pour);}).observe(night);

/* ---- Mundos ---- */
const worlds=$('.mundos');
function world(name){
  worlds.dataset.mundo=name;all('.mundo',m=>m.classList.toggle('ativo',m.dataset.mundo===name));
  all('.mundos-abas button',b=>{const on=b.dataset.mundo===name;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});
  // As artes de um mundo só carregam quando ele é escolhido, ou quando o mouse chega perto da aba.
  fetchWorld(name);
}
const fetchWorld=name=>all(`#mundo-${name} img`,img=>{img.loading='eager';});
tabs($('.mundos-abas'),tab=>{world(tab.dataset.mundo);tab.scrollIntoView({block:'nearest',inline:'nearest'});});all('.mundos-abas button',b=>b.addEventListener('pointerenter',()=>fetchWorld(b.dataset.mundo)));
const arrive=new IntersectionObserver(([e])=>{if(e.isIntersecting){world('terror');arrive.disconnect();}},{rootMargin:'0px 0px -20%'});all('.mundos-abas button',b=>{const on=b.dataset.mundo==='terror';b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});arrive.observe($('.mundos-palco'));

/* ---- Personagem ---- */
const hero=$('.personagem-palco img'),MANY=20;let bag=[],busy=false;
const take=()=>{if(!bag.length)bag=Array.from({length:MANY},(_,i)=>i+1).filter(n=>n!==shown).sort(()=>Math.random()-.5);return bag.pop();};let shown=1;
$('#sortear').addEventListener('click',async()=>{
  if(busy)return;busy=true;const n=take(),next=new Image();next.src=`arte/gente/${String(n).padStart(2,'0')}.webp`;await next.decode().catch(()=>{});
  const play=(frames,ms,easing)=>calm.matches?null:hero.animate(frames,{duration:ms,easing,fill:'forwards'}).finished;
  await play([{transform:'none'},{transform:'translateY(14px) scale(1.06,.9)',offset:.4},{transform:'translateY(-40px) scale(.1,1.08)'}],260,'ease-in');
  hero.src=next.src;hero.width=next.naturalWidth;hero.height=next.naturalHeight;hero.alt='Personagem montado com as peças do jogo';shown=n;
  await play([{transform:'translateY(-40px) scale(.1,1.08)'},{transform:'translateY(10px) scale(1.08,.92)',offset:.6},{transform:'none'}],380,'ease-out');hero.getAnimations().forEach(a=>a.cancel());busy=false;
});
const line=$('.fila');new IntersectionObserver(([e])=>line.classList.toggle('anda',e.isIntersecting)).observe(line);

/* ---- Cada bloco sobe uma vez, quando chega ---- */
const rise=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){e.target.classList.add('veio');rise.unobserve(e.target);}},{rootMargin:'0px 0px -12%'});
all('.mundos>h2,.personagem-texto>*,.personagem-palco,.novidades header>*,.novidades dl>div,.caras li,.levar>*,.secao-topo,.passos li,.ajuda>h2,.duvidas',el=>{el.classList.add('surge');el.style.setProperty('--i',Math.min(5,[...el.parentElement.children].indexOf(el)));rise.observe(el);});
