// Edite este arquivo para trocar todo o conteúdo do portfólio.
// Mídia: coloque imagens/vídeos em /public e referencie como "/meu-arquivo.webm".

// Seus dados pessoais. São usados em vários lugares do site.
export const profile = {
  name: 'Luiz Felipe',
  fullName: 'Luiz Felipe Fonseca Cunha',
  age: 18,
  photo: '', // ex.: '/foto.webp' (fica com filtro verde no layout terminal)
  role: ['UI/UX &', 'Front-end'],
  heroText: "HELLO I'M LUIZ", // texto gigante atrás do busto no fundo
  city: 'São Luís',
  timeZone: 'America/Fortaleza', // fuso do Maranhão (UTC-3)
  email: 'fonsecacunha011624@gmail.com',
  links: [
    // LinkedIn: adicionar quando tiver o link
    { label: 'GitHub', href: 'https://github.com/luizllllll' },
  ],
  headline: {
    bold: 'Design que vira',
    serif: 'código de verdade',
  },
  intro:
    'UI/UX designer e desenvolvedor front-end de São Luís, MA. Desenho no Figma e construo em React, usando IA para ir da ideia ao protótipo rápido.',
}

// Certificados (Coursera, 03/12/2026). Prévia e PDF em /public/certificados/<code>.webp|.pdf
export const certificates = [
  { code: 'JZ6SRXTMEZTI', name: 'UX / UI: Fundamentos para o design de interface', org: 'Universidade de São Paulo', area: 'Design' },
  { code: 'D5T06QY5MS0K', name: 'Create High-Fidelity Designs and Prototypes in Figma', org: 'Google', area: 'Design' },
  { code: 'LSP4W9ACMGS0', name: 'React Basics', org: 'Meta', area: 'Front-end' },
  { code: 'MDJKBHHOPD2Y', name: 'Introduction to HTML, CSS & JavaScript', org: 'IBM', area: 'Front-end' },
  { code: '58PU1FWYD1MC', name: 'JavaScript Basics', org: 'UC Davis', area: 'Front-end' },
  { code: 'F92B1EJL4F5E', name: 'Learn Tailwind CSS', org: 'Scrimba', area: 'Front-end' },
  { code: 'PL1HAXKJO3J6', name: 'Python Basics', org: 'University of Michigan', area: 'Python' },
  { code: 'SRA9LOV7THUM', name: 'Data Collection and Processing with Python', org: 'University of Michigan', area: 'Python' },
// .map() completa cada certificado sozinho: monta o link de verificação, a imagem e o PDF
// a partir do código. Assim cada um só precisa de code, name, org e area.
].map((c) => ({
  ...c,
  date: '03/12/2026',
  href: `https://coursera.org/verify/${c.code}`,
  img: `/certificados/${c.code}.webp`,
  pdf: `/certificados/${c.code}.pdf`,
}))

// Coluna de texto da direita. Cada bloco tem um título e parágrafos e/ou lista.
// O bloco "contato" é montado a partir de profile.email e profile.links.
export const blocks = [
  {
    title: 'info',
    paragraphs: ['Estudante de Engenharia da Computação na Universidade Ceuma. São Luís, MA.'],
    clock: true,
  },
  {
    title: 'sobre',
    paragraphs: [
      'Tenho 18 anos e trabalho com UI/UX design e desenvolvimento front-end.',
      'Desenho interfaces no Figma e transformo em código com React, usando Claude Code e Codex para ir da ideia ao protótipo rápido.',
    ],
  },
  {
    title: 'stack',
    list: ['Figma', 'React', 'JavaScript', 'Python', 'HTML & CSS', 'n8n (automação e IA)', 'Claude Code & Codex'],
  },
  { title: 'certificados', certs: certificates },
]

