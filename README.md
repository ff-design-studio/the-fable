# The Fable · página de download

A porta de entrada do The Fable: conta a história do jogo, mostra uma noite na mesa e entrega o instalador. HTML, CSS e JavaScript sem build e sem biblioteca. O código do jogo fica em outro repositório.

No ar em https://ff-design-studio.github.io/the-fable/, pelo GitHub Pages, a partir da `main`.

## Como a página se organiza

| Parte | O que faz | Onde |
|---|---|---|
| História | Um palco parado com seis artes. O fogo queima uma para mostrar a próxima, num shader WebGL | `historia.js` |
| Dado | Um d20 em canvas 2D, com as faces opostas somando 21 | `dado.js` |
| Noite no casarão | O mapa do jogo com câmera, névoa, chuva e tokens, em quatro passos | `estilo.css` e `pagina.js` |
| Mundos e personagem | Seis elencos por aba e vinte personagens montados com as peças do jogo | `pagina.js` |
| Novidades, instalação e dúvidas | Texto | `index.html` |

## Publicar uma versão

1. Se o aplicativo mudou, crie a Release com os instaladores e os arquivos `latest`. O aplicativo lê os `latest` da Release mais recente; sem eles, ninguém recebe o aviso.
2. Rode `node publicar.mjs <pasta-do-jogo>`. Ele lê as novidades que o próprio jogo mostra e troca o número e o quadro. Os links vão para a Release mais recente, depois de conferir os dois instaladores. A arte de cada versão fica em `ARTES`, no mesmo arquivo.
3. Confira no computador, faça o commit e o push na `main`.

Para ver no computador, rode `python3 -m http.server 4321` nesta pasta e abra `http://localhost:4321`.

## Desempenho

- A primeira tela pesa cerca de 220 KB. O resto carrega conforme a pessoa rola, até 1,3 MB.
- Cada animação para quando sai da tela.
- Com "reduzir movimento" ligado no sistema, as artes só se alternam. Sem WebGL também.

As artes são do jogo. Barlow e Londrina Solid usam a licença OFL, incluída em `fontes/`.
