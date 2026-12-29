# The Fable · página de download

Página de um só arquivo HTML, sem build, para o grupo baixar o aplicativo e aprender a instalar. O código do jogo fica em outro repositório.

- **Publicação:** GitHub Pages, a partir da `main`. Endereço previsto: `https://ff-design-studio.github.io/the-fable/`.
- **Instaladores:** ficam em Releases, nunca dentro do repositório. A versão `v0.5.0` tem estes arquivos:
  - `The-Fable-0.5.0-mac-arm64.dmg` e `latest-mac.yml`
  - `The-Fable-0.5.0-win-x64.exe`, `The-Fable-0.5.0-win-x64.exe.blockmap` e `latest.yml`
- **Atualização:** o aplicativo lê os arquivos `latest` da release mais recente. Sem eles, ninguém recebe o aviso.
- **Versão nova:** crie a release, troque a versão nos dois links e na linha "Versão" do `index.html`.
- **Visual:** cores, fontes e botão vêm do aplicativo. As artes são cópias de `app/assets/casa`.
- **Ver no computador:** `python3 -m http.server 4321` nesta pasta e abra `http://localhost:4321`.

As fontes Barlow e Londrina Solid usam a licença OFL, incluída em `fontes/`.
