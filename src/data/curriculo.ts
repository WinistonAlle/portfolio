import type { Localized } from '@/i18n/config';

/* O currículo em texto, para a dobra "Currículo" do Sobre mim. É o mesmo
   conteúdo do PDF (`CURRICULO_PDF` em config/site.ts): mudou o PDF, muda aqui.

   Ficam de fora, de propósito, o que a página já mostra em outro lugar: os
   contatos (página de contato) e as certificações (parede logo acima).

   O PDF só existe em português; a versão em inglês daqui é tradução dele.
   A linha de disponibilidade para contratação PJ fica só no PDF, de
   propósito: o usuário não quer esse aviso na página. */

export type Curriculo = {
  resumo: string;
  habilidades: { rotulo: string; itens: string }[];
  experiencia: {
    cargo: string;
    empresa: string;
    periodo: string;
    nota?: string;
    pontos: string[];
  }[];
  projetos: { nome: string; estado?: string; texto: string; stack: string }[];
  formacao: { curso: string; onde: string; periodo: string }[];
  idiomas: { idioma: string; nivel: string }[];
};

/** 'AAAA-MM' da última revisão do PDF. Vira "outubro de 2026" na tela. */
export const CURRICULO_ATUALIZADO = '2026-12';
export const CURRICULO_PAGINAS = 2;