// Cases. color = cor da capa quando não há mídia. cover = imagem/vídeo da miniatura (opcional).
// links = botões no case (site no ar, código etc.). Mídia fica em /public/projetos.
export const projects = [
  {
    slug: 'automacao-n8n',
    titleBold: 'Atendimento n8n',
    titleSerif: 'chatbot da clínica com IA',
    year: '2026',
    role: 'Automação e IA',
    tags: ['n8n', 'Automação', 'IA', 'Saúde'],
    color: '#ea4b71',
    cover: '/projetos/n8n-atendimento.webp',
    shortDesc: 'Protótipo de atendimento automático para clínica no n8n: consultar, confirmar, cancelar e reagendar pelo chat, com IA para dúvidas.',
    fullDesc: [
      'Protótipo de atendimento para uma clínica, montado no n8n em 6 fluxos: preparar a agenda de teste, atender pelo chat, pelo WhatsApp e pelo Telegram, e enviar lembretes das consultas das próximas 48 horas.',
      'Cada mensagem segue o mesmo caminho: ler os dados, decidir pelas regras, gravar, conferir se gravou e responder. O paciente vê a consulta, confirma presença, cancela (com pedido de confirmação antes de mudar a agenda) ou reagenda escolhendo entre os horários livres.',
      'O que as regras não resolvem vai para um assistente com IA (Gemini) e memória da conversa, que responde dúvidas administrativas e se recusa a dar orientação médica, indicando o 192 em emergência. Cada mensagem fica registrada com o texto original e o que o sistema entendeu.',
      'É um protótipo com dados fictícios (Clínica Demo; pacientes Ana, Bruno e Carla). O encaminhamento à recepção e os lembretes são simulados.',
    ],
    blocks: [
      { media: '/projetos/n8n-fluxos.webp', desc: 'Os fluxos do protótipo no n8n.' },
      { media: '/projetos/n8n-atendimento.webp', desc: 'Fluxo de atendimento: ler → decidir → gravar → conferir → responder. A IA só entra quando as regras não resolvem.' },
      { media: '/projetos/n8n-reagendar.webp', desc: 'Reagendamento: o chatbot oferece até 3 horários livres.' },
      { media: '/projetos/n8n-ia.webp', desc: 'A IA não dá orientação médica e indica o 192 em caso de emergência.' },
      { media: '/projetos/n8n-lembretes.webp', desc: 'Lembretes simulados: quem tem duas consultas escolhe qual confirmar.' },
    ],
  },
  {
    slug: 'clinica-escola',
    titleBold: 'Clínica-Escola',
    titleSerif: 'agenda da fisioterapia',
    year: '2026',
    role: 'UI/UX e Front-end',
    tags: ['UI/UX', 'React', 'Saúde'],
    color: '#1c1c1c',
    cover: '/projetos/clinica-painel.webp',
    shortDesc: 'App da clínica-escola de Fisioterapia da Universidade Ceuma: o paciente marca pelo celular, a recepção organiza o dia.',
    links: [{ label: 'Código no GitHub', href: 'https://github.com/luizllllll/clinica-escola-ceuma' }],
    fullDesc: [
      'Primeira versão do aplicativo da clínica-escola de Fisioterapia da Universidade Ceuma. São dois lados: a área do paciente, pensada para o celular, e a área da recepção, pensada para o computador.',
      'O paciente faz o pré-cadastro (com validação de CPF, telefone e CEP), escolhe dia e horário vendo quantas vagas sobram e responde aos lembretes: confirmar, cancelar ou remarcar.',
      'A recepção tem um painel com os números do dia comparados com a semana anterior, um quadro em que os cartões são arrastados entre as etapas do atendimento, a agenda por sala e o cadastro assistido para quem não usa internet.',
      'É uma versão de demonstração: os dados ficam no navegador e todos os nomes são fictícios. O próximo passo é ter servidor e login.',
    ],
    blocks: [
      { media: '/projetos/clinica-painel.webp', desc: 'Painel da recepção: sessões do dia, confirmações, taxa de faltas e ocupação da agenda.' },
      { media: '/projetos/clinica-quadro.webp', desc: 'Quadro do dia: os cartões são arrastados de Agendado até Finalizado.' },
      { media: '/projetos/clinica-agenda.webp', desc: 'Agenda por sala: clicar numa vaga livre já marca a sessão.' },
    ],
  },
  {
    slug: 'pokereact',
    titleBold: 'PokéReact',
    titleSerif: 'Pokédex em React',
    year: '2026',
    role: 'Front-end',
    tags: ['React', 'API', 'Web'],
    color: '#dc2626',
    cover: '/projetos/pokereact-desktop-home.webp',
    shortDesc: 'Pokédex rápida e responsiva com dados ao vivo da PokeAPI, favoritos e tema escuro.',
    links: [
      { label: 'Ver online', href: 'https://projeto-final-react-orcin.vercel.app' },
      { label: 'Código no GitHub', href: 'https://github.com/luizllllll/projeto-final-react' },
    ],
    fullDesc: [
      'Projeto final da disciplina de Desenvolvimento de Interfaces Dinâmicas e Reativas. É uma SPA: a troca de páginas é instantânea, sem recarregar, e os dados de mais de mil Pokémon vêm em tempo real da PokeAPI.',
      'Tem Pokédex paginada (com a página na URL), busca por nome ou número, página de detalhes com tipos e barras de status, favoritos salvos no navegador e tema claro/escuro que segue o sistema na primeira visita.',
      'Toda chamada à API trata carregamento, erro e "não encontrado". Feito com React, React Router, Context API e Tailwind CSS, publicado na Vercel.',
    ],
    blocks: [
      { media: '/projetos/pokereact-desktop-pokedex.webp', desc: 'Pokédex paginada com busca.' },
      { media: '/projetos/pokereact-desktop-detalhes.webp', desc: 'Detalhes: tipos, altura, peso e status base.' },
      { media: '/projetos/pokereact-desktop-tema-escuro.webp', desc: 'Tema escuro, salvo no navegador.' },
      { media: '/projetos/pokereact-mobile.webp', desc: 'No celular, o menu vira um botão.' },
    ],
  },
  {
    slug: 'biblioteca-componentes',
    titleBold: 'Componentes',
    titleSerif: 'mini design system',
    year: '2026',
    role: 'UI e Front-end',
    tags: ['Design System', 'React', 'Tailwind'],
    color: '#c8ff01',
    shortDesc: 'Biblioteca de componentes reutilizáveis em React e Tailwind, com variações controladas por props.',
    links: [{ label: 'Código no GitHub', href: 'https://github.com/luizllllll/atividade-react2' }],
    fullDesc: [
      'Biblioteca com Button, Badge, Input, Card e Alert feita com React, Vite e Tailwind CSS. Cada componente tem variações visuais controladas por props, como cor, tamanho e estado.',
      'Seguindo o tema Pokémon da disciplina, os Badges viram os tipos (Fogo, Água, Planta...) e os Alerts mostram mensagens de captura. O Card da atividade anterior foi refatorado para Tailwind.',
    ],
    blocks: [],
  },
  {
    slug: 'calculadora-ci-cd',
    titleBold: 'Calculadora',
    titleSerif: 'testes e deploy automático',
    year: '2026',
    role: 'Front-end e DevOps',
    tags: ['CI/CD', 'Testes', 'Web'],
    color: '#f0f2f5',
    cover: '/projetos/calculadora.webp',
    shortDesc: 'Calculadora com testes automáticos e deploy pelo GitHub Actions no GitHub Pages.',
    links: [
      { label: 'Ver online', href: 'https://luizllllll.github.io/app-deploy-github/' },
      { label: 'Código no GitHub', href: 'https://github.com/luizllllll/app-deploy-github' },
    ],
    fullDesc: [
      'Uma calculadora simples, com um foco diferente: o processo de entrega. A cada push na branch main, o GitHub Actions roda os testes e, só se eles passarem, publica o site no GitHub Pages.',
      'Assim a versão no ar nunca fica quebrada. As mesmas funções são usadas no navegador e nos testes, que rodam com node --test, sem dependências externas.',
    ],
    blocks: [],
  },
]

