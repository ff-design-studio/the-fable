// Põe uma versão na página: node publicar.mjs [pasta do jogo]
// Lê as novidades que o próprio jogo mostra e troca o número e o quadro de novidades.
// Os links seguem a Release mais recente. Quando só o jogo muda, o instalador continua sendo o anterior, que abre na versão nova.
import {readFile,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
const game=process.argv[2]??homedir()+'/the-fable-app',{NOVIDADES}=await import(pathToFileURL(game+'/app/shared/novidades.mjs'));
const file=new URL('index.html',import.meta.url),[now,...before]=NOVIDADES,v=now.version;
const safe=text=>text.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),day=date=>date.split('-').reverse().join('/');
const items=list=>list.map(([name,text])=>`<div><dt>${safe(name)}</dt><dd>${safe(text)}</dd></div>`).join('\n      ');
// A arte de cada versão, quando ela tem uma. Versão sem arte mostra só o texto.
const CARAS=[['neutra','Neutra'],['sorriso','Sorriso'],['raiva','Raiva'],['susto','Susto'],['tristeza','Tristeza'],['desconfianca','Desconfiança']];
const ARTES={
  '0.7.0':`<ul class="caras">${CARAS.map(([id,name])=>`<li><img src="arte/caras/${id}.webp" width="400" height="480" loading="lazy" decoding="async" alt=""><span>${name}</span></li>`).join('')}</ul>`,
  '0.6.0':`<figure class="tela"><img src="arte/tela-acervo.webp" width="2200" height="1375" loading="lazy" decoding="async" alt="Mesa do mestre: o Acervo aberto com criaturas, a ficha do esqueleto e o mapa da taverna atrás"></figure>`
};
const block=`  <header><p class="versao">Versão ${v}, de ${day(now.date)}</p><h2 id="novidades-titulo">${safe(now.title)}</h2><p>${safe(now.text)}</p><p class="avisa">Quem já tem o jogo recebe o aviso na tela inicial, com um botão para atualizar.</p></header>
  <div class="novidades-lista">
    <dl>
      ${items(now.items)}
    </dl>
    ${before.map(b=>`<details><summary><span>${safe(b.title)}</span><small>${b.version}</small></summary><dl>\n      ${items(b.items)}\n    </dl>${ARTES[b.version]??''}</details>`).join('\n    ')}
  </div>
  ${ARTES[v]??''}`;
// O instalador que existe de verdade, com os dois arquivos no lugar.
const RELEASES='https://github.com/ff-design-studio/the-fable/releases/',installer=(await fetch(RELEASES+'latest')).url.match(/\/tag\/v([\d.]+)$/)?.[1];
if(!installer)throw Error('Não achei a Release mais recente. A página não mudou.');
for(const file of ['mac-arm64.dmg','win-x64.exe']){const answer=await fetch(`${RELEASES}download/v${installer}/The-Fable-${installer}-${file}`,{method:'HEAD'});if(!answer.ok)throw Error(`A Release ${installer} está sem o arquivo ${file}. A página não mudou.`);}
const old=await readFile(file,'utf8');
const page=old.replace(/(<!--novidades-->\n)[^]*?(<!--\/novidades-->)/,(_,a,b)=>a+block+'\n'+b)
  .replace(/releases\/download\/v[\d.]+\/The-Fable-[\d.]+-/g,`releases/download/v${installer}/The-Fable-${installer}-`)
  .replace(/(<span data-versao>)[^<]*/g,(_,a)=>a+v);
await writeFile(file,page);console.log('Jogo',v,'· instalador',installer,page===old?'(já estava)':'');