export const curriculo: Localized<Curriculo> = {
  pt: {
    resumo:
      'Desenvolvedor full-stack com dez sistemas em produção em uma indústria de alimentos, integrados ao ERP CIGAM: portal de pedidos para cerca de 250 funcionários, PDV, totem, delivery, painéis comercial e da diretoria e controle de visitantes. Atua no sistema inteiro, do banco ao servidor Linux. Integra pagamentos (AbacatePay e Mercado Pago, com Pix, cartão e webhooks) e usa IA aplicada e automação (Claude API, OpenAI API, RAG, MCP, n8n). Também atende clientes como freelancer. Estudante de Engenharia de Software e sócio da Coro Hub e do Go Win.',
    habilidades: [
      {
        rotulo: 'Frontend',
        itens:
          'React, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Astro, Vite, React Native (Expo), PWA, Three.js, WebGL, GSAP, Recharts, MapLibre',
      },
      {
        rotulo: 'Backend e dados',
        itens: 'Node.js, Hono, Python, Go, PostgreSQL, Supabase (RLS, Auth), SQLite, APIs REST',
      },
      {
        rotulo: 'Pagamentos',
        itens:
          'AbacatePay e Mercado Pago (Pix, cartão, Checkout Pro, marketplace com OAuth e taxa da plataforma), webhooks com assinatura validada e idempotência, boleto e NF-e',
      },
      {
        rotulo: 'IA e automação',
        itens:
          'Claude (Anthropic API), OpenAI API, Groq, Vercel AI SDK, RAG (embeddings e pgvector), MCP, n8n, OCR (Tesseract), Claude Code',
      },
      {
        rotulo: 'Integrações',
        itens:
          'ERP CIGAM (API REST), Bling API v3 (OAuth2), catraca Control iD, NF-e/SEFAZ, WhatsApp, Instagram (Meta Graph API), BrasilAPI e ViaCEP',
      },
      {
        rotulo: 'Infraestrutura',
        itens:
          'Linux (Ubuntu Server), pm2, nginx, Cloudflare Tunnel, Tailscale, Docker, Vercel, backups',
      },
      {
        rotulo: 'Práticas',
        itens: 'Testes automatizados (Vitest, Playwright), Git, monorepo (Turborepo, pnpm), Scrum, LGPD',
      },
      {
        rotulo: 'Outros',
        itens: 'macOS, Windows e Linux; montagem e manutenção de computadores; noções de C',
      },
    ],
    experiencia: [
      {
        cargo: 'Desenvolvedor de Sistemas',
        empresa: 'Gostinho Mineiro, indústria de alimentos · Brasília, DF',
        periodo: 'Nov/2025 – atual',
        nota: 'Estágio em TI até fev/2026, depois efetivado como desenvolvedor.',
        pontos: [
          'Responsável pelos sistemas internos da empresa de ponta a ponta: banco, backend, interface, integração com o ERP CIGAM, publicação no servidor e manutenção. React, TypeScript, Node.js e Supabase.',
          'PDV da loja: venda em poucos cliques com preço e estoque do CIGAM e lançamento de volta no ERP, pagamento misto e boleto para parceiro. 684 vendas nos dois primeiros meses e 890 testes automatizados.',
          'Catálogo de Funcionários (portal de pedidos): substituiu pedidos enviados por WhatsApp e digitados um a um pelo faturamento. 363 pedidos de abril a outubro/2026; 83 de 85 entraram sozinhos no ERP.',
          'Painel Comercial: supervisores veem quem parou de comprar, quem ligar hoje e como cada representante vai na meta. 1 milhão de linhas de histórico importadas e conferidas, sincronização com o CIGAM de hora em hora e relatórios em PDF. React, Hono, SQLite, MapLibre.',
          'Painel da Diretoria: 138 meses de faturamento das empresas do grupo e 18 análises, de Pareto 80/20 a coorte de retenção, com dados do CIGAM e da Bling API v3 (OAuth2).',
          'Cadastro Rápido: o faturamento cola a mensagem ou anexa o arquivo (PDF, foto, Word) que o vendedor mandou, e o sistema separa os campos com IA e OCR, confere na Receita e no CEP e grava o cliente direto no ERP. Groq, Tesseract, Hono.',
          'Visitantes da catraca: o RH cadastra o visitante e o sistema cria o acesso temporário na catraca Control iD pela API, com QR enviado por WhatsApp. Dados apagados em 90 dias (LGPD) e 29 testes automatizados.',
          'Mural: programa em Go nos computadores da empresa que troca o fundo de tela e mostra avisos urgentes com confirmação de leitura, controlado por painel web (Next.js, Supabase).',
          'Totem de autoatendimento (PWA) e Delivery: o pedido montado pelo cliente chega pronto ao PDV ou ao WhatsApp e vira documento no CIGAM; 353 pedidos no delivery de abril a outubro/2026.',
          'Infraestrutura: sistemas publicados em servidor Linux com pm2, nginx, Cloudflare Tunnel e Tailscale, backups diários com restauração testada e Painel de Operações com 71 checagens a cada 30 segundos, exibido na TV como um escritório em 3D (Three.js).',
        ],
      },
      {
        cargo: 'Desenvolvedor Full-Stack Freelancer',
        empresa: 'Projetos para clientes · Remoto',
        periodo: '2026 – atual',
        pontos: [
          'Sites e landing pages feitos para transformar visita em orçamento pelo WhatsApp: Aluplex e Alucraft (fachadas de vidro e esquadrias) e dois consultórios médicos. Astro, React, TypeScript, WebGL.',
          'DUBOI Vendas: sistema de vendas instalável (PWA) para uma fábrica de torta de algodão. Vendedores lançam a venda no celular e a gestão acompanha vendas, entregas e produção ao vivo. Regras de acesso no banco (RLS) verificadas por 26 testes automatizados. React, TypeScript, Supabase, Vercel.',
        ],
      },
      {
        cargo: 'Sócio, Produto e Desenvolvimento',
        empresa: 'SEAW / Go Win, app fitness',
        periodo: 'Out/2026 – atual',
        pontos: [
          'Desenvolveu de ponta a ponta o Desafio Go Win, no ar em gowinfit.com.br: landing, questionário, checkout com AbacatePay (Pix e cartão), webhook validado e idempotente que cria a conta e envia o acesso por WhatsApp, anamnese, treino do dia, check-in com foto, ranking e painel do treinador. Next.js, TypeScript, Supabase.',
          'Robô do Instagram pela Meta Graph API: quem comenta a palavra-chave recebe o link por mensagem direta, e a menção nos stories vira ponto no desafio.',
        ],
      },
      {
        cargo: 'Sócio Fundador, Head de Marketing, Design e Finanças',
        empresa: 'Coro Hub',
        periodo: 'Set/2026 – atual',
        pontos: [
          'Fundou, com sócios, empresa de automação e IA aplicada. Cuida de marca, conteúdo, design e finanças.',
          'Desenvolveu o site institucional da empresa (corohub.com.br) em Astro, TypeScript, GSAP e WebGL.',
        ],
      },
      {
        cargo: 'Assistente Administrativo e Financeiro',
        empresa: 'Claritti, indústria de vidros e esquadrias',
        periodo: 'Jul/2023 – 2025',
        pontos: ['Atuou na rotina administrativa e financeira da empresa.'],
      },
    ],
    projetos: [
      {
        nome: 'Chega Aí',
        estado: 'em desenvolvimento',
        texto:
          'Convite digital de festa com áudio, confirmação de presença e QR de portaria. Pagamento pelo Mercado Pago (Pix e cartão) em modelo marketplace, com a taxa da plataforma separada na própria transação.',
        stack: 'Next.js, TypeScript, Supabase, Mercado Pago',
      },
      {
        nome: 'Prospecta',
        texto:
          'Acha no Google Maps negócios que precisam de site, analisa cada site, dá nota de 0 a 100 com os motivos e deixa a mensagem de WhatsApp pronta. 460 testes.',
        stack: 'React, Hono, SQLite, MapLibre, Go',
      },
      {
        nome: 'Estud.AI',
        estado: 'em desenvolvimento',
        texto:
          'App de estudos que transforma PDF em flashcards com IA e indica a hora certa de revisar cada um.',
        stack: 'Next.js, TypeScript, Supabase, Groq',
      },
      {
        nome: 'Kings Table',
        estado: 'em desenvolvimento',
        texto:
          'App de poker para home game, com relógio de blinds, controle de quem pagou, premiação e ranking da temporada.',
        stack: 'Next.js, Expo, Supabase, Turborepo',
      },
      {
        nome: 'AgentFlow',
        estado: 'em desenvolvimento',
        texto:
          'Terminal para trabalhar com vários agentes de IA de programação, que mostra a cota de cada um, recomenda qual usar e só executa com confirmação.',
        stack: 'Python, TUI, SQLite',
      },
      {
        nome: 'Portfólio',
        texto: 'winiston.com.br, bilíngue (português e inglês), com 31 projetos documentados.',
        stack: 'Next.js, TypeScript, Three.js, Tailwind CSS',
      },
    ],
    formacao: [
      {
        curso: 'Bacharelado em Engenharia de Software',
        onde: 'Universidade Católica de Brasília (UCB)',
        periodo: 'Jul/2024 – em andamento',
      },
      { curso: 'Gestão Financeira', onde: 'Estácio', periodo: 'Início em jan/2023' },
    ],
    idiomas: [
      { idioma: 'Português', nivel: 'nativo' },
      { idioma: 'Inglês', nivel: 'intermediário' },
    ],
  },

  en: {
    resumo:
      'Full-stack developer with ten systems in production at a food manufacturer, all integrated with the CIGAM ERP: an ordering portal for around 250 employees, a point of sale, a self-service kiosk, delivery, sales and board dashboards and visitor access control. Works on the whole system, from the database to the Linux server. Integrates payments (AbacatePay and Mercado Pago, with Pix, cards and webhooks) and uses applied AI and automation (Claude API, OpenAI API, RAG, MCP, n8n). Also takes on clients as a freelancer. Software Engineering student and partner at Coro Hub and Go Win.',
    habilidades: [
      {
        rotulo: 'Frontend',
        itens:
          'React, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Astro, Vite, React Native (Expo), PWA, Three.js, WebGL, GSAP, Recharts, MapLibre',
      },
      {
        rotulo: 'Backend and data',
        itens: 'Node.js, Hono, Python, Go, PostgreSQL, Supabase (RLS, Auth), SQLite, REST APIs',
      },
      {
        rotulo: 'Payments',
        itens:
          'AbacatePay and Mercado Pago (Pix, cards, Checkout Pro, marketplace with OAuth and platform fee), webhooks with signature validation and idempotency, boleto and electronic invoices (NF-e)',
      },
      {
        rotulo: 'AI and automation',
        itens:
          'Claude (Anthropic API), OpenAI API, Groq, Vercel AI SDK, RAG (embeddings and pgvector), MCP, n8n, OCR (Tesseract), Claude Code',
      },
      {
        rotulo: 'Integrations',
        itens:
          'CIGAM ERP (REST API), Bling API v3 (OAuth2), Control iD turnstile, NF-e/SEFAZ, WhatsApp, Instagram (Meta Graph API), BrasilAPI and ViaCEP',
      },
      {
        rotulo: 'Infrastructure',
        itens:
          'Linux (Ubuntu Server), pm2, nginx, Cloudflare Tunnel, Tailscale, Docker, Vercel, backups',
      },
      {
        rotulo: 'Practices',
        itens: 'Automated testing (Vitest, Playwright), Git, monorepo (Turborepo, pnpm), Scrum, LGPD',
      },
      {
        rotulo: 'Other',
        itens: 'macOS, Windows and Linux; building and maintaining computers; basics of C',
      },
    ],
    experiencia: [
      {
        cargo: 'Systems Developer',
        empresa: 'Gostinho Mineiro, food manufacturer · Brasília, Brazil',
        periodo: 'Nov 2025 – present',
        nota: 'IT intern until Feb 2026, then hired as a developer.',
        pontos: [
          "Owner of the company's internal systems end to end: database, backend, interface, integration with the CIGAM ERP, deployment to the server and maintenance. React, TypeScript, Node.js and Supabase.",
          'Store point of sale: a sale in a few clicks with price and stock from CIGAM and the sale posted back to the ERP, split payments and boleto for partners. 684 sales in the first two months and 890 automated tests.',
          'Employee Catalog (ordering portal): replaced orders sent over WhatsApp and typed in one by one by billing. 363 orders from April to October 2026; 83 of 85 entered the ERP on their own.',
          'Sales Dashboard: supervisors see who stopped buying, who to call today and how each sales rep is doing against the target. 1 million rows of history imported and checked, hourly sync with CIGAM and PDF reports. React, Hono, SQLite, MapLibre.',
          "Board Dashboard: 138 months of revenue across the group's companies and 18 analyses, from Pareto 80/20 to retention cohorts, with data from CIGAM and the Bling API v3 (OAuth2).",
          'Quick Registration: billing pastes the message or attaches the file (PDF, photo, Word) the sales rep sent, and the system splits the fields with AI and OCR, checks them against the tax registry and the postal code and saves the customer straight into the ERP. Groq, Tesseract, Hono.',
          'Turnstile visitors: HR registers the visitor and the system creates temporary access on the Control iD turnstile through its API, with a QR code sent over WhatsApp. Data deleted after 90 days (LGPD) and 29 automated tests.',
          "Mural: a Go program on the company's computers that changes the wallpaper and shows urgent notices with read confirmation, controlled from a web panel (Next.js, Supabase).",
          'Self-service kiosk (PWA) and Delivery: the order built by the customer arrives ready at the point of sale or on WhatsApp and becomes a document in CIGAM; 353 delivery orders from April to October 2026.',
          'Infrastructure: systems deployed on a Linux server with pm2, nginx, Cloudflare Tunnel and Tailscale, daily backups with tested restores and an Operations Dashboard with 71 checks every 30 seconds, shown on a TV as a 3D office (Three.js).',
        ],
      },
      {
        cargo: 'Freelance Full-Stack Developer',
        empresa: 'Client projects · Remote',
        periodo: '2026 – present',
        pontos: [
          'Websites and landing pages built to turn a visit into a quote request over WhatsApp: Aluplex and Alucraft (glass facades and window frames) and two medical practices. Astro, React, TypeScript, WebGL.',
          'DUBOI Sales: an installable sales app (PWA) for a cottonseed cake factory. Sales reps log each sale on their phone and management follows sales, deliveries and production live. Database access rules (RLS) verified by 26 automated tests. React, TypeScript, Supabase, Vercel.',
        ],
      },
      {
        cargo: 'Partner, Product and Development',
        empresa: 'SEAW / Go Win, fitness app',
        periodo: 'Oct 2026 – present',
        pontos: [
          'Built the Go Win Challenge end to end, live at gowinfit.com.br: landing page, quiz, AbacatePay checkout (Pix and card), a validated, idempotent webhook that creates the account and sends access over WhatsApp, health questionnaire, daily workout, photo check-in, ranking and trainer panel. Next.js, TypeScript, Supabase.',
          'Instagram bot on the Meta Graph API: whoever comments the keyword gets the link by direct message, and a story mention turns into points in the challenge.',
        ],
      },
      {
        cargo: 'Co-founder, Head of Marketing, Design and Finance',
        empresa: 'Coro Hub',
        periodo: 'Sep 2026 – present',
        pontos: [
          'Founded, with partners, an automation and applied AI company. In charge of brand, content, design and finance.',
          "Built the company's website (corohub.com.br) in Astro, TypeScript, GSAP and WebGL.",
        ],
      },
      {
        cargo: 'Administrative and Financial Assistant',
        empresa: 'Claritti, glass and window frame manufacturer',
        periodo: 'Jul 2023 – 2025',
        pontos: ["Worked on the company's administrative and financial routine."],
      },
    ],
    projetos: [
      {
        nome: 'Chega Aí',
        estado: 'in development',
        texto:
          'Digital party invitation with audio, RSVP and a QR code for the door. Payment through Mercado Pago (Pix and card) as a marketplace, with the platform fee split inside the transaction itself.',
        stack: 'Next.js, TypeScript, Supabase, Mercado Pago',
      },
      {
        nome: 'Prospecta',
        texto:
          'Finds businesses on Google Maps that need a website, analyzes each site, gives a 0 to 100 score with the reasons and leaves the WhatsApp message ready. 460 tests.',
        stack: 'React, Hono, SQLite, MapLibre, Go',
      },
      {
        nome: 'Estud.AI',
        estado: 'in development',
        texto:
          'Study app that turns a PDF into flashcards with AI and tells you the right time to review each one.',
        stack: 'Next.js, TypeScript, Supabase, Groq',
      },
      {
        nome: 'Kings Table',
        estado: 'in development',
        texto:
          'Poker app for home games, with a blinds clock, tracking of who paid, payouts and a season ranking.',
        stack: 'Next.js, Expo, Supabase, Turborepo',
      },
      {
        nome: 'AgentFlow',
        estado: 'in development',
        texto:
          'A terminal for working with several AI coding agents: it shows each one’s quota, recommends which to use and only runs after confirmation.',
        stack: 'Python, TUI, SQLite',
      },
      {
        nome: 'Portfolio',
        texto: 'winiston.com.br, bilingual (Portuguese and English), with 30 documented projects.',
        stack: 'Next.js, TypeScript, Three.js, Tailwind CSS',
      },
    ],
    formacao: [
      {
        curso: "Bachelor's degree in Software Engineering",
        onde: 'Universidade Católica de Brasília (UCB)',
        periodo: 'Jul 2024 – in progress',
      },
      { curso: 'Financial Management', onde: 'Estácio', periodo: 'Started in Jan 2023' },
    ],
    idiomas: [
      { idioma: 'Portuguese', nivel: 'native' },
      { idioma: 'English', nivel: 'intermediate' },
    ],
  },
};