// Layout terminal: habilidades com ícone (nomes de ícone do pacote simple-icons).
export const skills = [
  // summary: o que é + como o Luiz usa. match: palavras para achar projetos/certificados relacionados.
  { label: 'Figma', icon: 'siFigma', match: ['figma', 'ui/ux'], summary: 'Ferramenta de design de interfaces. É onde começo tudo: wireframes, layouts e protótipos clicáveis antes de escrever código.' },
  { label: 'React', icon: 'siReact', match: ['react'], summary: 'Biblioteca JavaScript para montar interfaces com componentes. Minha base no front-end: páginas, estado e rotas em SPAs rápidas.' },
  { label: 'JavaScript', icon: 'siJavascript', match: ['javascript', 'node'], summary: 'A linguagem da web. Uso para lógica de interface, chamadas a APIs e testes automáticos.' },
  { label: 'HTML', icon: 'siHtml5', match: ['html'], summary: 'A estrutura de toda página. Escrevo HTML semântico, pensando em acessibilidade e SEO.' },
  { label: 'CSS', icon: 'siCss', match: ['css'], summary: 'O visual da página: layout, cores, animações e responsividade para funcionar do celular ao desktop.' },
  { label: 'Tailwind', icon: 'siTailwindcss', match: ['tailwind'], summary: 'Framework de CSS com classes utilitárias. Deixa o estilo perto do componente e acelera a criação de design systems.' },
  { label: 'Python', icon: 'siPython', match: ['python'], summary: 'Linguagem versátil para lógica, scripts e dados. Estudo coleta e processamento de dados com ela.' },
  { label: 'n8n', icon: 'siN8n', match: ['n8n'], summary: 'Plataforma de automação por fluxos visuais. Uso para montar chatbots e integrações com IA, WhatsApp e Telegram.' },
  { label: 'Git', icon: 'siGit', match: ['git', 'deploy'], summary: 'Controle de versão. Todo projeto fica no GitHub, alguns com deploy automático pelo GitHub Actions.' },
  { label: 'Claude Code', icon: 'siClaude', match: ['claude code', 'codex'], summary: 'Assistente de programação com IA. Uso junto com o Codex para ir da ideia ao protótipo rápido.' },
]
