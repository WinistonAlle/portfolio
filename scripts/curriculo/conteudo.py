from gerar import link

META = {
    'title': 'Currículo - Winiston Alle',
    'author': 'Winiston Alle',
    'subject': 'Currículo Desenvolvedor Full-Stack',
    'keywords': 'Desenvolvedor Full-Stack, PJ, React, Next.js, TypeScript, Node.js, Supabase, '
                'PostgreSQL, integração de pagamentos, AbacatePay, Mercado Pago, Pix, webhooks, '
                'ERP, IA aplicada, Brasília',
}

HEADER = {
    'nome': 'Winiston Alle',
    'titulo': 'Desenvolvedor Full-Stack | Brasília, DF',
    'contatos': [
        'E-mail: dev.winiston@gmail.com | Telefone/WhatsApp: (61) 99882-4141',
        'LinkedIn: ' + link('linkedin.com/in/winiston-alle-alípio-neves-20713a370'),
        'GitHub: ' + link('github.com/WinistonAlle') + ' | Portfólio: ' + link('winiston.com.br'),
        'Disponível para contratação PJ | Remoto, híbrido ou presencial em Brasília, DF',
    ],
}

SECOES = [
    {'titulo': 'Resumo Profissional', 'texto': (
        'Desenvolvedor full-stack com dez sistemas em produção em uma indústria de alimentos, '
        'integrados ao ERP CIGAM: portal de pedidos para cerca de 250 funcionários, PDV, totem, '
        'delivery, painéis comercial e da diretoria e controle de visitantes. Atua no sistema '
        'inteiro, do banco ao servidor Linux. Integra pagamentos (AbacatePay e Mercado Pago, com Pix, '
        'cartão e webhooks) e usa IA aplicada e automação (Claude API, OpenAI API, RAG, MCP, n8n). '
        'Atende clientes como PJ. Estudante de Engenharia de Software e sócio da Coro Hub e do Go Win.'
    )},
    {'titulo': 'Habilidades Técnicas', 'itens': [
        'Frontend: React, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Astro, Vite, '
        'React Native (Expo), PWA, Three.js, WebGL, GSAP, Recharts, MapLibre',
        'Backend e dados: Node.js, Hono, Python, Go, PostgreSQL, Supabase (RLS, Auth), SQLite, '
        'APIs REST',
        'Pagamentos: AbacatePay e Mercado Pago (Pix, cartão, Checkout Pro, marketplace com OAuth e '
        'taxa da plataforma), webhooks com assinatura validada e idempotência, boleto e NF-e',
        'IA e automação: Claude (Anthropic API), OpenAI API, Groq, Vercel AI SDK, RAG (embeddings e '
        'pgvector), MCP, n8n, OCR (Tesseract), Claude Code',
        'Integrações: ERP CIGAM (API REST), Bling API v3 (OAuth2), catraca Control iD, NF-e/SEFAZ, '
        'WhatsApp, Instagram (Meta Graph API), BrasilAPI e ViaCEP',
        'Infraestrutura: Linux (Ubuntu Server), pm2, nginx, Cloudflare Tunnel, Tailscale, Docker, '
        'Vercel, backups',
        'Práticas: testes automatizados (Vitest, Playwright), Git, monorepo (Turborepo, pnpm), '
        'Scrum, LGPD',
        'Outros: macOS, Windows e Linux; montagem e manutenção de computadores; noções de C',
    ]},
    {'titulo': 'Experiência Profissional', 'experiencias': [
        {'cargo': 'Desenvolvedor de Sistemas | Gostinho Mineiro (indústria de alimentos) | Brasília, DF',
         'data': 'Nov/2025 – atual (estágio em TI até fev/2026, depois efetivado como desenvolvedor)',
         'itens': [
             'Responsável pelos sistemas internos da empresa de ponta a ponta: banco, backend, '
             'interface, integração com o ERP CIGAM, publicação no servidor e manutenção. React, '
             'TypeScript, Node.js e Supabase.',
             'PDV da loja: venda em poucos cliques com preço e estoque do CIGAM e lançamento de volta '
             'no ERP, pagamento misto e boleto para parceiro. 684 vendas nos dois '
             'primeiros meses e 890 testes automatizados.',
             'Catálogo de Funcionários (portal de pedidos): substituiu pedidos enviados por WhatsApp '
             'e digitados um a um pelo faturamento. 363 pedidos de abril a outubro/2026; 83 de 85 '
             'entraram sozinhos no ERP.',
             'Painel Comercial: supervisores veem quem parou de comprar, quem ligar hoje e como cada '
             'representante vai na meta. 1 milhão de linhas de histórico importadas e conferidas, '
             'sincronização com o CIGAM de hora em hora e relatórios em PDF. React, Hono, SQLite, '
             'MapLibre.',
             'Painel da Diretoria: 138 meses de faturamento das empresas do grupo e 18 análises, de '
             'Pareto 80/20 a coorte de retenção, com dados do CIGAM e da Bling API v3 (OAuth2).',
             'Cadastro Rápido: o faturamento cola a mensagem ou anexa o arquivo (PDF, foto, Word) que '
             'o vendedor mandou, e o sistema separa os campos com IA e OCR, confere na Receita e no '
             'CEP e grava o cliente direto no ERP. Groq, Tesseract, Hono.',
             'Visitantes da catraca: o RH cadastra o visitante e o sistema cria o acesso temporário '
             'na catraca Control iD pela API, com QR enviado por WhatsApp. Dados apagados em 90 dias '
             '(LGPD) e 29 testes automatizados.',
             'Mural: programa em Go nos computadores da empresa que troca o fundo de tela e mostra '
             'avisos urgentes com confirmação de leitura, controlado por painel web (Next.js, Supabase).',
             'Totem de autoatendimento (PWA) e Delivery: o pedido montado pelo cliente chega pronto ao '
             'PDV ou ao WhatsApp e vira documento no CIGAM; 353 pedidos no delivery de abril a outubro/2026.',
             'Infraestrutura: sistemas publicados em servidor Linux com pm2, nginx, Cloudflare Tunnel '
             'e Tailscale, backups diários com restauração testada e Painel de Operações com 71 '
             'checagens a cada 30 segundos, exibido na TV como um escritório em 3D (Three.js).',
         ]},
        {'cargo': 'Desenvolvedor Full-Stack Freelancer (PJ) | Projetos para clientes | Remoto',
         'data': '2026 – atual',
         'itens': [
             'Sites e landing pages feitos para transformar visita em orçamento pelo WhatsApp: '
             'Aluplex e Alucraft (fachadas de vidro e esquadrias) e dois consultórios médicos. '
             'Astro, React, TypeScript, WebGL.',
             'DUBOI Vendas: sistema de vendas instalável (PWA) para uma fábrica de torta de algodão. '
             'Vendedores lançam a venda no celular e a gestão acompanha vendas, entregas e produção '
             'ao vivo. Regras de acesso no banco (RLS) verificadas por 26 testes automatizados. '
             'React, TypeScript, Supabase, Vercel.',
         ]},
        {'cargo': 'Sócio, Produto e Desenvolvimento | SEAW / Go Win (app fitness)',
         'data': 'Out/2026 – atual',
         'itens': [
             'Desenvolveu de ponta a ponta o Desafio Go Win, no ar em gowinfit.com.br: landing, '
             'questionário, checkout com AbacatePay (Pix e cartão), webhook validado e idempotente '
             'que cria a conta e envia o acesso por WhatsApp, anamnese, treino do dia, check-in com '
             'foto, ranking e painel do treinador. Next.js, TypeScript, Supabase.',
             'Robô do Instagram pela Meta Graph API: quem comenta a palavra-chave recebe o link por '
             'mensagem direta, e a menção nos stories vira ponto no desafio.',
         ]},
        {'cargo': 'Sócio Fundador, Head de Marketing, Design e Finanças | Coro Hub',
         'data': 'Set/2026 – atual',
         'itens': [
             'Fundou, com sócios, empresa de automação e IA aplicada. Cuida de marca, conteúdo, '
             'design e finanças.',
             'Desenvolveu o site institucional da empresa (corohub.com.br) em Astro, TypeScript, GSAP '
             'e WebGL.',
         ]},
        {'cargo': 'Assistente Administrativo e Financeiro | Claritti (indústria de vidros e esquadrias)',
         'data': 'Jul/2023 – 2025',
         'itens': ['Atuou na rotina administrativa e financeira da empresa.']},
    ]},
    {'titulo': 'Projetos', 'itens': [
        'Chega Aí (em desenvolvimento): convite digital de festa com áudio, confirmação de presença '
        'e QR de portaria. Pagamento pelo Mercado Pago (Pix e cartão) em modelo marketplace, com a '
        'taxa da plataforma separada na própria transação. Next.js, TypeScript, Supabase.',
        'Prospecta: acha no Google Maps negócios que precisam de site, analisa cada site, dá nota de '
        '0 a 100 com os motivos e deixa a mensagem de WhatsApp pronta. 460 testes. '
        'React, Hono, SQLite, MapLibre, Go.',
        'Estud.AI (em desenvolvimento): app de estudos que transforma PDF em flashcards com IA e '
        'indica a hora certa de revisar cada um. Next.js, TypeScript, Supabase, Groq.',
        'Kings Table (em desenvolvimento): app de poker para home game, com relógio de blinds, '
        'controle de quem pagou, premiação e ranking da temporada. Next.js, Expo, Supabase, '
        'Turborepo.',
        'AgentFlow (em desenvolvimento): terminal para trabalhar com vários agentes de IA de '
        'programação, que mostra a cota de cada um, recomenda qual usar e só executa com '
        'confirmação. Python, TUI, SQLite.',
        'Portfólio: ' + link('winiston.com.br') + ', bilíngue (português e inglês), com 30 projetos '
        'documentados. Next.js, TypeScript, Three.js, Tailwind CSS. Repositórios em '
        + link('github.com/WinistonAlle') + '.',
    ]},
    {'titulo': 'Formação Acadêmica', 'itens': [
        'Bacharelado em Engenharia de Software | Universidade Católica de Brasília (UCB) | '
        'Jul/2024 – em andamento',
        'Gestão Financeira | Estácio | Início em jan/2023',
    ]},
    {'titulo': 'Idiomas', 'itens': ['Português: nativo', 'Inglês: intermediário']},
    {'titulo': 'Certificações', 'itens': [
        'Anthropic, Claude Academy (out/2026): Claude 101, Claude Code 101 e Introduction to Claude '
        'Cowork',
        'Asimov Academy (set/2026): Construindo sites profissionais com Astro',
        'Asimov Academy (jun/2026): Construindo sites profissionais com IA, Masterclass Claude Code e '
        'Fundamentos do Vibe Design',
        'Asimov Academy (mai/2026): Dominando o OpenClaw, Claude Desktop e Agente com ChatGPT',
        'Certificação Scrum e conclusão da trilha TIC em Git (out/2024)',
        'Curso em Vídeo (Gustavo Guanabara): Python 3 - Mundo 1 e Mundo 2 (40 h cada), concluídos',
    ]},
]
