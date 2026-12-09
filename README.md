# Portfólio — Luiz Felipe

Portfólio em estilo terminal: UI/UX e front-end, de São Luís, MA.

🔗 **No ar:** https://luizllllll.github.io

📦 **Repositório:** https://github.com/luizllllll/luizllllll.github.io

**Autor:** Luiz Felipe Fonseca Cunha
**Disciplina:** Desenvolvimento de Interfaces Dinâmicas e Reativas (Entregáveis 7 e 8)

## 📸 Prints de tela

### Desktop

![Aba de projetos no desktop](docs/prints/desktop-projects.webp)

### Mobile

<img src="docs/prints/mobile.webp" alt="Portfólio no celular" width="300">

## 📖 Sobre o projeto

Um portfólio pessoal que imita um terminal: cada seção é uma "aba" com nome de comando (`./about`, `./projects`...), e no rodapé existe uma barra de comando de verdade, onde o visitante pode digitar comandos para navegar. Ele reúne meus projetos (incluindo o PokéReact, projeto final da disciplina), minhas habilidades, certificados e formas de contato.

## ✨ Funcionalidades

- Abas `./about`, `./projects`, `./skills`, `./certifications`, `./education` e `./contact`
- Barra de comando no rodapé (`help`, `open 2`, `cert 3`, `man react`, `matrix speed 2`...)
- Projetos com filtro por tecnologia (React, API, Tailwind, CI/CD...) e página de detalhes com prints
- Certificados com prévia e link de verificação da Coursera
- Fundo "Matrix" em canvas que reage ao mouse
- Layout responsivo: no celular, as abas viram uma faixa com rolagem horizontal

## 🧰 Tecnologias utilizadas

| Tecnologia | Para quê |
| --- | --- |
| React 19 | Interface em componentes |
| Vite | Ambiente de desenvolvimento e build |
| Canvas API + Three.js | Fundo animado "Matrix" e efeitos de partículas |
| Simple Icons | Ícones das tecnologias |
| CSS | Visual de terminal e responsividade |
| oxlint | Análise de qualidade do código |
| GitHub Actions + GitHub Pages | Build e deploy contínuo |

## 📁 Estrutura de pastas

```
src/
├── components/   → peças visuais reutilizáveis (Clock, Thumb, Media, ProjectDetail, MatrixRain...)
├── term/         → componentes do "terminal" (Tabs, Panel, CommandBar, CertViewer, CodeEditor...)
├── scene/        → lógica dos efeitos visuais (partículas, fluido, GPU)
├── data.js       → todo o conteúdo (projetos, skills, certificados, contato)
├── TerminalApp.jsx
├── App.jsx
└── main.jsx
public/
├── projetos/     → prints dos projetos
└── certificados/ → PDFs e prévias dos certificados
docs/prints/      → prints de tela usados neste README
```

## 🚀 Como rodar localmente

Pré-requisito: Node.js 20 ou superior.

```bash
# 1. Clonar o repositório
git clone https://github.com/luizllllll/luizllllll.github.io.git
cd luizllllll.github.io

# 2. Instalar as dependências
npm install

# 3. Rodar em modo de desenvolvimento
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist/` |
| `npm run preview` | Abre localmente a versão de produção |
| `npm run lint` | Verifica o código com oxlint |

Todo o conteúdo fica em `src/data.js`: para adicionar um projeto ou certificado, basta editar esse arquivo.

## ☁️ Deploy

O site está publicado no **GitHub Pages** com deploy contínuo: a cada `git push` na branch `main`, o GitHub Actions (`.github/workflows/deploy.yml`) roda o `npm run build` e publica a pasta `dist/`.

A navegação entre as abas usa rotas com `#` (ex.: `/#/projects`), então links diretos para qualquer aba funcionam sem erro 404 no servidor.

## 💭 Reflexões

### Entregável 7: Qual a importância de separar as páginas (`pages`), os componentes reutilizáveis (`components`) e a lógica de API (`services`) em um projeto React que está crescendo?

Separar o projeto por responsabilidade deixa cada arquivo com um único papel. A página monta a tela, o componente cuida de uma peça visual que se repete e o serviço conversa com a API ou com os dados. Quando o projeto cresce, isso faz muita diferença:

- **Fica fácil encontrar as coisas.** Se o problema é no visual de um card, olho em `components`. Se os dados vêm errados, olho em `services` (ou, neste portfólio, em `data.js`). Ninguém precisa ler o projeto inteiro para achar um bug.
- **Reaproveitamento.** Um componente que não depende de uma página específica pode ser usado em várias telas, como o `Panel` e o `Thumb` aqui, que aparecem em várias abas.
- **Mudanças não se espalham.** Se a API mudar de endereço ou de formato, só o arquivo de serviço muda, e as telas continuam iguais. Neste portfólio, todo o conteúdo fica em `data.js`. Por isso, adicionar um projeto novo não exige mexer em nenhum componente.
- **Trabalho em equipe.** Com as pastas bem definidas, pessoas diferentes trabalham em partes diferentes sem pisar no código uma da outra.

Sem essa separação, o código vira um arquivo gigante onde visual, dados e regras se misturam, e qualquer mudança pequena pode quebrar outra parte.

### Entregável 8: Qual o impacto de ter um projeto documentado e publicado no seu portfólio como desenvolvedor? Por que o README é a primeira coisa que um recrutador lê?

Um projeto publicado é uma prova, não uma promessa. Escrever "sei React" no currículo é fácil. Mandar um link que abre um site funcionando, que qualquer pessoa testa em segundos no celular, mostra que eu sei construir, terminar e entregar. O deploy também mostra coisas que vão além do código: configurar o build, automatizar a publicação com GitHub Actions e manter o site no ar a cada atualização.

A documentação mostra como eu penso e me comunico. Um código que só o autor entende vale pouco num time. Um README claro mostra organização, cuidado com quem vai usar ou manter o projeto e capacidade de explicar decisões técnicas.

O README é a primeira coisa que o recrutador lê porque:

- **É a página inicial do repositório.** O GitHub mostra o README logo abaixo dos arquivos, então ele funciona como o cartão de visita do projeto.
- **O recrutador tem pouco tempo.** Ele analisa muitos candidatos e não vai clonar e rodar cada projeto. Em poucos segundos, o README precisa dizer o que é, o que faz, com quais tecnologias e onde ver funcionando.
- **Nem todo recrutador é técnico.** Prints, uma descrição clara e um link para testar permitem que qualquer pessoa entenda o valor do projeto.
