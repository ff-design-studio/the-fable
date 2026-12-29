// Põe uma versão na página: node publicar.mjs [pasta do jogo]
// Lê as novidades que o próprio jogo mostra e troca os links, o número e o quadro de novidades.
import {readFile,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
const game=process.argv[2]??homedir()+'/the-fable-app',{NOVIDADES}=await import(pathToFileURL(game+'/app/shared/novidades.mjs'));
const file=new URL('index.html',import.meta.url),[now,...before]=NOVIDADES,v=now.version;
const safe=text=>text.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),day=date=>date.split('-').reverse().join('/');
const items=list=>list.map(([name,text])=>`<div><dt>${safe(name)}</dt><dd>${safe(text)}</dd></div>`).join('\n      ');
const block=`  <header><p class="versao">Versão ${v}, de ${day(now.date)}</p><h2 id="novidades-titulo">${safe(now.title)}</h2><p>${safe(now.text)}</p><p class="avisa">Quem já tem o jogo recebe o aviso na tela inicial, com um botão para atualizar.</p></header>
  <div class="novidades-lista">
    <dl>
      ${items(now.items)}
    </dl>
    ${before.map(b=>`<details><summary><span>${safe(b.title)}</span><small>${b.version}</small></summary><dl>\n      ${items(b.items)}\n    </dl></details>`).join('\n    ')}
  </div>
  <figure class="tela"><img src="arte/tela-acervo.webp" width="2200" height="1375" loading="lazy" decoding="async" alt="Mesa do mestre: o Acervo aberto com criaturas, a ficha do esqueleto e o mapa da taverna atrás"></figure>`;
const old=await readFile(file,'utf8');
const page=old.replace(/(<!--novidades-->\n)[^]*?(<!--\/novidades-->)/,(_,a,b)=>a+block+'\n'+b)
  .replace(/releases\/download\/v[\d.]+\/The-Fable-[\d.]+-/g,`releases/download/v${v}/The-Fable-${v}-`)
  .replace(/(<span data-versao>)[^<]*/g,(_,a)=>a+v);
await writeFile(file,page);console.log('Página na versão',v,page===old?'(já estava)':'');
