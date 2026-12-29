// Destaca o download do computador de quem abriu e mostra os passos dele. Sem JavaScript, a página mostra tudo.
const all=(query,run)=>document.querySelectorAll(query).forEach(run),system=navigator.userAgentData?.platform||navigator.platform||'';
// O iPad se apresenta como Mac; a tela de toque entrega.
const phone=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/i.test(system)&&navigator.maxTouchPoints>1);
const mine=/Win/i.test(system)?'windows':'mac';

function show(name){
  all('.passos-painel',panel=>{panel.hidden=panel.dataset.sistema!==name;});
  all('.abas button',tab=>{const on=tab.dataset.sistema===name;tab.setAttribute('aria-selected',on);tab.tabIndex=on?0:-1;});
}
document.querySelector('.abas').hidden=false;
all('.passos-painel',panel=>{panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','aba-'+panel.dataset.sistema);});
all('.abas button',tab=>{
  tab.addEventListener('click',()=>show(tab.dataset.sistema));
  tab.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();const other=tab.nextElementSibling??tab.previousElementSibling;show(other.dataset.sistema);other.focus();
  });
});
show(mine);

const downloads=document.querySelector('.baixar'),first=downloads.querySelector(`[data-sistema=${mine}]`);
downloads.prepend(first);
all('.baixar .botao',link=>{
  link.classList.toggle('segundo',link!==first);
  link.addEventListener('click',()=>show(link.dataset.sistema));
});

if(phone){
  downloads.hidden=true;document.querySelector('.fim .botao').hidden=true;document.querySelector('.celular').hidden=false;
  const copy=document.getElementById('copiar');
  copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(location.href.split('#')[0]);copy.textContent='Link copiado';}
    catch{copy.textContent='Copie o link na barra do navegador';}
  });
}
