import type { Localized } from '@/i18n/config';

/* Conteúdo de /projetos. Cada projeto aparece como card na grade e ganha uma
   página própria em /[lang]/projetos/[slug].

   Tudo que a pessoa lê na tela é `Localized`: os dois idiomas moram lado a
   lado, no mesmo objeto. Foi escolha contra a alternativa óbvia, que era um
   `projects.en.ts` separado. Dois arquivos derivam: alguém acrescenta um
   projeto num e esquece o outro, e o site fica com seis cards em português e
   cinco em inglês. Aqui o TypeScript recusa o projeto pela metade.

   O que NÃO é traduzido, de propósito: nome de projeto, nome de tecnologia,
   caminho de imagem e URL. "Supabase" e "Gostinho Mineiro" são os mesmos nos
   dois idiomas, e traduzir isso só criaria oportunidade de divergir.

   Os campos do case (`problem`, `solution`, `gallery`) são opcionais porque os
   projetos vão sendo detalhados um a um: quem ainda não foi abre a página com
   o texto curto em vez de abrir uma página vazia. */

export type ProjectMedia = {
  /** Qual moldura emoldura o print. `none` deixa o texto ocupar a faixa. */
  frame: 'desktop' | 'mobile' | 'totem' | 'none';
  /** Caminho em public/, ex.: '/cases/pdv/caixa.png'. Vazio = moldura vazia. */
  src?: string;
  /* O vídeo só aparece na página do projeto, dentro da moldura; o card da
     grade continua no print estático. Nove vídeos com autoplay na grade
     custariam megabytes para mostrar tudo ao mesmo tempo e não deixar ler
     nada. */
  /** Vídeo em loop na tela da moldura, ex.: '/cases/aluplex/tour-v2.mp4'. */
  video?: string;
  /** Frame exibido enquanto o vídeo carrega. Sem ele a tela pisca preta. */
  poster?: string;
  alt: Localized<string>;
};

/* Link externo da página do projeto. O rótulo vem do dicionário, não daqui:
   "Abrir o site" é igual nos seis projetos, e repetir a string em cada um é
   repetir a chance de traduzir diferente. */
export type ProjectLink = {
  kind: 'site' | 'github';
  href: string;
};

/** Print da galeria da página do projeto. */
export type Shot = {
  src: string;
  alt: Localized<string>;
  /** Legenda curta. É ela que explica o que a tela faz. */
  caption?: Localized<string>;
};

/* Etiqueta do filtro, como CHAVE e não como rótulo: o texto do botão está no
   dicionário, então o filtro funciona igual nos dois idiomas.

   Um projeto pode ter mais de uma, e é de propósito. Os rótulos não são do
   mesmo eixo: "Gostinho Mineiro" diz PARA QUEM, "Landing pages e sites" diz O
   QUE É. O site institucional da GM é as duas coisas ao mesmo tempo, e forçar
   uma escolha escondia ele de quem filtrasse por sites.

   O preço é que a soma dos filtros passa do total (hoje 3 + 4 + 1 = 8 para
   seis projetos). É esperado: as contagens dizem quantos projetos há em cada
   etiqueta, não como o total se reparte. */
export type ProjectGroup = 'gostinho-mineiro' | 'sites' | 'outros';

/** A ordem aqui é a ordem dos filtros na tela. */
export const PROJECT_GROUPS: ProjectGroup[] = [
  'gostinho-mineiro',
  'sites',
  'outros',
];

/** Estado do projeto. O card só mostra selo quando não está no ar. */
export type ProjectStatus = 'live' | 'wip';

export type Project = {
  n: string;
  /** Vira o `id` do bloco, para link direto (ex.: /projetos#pdv). */
  slug: string;
  name: string;
  status: ProjectStatus;
  /* Metadado interno, não aparece em tela nenhuma hoje. Por isso não é
     `Localized`: traduzir texto que ninguém lê é custo sem retorno. */
  context: string;
  /** Uma ou mais etiquetas. O card aparece em todos os filtros que listar. */
  groups: ProjectGroup[];
  /** Uma frase. É o que a pessoa lê se ler só uma linha do bloco. */
  line: Localized<string>;
  /** Números e fatos verificáveis, em fonte mono. */
  stat: Localized<string[]>;
  tags: string[];
  media: ProjectMedia;
  links?: ProjectLink[];
  /** Aviso destacado no topo do case. Existe para o dashboard financeiro, cujos
   *  números são todos inventados: dizer isso numa linha perdida do meio do
   *  texto seria a mesma coisa que não dizer. */
  nota?: Localized<string>;

  /* Daqui pra baixo: só os projetos já detalhados. Um parágrafo por item. */

  /** Como era antes do sistema existir, e o que doía. */
  problem?: Localized<string[]>;
  /** O que foi construído e o que mudou na prática. */
  solution?: Localized<string[]>;
  gallery?: Shot[];
};

export const projectBySlug = (slug: string) =>
  PROJECTS.find((p) => p.slug === slug);

/** A página do projeto só tem case escrito quando estes campos existem. */
export const hasCase = (p: Project) =>
  Boolean(p.problem || p.solution || p.gallery?.length);

export const PROJECTS: Project[] = [
  {
    n: '01',
    slug: 'aluplex',
    name: 'Aluplex',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma empresa de fachadas de vidro e esquadrias em Brasília: de dia o vidro reflete o céu, à noite a casa acende, e a pessoa desenha o próprio vão antes de pedir orçamento.',
      en: 'Website for a glass façade and window frame company in Brasília: by day the glass reflects the sky, by night the house lights up, and visitors draw their own opening before asking for a quote.',
    },
    stat: {
      pt: [
        'Vão desenhado na tela vira mensagem de orçamento no WhatsApp, já com tipo e medidas',
        'Porta e camadas de vidro modeladas em three.js e entregues como quadros: nenhum 3D roda no aparelho de quem visita',
        'Rolagem medida a 60 quadros por segundo, inclusive com a placa de vídeo desligada',
        'Página abre com cerca de 0,8 MB no computador e 0,55 MB no celular',
        'Conferido no Chrome e no motor do Safari, do celular pequeno ao monitor grande',
      ],
      en: [
        'The opening drawn on screen becomes a WhatsApp quote request, with type and measurements included',
        'Door and glass layers modeled in three.js and delivered as frames: no 3D runs on the visitor device',
        'Scroll measured at 60 frames per second, even with the graphics card turned off',
        'The page opens at around 0.8 MB on desktop and 0.55 MB on phones',
        'Checked in Chrome and in the Safari engine, from a small phone to a large monitor',
      ],
    },
    tags: ['Astro', 'TypeScript', 'three.js', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/aluplex/capa-v2.webp',
      video: '/cases/aluplex/tour-v2.mp4',
      poster: '/cases/aluplex/poster-v2.webp',
      alt: {
        pt: 'Casa com frente toda de vidro no cerrado, refletindo o céu, com o título O céu entra em casa',
        en: 'House with an all-glass front in the Brazilian savanna, reflecting the sky, with the headline O céu entra em casa',
      },
    },
    links: [{ kind: 'site', href: 'https://aluplex-vidros.vercel.app' }],
    problem: {
      pt: [
        'A Aluplex faz pele de vidro, structural glazing, esquadrias de alumínio, portas pivotantes e guarda-corpos. A primeira versão do site explicava tudo isso em texto e cartões, e vidro é difícil de vender assim: quem está construindo quer imaginar o resultado na própria casa.',
        'O orçamento passava por um formulário de escopo e faixa de investimento. Faltava o que mais importa numa peça sob medida: o tipo e o tamanho do vão. E pouca gente sabe dizer de cabeça se 3 metros é muito ou pouco.',
      ],
      en: [
        'Aluplex makes curtain walls, structural glazing, aluminium frames, pivot doors and glass railings. The first version of the site explained all of it in text and cards, and glass is hard to sell that way: people who are building want to picture the result in their own house.',
        'Quotes went through a form with scope and budget range. It left out what matters most in a made-to-measure piece: the type and size of the opening. And few people can tell off the top of their head whether 3 meters is a lot or a little.',
      ],
    },
    solution: {
      pt: [
        'O site parte do que o vidro faz. De dia ele devolve o céu, à noite mostra a casa. As duas fotos do começo se encaixam ponto a ponto, então basta rolar para anoitecer e ver as folhas de vidro acenderem uma a uma.',
        'Os serviços são folhas de correr, que deslizam como uma esquadria de verdade. Depois uma porta pivotante gira com a rolagem, e o vidro laminado se abre em camadas para mostrar a película que segura os cacos e o perfil de alumínio por dentro.',
        'Em Desenhe o seu vão, a pessoa puxa o canto do vidro até chegar na medida, com alguém ao lado para dar a escala, e escolhe entre porta de correr, pivotante, vidro fixo ou guarda-corpo. O que está na tela vira a mensagem do orçamento.',
        'Nas dúvidas, o vidro está embaçado e limpa quando a mão passa. As imagens foram dirigidas e geradas com IA, e por isso o site não apresenta nenhuma delas como obra entregue. O 3D já vem pronto em quadros, que saem da memória quando a pessoa passa da dobra, para rodar liso também em computador simples.',
      ],
      en: [
        'The site starts from what glass does. By day it gives back the sky, by night it shows the house. The two opening photos match point by point, so scrolling is enough to bring nightfall and watch the panes light up one by one.',
        'The services are sliding panes that move like a real window frame. Then a pivot door turns with the scroll, and the laminated glass opens into layers to show the film that holds the shards and the inside of the aluminium profile.',
        'In Desenhe o seu vão, visitors drag the corner of the glass to the size they need, with a person next to it for scale, and choose between sliding, pivot, fixed glass or railing. What is on screen becomes the quote message.',
        'In the questions section the glass is fogged and clears when a hand passes over it. The images were directed and generated with AI, so the site presents none of them as finished work. The 3D comes ready as frames, which leave memory once the visitor moves past that section, so it also runs smoothly on basic computers.',
      ],
    },
    gallery: [
      { src: '/cases/aluplex/noite-v2.webp', alt: { pt: 'A mesma casa de vidro à noite, com a sala acesa e o título E à noite, a casa acende', en: 'The same glass house at night, with the living room lit and the headline E à noite, a casa acende' }, caption: { pt: 'Rolar a página faz anoitecer. As folhas de vidro acendem uma por uma.', en: 'Scrolling brings nightfall. The glass panes light up one by one.' } },
      { src: '/cases/aluplex/folhas-v2.webp', alt: { pt: 'Quatro folhas de correr com os serviços, a de pele de vidro aberta mostrando um prédio', en: 'Four sliding panes with the services, the curtain wall one open and showing a building' }, caption: { pt: 'Os serviços são folhas de correr: uma abre, as outras se recolhem.', en: 'The services are sliding panes: one opens and the others tuck away.' } },
      { src: '/cases/aluplex/porta-v2.webp', alt: { pt: 'Porta pivotante de vidro entreaberta diante de um pôr do sol, com o título Uma parede que gira', en: 'Glass pivot door half open in front of a sunset, with the headline Uma parede que gira' }, caption: { pt: 'A porta gira conforme a página rola e deixa a paisagem entrar.', en: 'The door turns as the page scrolls and lets the landscape in.' } },
      { src: '/cases/aluplex/camadas-v2.webp', alt: { pt: 'Chapas de vidro separadas no ar ao lado do perfil de alumínio cortado, com o título Vidro que segura', en: 'Glass sheets floating apart next to a cut aluminium profile, with the headline Vidro que segura' }, caption: { pt: 'O laminado aberto em camadas, até se fechar dentro do perfil de alumínio.', en: 'Laminated glass opened into layers, until it closes inside the aluminium profile.' } },
      { src: '/cases/aluplex/vao-v2.webp', alt: { pt: 'Janela de vidro desenhada numa parede de concreto, com medidas, réguas e uma mulher ao lado como escala', en: 'Glass window drawn on a concrete wall, with measurements, sliders and a woman next to it for scale' }, caption: { pt: 'A pessoa puxa o canto, vê o tamanho real e manda a medida pronta no WhatsApp.', en: 'Visitors drag the corner, see the real size and send the measurements over WhatsApp.' } },
      { src: '/cases/aluplex/instala-v2.webp', alt: { pt: 'Dois instaladores guiando uma chapa de vidro içada por ventosas, com o título Vidro no lugar', en: 'Two installers guiding a glass sheet lifted by suction cups, with the headline Vidro no lugar' }, caption: { pt: 'A chapa içada passa pelo meio do título. É a dobra da equipe própria.', en: 'The lifted sheet passes through the middle of the headline. This section is about the in-house team.' } },
      { src: '/cases/aluplex/duvidas-v2.webp', alt: { pt: 'Janela de seis vidros embaçados com perguntas, um deles limpo mostrando a resposta', en: 'Window with six fogged panes holding questions, one of them clear and showing the answer' }, caption: { pt: 'O vidro embaçado limpa com o mouse ou com o dedo, e embaça de novo depois.', en: 'The fogged glass clears with the mouse or a finger, then fogs up again.' } },
      { src: '/cases/aluplex/celular-v2.webp', alt: { pt: 'Três telas de celular: a casa de vidro, a porta pivotante e as camadas do vidro', en: 'Three phone screens: the glass house, the pivot door and the glass layers' }, caption: { pt: 'No celular, a foto foi refeita em pé e o orçamento já está na primeira tela.', en: 'On phones the photo was remade in portrait and the quote button is on the first screen.' } },
      { src: '/cases/aluplex/celular-2-v2.webp', alt: { pt: 'Três telas de celular: o desenho do vão, as dúvidas no vidro embaçado e o final com a logo', en: 'Three phone screens: the opening tool, the questions on fogged glass and the ending with the logo' }, caption: { pt: 'Desenhar o vão e limpar o vidro também funcionam com o dedo.', en: 'Drawing the opening and clearing the glass also work with a finger.' } },
    ],
  },
  {
    n: '02',
    slug: 'alucraft',
    name: 'Alucraft',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma empresa de esquadrias de alumínio sob medida: dois perfis se encaixam num corte de 45°, a janela se monta peça por peça e a pessoa escolhe como ela abre antes de pedir orçamento.',
      en: 'Website for a made-to-measure aluminium window company: two profiles meet in a 45° cut, the window assembles piece by piece, and visitors choose how it opens before asking for a quote.',
    },
    stat: {
      pt: [
        'Jeito de abrir e tom escolhidos na página já vão na mensagem do WhatsApp',
        'Cinco tipos de abertura em 3D que a pessoa abre e fecha arrastando',
        'Peças modeladas em three.js e entregues como quadros: nenhum 3D roda no aparelho de quem visita',
        'Rolagem medida a 60 quadros por segundo, inclusive com a placa de vídeo desligada',
        'Conferido no Chrome e no motor do Safari, do celular pequeno ao monitor grande',
      ],
      en: [
        'The opening type and tone chosen on the page go straight into the WhatsApp message',
        'Five opening types in 3D that visitors open and close by dragging',
        'Pieces modeled in three.js and delivered as frames: no 3D runs on the visitor device',
        'Scroll measured at 60 frames per second, even with the graphics card turned off',
        'Checked in Chrome and in the Safari engine, from a small phone to a large monitor',
      ],
    },
    tags: ['Astro', 'TypeScript', 'three.js', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/alucraft/capa-v2.webp',
      video: '/cases/alucraft/tour-v2.mp4',
      poster: '/cases/alucraft/poster-v2.webp',
      alt: {
        pt: 'Duas mãos com luvas aproximando perfis de alumínio cortados a 45 graus, com o título Tudo começa num corte de 45°',
        en: 'Two gloved hands bringing together aluminium profiles cut at 45 degrees, with the headline Tudo começa num corte de 45°',
      },
    },
    links: [{ kind: 'site', href: 'https://alucraft-esquadrias.vercel.app' }],
    problem: {
      pt: [
        'A Alucraft faz janelas, portas, fachadas, box e guarda-corpos de alumínio sob medida. A primeira versão do site mostrava os produtos num carrossel, com texto e formulário, e poderia servir a qualquer empresa do ramo.',
        'Quem vai pedir uma janela costuma travar no nome. Maxim-ar, basculante e pivotante dizem pouco para quem está construindo a primeira casa, e o pedido de orçamento chega sem essa informação.',
      ],
      en: [
        'Alucraft makes aluminium windows, doors, façades, shower enclosures and railings to measure. The first version of the site showed the products in a carousel, with text and a form, and could have belonged to any company in the trade.',
        'People asking for a window often get stuck on the name. Awning, louvre and pivot mean little to someone building their first house, and the quote request arrives without that information.',
      ],
    },
    solution: {
      pt: [
        'A ideia saiu da logo: três peças cortadas que se encaixam. O corte de 45° abre o site, fecha os dois perfis da primeira tela e volta na troca das fotos, nos botões e no rodapé.',
        'Depois do encaixe, uma janela inteira se monta com a rolagem, do vidro às roldanas. Os seis produtos dividem uma dobra só, cada um com a própria foto e o próprio botão de orçamento.',
        'Em Como ela abre?, a pessoa escolhe pelo movimento e arrasta a peça para abrir e fechar. Em seguida escolhe o tom entre quatro perfis cortados. As duas escolhas viram a mensagem do orçamento.',
        'As imagens foram dirigidas e geradas com IA, e por isso o site não apresenta nenhuma delas como obra entregue. O 3D já vem pronto em quadros, para rodar liso também em computador simples.',
      ],
      en: [
        'The idea came from the logo: three cut pieces that fit together. The 45° cut opens the site, joins the two profiles on the first screen and returns in the photo changes, the buttons and the footer.',
        'Once the profiles meet, a whole window assembles with the scroll, from the glass to the rollers. The six products share a single section, each with its own photo and quote button.',
        'In Como ela abre?, visitors choose by the movement and drag the piece to open and close it. Then they pick a tone from four cut profiles. Both choices become the quote message.',
        'The images were directed and generated with AI, so the site presents none of them as finished work. The 3D comes ready as frames, so it also runs smoothly on basic computers.',
      ],
    },
    gallery: [
      { src: '/cases/alucraft/montagem-v2.webp', alt: { pt: 'Janela de alumínio desmontada no ar, com folhas, cantos, trilho e roldanas separados, e o título Peça por peça', en: 'Aluminium window taken apart in mid-air, with panes, corners, track and rollers separated, and the headline Peça por peça' }, caption: { pt: 'A janela se monta conforme a página rola: vidro, cantos, roldanas e trilho.', en: 'The window assembles as the page scrolls: glass, corners, rollers and track.' } },
      { src: '/cases/alucraft/produtos-v2.webp', alt: { pt: 'Lista de seis produtos com Box marcado, ao lado de um banheiro de azulejo verde com box de vidro', en: 'List of six products with Box selected, next to a green tiled bathroom with a glass shower enclosure' }, caption: { pt: 'Seis produtos numa dobra só. A foto troca em quatro triângulos cortados a 45°.', en: 'Six products in a single section. The photo changes in four triangles cut at 45°.' } },
      { src: '/cases/alucraft/fachada-v2.webp', alt: { pt: 'Janela com o topo em bico acompanhando o telhado de madeira, com jardim ao fundo', en: 'Window with a pointed top following the wooden roof, with a garden behind it' }, caption: { pt: 'Vão inclinado também tem lugar na lista, com o próprio botão de orçamento.', en: 'Slanted openings are on the list too, with their own quote button.' } },
      { src: '/cases/alucraft/abre-v2.webp', alt: { pt: 'Janela maxim-ar aberta em 3D, com a lista dos cinco jeitos de abrir e o título Como ela abre?', en: 'Awning window open in 3D, with the list of five opening types and the headline Como ela abre?' }, caption: { pt: 'Quem não sabe o nome escolhe pelo movimento e arrasta para abrir e fechar.', en: 'Anyone who does not know the name chooses by the movement and drags to open and close.' } },
      { src: '/cases/alucraft/tons-v2.webp', alt: { pt: 'Quatro perfis de alumínio de pé com o corte à mostra, em natural, champanhe, bronze e preto', en: 'Four upright aluminium profiles showing their cut, in natural, champagne, bronze and black' }, caption: { pt: 'O perfil escolhido sobe, e a luz do galpão vai para as barras do mesmo tom.', en: 'The chosen profile rises, and the light in the warehouse moves to the bars in the same tone.' } },
      { src: '/cases/alucraft/medida-v2.webp', alt: { pt: 'Título Sob medida apoiado em cima de uma janela larga de alumínio, com um homem ao lado', en: 'Headline Sob medida resting on top of a wide aluminium window, with a man beside it' }, caption: { pt: 'O jeito de abrir e o tom escolhidos aparecem na frase e já vão na mensagem.', en: 'The chosen opening type and tone show up in the sentence and go into the message.' } },
      { src: '/cases/alucraft/fim-v2.webp', alt: { pt: 'Final do site com a logo da Alucraft em metal escovado e o título Tem um vão esperando?', en: 'End of the site with the Alucraft logo in brushed metal and the headline Tem um vão esperando?' }, caption: { pt: 'A logo volta no fim, com as três peças em alumínio escovado.', en: 'The logo returns at the end, its three pieces in brushed aluminium.' } },
      { src: '/cases/alucraft/celular-v2.webp', alt: { pt: 'Três telas de celular: o corte de 45 graus, a janela se montando e a lista de produtos', en: 'Three phone screens: the 45-degree cut, the window assembling and the product list' }, caption: { pt: 'No celular, o corte continua sendo a primeira coisa que aparece.', en: 'On phones, the cut is still the first thing to appear.' } },
      { src: '/cases/alucraft/celular-2-v2.webp', alt: { pt: 'Três telas de celular: os jeitos de abrir, os tons do alumínio e a dobra Sob medida', en: 'Three phone screens: the opening types, the aluminium tones and the Sob medida section' }, caption: { pt: 'Arrastar a janela e escolher o tom também funcionam com o dedo.', en: 'Dragging the window and choosing the tone also work with a finger.' } },
    ],
  },
  {
    n: '03',
    slug: 'gostinho-mineiro',
    name: 'Gostinho Mineiro',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro', 'sites'],
    line: {
      pt: 'Site institucional da indústria de alimentos onde eu trabalho, feito para quem compra em quantidade: 100 produtos com o mesmo cartão, preparo passo a passo e um pedido de orçamento que se monta sozinho.',
      en: 'Corporate website for the food manufacturer I work at, made for people who buy in bulk: 100 products on the same card, step-by-step preparation and a quote request that builds itself.',
    },
    stat: {
      pt: [
        'Catálogo de 100 produtos em seis linhas, com busca, peso da unidade e tamanho do pacote',
        'A lista escolhida vira a mensagem do WhatsApp, sem cadastro e sem servidor',
        'Fotos e vídeos da própria empresa, reunidos do site, do YouTube e do Instagram dela',
        'A página inicial abre com cerca de 0,7 MB',
        'Rolagem medida a 60 quadros por segundo, inclusive simulando celular simples',
      ],
      en: [
        'Catalogue of 100 products in six lines, with search, unit weight and pack size',
        'The chosen list becomes the WhatsApp message, with no sign-up and no server',
        'Photos and videos from the company itself, gathered from its website, YouTube and Instagram',
        'The home page opens at around 0.7 MB',
        'Scroll measured at 60 frames per second, even when simulating a basic phone',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/gostinho-mineiro/capa-v2.webp',
      video: '/cases/gostinho-mineiro/tour-v2.mp4',
      poster: '/cases/gostinho-mineiro/poster-v2.webp',
      alt: {
        pt: 'Cesta de pães de queijo sobre um pano xadrez verde, com o título Pão de queijo, pães e salgados congelados para o seu negócio',
        en: 'Basket of cheese breads on a green checked cloth, with the headline Pão de queijo, pães e salgados congelados para o seu negócio',
      },
    },
    links: [{ kind: 'site', href: 'https://site-gostinho-mineiro.vercel.app' }],
    problem: {
      pt: [
        'A Gostinho Mineiro vende para o consumidor em outro catálogo. Este site tinha outro trabalho: apresentar a indústria a padarias, supermercados, lanchonetes e cafeterias, e levar o comprador até o comercial.',
        'Quem compra para um negócio quer saber peso, pacote, tempo de forno e o que combina com o balcão dele. A minha primeira versão tinha duas páginas e respondia isso só para o pão de queijo.',
      ],
      en: [
        'Gostinho Mineiro sells to consumers through a separate catalogue. This site had a different job: presenting the factory to bakeries, supermarkets, snack bars and coffee shops, and taking the buyer to the sales team.',
        'People buying for a business want to know weight, pack size, oven time and what suits their counter. My first version had two pages and answered that only for the cheese bread.',
      ],
    },
    solution: {
      pt: [
        'O site virou institucional de verdade, com páginas para produtos, tipo de negócio, preparo, fábrica, história e orçamento. As seis linhas seguem o mesmo modelo, e todo produto aparece no mesmo cartão, com a mesma foto, peso e pacote no mesmo lugar.',
        'A comida aparece grande. Em algumas dobras a foto fica parada atrás enquanto o site rola por cima dela, um efeito feito para funcionar também no iPhone. O fundo é branco, e o vermelho e o amarelo da marca ficam nos detalhes.',
        'Cada produto tem um botão de somar. A lista acompanha a pessoa pelas páginas e, no orçamento, ela escolhe unidade, pacote, quantidade e tipo de negócio. A mensagem aparece pronta ao lado, para conferir antes de abrir o WhatsApp.',
        'Em Nossa história, quem conta é a parede de fotos do refeitório da fábrica: das lanchonetes à cozinha da Irani, à troca pelo galpão e à fábrica nova.',
      ],
      en: [
        'The site became truly corporate, with pages for products, type of business, preparation, factory, history and quotes. The six lines follow the same template, and every product sits on the same card, with photo, weight and pack size in the same place.',
        'The food is shown large. In some sections the photo stays still behind while the site scrolls over it, an effect built to work on iPhone too. The background is white, and the brand red and yellow stay in the details.',
        'Each product has an add button. The list follows the visitor across pages and, on the quote page, they choose unit, pack, quantity and type of business. The message shows up ready beside it, to check before WhatsApp opens.',
        'On the history page, the story is told by the wall of photos in the factory canteen: from the snack bars to Irani\'s kitchen, the swap for the warehouse and the new factory.',
      ],
    },
    gallery: [
      { src: '/cases/gostinho-mineiro/linhas-v2.webp', alt: { pt: 'Título Seis linhas de congelados com fotos de pão de queijo, biscoito de queijo e pão francês', en: 'Headline Seis linhas de congelados with photos of cheese bread, cheese biscuits and French rolls' }, caption: { pt: 'As seis linhas na página inicial, cada uma com quantos produtos tem e os tamanhos de pacote.', en: 'The six lines on the home page, each with its number of products and pack sizes.' } },
      { src: '/cases/gostinho-mineiro/conta-v2.webp', alt: { pt: 'Pães de queijo numa panela escura em tela cheia, com o título Produzir do zero custa mais que os ingredientes', en: 'Cheese breads in a dark pan filling the screen, with the headline Produzir do zero custa mais que os ingredientes' }, caption: { pt: 'A foto fica parada e o site passa por cima. O texto fala com o dono do negócio.', en: 'The photo stays still while the site moves over it. The text speaks to the business owner.' } },
      { src: '/cases/gostinho-mineiro/produtos-v2.webp', alt: { pt: 'Página de produtos com busca, filtro por linha e oito pães de queijo em cartões iguais', en: 'Products page with search, a filter by line and eight cheese breads on identical cards' }, caption: { pt: 'Todo produto usa o mesmo cartão: foto, nome, pacote e peso da unidade.', en: 'Every product uses the same card: photo, name, pack and unit weight.' } },
      { src: '/cases/gostinho-mineiro/orcamento-v2.webp', alt: { pt: 'Página de orçamento com quatro pães de queijo na lista e a mensagem pronta ao lado', en: 'Quote page with four cheese breads on the list and the finished message beside it' }, caption: { pt: 'A mensagem se escreve enquanto a pessoa escolhe. Nada é enviado antes de ela confirmar.', en: 'The message writes itself as the visitor chooses. Nothing is sent before they confirm.' } },
      { src: '/cases/gostinho-mineiro/negocio-v2.webp', alt: { pt: 'Seção Padarias com quatro produtos indicados e o botão Colocar os quatro na lista', en: 'Padarias section with four suggested products and the button Colocar os quatro na lista' }, caption: { pt: 'Cada tipo de negócio tem a própria seleção, que entra inteira na lista com um toque.', en: 'Each type of business has its own selection, added to the list with a single tap.' } },
      { src: '/cases/gostinho-mineiro/preparo-v2.webp', alt: { pt: 'Cesta de pães de queijo ao lado do passo a passo de preparo no forno', en: 'Basket of cheese breads next to the step-by-step oven instructions' }, caption: { pt: 'O preparo de cada linha em passos curtos, com o vídeo da empresa logo abaixo.', en: 'Preparation for each line in short steps, with the company video right below.' } },
      { src: '/cases/gostinho-mineiro/fabrica-v2.webp', alt: { pt: 'Quatro fotos da produção: a fachada, a equipe preparando a massa, a esteira e as caixas', en: 'Four production photos: the façade, the team preparing dough, the conveyor and the crates' }, caption: { pt: 'A fábrica em quatro fotos, da fachada às caixas prontas para sair.', en: 'The factory in four photos, from the façade to the crates ready to leave.' } },
      { src: '/cases/gostinho-mineiro/historia-v2.webp', alt: { pt: 'Título A história está na parede ao lado de um quadro com a parede de fotos da fábrica', en: 'Headline A história está na parede next to a frame showing the factory photo wall' }, caption: { pt: 'A história da empresa contada a partir da parede de fotos do refeitório.', en: 'The company history told from the wall of photos in the canteen.' } },
      { src: '/cases/gostinho-mineiro/celular-v2.webp', alt: { pt: 'Três telas de celular: a primeira tela, as linhas de congelados e a lista de produtos', en: 'Three phone screens: the first screen, the frozen lines and the product list' }, caption: { pt: 'No celular, os dois botões já estão na primeira tela.', en: 'On phones, both buttons are already on the first screen.' } },
      { src: '/cases/gostinho-mineiro/celular-2-v2.webp', alt: { pt: 'Três telas de celular: a linha de pão de queijo, o preparo no forno e a história', en: 'Three phone screens: the cheese bread line, the oven preparation and the history' }, caption: { pt: 'A página da linha resume quantidade, peso, pacote e tempo de forno logo no começo.', en: 'The line page sums up range, weight, pack and oven time right at the start.' } },
    ],
  },
  {
    n: '04',
    slug: 'habit-exe',
    name: 'habit.exe',
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'Habit tracker feito pra dev: hábito cumprido vira XP e moeda pra montar o setup do personagem.',
      en: 'A habit tracker built for developers: a habit kept turns into XP and coins to kit out your character.',
    },
    stat: {
      pt: [
        'Landing pronta, aplicativo em construção',
        'Expo: web e mobile saem do mesmo código',
        'Lista de espera para os 500 primeiros',
      ],
      en: [
        'Landing page done, app under construction',
        'Expo: web and mobile from the same codebase',
        'Waiting list for the first 500',
      ],
    },
    tags: ['Expo', 'React Native', 'TypeScript', 'Supabase'],
    media: {
      frame: 'desktop',
      src: '/cases/habit-exe/capa.webp',
      video: '/cases/habit-exe/scroll.mp4',
      poster: '/cases/habit-exe/poster.webp',
      alt: {
        pt: 'Topo da landing do habit.exe, em verde sobre preto, com um terminal ao lado',
        en: 'Top of the habit.exe landing page, green on black, with a terminal beside it',
      },
    },
    links: [
      { kind: 'github', href: 'https://github.com/WinistonAlle/dev-quest' },
    ],
    gallery: [
      {
        src: '/cases/habit-exe/features.webp',
        alt: {
          pt: 'Seção de mecânicas do habit.exe, com um checklist de hábitos ao lado',
          en: 'habit.exe mechanics section, with a habit checklist beside it',
        },
        caption: {
          pt: 'As mecânicas, explicadas ao lado da tela onde elas acontecem. A promessa é gamificação de verdade, com moeda e loja, e não checkbox com confete.',
          en: 'The mechanics, explained next to the screen where they happen. The promise is real gamification, with currency and a shop, not a checkbox with confetti.',
        },
      },
      {
        src: '/cases/habit-exe/comandos.webp',
        alt: {
          pt: 'Os três comandos do habit.exe escritos como linha de comando',
          en: "habit.exe's three commands written as a command line",
        },
        caption: {
          pt: 'O uso do app escrito como comando de terminal: add, done e shop buy. É uma tradução do produto para a linguagem de quem ele quer atingir, e é o que faz o dev entender em três linhas.',
          en: 'Using the app written as terminal commands: add, done and shop buy. It translates the product into the language of the people it wants to reach, and it lets a developer get it in three lines.',
        },
      },
      {
        src: '/cases/habit-exe/depoimentos.webp',
        alt: {
          pt: 'Depoimentos formatados como log do git',
          en: 'Testimonials formatted as a git log',
        },
        caption: {
          pt: 'Os depoimentos vêm formatados como git log, com autor e "há 2 dias" no lugar da foto e do cargo. Mesmo conteúdo de sempre, na convenção que o público lê todo dia.',
          en: 'The testimonials come formatted as a git log, with an author and "2 days ago" in place of a photo and a job title. The same content as ever, in the convention this audience reads every day.',
        },
      },
      {
        src: '/cases/habit-exe/waitlist.webp',
        alt: {
          pt: 'Formulário de lista de espera do habit.exe',
          en: 'habit.exe waiting list form',
        },
        caption: {
          pt: 'A lista de espera. Como o app ainda está em construção, a landing não tenta vender: ela reserva vaga e promete a conquista early_adopter pros 500 primeiros.',
          en: 'The waiting list. Since the app is still being built, the landing page does not try to sell: it holds a spot and promises the early_adopter achievement to the first 500.',
        },
      },
    ],
  },
  {
    n: '05',
    slug: 'delivery-gm',
    name: 'Delivery Gostinho Mineiro',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'A loja online da mesma fábrica: o cliente monta o carrinho e o pedido chega pronto no WhatsApp de quem separa.',
      en: "The same factory's online shop: the customer builds the cart and the order lands ready in the packing team's WhatsApp.",
    },
    stat: {
      pt: [
        '353 pedidos e 337 clientes desde abril de 2026',
        '187 produtos, vendidos por quilo ou por pacote',
        'Supabase próprio, rodando no servidor da empresa',
      ],
      en: [
        '353 orders and 337 customers since April 2026',
        '187 products, sold by the kilo or by the pack',
        "Self-hosted Supabase, on the company's own server",
      ],
    },
    tags: ['React', 'TypeScript', 'Supabase', 'Tailwind'],
    media: {
      frame: 'desktop',
      src: '/cases/delivery-gm/capa.webp',
      video: '/cases/delivery-gm/scroll.mp4',
      poster: '/cases/delivery-gm/poster.webp',
      alt: {
        pt: 'Topo do catálogo do delivery da Gostinho Mineiro, com os produtos em destaque',
        en: 'Top of the Gostinho Mineiro delivery catalog, with the featured products',
      },
    },
    links: [
      { kind: 'site', href: 'https://varejo.gostinhomineiro.com' },
      { kind: 'github', href: 'https://github.com/WinistonAlle/delivery-gm' },
    ],
    problem: {
      pt: [
        'O pedido chegava por telefone ou numa conversa de WhatsApp. Alguém da loja atendia, consultava o preço e montava a conta no meio do diálogo.',
        'Quase tudo é vendido por quilo, e o pacote custa o preço do quilo vezes o peso: 5kg de pão de queijo a R$ 20,25 dá R$ 101,25. Essa conta era refeita a cada ligação, para 187 produtos.',
        'E o registro do pedido era a própria conversa.',
      ],
      en: [
        'Orders came in by phone or in a WhatsApp thread. Someone at the shop picked up, looked up prices and added up the bill in the middle of the conversation.',
        'Almost everything is sold by the kilo, and a pack costs the price per kilo times its weight: 5kg of cheese bread at R$ 20.25 comes to R$ 101.25. That sum was redone on every call, across 187 products.',
        'And the record of the order was the conversation itself.',
      ],
    },
    solution: {
      pt: [
        'O WhatsApp continua sendo o canal, e isso foi escolha: é onde o cliente já sabe pedir. O que mudou é quem digita. O cliente monta o carrinho e o sistema entrega a mensagem pronta, com item, quantidade, valor unitário, frete e total.',
        'O catálogo ainda responde sozinho o que antes ocupava a ligação: rende pra quantas pessoas, quanto sai o frete, quanto pesa o carrinho e como assar o congelado.',
        'E o pedido virou registro: 353 pedidos e 337 clientes desde abril. O painel mostra onde o cliente desistiu e quais desistências têm telefone.',
      ],
      en: [
        'WhatsApp is still the channel, and that was a choice: it is where the customer already knows how to order. What changed is who types. The customer builds the cart and the system hands over a finished message, with item, quantity, unit price, delivery fee and total.',
        'The catalog also answers on its own what used to take up the call: how many people a pack serves, what delivery costs, how much the cart weighs, and how to bake what arrives frozen.',
        'And the order became a record: 353 orders and 337 customers since April. The dashboard shows where customers dropped off, and which of those drop-offs left a phone number.',
      ],
    },
    gallery: [
      {
        src: '/cases/delivery-gm/combos.webp',
        alt: {
          pt: 'Combos prontos, busca e filtros por categoria no catálogo',
          en: 'Ready-made bundles, search and category filters in the catalog',
        },
        caption: {
          pt: 'Combos montados por ocasião, com o total já somado. Quem vai receber trinta pessoas não sabe quantos pacotes pedir, e a pergunta "dá pra quantos?" é a que trava a compra.',
          en: 'Bundles built around an occasion, with the total already added up. Someone hosting thirty people has no idea how many packs to order, and "how many does it serve?" is the question that stalls the sale.',
        },
      },
      {
        src: '/cases/delivery-gm/carrinho.webp',
        alt: {
          pt: 'Carrinho aberto, com aviso de frete grátis atingido e o peso total',
          en: 'Open cart, showing free delivery unlocked and the total weight',
        },
        caption: {
          pt: 'O carrinho avisa que o frete ficou grátis e mostra o peso total. Num produto vendido por quilo, saber que são 11kg é o que evita o pedido chegar em quantidade errada.',
          en: 'The cart says delivery just became free and shows the total weight. On a product sold by the kilo, knowing it adds up to 11kg is what stops the order arriving in the wrong quantity.',
        },
      },
      {
        src: '/cases/delivery-gm/preparo.webp',
        alt: {
          pt: 'Página de modos de preparo, com vídeos por produto',
          en: 'Preparation guides page, with a video per product',
        },
        caption: {
          pt: 'Modos de preparo em vídeo, por produto. Congelado que assa errado vira reclamação e cliente perdido, então ensinar o forno certo é parte de vender.',
          en: 'Preparation guides on video, product by product. Frozen food baked wrong turns into a complaint and a lost customer, so teaching the right oven setting is part of selling.',
        },
      },
      {
        src: '/cases/delivery-gm/admin.webp',
        alt: {
          pt: 'Painel de produtos do admin, com 187 itens cadastrados',
          en: 'Admin product panel, with 187 items registered',
        },
        caption: {
          pt: 'O painel onde os 187 produtos são mantidos: preço, categoria, peso, foto e se aparece ou não no catálogo. Quem mexe é o time da loja, sem passar por mim.',
          en: 'The panel where the 187 products are maintained: price, category, weight, photo, and whether it shows in the catalog at all. The shop team handles it without going through me.',
        },
      },
      {
        src: '/cases/delivery-gm/temas.webp',
        alt: {
          pt: 'Tela de temas do site, com opções sazonais',
          en: 'Site themes screen, with seasonal options',
        },
        caption: {
          pt: 'Sete temas sazonais que trocam o visual do catálogo inteiro em um clique. Black Friday, Natal, Festa Junina e Copa do Mundo já vêm prontos, e publicar não exige deploy.',
          en: 'Seven seasonal themes that swap the look of the whole catalog in one click. Black Friday, Christmas, Festa Junina and the World Cup ship ready, and publishing one needs no deploy.',
        },
      },
      {
        src: '/cases/delivery-gm/funil.webp',
        alt: {
          pt: 'Painel de recuperação de clientes, com o funil de saída por etapa',
          en: 'Customer recovery panel, with the drop-off funnel by stage',
        },
        caption: {
          pt: 'O funil mostra em que etapa o cliente desistiu e quais desistências têm telefone conhecido. Deixa de ser "vendemos menos essa semana" e vira uma lista de quem ligar.',
          en: 'The funnel shows which stage the customer gave up at, and which of those drop-offs left a phone number. It stops being "we sold less this week" and becomes a list of who to call.',
        },
      },
    ],
  },
  {
    n: '06',
    slug: 'catalogo-funcionarios',
    name: 'Catálogo de Funcionários',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'Loja interna da fábrica: o funcionário compra com crédito da folha e o pedido entra sozinho no ERP como recibo.',
      en: "The factory's internal shop: employees buy against payroll credit and the order posts itself into the ERP as a receipt.",
    },
    stat: {
      pt: [
        '379 funcionários, 363 pedidos desde abril de 2026',
        '83 dos 85 pedidos entraram sozinhos no ERP desde agosto',
        'Crédito, corte de horário e lista da portaria no automático',
      ],
      en: [
        '379 employees, 363 orders since April 2026',
        '83 of 85 orders posted themselves to the ERP since August',
        'Credit, order cut-off and the gate list all run themselves',
      ],
    },
    tags: ['React', 'TypeScript', 'Supabase', 'CIGAM'],
    media: {
      frame: 'desktop',
      /* Nome próprio em vez de `capa.jpg`: a capa deste projeto já foi trocada
         duas vezes, e reaproveitar o mesmo nome deixa o navegador servindo a
         imagem antiga, porque a URL não muda. Nome que descreve o conteúdo
         muda junto com ele. */
      src: '/cases/catalogo-funcionarios/entrada.webp',
      video: '/cases/catalogo-funcionarios/scroll.mp4',
      poster: '/cases/catalogo-funcionarios/poster.webp',
      alt: {
        pt: 'Tela de entrada do sistema, com as opções Sou Funcionário e Sou Cliente',
        en: 'System entry screen, with the options I am an Employee and I am a Customer',
      },
    },
    links: [
      {
        kind: 'github',
        href: 'https://github.com/WinistonAlle/catalogo-funcionarios',
      },
    ],
    problem: {
      pt: [
        'O funcionário mandava mensagem para o faturamento. Alguém lá parava o próprio trabalho e digitava o pedido no sistema, item por item.',
        'Ia item errado, ia valor errado, e demorava. O preço não era só o erro: era o tempo do faturamento, todo dia, gasto num trabalho que não era o deles.',
      ],
      en: [
        'The employee sent a message to the billing team. Someone there dropped their own work and typed the order into the system, item by item.',
        "The wrong item went out, the wrong price went out, and it was slow. The cost was not only the mistake: it was the billing team's time, every day, spent on work that was never theirs.",
      ],
    },
    solution: {
      pt: [
        'O funcionário monta o próprio pedido, com o saldo à vista e o preço já calculado. Ninguém digita mais nada em nome de ninguém.',
        'Dali o pedido entra sozinho no ERP, vira recibo e sai liberado para faturamento. Desde que a integração subiu, em agosto, 83 dos 85 pedidos fizeram esse caminho sem ninguém tocar.',
        'Ao faturamento sobrou imprimir a lista e entregar para a separação.',
      ],
      en: [
        'The employee builds their own order, with their balance in sight and the price already worked out. Nobody types anything on anyone else’s behalf any more.',
        'From there the order posts itself into the ERP, becomes a receipt and comes out cleared for billing. Since the integration went live in August, 83 of 85 orders made that trip untouched.',
        'What was left for the billing team is printing the list and handing it to the packing floor.',
      ],
    },
    gallery: [
      {
        src: '/cases/catalogo-funcionarios/vitrine.webp',
        alt: {
          pt: 'Destaques do catálogo, com as fotos e os preços dos produtos em linha',
          en: 'Catalog highlights, with product photos and prices in a row',
        },
        caption: {
          pt: 'A vitrine que abre o catálogo é escolhida e ordenada arrastando, com a prévia logo acima. Quem monta é a equipe da loja, e a prévia existe para não ter que publicar só pra descobrir como ficou.',
          en: 'The shop window that opens the catalog is picked and ordered by dragging, with a live preview right above. The shop team builds it, and the preview is there so nobody has to publish just to find out how it looks.',
        },
      },
      {
        src: '/cases/catalogo-funcionarios/catalogo.webp',
        alt: {
          pt: 'Catálogo interno, com o saldo do funcionário no topo',
          en: "Internal catalog, with the employee's balance at the top",
        },
        caption: {
          pt: 'O saldo fica no topo, do lado do nome, e acompanha a pessoa por todas as telas. Comprar aqui é gastar um crédito que tem limite, então esconder quanto sobrou seria esconder justo o que decide a compra.',
          en: 'The balance sits at the top, beside the name, and follows the person across every screen. Buying here means spending a credit that runs out, so hiding what is left would hide the very thing that decides the purchase.',
        },
      },
      {
        src: '/cases/catalogo-funcionarios/pedidos.webp',
        alt: {
          pt: 'Administração de pedidos, com a faixa de pedido liberado para hoje',
          en: 'Order administration, with the banner for an order released for today',
        },
        caption: {
          pt: 'A tela do faturamento. A faixa verde no topo é um pedido feito depois das 13:40 que o RH liberou para sair no mesmo dia: antes isso vivia fora do sistema, como recado por voz, e o pedido nascia no papel do dia seguinte.',
          en: "The billing team's screen. The green banner is an order placed after 13:40 that HR released to go out the same day: this used to live outside the system, as a spoken message, and the order was born on the next day's paperwork.",
        },
      },
      {
        src: '/cases/catalogo-funcionarios/relatorios.webp',
        alt: {
          pt: 'Relatório de pedidos, com faturamento, ticket médio e comparação entre meses',
          en: 'Order report, with revenue, average ticket and a month-to-month comparison',
        },
        caption: {
          pt: 'O relatório que o RH usa para fechar o mês. Compara ciclo com ciclo, não mês do calendário com mês do calendário, porque o ciclo real vai do dia 27 ao 26 e essa diferença fazia o total não bater com a folha.',
          en: 'The report HR uses to close the month. It compares cycle against cycle, not calendar month against calendar month, because the real cycle runs from the 27th to the 26th, and that gap is what kept the total from matching payroll.',
        },
      },
      {
        src: '/cases/catalogo-funcionarios/auditoria.webp',
        alt: {
          pt: 'Histórico operacional, com o registro das sincronizações',
          en: 'Operational history, with a record of every sync',
        },
        caption: {
          pt: 'Toda sincronização deixa rastro, inclusive as que rodam sozinhas de vinte em vinte minutos. A recarga de crédito já ficou quatro meses morta sem ninguém perceber, e foi essa tela que passou a ser o lugar onde isso apareceria.',
          en: 'Every sync leaves a trace, including the ones that run themselves every twenty minutes. The monthly credit top-up once sat dead for four months without anyone noticing, and this screen became the place where that would show.',
        },
      },
      {
        src: '/cases/catalogo-funcionarios/painel.webp',
        alt: {
          pt: 'Painel de operação, com as ações de sincronizar, restaurar saldo e liberar pedido',
          en: 'Operations panel, with actions to sync, restore balance and release an order',
        },
        caption: {
          pt: 'A sala de máquinas. Cada botão aqui era, antes, uma mensagem pra mim: sincronizar a planilha, restaurar o saldo do ciclo, liberar um pedido fora do horário. O topo mostra o estado de cada engrenagem, para a resposta a "está rodando?" não depender de perguntar.',
          en: 'The engine room. Every button here used to be a message to me: sync the spreadsheet, restore the cycle balance, release an order past the cut-off. The top shows the state of each moving part, so answering "is it running?" no longer means asking someone.',
        },
      },
    ],
  },
  {
    n: '07',
    slug: 'marsbeer',
    name: 'MARS BEER',
    status: 'live',
    context: 'Faculdade',
    groups: ['outros'],
    line: {
      pt: 'Trabalho de faculdade que passou do enunciado: loja com carrinho, painel administrativo e três cadastros que se cruzam num relatório.',
      en: 'University coursework that outgrew the brief: a shop with a cart, an admin panel, and three registries that meet in one report.',
    },
    stat: {
      pt: [
        'Tema claro e escuro, rota protegida e dois perfis de acesso',
        'Três cadastros servidos por um só componente de tabela',
        'Relatório cruza pedidos, clientes e cervejas em JavaScript',
      ],
      en: [
        'Light and dark themes, guarded routes and two access roles',
        'Three registries served by a single table component',
        'The report joins orders, customers and beers in JavaScript',
      ],
    },
    tags: ['React', 'Vite', 'React Router', 'JavaScript'],
    media: {
      frame: 'desktop',
      src: '/cases/marsbeer/capa.webp',
      video: '/cases/marsbeer/scroll.mp4',
      poster: '/cases/marsbeer/poster.webp',
      alt: {
        pt: 'Topo do site da MARS BEER, com três garrafas rotuladas ao lado do título',
        en: 'Top of the MARS BEER site, with three labelled bottles beside the headline',
      },
    },
    links: [
      {
        kind: 'github',
        href: 'https://github.com/WinistonAlle/trabalho-web-ucb',
      },
    ],
    gallery: [
      {
        src: '/cases/marsbeer/login.webp',
        alt: {
          pt: 'Tela de login dividida, com escolha entre Administrador e Cliente',
          en: 'Split login screen, choosing between Administrator and Customer',
        },
        caption: {
          pt: 'A entrada já pergunta quem está chegando, e a resposta muda o site inteiro: cliente cai na loja, administrador cai no painel. O enunciado pedia login; dois perfis foi o que tornou o resto necessário.',
          en: 'The door asks who is arriving, and the answer changes the whole site: a customer lands in the shop, an administrator in the panel. The brief asked for a login; two roles are what made everything else necessary.',
        },
      },
      {
        src: '/cases/marsbeer/loja.webp',
        alt: {
          pt: 'Loja com as cervejas em cards e o resumo do pedido ao lado',
          en: 'Shop with the beers as cards and the order summary beside them',
        },
        caption: {
          pt: 'O lado do cliente. O carrinho fica fixo ao lado da vitrine, com o total somando ao vivo: numa loja, o número que importa é o que você já gastou, e ele não deveria estar a um clique de distância.',
          en: 'The customer side. The cart stays pinned next to the shelf, with the total adding up live: in a shop, the number that matters is what you have already spent, and it should not be one click away.',
        },
      },
      {
        src: '/cases/marsbeer/crud.webp',
        alt: {
          pt: 'Cadastro de cervejas, com busca e as ações de editar e excluir',
          en: 'Beer registry, with search and the edit and delete actions',
        },
        caption: {
          pt: 'Um dos três cadastros. Cervejas, clientes e pedidos são telas diferentes servidas pelo mesmo componente de tabela, que recebe as colunas e as ações por parâmetro. Era a chance de escrever a mesma tela três vezes e não escrevi.',
          en: 'One of the three registries. Beers, customers and orders are different screens served by the same table component, which takes its columns and actions as parameters. It was a chance to write the same screen three times, and I did not.',
        },
      },
      {
        src: '/cases/marsbeer/relatorio.webp',
        alt: {
          pt: 'Relatório de pedidos cruzando cliente, cerveja, quantidade e total',
          en: 'Order report joining customer, beer, quantity and total',
        },
        caption: {
          pt: 'O relatório é onde os três cadastros se encontram: cada linha junta um pedido, o cliente que fez e a cerveja que saiu. Sem banco de dados, o cruzamento é feito em JavaScript, e é ele que transforma três listas soltas em uma informação.',
          en: 'The report is where the three registries meet: each row joins an order, the customer who placed it and the beer that went out. With no database, the join happens in JavaScript, and it is what turns three loose lists into one piece of information.',
        },
      },
    ],
  },
  {
    n: '08',
    slug: 'pdv-gm',
    name: 'PDV Gostinho Mineiro',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'A frente de caixa da loja, refeita para fechar uma venda em poucos cliques e lançar direto no ERP.',
      en: 'The shop counter, rebuilt to close a sale in a few clicks and post it straight into the ERP.',
    },
    stat: {
      pt: [
        '684 vendas em produção desde 14 de agosto de 2026',
        '890 testes automatizados, em 53 arquivos',
        'Preço e estoque vêm do CIGAM, e a venda volta pra lá',
      ],
      en: [
        '684 sales in production since 14 August 2026',
        '890 automated tests, across 53 files',
        'Prices and stock come from CIGAM, and the sale goes back',
      ],
    },
    tags: ['React', 'TypeScript', 'Node', 'CIGAM'],
    media: {
      frame: 'desktop',
      src: '/cases/pdv/capa.webp',
      video: '/cases/pdv/scroll.mp4',
      poster: '/cases/pdv/poster.webp',
      alt: {
        pt: 'Menu do PDV, com os atalhos de venda, totem, relatório e administração',
        en: 'POS menu, with shortcuts for sales, kiosk, reports and administration',
      },
    },
    problem: {
      pt: [
        'O sistema anterior era moroso: muitos botões para clicar e muitos campos para digitar até uma venda fechar.',
        'Num caixa, esse tempo não é abstrato. Ele acontece com o cliente parado do outro lado do balcão.',
      ],
      en: [
        'The previous system was slow: too many buttons to click and too many fields to type before a sale closed.',
        'At a counter, that time is not abstract. It happens with the customer standing on the other side.',
      ],
    },
    solution: {
      pt: [
        'A venda fecha em poucos cliques: busca o produto, adiciona, cobra. O pagamento aceita dividir entre formas sem sair da tela.',
        'E ela nasce integrada. Preço e estoque vêm do CIGAM, e o pedido volta pra lá como documento, sem ninguém redigitar nada.',
        '684 vendas passaram por ele desde 14 de agosto, e 890 testes automatizados seguram o que não pode quebrar no meio de um atendimento.',
      ],
      en: [
        'A sale closes in a few clicks: search the product, add it, take the money. Payment can be split across methods without leaving the screen.',
        'And it is born integrated. Prices and stock come from CIGAM, and the order goes back there as a document, with nobody retyping anything.',
        '684 sales have gone through it since 14 August, and 890 automated tests hold up what cannot break in the middle of serving someone.',
      ],
    },
    gallery: [
      {
        src: '/cases/pdv/carrinho.webp',
        alt: {
          pt: 'Carrinho do PDV, com busca de produto, tabelas de preço e os itens do pedido',
          en: 'POS cart, with product search, price tables and the order items',
        },
        caption: {
          pt: 'Uma busca e um clique por item. Cada resultado já traz o estoque e o preço da tabela escolhida, então quem está no caixa não abre outra tela para conferir se tem e quanto custa.',
          en: 'One search and one click per item. Each result already carries stock and the price from the chosen table, so whoever is at the till never opens another screen to check availability or price.',
        },
      },
      {
        src: '/cases/pdv/pagamento.webp',
        alt: {
          pt: 'Tela de pagamento, com a venda dividida entre duas entradas de valor',
          en: 'Payment screen, with the sale split across two amounts',
        },
        caption: {
          pt: 'O pagamento aceita dividir: parte no débito, o resto em pix ou dinheiro, somando na tela até fechar o total. É o caso que mais aparece no balcão e o que mais travava o sistema antigo.',
          en: 'Payment can be split: part on card, the rest by transfer or cash, adding up on screen until the total is covered. It is the most common case at the counter, and the one that jammed the old system most.',
        },
      },
      {
        src: '/cases/pdv/dashboard.webp',
        alt: {
          pt: 'Painel administrativo com o total vendido no dia e os caixas abertos',
          en: 'Admin panel with the day total and the tills currently open',
        },
        caption: {
          pt: 'O painel de quem administra a loja: quanto saiu hoje, por qual forma de pagamento, e quais caixas estão abertos agora. A coluna de operador está tarjada porque são nomes de gente que trabalha lá.',
          en: 'The panel for whoever runs the shop: what went out today, by payment method, and which tills are open right now. The operator column is redacted because those are the names of people who work there.',
        },
      },
      {
        src: '/cases/pdv/impressoras.webp',
        alt: {
          pt: 'Tela de impressoras, com uma entrada de endereço por impressora',
          en: 'Printers screen, with one address field per printer',
        },
        caption: {
          pt: 'O sistema fala com as impressoras da loja e da portaria, e cada uma pode ser ligada ou desligada sem mexer em código. Os endereços estão tarjados por serem da rede interna da empresa.',
          en: 'The system talks to the printers on the shop floor and at the gate, and each one can be switched on or off without touching code. The addresses are redacted because they belong to the company network.',
        },
      },
    ],
  },
  {
    n: '09',
    slug: 'evolua',
    name: 'Evolua',
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'Nasceu pra facilitar o plantão de um médico: paciente, prontuário, exames e observações no mesmo lugar, achados rápido.',
      en: "Built to make a doctor's shift easier: patient, records, tests and notes in one place, found fast.",
    },
    stat: {
      pt: [
        'Landing no ar; a área interna ficou em código',
        'Ficha reúne prontuário, exames e observações do paciente',
        'Multi-organização, com separação por clínica no banco',
      ],
      en: [
        'Landing page done; the private area stayed in code',
        'One record holds a patient’s history, tests and notes',
        'Multi-organisation, with clinics separated in the database',
      ],
    },
    tags: ['React', 'TypeScript', 'Supabase', 'styled-components'],
    media: {
      frame: 'desktop',
      src: '/cases/evolua/capa.webp',
      video: '/cases/evolua/scroll.mp4',
      poster: '/cases/evolua/poster.webp',
      alt: {
        pt: 'Topo da landing do Evolua, com o título sobre o fluxo de cuidado',
        en: 'Top of the Evolua landing page, with the headline about care flow',
      },
    },
    links: [{ kind: 'github', href: 'https://github.com/WinistonAlle/Evolua' }],
    gallery: [
      {
        src: '/cases/evolua/fluxo.webp',
        alt: {
          pt: 'Seção com as três etapas do fluxo de atendimento',
          en: 'Section with the three stages of the care flow',
        },
        caption: {
          pt: 'O produto resumido em três passos, na ordem em que acontecem: cadastrar, abrir na consulta, acompanhar depois. É a promessa central escrita sem rodeio, que é abrir prontuário e exame por botão em vez de caçar link.',
          en: 'The product in three steps, in the order they happen: register, open during the appointment, follow up after. It states the central promise plainly: open records and test results with a button instead of hunting for links.',
        },
      },
      {
        src: '/cases/evolua/sobre.webp',
        alt: {
          pt: 'Seção sobre o sistema, com as listas do que ele serve e onde ajuda',
          en: 'About section, listing what the system is for and where it helps',
        },
        caption: {
          pt: 'Duas listas em vez de um texto corrido: para que serve e onde ajuda mais. Quem decide comprar software de consultório não lê parágrafo, procura a linha que descreve o próprio dia.',
          en: 'Two lists instead of a block of prose: what it is for and where it helps most. People choosing clinic software do not read paragraphs, they look for the line that describes their own day.',
        },
      },
      {
        src: '/cases/evolua/login.webp',
        alt: {
          pt: 'Tela de login do Evolua, dividida entre a marca e o formulário',
          en: 'Evolua login screen, split between the brand and the form',
        },
        caption: {
          pt: 'A porta da área interna. Ela existe, e atrás dela existe o código da ficha do paciente, do prontuário e dos exames. O que não existe mais é o banco: o projeto parou antes de entrar em uso e o Supabase dele foi desativado.',
          en: 'The door to the private area. It exists, and behind it lives the code for the patient record, the history and the test results. What no longer exists is the database: the project stopped before going live and its Supabase was shut down.',
        },
      },
    ],
  },
  {
    n: '10',
    slug: 'totem-loja',
    name: 'Totem da Loja',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'Totem de autoatendimento da loja: a pessoa escolhe por foto, vê o preço de atacado abrir sozinho aos 10 kg e sai com uma senha para pagar no caixa.',
      en: 'Self-service kiosk for the shop: people choose by photo, watch the wholesale price unlock by itself at 10 kg and leave with a number to pay at the till.',
    },
    stat: {
      pt: [
        'Segunda versão, com a interface refeita do zero; hoje no ar em demonstração, antes de entrar na loja',
        'A regra do atacado saiu da análise de 2.487 vendas do PDV',
        'As sugestões da sacola vêm do que os clientes já compram junto',
        'Dez temas, que trocam sozinhos conforme a época do ano',
        '25 roteiros de teste percorrem o totem num navegador de verdade',
      ],
      en: [
        'Second version, with the interface rebuilt from scratch; now live as a demo, before going into the shop',
        'The wholesale rule came from analysing 2,487 POS sales',
        'Bag suggestions come from what customers already buy together',
        'Ten themes that switch by themselves with the time of year',
        '25 test scripts walk through the kiosk in a real browser',
      ],
    },
    tags: ['React', 'TypeScript', 'Supabase', 'PWA', 'Playwright'],
    media: {
      frame: 'totem',
      src: '/cases/totem/capa-v2.webp',
      video: '/cases/totem/tour-v2.mp4',
      poster: '/cases/totem/poster-v2.webp',
      alt: {
        pt: 'Tela de abertura do totem em vermelho e amarelo, com a foto de pães de queijo e o botão Toque para pedir',
        en: 'Kiosk welcome screen in red and yellow, with a photo of cheese breads and the Tap to order button',
      },
    },
    problem: {
      pt: [
        'Boa parte da fila da loja não é gente pagando: é gente decidindo, parada na frente do balcão. O totem existe para levar essa escolha para antes do caixa.',
        'A primeira versão fazia isso com cara de catálogo de site. Ela também não explicava a dúvida mais comum da loja: quanto falta para o pedido virar atacado.',
      ],
      en: [
        'Much of the queue in the shop is not people paying: it is people deciding, standing at the counter. The kiosk exists to move that choice to before the till.',
        'The first version did it looking like a website catalog. It also did not answer the most common question in the shop: how much is missing for the order to become wholesale.',
      ],
    },
    solution: {
      pt: [
        'Refiz a interface tendo como referência os totens de fast food: foto grande, letra grande, poucas palavras e botões que se acertam de pé. A pessoa começa escolhendo entre varejo e atacado, e uma barra mostra quantos quilos faltam. Aos 10 kg, misturando o que quiser, o pedido inteiro muda de preço e a tela comemora.',
        'A promoção dos potes de alho virou uma tela própria: escolhe um sabor, escolhe o outro, paga um. Na sacola, as sugestões mostram o que costuma ir junto com aquele produto, com base nas vendas reais.',
        'No fim a pessoa digita o nome e recebe uma senha de três dígitos. O pagamento continua no caixa, e o pedido foi desenhado para chegar pronto ao PDV, sem ninguém redigitar.',
      ],
      en: [
        'I rebuilt the interface with fast-food kiosks as the reference: big photos, big type, few words and buttons that are easy to hit standing up. People start by choosing retail or wholesale, and a bar shows how many kilos are missing. At 10 kg, mixing anything, the whole order changes price and the screen celebrates.',
        'The garlic cream offer became its own screen: pick one flavour, pick the other, pay for one. In the bag, suggestions show what usually goes with that product, based on real sales.',
        'At the end people type their name and get a three-digit number. Payment stays at the till, and the order was designed to reach the POS ready, with nobody retyping it.',
      ],
    },
    gallery: [
      {
        src: '/cases/totem/escolha-v2.webp',
        alt: {
          pt: 'Tela Como vai ser hoje?, com os cartões Varejo e Atacado ocupando a altura toda',
          en: 'How will it be today? screen, with the Retail and Wholesale cards filling the full height',
        },
        caption: {
          pt: 'A primeira pergunta é a que muda o preço de tudo. São dois cartões do tamanho da tela, cada um com a regra em uma linha.',
          en: 'The first question is the one that changes every price. Two screen-sized cards, each with its rule in one line.',
        },
      },
      {
        src: '/cases/totem/destaques-v2.webp',
        alt: {
          pt: 'Destaques do totem, com as categorias em foto na lateral, um banner e os produtos em três colunas',
          en: 'Kiosk highlights, with photo categories on the side, a banner and products in three columns',
        },
        caption: {
          pt: 'As categorias ficam sempre abertas na lateral, em foto. A ordem dos destaques segue o que a loja mais vende.',
          en: 'Categories stay open on the side, as photos. The highlights follow what the shop sells most.',
        },
      },
      {
        src: '/cases/totem/produto-v2.webp',
        alt: {
          pt: 'Pão de Queijo Premium com escolha de peso, pacote e a comparação entre varejo e atacado',
          en: 'Premium cheese bread with a choice of weight and pack, and retail compared to wholesale',
        },
        caption: {
          pt: 'O mesmo pão de queijo existe em vários pesos e pacotes. Em vez de um card para cada, um produto só, com varejo e atacado lado a lado.',
          en: 'The same cheese bread comes in several weights and packs. Instead of one card each, a single product, with retail and wholesale side by side.',
        },
      },
      {
        src: '/cases/totem/leve-v2.webp',
        alt: {
          pt: 'Promoção Compre 1, leve outro, com a escolha dos dois sabores de alho em creme',
          en: 'Buy 1, take another offer, with the choice of two garlic cream flavours',
        },
        caption: {
          pt: 'Compre 1, leve outro: a tela deixa claro qual pote a pessoa paga e qual vai por conta da casa.',
          en: 'Buy 1, take another: the screen makes clear which jar you pay for and which one is on the house.',
        },
      },
      {
        src: '/cases/totem/festa-v2.webp',
        alt: {
          pt: 'Aviso Atacado liberado, você economiza R$ 99,00, com confete e pães de queijo caindo',
          en: 'Wholesale unlocked message, saving R$ 99.00, with confetti and cheese breads falling',
        },
        caption: {
          pt: 'Aos 10 kg caem confete e pão de queijo, e todos os preços mudam na hora. A animação não trava a tela: dá para continuar tocando.',
          en: 'At 10 kg, confetti and cheese breads fall and every price changes at once. The animation does not block the screen: you can keep tapping.',
        },
      },
      {
        src: '/cases/totem/sacola-v2.webp',
        alt: {
          pt: 'Sacola com dois itens, preço de atacado liberado e quatro sugestões de produtos',
          en: 'Bag with two items, wholesale price unlocked and four product suggestions',
        },
        caption: {
          pt: 'A sacola mostra a economia e o que combina com o pedido, com frases como “6 em cada 10 levam com Coxinha com Requeijão”.',
          en: 'The bag shows the savings and what goes with the order, with lines like “6 out of 10 take it with cream cheese coxinha”.',
        },
      },
      {
        src: '/cases/totem/senha-v2.webp',
        alt: {
          pt: 'Tela final com a senha 025 em destaque e o aviso para ir até o caixa',
          en: 'Final screen with the number 025 and the message to go to the till',
        },
        caption: {
          pt: 'O fim é uma senha grande e uma instrução só. Nesta demonstração, nenhum pedido vai para a loja.',
          en: 'It ends with a big number and a single instruction. In this demo, no order reaches the shop.',
        },
      },
    ],
  },
  {
    n: '11',
    slug: 'portfolio',
    name: 'Este portfólio',
    status: 'live',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'O site que você está lendo agora: bilíngue, com abertura em 3D no computador e no celular, e um case por projeto.',
      en: 'The site you are reading right now: bilingual, with a 3D opening on desktop and on phones, and one case per project.',
    },
    stat: {
      pt: [
        'Quarenta e sete cases, cada um com vídeo do sistema rodando de verdade',
        'Português e inglês na mesma base: tradução faltando quebra o build',
        'A abertura é um MacBook 3D em three.js, guiado pela rolagem; no celular, um iPhone',
      ],
      en: [
        'Forty-seven cases, each with video of the system actually running',
        'Portuguese and English from one source: a missing translation breaks the build',
        'The opening is a 3D MacBook in three.js, driven by scroll; on phones, an iPhone',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'three.js', 'Tailwind'],
    media: {
      frame: 'desktop',
      src: '/cases/portfolio/home-v2.webp',
      video: '/cases/portfolio/tour-v2.mp4',
      poster: '/cases/portfolio/poster-v2.webp',
      alt: {
        pt: 'Home do portfólio como uma área de trabalho de Mac, com barra de menu, widgets, ícones e o título Sistemas e sites que empresas usam todo dia',
        en: 'Portfolio home as a Mac desktop, with menu bar, widgets, icons and the headline Systems and sites that companies use every day',
      },
    },
    links: [
      { kind: 'site', href: 'https://winiston.com.br' },
      { kind: 'github', href: 'https://github.com/WinistonAlle/portfolio' },
    ],
    gallery: [
      {
        src: '/cases/portfolio/abertura3d-v2.webp',
        alt: {
          pt: 'MacBook 3D fechado, de costas, com adesivos de tecnologia na tampa',
          en: 'Closed 3D MacBook seen from behind, technology stickers on the lid',
        },
        caption: {
          pt: 'O site abre com este MacBook, em three.js puro, sem biblioteca de React por cima: ele gira, abre, e a câmera entra até a tela dele virar exatamente a moldura onde o site aparece. Nada disso é animação com duração própria, é tudo função da rolagem, então quem desce rápido chega ao site rápido. Os adesivos da tampa são desenhados num atlas único, pra tampa inteira custar uma textura só. E sim: este é o único lugar do portfólio onde a moldura do case é o próprio site.',
          en: 'The site opens with this MacBook, in plain three.js with no React layer on top: it spins, opens, and the camera moves in until its screen becomes exactly the frame the site appears in. None of it is an animation with a duration of its own, it is all a function of scroll, so scrolling fast gets you to the site fast. The lid stickers are drawn into a single atlas so the whole lid costs one texture. And yes: this is the one place in the portfolio where the case mockup is the site itself.',
        },
      },
      {
        src: '/cases/portfolio/abertura-tela-v2.webp',
        alt: {
          pt: 'MacBook 3D aberto, de frente, com a home do portfólio aparecendo na tela dele',
          en: '3D MacBook open, facing the viewer, with the portfolio home showing on its screen',
        },
        caption: {
          pt: 'Quando a tampa abre, o que aparece na tela do MacBook já é o site de verdade, projetado sobre a tela 3D, e não uma foto dele. Por isso a passagem para a página inteira não tem troca: o zoom só termina de encaixar o que já estava ali.',
          en: 'When the lid opens, what shows on the MacBook screen is already the real site, projected onto the 3D screen, not a picture of it. That is why the move to the full page has no swap: the zoom just finishes fitting what was already there.',
        },
      },
      {
        src: '/cases/portfolio/home-v2.webp',
        alt: {
          pt: 'Home do portfólio como área de trabalho de Mac, com widgets de foto e de total de sistemas, ícones de pasta e arquivo, e o Dock embaixo',
          en: 'Portfolio home as a Mac desktop, with photo and system-count widgets, folder and file icons, and the Dock at the bottom',
        },
        caption: {
          pt: 'A home é uma mesa de macOS: a barra de menu faz o papel do cabeçalho, e cada ícone abre uma janela que vira a página. O número do widget é contado a partir dos próprios dados dos projetos.',
          en: 'The home is a macOS desktop: the menu bar plays the role of the header, and each icon opens a window that becomes the page. The widget number is counted from the project data itself.',
        },
      },
      {
        src: '/cases/portfolio/iphone-v2.webp',
        alt: {
          pt: 'Três telas de celular lado a lado: um iPhone 3D de costas com o monograma WA, o mesmo iPhone de frente com a home na tela, e a home ocupando a tela inteira',
          en: 'Three phone screens side by side: a 3D iPhone seen from behind with the WA monogram, the same iPhone from the front with the home on its screen, and the home filling the whole screen',
        },
        caption: {
          pt: 'No celular o notebook ficaria pequeno demais para ler, então a abertura é um iPhone: ele gira, mostra a tela e o zoom entra nela. Lá dentro a home vira uma tela inicial de iPhone, com os mesmos atalhos em forma de aplicativo.',
          en: 'On a phone the laptop would be too small to read, so the opening is an iPhone: it spins, shows its screen and the zoom moves into it. Inside, the home becomes an iPhone home screen, with the same shortcuts as apps.',
        },
      },
      {
        src: '/cases/portfolio/projetos-v2.webp',
        alt: {
          pt: 'Página de projetos, com filtros por grupo e uma grade de cards em três colunas',
          en: 'Projects page, with group filters and a three-column grid of cards',
        },
        caption: {
          pt: 'Os projetos em grade, com filtro por grupo. Um mesmo projeto pode aparecer em mais de um filtro, porque as etiquetas respondem a perguntas diferentes: para quem foi feito e o que é.',
          en: 'The projects in a grid, filtered by group. The same project can show up under more than one filter, because the labels answer different questions: who it was made for and what it is.',
        },
      },
      {
        src: '/cases/portfolio/cracha-v2.webp',
        alt: {
          pt: 'Página sobre mim, com um crachá pendurado num cordão ao lado do texto',
          en: 'About me page, with a badge hanging from a lanyard beside the text',
        },
        caption: {
          pt: 'O crachá não é imagem: é um cordão com física, que balança e responde ao arrasto do mouse. Ele fica escondido enquanto a corda ainda está caindo, porque o que convence é ele já estar parado quando aparece.',
          en: 'The badge is not an image: it is a lanyard with physics, swinging and responding to the drag of the mouse. It stays hidden while the rope is still falling, because what convinces is finding it already at rest.',
        },
      },
      {
        src: '/cases/portfolio/stack-v2.webp',
        alt: {
          pt: 'Mapa da stack, com as ferramentas em leques ligados por linhas ao monograma WA no centro',
          en: 'Stack map, with tools in fans connected by lines to the WA monogram in the centre',
        },
        caption: {
          pt: 'Lista de tecnologia não diz nada: todo mundo tem uma. Aqui as peças aparecem ligadas, agrupadas por frente, porque o que interessa não é quais eu sei, é como elas se encaixam num sistema.',
          en: 'A list of technologies says nothing: everybody has one. Here the pieces appear connected, grouped by area, because what matters is not which ones I know, it is how they fit together into a system.',
        },
      },
      {
        src: '/cases/portfolio/contato-v2.webp',
        alt: {
          pt: 'Página de contato, com os canais em blocos isométricos e um formulário curto embaixo',
          en: 'Contact page, with channels as isometric blocks and a short form below',
        },
        caption: {
          pt: 'Três campos, e o botão abre o WhatsApp com a mensagem já montada. Formulário que manda e-mail e some é onde contato morre: aqui a conversa começa no lugar onde eu de fato respondo.',
          en: 'Three fields, and the button opens WhatsApp with the message already written. A form that sends an email into the void is where contact dies: here the conversation starts where I actually reply.',
        },
      },
    ],
  },
  {
    n: '12',
    slug: 'dashboard-financeiro',
    name: 'Dashboard Financeiro',
    status: 'live',
    context: 'Cliente',
    groups: ['outros'],
    line: {
      pt: 'Painel de vendas para a diretoria: 138 meses de faturamento em três empresas, com 18 análises comparativas prontas.',
      en: 'Sales dashboard for the board: 138 months of revenue across three companies, with 18 comparative analyses ready to use.',
    },
    nota: {
      pt: 'Todos os números, nomes de cliente e rotas deste case são FICTÍCIOS, gerados por um script feito para isso. O sistema é real e está em uso, mas os dados dele são faturamento e carteira de clientes de uma empresa, e isso não vai para um portfólio. A base falsa preserva as relações internas da verdadeira (o ticket é o faturamento dividido pelos pedidos, o diário soma o mês), então o que você vê aqui é o comportamento do painel, não a operação de ninguém.',
      en: 'Every number, client name and route in this case is FICTITIOUS, produced by a script written for that purpose. The system is real and in use, but its data is a company’s revenue and client base, and that does not belong in a portfolio. The fake dataset preserves the real one’s internal relations (ticket is revenue divided by orders, daily figures add up to the month), so what you see here is how the dashboard behaves, not anyone’s actual operation.',
    },
    stat: {
      pt: [
        'Dados fictícios: o sistema é real, os números não',
        '138 meses consolidados de três empresas, de 11/2021 a 04/2026',
        '18 análises comparativas, de Pareto 80/20 a coorte de retenção',
        'Roda local, sem nada saindo da máquina de quem usa',
      ],
      en: [
        'Fictitious data: the system is real, the numbers are not',
        '138 months consolidated across three companies, from 11/2021 to 04/2026',
        '18 comparative analyses, from Pareto 80/20 to retention cohorts',
        'Runs locally, with nothing leaving the machine of whoever uses it',
      ],
    },
    tags: ['React', 'Recharts', 'Python', 'Vite'],
    media: {
      frame: 'desktop',
      src: '/cases/dashboard/resumo.webp',
      video: '/cases/dashboard/scroll.mp4',
      poster: '/cases/dashboard/poster.webp',
      alt: {
        pt: 'Resumo executivo do painel, com indicadores do período e a evolução do faturamento (dados fictícios)',
        en: 'Executive summary of the dashboard, with period indicators and revenue over time (fictitious data)',
      },
    },
    gallery: [
      {
        src: '/cases/dashboard/detalhe.webp',
        alt: {
          pt: 'Painel lateral com o detalhamento de um mês: indicadores, participação por empresa e produtos (dados fictícios)',
          en: 'Side panel detailing one month: indicators, share per company and products (fictitious data)',
        },
        caption: {
          pt: 'Clicar em qualquer ponto do gráfico abre o mês por dentro: quanto cada empresa fez, o mix por linha de produto e os SKUs vendidos, sem sair da tela. Antes essa pergunta virava uma planilha nova.',
          en: 'Clicking any point on the chart opens the month from the inside: what each company made, the mix by product line and the SKUs sold, without leaving the screen. That question used to turn into a brand new spreadsheet.',
        },
      },
      {
        src: '/cases/dashboard/heatmap.webp',
        alt: {
          pt: 'Mapa de calor de clientes por mês, com as 18 análises comparativas acima (dados fictícios)',
          en: 'Heatmap of clients by month, with the 18 comparative analyses above (fictitious data)',
        },
        caption: {
          pt: 'O mapa de calor mostra quando cada cliente comprou nos últimos quatro anos. É onde um sumiço aparece: a linha que era cheia e ficou vazia é um cliente que parou, e ninguém tinha percebido.',
          en: 'The heatmap shows when each client bought over the last four years. It is where a disappearance becomes visible: a row that used to be full and went empty is a client who stopped, and nobody had noticed.',
        },
      },
      {
        src: '/cases/dashboard/ano.webp',
        alt: {
          pt: 'Comparação ano contra ano, com faturamento, pedidos, clientes e ticket lado a lado (dados fictícios)',
          en: 'Year against year comparison, with revenue, orders, clients and ticket side by side (fictitious data)',
        },
        caption: {
          pt: 'As comparações vêm prontas com a leitura já escrita em cima. A diretoria não precisa montar a conta nem lembrar contra o que está comparando: escolhe os dois anos e lê a frase.',
          en: 'The comparisons come ready with the reading already written on top. The board does not have to build the calculation or remember what it is comparing against: pick the two years and read the sentence.',
        },
      },
      {
        src: '/cases/dashboard/tabela.webp',
        alt: {
          pt: 'Tabela de dados brutos, mês a mês, ordenada por faturamento (dados fictícios)',
          en: 'Raw data table, month by month, sorted by revenue (fictitious data)',
        },
        caption: {
          pt: 'Embaixo de todo gráfico existe a tabela crua, ordenável e exportável em CSV. Painel que só mostra gráfico obriga a confiar nele; este deixa conferir linha por linha, que é o que faz alguém parar de manter a planilha paralela.',
          en: 'Underneath every chart there is the raw table, sortable and exportable to CSV. A dashboard that only shows charts forces you to trust it; this one lets you check row by row, which is what makes someone stop keeping the parallel spreadsheet.',
        },
      },
    ],
  },
  {
    n: '13',
    slug: 'lua-de-mel',
    name: 'Lua de Mel',
    status: 'live',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'Roteiro interativo de uma lua de mel de 24 dias em Madri e no Japão, feito de presente e pensado pra ser usado na rua.',
      en: 'Interactive itinerary for a 24 day honeymoon in Madrid and Japan, made as a gift and built to be used out on the street.',
    },
    stat: {
      pt: [
        '24 dias e 156 paradas, 116 delas abrindo direto no Google Maps',
        'Madri é catálogo e o Japão é agenda, porque o roteiro real é assim',
        'Globo 3D, bilhete de embarque que rasga e busca que acha qualquer dia',
        'Site estático: abre sem depender de rede no meio da rua no Japão',
      ],
      en: [
        '24 days and 156 stops, 116 of them opening straight in Google Maps',
        'Madrid is a catalog and Japan is a schedule, because the real plan is like that',
        'A 3D globe, a boarding pass that tears and a search that finds any day',
        'Static site: it opens without depending on a signal mid street in Japan',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'three.js', 'GSAP'],
    media: {
      frame: 'desktop',
      src: '/cases/lua-de-mel/capa.webp',
      video: '/cases/lua-de-mel/scroll.mp4',
      poster: '/cases/lua-de-mel/poster.webp',
      alt: {
        pt: 'Abertura do capítulo de Madri, com o globo girando até a Espanha ao lado do título',
        en: 'Opening of the Madrid chapter, with the globe turning to Spain beside the title',
      },
    },
    links: [
      { kind: 'site', href: 'https://lua-de-mel-olive.vercel.app' },
      { kind: 'github', href: 'https://github.com/WinistonAlle/lua-de-mel' },
    ],
    problem: {
      pt: [
        'O roteiro existia, mas existia como documento: vinte e tantas páginas que ninguém abre no meio da rua, com o celular na mão e a bateria caindo.',
        'E documento não sabe onde você está. Descobrir o que fazer na quinta à tarde em Kyoto era rolar o arquivo inteiro, e o endereço ainda precisava ser copiado na mão pro mapa.',
      ],
      en: [
        'The itinerary existed, but it existed as a document: twenty odd pages nobody opens mid street, phone in hand and the battery dropping.',
        'And a document does not know where you are. Finding out what to do on Thursday afternoon in Kyoto meant scrolling the whole file, and the address still had to be copied by hand into a map.',
      ],
    },
    solution: {
      pt: [
        'O roteiro virou uma linha do tempo por dia, com tudo aberto na tela. Nada escondido atrás de clique, porque na rua ninguém tem paciência de caçar, e cada lugar citado abre no Google Maps num toque.',
        'Madri e Japão são modelados diferente de propósito. O documento fecha o Japão hora a hora e deixa Madri em aberto, então o site mostra o Japão como agenda e Madri como catálogo de vontades. Forçar os dois no mesmo formato seria inventar um plano que não existe.',
        'Como também é presente, ele tem que emocionar: carta na abertura, globo girando até a próxima cidade, bilhete de embarque que rasga no dedo. A regra foi que nada disso podia atrapalhar quem só quer saber a que horas sai o trem.',
      ],
      en: [
        'The itinerary became a timeline by day, with everything open on screen. Nothing hidden behind a click, because out on the street nobody has the patience to go hunting, and every place named opens in Google Maps in one tap.',
        'Madrid and Japan are modelled differently on purpose. The document pins Japan down hour by hour and leaves Madrid open, so the site shows Japan as a schedule and Madrid as a catalog of wishes. Forcing both into the same format would be inventing a plan that does not exist.',
        'Since it is also a gift, it has to move them: a letter at the opening, a globe turning to the next city, a boarding pass that tears under your finger. The rule was that none of it could get in the way of someone who just wants to know when the train leaves.',
      ],
    },
    gallery: [
      {
        src: '/cases/lua-de-mel/abertura.webp',
        alt: {
          pt: 'Abertura do site, com o contador de dias em cima e a carta amassada como uma bola de papel',
          en: 'Site opening, with the day counter above and the letter crumpled into a ball of paper',
        },
        caption: {
          pt: 'O site abre com uma carta escrita pro casal e o contador de dias em cima dela. A carta não fica no caminho: amassa e joga fora, e a viagem começa. Presente que obriga a ler antes de usar vira obstáculo.',
          en: 'The site opens with a letter written to the couple and the day counter above it. The letter does not get in the way: crumple it, throw it out, and the trip begins. A gift that forces you to read before using it becomes an obstacle.',
        },
      },
      {
        src: '/cases/lua-de-mel/transito.webp',
        alt: {
          pt: 'Dia de voo, com o bilhete de embarque de Brasília para Madri e o roteiro da partida ao lado',
          en: 'Flight day, with the boarding pass from Brasília to Madrid and the departure plan beside it',
        },
        caption: {
          pt: 'Cada voo vira um bilhete de embarque de verdade, com número, horário e escala tirados do roteiro. O canhoto rasga quando se puxa. O dia de avião deixa de ser uma linha de texto e vira a coisa que ele é.',
          en: 'Each flight becomes a real boarding pass, with the number, the time and the stopover taken from the itinerary. The stub tears when you pull it. A flying day stops being a line of text and becomes the thing it actually is.',
        },
      },
      {
        src: '/cases/lua-de-mel/toquio.webp',
        alt: {
          pt: 'Cartão de um dia em Tóquio, dividido em fim de tarde e noite, com um selo de falta reservar e um plano B',
          en: 'Card for a day in Tokyo, split into late afternoon and night, with a still to book tag and a plan B',
        },
        caption: {
          pt: 'Um dia do Japão inteiro na tela, dividido em manhã, tarde e noite, porque às três da tarde o que importa é o que ainda vem. O selo vermelho marca só o que falta reservar, e o plano B já fica escrito embaixo, pronto pro dia em que chover.',
          en: 'A whole Japanese day on screen, split into morning, afternoon and night, because at three in the afternoon what matters is what is still ahead. The red tag marks only what is still to be booked, and plan B is already written underneath, ready for the day it rains.',
        },
      },
      {
        src: '/cases/lua-de-mel/busca.webp',
        alt: {
          pt: 'Busca aberta sobre o site, com as cidades da viagem e a contagem de dias que faltam',
          en: 'Search open over the site, with the cities of the trip and the countdown of days left',
        },
        caption: {
          pt: 'A busca abre em qualquer ponto do site e acha lugar, cidade ou dia pelo nome. Ela só existe porque o site vai ser usado durante a viagem: quando a pergunta é "era hoje o Ghibli?", ninguém quer rolar 24 dias pra descobrir.',
          en: 'Search opens from anywhere on the site and finds a place, a city or a day by name. It only exists because the site will be used during the trip: when the question is "was Ghibli today?", nobody wants to scroll 24 days to find out.',
        },
      },
    ],
  },
  {
    n: '14',
    slug: 'kings-table',
    name: "King’s Table",
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'App de poker para home game: o relógio, quem pagou, a premiação e o ranking da temporada num lugar só.',
      en: 'A poker app for home games: the clock, who has paid, the payouts and the season ranking in one place.',
    },
    stat: {
      pt: [
        'Landing no ar com lista de espera; o app fica atrás do login',
        '8 áreas e 106 funcionalidades descritas na landing',
        '22 suítes de teste no app, do relógio à sincronia offline',
        '10 tabelas com RLS: cada conta só enxerga as próprias noites',
      ],
      en: [
        'Landing page live with a waiting list; the app sits behind the login',
        '8 areas and 106 features described on the landing page',
        '22 test suites in the app, from the clock to offline sync',
        '10 tables with RLS: each account only ever sees its own nights',
      ],
    },
    tags: ['Next.js', 'Expo', 'TypeScript', 'Supabase'],
    media: {
      frame: 'desktop',
      src: '/cases/kings-table/capa.webp',
      video: '/cases/kings-table/scroll.mp4',
      poster: '/cases/kings-table/poster.webp',
      alt: {
        pt: "Topo da landing do King’s Table, com uma maleta de fichas de poker aberta ao fundo",
        en: "Top of the King’s Table landing page, with an open poker chip case behind it",
      },
    },
    links: [
      { kind: 'site', href: 'https://kings-table-poker.vercel.app' },
      {
        kind: 'github',
        href: 'https://github.com/WinistonAlle/kings-table-app',
      },
    ],
    problem: {
      pt: [
        'Home game de amigos roda em planilha e memória. Alguém cronometra o blind no celular, alguém anota num papel quem já pagou, e no fim da noite a premiação sai na conta de cabeça com a mesa inteira esperando.',
        'O que se perde não é a conta de uma noite: é a temporada. Quem ganhou mais vezes no ano, quem está devendo desde abril, qual estrutura de blinds fez a noite acabar na hora certa. Nada disso sobrevive até o próximo encontro.',
      ],
      en: [
        'A home game among friends runs on a spreadsheet and memory. Someone times the blinds on their phone, someone else notes on paper who has already paid, and at the end of the night the payouts are worked out in someone’s head with the whole table waiting.',
        'What gets lost is not one night’s arithmetic: it is the season. Who won most this year, who has owed since April, which blind structure made the night end on time. None of it survives to the next gathering.',
      ],
    },
    solution: {
      pt: [
        'O produto tem duas metades. A landing apresenta e reserva vaga na lista de espera; o app é onde a noite acontece, com relógio de blinds, entradas e rebuys, acerto de contas, premiação calculada na hora e o ranking da liga fechando sozinho a cada noite encerrada.',
        'O relógio foi a parte teimosa. Ele precisa continuar certo com a tela bloqueada e o app em segundo plano, que é justamente onde esse tipo de app falha no meio da mesa. São 22 suítes de teste segurando o que não pode quebrar, e boa parte delas cobre sincronia offline: fila de operações, conflito entre dois aparelhos e recuperação depois que a internet cai.',
        'Landing e app moram no mesmo endereço, e isso foi decisão, não acaso. A sessão vive num cookie, e cookie não atravessa dois subdomínios de vercel.app. Servir o app dentro da própria landing, em /app, foi o que fez o login funcionar de ponta a ponta sem depender de comprar domínio.',
      ],
      en: [
        'The product has two halves. The landing page pitches it and holds a spot on the waiting list; the app is where the night happens, with the blind clock, buy-ins and rebuys, settling up, payouts worked out on the spot, and the league ranking closing itself every time a night ends.',
        'The clock was the stubborn part. It has to stay right with the screen locked and the app in the background, which is exactly where this kind of app fails mid-table. 22 test suites hold up what cannot break, and a good share of them cover offline sync: the queue of operations, a conflict between two devices, and recovery after the connection drops.',
        'The landing page and the app live at the same address, and that was a decision, not an accident. The session lives in a cookie, and a cookie does not cross two vercel.app subdomains. Serving the app inside the landing page itself, at /app, is what made the login work end to end without having to buy a domain.',
      ],
    },
    gallery: [
      {
        src: '/cases/kings-table/manifesto.webp',
        alt: {
          pt: 'Manifesto do produto ao lado da ficha de poker em 3D',
          en: 'Product manifesto beside the 3D poker chip',
        },
        caption: {
          pt: 'A promessa dita em uma frase só, ao lado da ficha em 3D que gira conforme a página rola. Relógio que não atrasa, controle de quem pagou, premiação calculada na hora e ranking saindo sozinho: são as quatro dores da noite, na ordem em que aparecem.',
          en: 'The promise said in a single sentence, beside the 3D chip that turns as the page scrolls. A clock that does not fall behind, a record of who paid, payouts worked out on the spot and a ranking that writes itself: the four pains of the night, in the order they turn up.',
        },
      },
      {
        src: '/cases/kings-table/areas.webp',
        alt: {
          pt: 'Navegador de funcionalidades, com as oito áreas do produto na lateral',
          en: 'Feature explorer, with the product’s eight areas down the side',
        },
        caption: {
          pt: 'São 106 funcionalidades divididas em oito áreas, e listar tudo de uma vez viraria parede de texto. Aqui a lista fica na lateral e só uma área abre por vez, com um exemplo de mesa montada em cima para a pessoa ver do que se trata antes de ler os doze itens.',
          en: 'There are 106 features split across eight areas, and listing them all at once would become a wall of text. Here the list stays on the side and only one area opens at a time, with a worked example of a table above it so people see what it is about before reading the twelve items.',
        },
      },
      {
        src: '/cases/kings-table/chip.webp',
        alt: {
          pt: 'Ficha de poker em 3D ao lado da lista de áreas em perspectiva',
          en: '3D poker chip beside the list of areas in perspective',
        },
        caption: {
          pt: 'A mesma ficha volta como âncora da navegação: as áreas passam inclinadas ao lado dela e só a que está em foco fica legível. É a mesma ideia do carrossel que uso nos sites de fachada, aplicada a um índice, para o olho saber onde está sem barra de progresso.',
          en: 'The same chip comes back as the anchor of the navigation: the areas slide past it at an angle and only the one in focus stays readable. It is the same idea as the carousel I use on the façade sites, applied to an index, so the eye knows where it is without a progress bar.',
        },
      },
      {
        src: '/cases/kings-table/noites.webp',
        alt: {
          pt: 'Mosaico de fotos de noites de poker entre amigos',
          en: 'Mosaic of photos of poker nights among friends',
        },
        caption: {
          pt: 'O mosaico existe para dizer de quem é o produto. Não é sala de cassino nem torneio profissional: é a turma de sempre, na mesa da sala, e a foto faz esse recorte mais rápido do que qualquer parágrafo faria.',
          en: 'The mosaic is there to say who the product belongs to. It is not a casino floor or a professional tournament: it is the usual crowd, at the table in the living room, and the photo makes that point faster than any paragraph would.',
        },
      },
      {
        src: '/cases/kings-table/mesa.webp',
        alt: {
          pt: 'Chamada final sobre uma mesa de poker vista de cima',
          en: 'Closing call to action over a poker table seen from above',
        },
        caption: {
          pt: 'A última tela é a mesa vista de cima, com o convite no feltro. Como o produto ainda não abriu, ela não tenta vender: reserva vaga na lista de espera, que é a única coisa honesta a pedir antes do lançamento.',
          en: 'The last screen is the table seen from above, with the invitation on the felt. Since the product has not opened yet, it does not try to sell: it holds a spot on the waiting list, which is the only honest thing to ask for before launch.',
        },
      },
    ],
  },
  {
    n: '15',
    slug: 'coro-hub',
    name: 'Coro Hub',
    status: 'live',
    context: 'Empresa própria',
    groups: ['sites'],
    line: {
      pt: 'Site institucional da Coro Hub, a empresa de IA aplicada que abri com três sócios: traz cliente e faz a operação dar conta dele.',
      en: 'Corporate site for Coro Hub, the applied AI company I started with three partners: it brings in customers and makes the operation keep up with them.',
    },
    stat: {
      pt: [
        'No ar na Vercel; cada push na main publica sozinho',
        'Sete componentes do React Bits portados sem React para o navegador',
        'Fundo em WebGL puro que troca de paleta na borda de cada seção clara',
        'Nenhum case, logo ou número inventado: a empresa ainda não tem clientes no site',
      ],
      en: [
        'Live on Vercel; every push to main publishes itself',
        'Seven React Bits components ported with no React sent to the browser',
        'Plain WebGL background that swaps palette at the edge of each light section',
        'No made up case, logo or number: the company has no clients on the site yet',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'WebGL'],
    media: {
      frame: 'desktop',
      src: '/cases/coro-hub/capa.webp',
      video: '/cases/coro-hub/scroll.mp4',
      poster: '/cases/coro-hub/poster.webp',
      alt: {
        pt: 'Hero da Coro Hub, com o título Automatize o que importa e uma conversa de WhatsApp com o agente de IA ao lado',
        en: 'Coro Hub hero, with the headline Automate what matters and a WhatsApp chat with the AI agent beside it',
      },
    },
    links: [{ kind: 'site', href: 'https://coro-hub.vercel.app' }],
    problem: {
      pt: [
        'A Coro Hub nasceu com quatro sócios e nenhum cliente. O site precisava explicar uma oferta que junta duas coisas que o mercado vende separado: trazer cliente com anúncio e site, e fazer a operação dar conta dele com IA e automação.',
        'E precisava fazer isso sem o atalho de sempre. Sem cases, sem depoimentos e sem logos de clientes, qualquer número inventado viraria mentira na primeira conversa.',
      ],
      en: [
        'Coro Hub was born with four partners and no clients. The site had to explain an offer that puts together two things the market sells separately: bringing in customers with ads and a website, and making the operation keep up with them through AI and automation.',
        'And it had to do that without the usual shortcut. With no cases, no testimonials and no client logos, any made up number would turn into a lie on the first call.',
      ],
    },
    solution: {
      pt: [
        'O hero mostra o produto em vez de descrever: uma conversa de WhatsApp em que o agente de IA atende, qualifica e marca horário, e que termina com o que a automação fez por trás, como salvar o lead no CRM. É o serviço de entrada da empresa acontecendo na frente da pessoa.',
        'A página segue o modelo de negócio: os quatro braços agrupados em Aquisição e Operação, o caminho do primeiro clique até a automação e o Método CORO (Conectar, Organizar, Resolver, Otimizar). Onde entraria prova social entram exemplos de antes e depois, avisando que são exemplos e não histórias de clientes.',
        'Os efeitos vieram do React Bits, mas nenhum React vai para o navegador: cada componente foi portado para TypeScript puro dentro do Astro. O fundo em dither é WebGL escrito à mão e troca de paleta exatamente na borda das seções claras. A pilha de cartões usa position: sticky, porque a versão original movia os cartões por script e travava na rolagem.',
      ],
      en: [
        'The hero shows the product instead of describing it: a WhatsApp chat where the AI agent answers, qualifies and books a time, ending with what the automation did behind the scenes, like saving the lead to the CRM. It is the company’s entry service happening in front of the visitor.',
        'The page follows the business model: the four arms grouped into Acquisition and Operations, the path from the first click to the automation, and the CORO Method (Connect, Organize, Resolve, Optimize). Where social proof would go, there are before and after examples, saying plainly that they are examples and not client stories.',
        'The effects came from React Bits, but no React reaches the browser: every component was ported to plain TypeScript inside Astro. The dither background is hand written WebGL and swaps palette exactly at the edge of the light sections. The card stack uses position: sticky, because the original version moved the cards by script and stuttered on scroll.',
      ],
    },
    gallery: [
      {
        src: '/cases/coro-hub/servicos.webp',
        alt: {
          pt: 'Serviços em dois blocos, Aquisição e Operação, com o caminho do cliente em cinco passos embaixo',
          en: 'Services in two blocks, Acquisition and Operations, with the customer path in five steps below',
        },
        caption: {
          pt: 'A frase de posicionamento abre os serviços, e os quatro braços ficam em dois blocos: Aquisição traz o cliente, Operação dá conta dele. Embaixo, o caminho em cinco passos amarra os dois, do anúncio até o CRM.',
          en: 'The positioning line opens the services, and the four arms sit in two blocks: Acquisition brings the customer in, Operations keeps up with them. Below, the five step path ties both together, from the ad to the CRM.',
        },
      },
      {
        src: '/cases/coro-hub/metodo.webp',
        alt: {
          pt: 'Método CORO, com as letras C, O, R e O grandes sobre as quatro etapas',
          en: 'CORO Method, with the large letters C, O, R and O above the four steps',
        },
        caption: {
          pt: 'O nome da empresa vira o método. Um coro é várias vozes soando como uma só, e as quatro letras grandes são as etapas: Conectar, Organizar, Resolver e Otimizar.',
          en: 'The company name becomes the method. A choir is many voices sounding as one, and the four large letters are the steps: Connect, Organize, Resolve and Optimize.',
        },
      },
      {
        src: '/cases/coro-hub/exemplos.webp',
        alt: {
          pt: 'Cartão de exemplo em tela cheia, com o Antes apagado à esquerda e o Depois em letra grande à direita',
          en: 'Full screen example card, with the Before faded on the left and the After in large type on the right',
        },
        caption: {
          pt: 'Seis situações de antes e depois, um cartão por vez conforme a rolagem. O Antes fica apagado e o Depois em letra grande, porque é ele que a pessoa precisa lembrar.',
          en: 'Six before and after situations, one card at a time as you scroll. The Before stays faded and the After in large type, because that is the part people need to remember.',
        },
      },
      {
        src: '/cases/coro-hub/chamada.webp',
        alt: {
          pt: 'Chamada final com o símbolo da Coro Hub e a pergunta sobre qual processo tirar das costas da equipe',
          en: 'Closing call to action with the Coro Hub symbol and the question about which process to take off the team',
        },
        caption: {
          pt: 'A chamada final faz a pergunta que a conversa de 30 minutos vai responder. Não tem formulário: o botão abre o WhatsApp com a mensagem já escrita, uma diferente para cada seção do site.',
          en: 'The closing call asks the question the 30 minute call will answer. There is no form: the button opens WhatsApp with the message already written, a different one for each section of the site.',
        },
      },
    ],
  },
  {
    n: '16',
    slug: 'estudai',
    name: 'Estud.AI',
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'App de estudos que transforma PDF em flashcards com IA e avisa a hora certa de revisar cada um, antes de esquecer.',
      en: 'A study app that turns a PDF into flashcards with AI and tells you the right moment to review each one, before you forget it.',
    },
    stat: {
      pt: [
        'No ar com teste grátis de 7 dias; o pagamento ainda não abriu',
        'Revisões agendadas com FSRS, o mesmo algoritmo que o Anki passou a oferecer',
        'Plano, XP, sequência e cota de IA validados no banco, com 63 verificações automáticas',
        'PDF e deck do Anki são lidos no navegador: o arquivo não sai do computador',
      ],
      en: [
        'Live with a 7 day free trial; payments have not opened yet',
        'Reviews scheduled with FSRS, the same algorithm Anki started offering',
        'Plan, XP, streak and AI quota enforced in the database, with 63 automated checks',
        'PDFs and Anki decks are read in the browser: the file never leaves the computer',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Groq'],
    media: {
      frame: 'desktop',
      src: '/cases/estudai/capa.webp',
      video: '/cases/estudai/scroll.mp4',
      poster: '/cases/estudai/poster.webp',
      alt: {
        pt: 'Hero do Estud.AI, com o título Pare de reler, comece a lembrar sobre um fundo violeta em lâminas',
        en: 'Estud.AI hero, with the headline Stop rereading, start remembering over a slatted violet background',
      },
    },
    links: [{ kind: 'site', href: 'https://estudai-alpha.vercel.app' }],
    problem: {
      pt: [
        'Quem estuda pra prova costuma estudar do jeito que menos funciona: reler o resumo e grifar de novo. Dá a sensação de que o conteúdo ficou, mas a curva do esquecimento continua lá, e na semana da prova metade já sumiu.',
        'Repetição espaçada resolve isso, e o Anki prova há anos. Só que ele pede disciplina pra montar card por card e tem cara de planilha. O Estud.AI nasceu pra tirar essas duas barreiras: a IA monta os cards a partir do material, e o app diz o que revisar em cada dia.',
      ],
      en: [
        'People studying for an exam tend to study the way that works least: rereading the summary and highlighting it again. It feels like the content stuck, but the forgetting curve is still there, and by exam week half of it is gone.',
        'Spaced repetition fixes that, and Anki has proven it for years. But it asks for the discipline to build card after card and looks like a spreadsheet. Estud.AI was born to remove those two barriers: the AI builds the cards from the material, and the app says what to review each day.',
      ],
    },
    solution: {
      pt: [
        'O fluxo é curto: a pessoa sobe um PDF ou cola um texto, revisa os cards que a IA sugeriu e salva. Dali em diante o FSRS calcula quando cada card volta, e os botões de avaliação já mostram o próximo intervalo, de Errei em 1 minuto a Fácil em 4 dias. O PDF é lido no próprio navegador; só o texto segue pra IA.',
        'O que não pode ser burlado mora no banco. XP, nível, sequência de dias, teto diário de pontos, cota de cards por IA e o modo somente leitura de quem não assinou são triggers e políticas de RLS no Postgres, não condicionais na tela. Antes de irem pro ar, essas regras passaram por 63 verificações num Supabase rodando na minha máquina.',
        'A landing conta o jeito antigo de estudar antes de mostrar o produto, e abre com o logo se montando peça por peça, feito só com a Web Animations API do navegador. O que ainda não existe, como o tutor que responde com base nos seus arquivos, aparece marcado como em breve.',
      ],
      en: [
        'The flow is short: you upload a PDF or paste some text, review the cards the AI suggested and save them. From then on FSRS works out when each card comes back, and the rating buttons already show the next interval, from Again in 1 minute to Easy in 4 days. The PDF is read in the browser itself; only the text goes on to the AI.',
        'Whatever cannot be gamed lives in the database. XP, level, the daily streak, the daily points cap, the AI card quota and read only mode for people who have not subscribed are triggers and RLS policies in Postgres, not conditionals on the screen. Before going live, those rules went through 63 checks against a Supabase instance running on my machine.',
        'The landing page tells the old way of studying before it shows the product, and it opens with the logo assembling itself piece by piece, built only with the browser’s Web Animations API. What does not exist yet, like the tutor that answers from your own files, is marked as coming soon.',
      ],
    },
    gallery: [
      {
        src: '/cases/estudai/livro.webp',
        alt: {
          pt: 'Livro aberto com o resumo grifado de amarelo, um plano de estudo riscado e a curva do esquecimento',
          en: 'Open book with the summary highlighted in yellow, a crossed out study plan and the forgetting curve',
        },
        caption: {
          pt: 'O jeito antigo, desenhado como um caderno aberto: o plano riscado item por item, o resumo grifado e a curva do esquecimento com o rabisco “e no dia da prova…?”. Um livro 3D se abre conforme a página rola, e só depois disso o produto aparece.',
          en: 'The old way, drawn as an open notebook: the plan crossed off item by item, the highlighted summary and the forgetting curve with the scribble “and on exam day…?”. A 3D book opens as the page scrolls, and only after that does the product show up.',
        },
      },
      {
        src: '/cases/estudai/recursos.webp',
        alt: {
          pt: 'Grade de recursos com o texto de um PDF virando cards, uma revisão em andamento, um pomodoro e o chat do tutor',
          en: 'Feature grid with the text of a PDF turning into cards, a review in progress, a pomodoro timer and the tutor chat',
        },
        caption: {
          pt: 'Os recursos aparecem funcionando em vez de listados: o texto do PDF ganha grifos e vira cards, a revisão mostra o intervalo de cada botão e o pomodoro corre acelerado. O tutor está marcado como em breve, porque ainda não existe no app.',
          en: 'The features are shown working instead of listed: the PDF text gets highlighted and turns into cards, the review shows each button’s interval and the pomodoro runs fast forward. The tutor is marked as coming soon, because it does not exist in the app yet.',
        },
      },
      {
        src: '/cases/estudai/publico.webp',
        alt: {
          pt: 'Aba Concurseiros, com a cobertura do edital por disciplina e um card de lei seca com lacuna',
          en: 'Civil service exam tab, with syllabus coverage by subject and a fill in the blank law card',
        },
        caption: {
          pt: 'Cada público tem a sua tela. O concurseiro vê o edital por disciplina e a lei seca em cards de lacuna; vestibulandos, medicina e idiomas ganham exemplos próprios. É a mesma ferramenta contada na língua de quem vai usar.',
          en: 'Each audience gets its own screen. Civil service candidates see the syllabus by subject and the letter of the law as fill in the blank cards; university entrance, medicine and languages get their own examples. It is the same tool, told in the language of whoever is going to use it.',
        },
      },
      {
        src: '/cases/estudai/planos.webp',
        alt: {
          pt: 'Planos Plus e Pro, com a linha do tempo do teste grátis e uma régua de quantos PDFs a pessoa quer transformar por mês',
          en: 'Plus and Pro plans, with the free trial timeline and a slider for how many PDFs you want to turn into cards each month',
        },
        caption: {
          pt: 'O preço responde à pergunta que importa, quantos PDFs você quer transformar por mês, e recomenda o plano a partir dela. O teste de 7 dias aparece como uma linha do tempo do que acontece em cada dia, porque a repetição espaçada se prova dentro do próprio teste.',
          en: 'The pricing answers the question that matters, how many PDFs you want to turn into cards each month, and recommends the plan from it. The 7 day trial shows up as a timeline of what happens on each day, because spaced repetition proves itself within the trial.',
        },
      },
      {
        src: '/cases/estudai/chamada.webp',
        alt: {
          pt: 'Chamada final com a frase Pare de reler, comece a lembrar e um card perguntando qual organela produz ATP',
          en: 'Closing call to action with the line Stop rereading, start remembering and a card asking which organelle produces ATP',
        },
        caption: {
          pt: 'A chamada final repete a promessa com um card de verdade na mão: qual organela produz ATP? Sem formulário no meio do caminho, o botão leva direto ao cadastro do teste grátis.',
          en: 'The closing call repeats the promise with a real card in hand: which organelle produces ATP? With no form in the way, the button goes straight to the free trial sign up.',
        },
      },
      {
        src: '/cases/estudai/login.webp',
        alt: {
          pt: 'Tela de entrar desenhada como um caderno aberto, com boas vindas na página da esquerda e o formulário na da direita',
          en: 'Sign in screen drawn as an open notebook, with a welcome on the left page and the form on the right',
        },
        caption: {
          pt: 'Entrar e criar conta acontecem dentro de um caderno aberto: a página da esquerda fala com quem volta, a da direita tem o formulário. É a mesma metáfora do livro da landing, levada até a porta do app.',
          en: 'Signing in and creating an account happen inside an open notebook: the left page speaks to whoever is coming back, the right one holds the form. It is the same book metaphor as the landing page, carried all the way to the app’s front door.',
        },
      },
    ],
  },
  {
    n: '17',
    slug: 'chega-ai',
    name: 'Chega Aí',
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros', 'sites'],
    line: {
      pt: 'Convite digital de festa com a voz de quem faz a festa: o convidado ouve, confirma presença e entra na portaria com um QR.',
      en: 'A digital party invitation in the voice of whoever is throwing it: guests listen, RSVP and get through the door with a QR code.',
    },
    stat: {
      pt: [
        'Em desenvolvimento: roda completo na minha máquina, ainda sem data pra ir ao ar',
        'Editor em 7 etapas com prévia ao vivo, gravação de áudio no navegador e confirmações em tempo real',
        'Pagamento via Mercado Pago, hoje em modo simulado; falta só rodar no sandbox',
        '67 testes de unidade e de RLS e 24 de ponta a ponta, no computador e no celular',
      ],
      en: [
        'In development: it runs end to end on my machine, with no launch date yet',
        'A 7 step editor with live preview, in-browser audio recording and real-time RSVPs',
        'Payments through Mercado Pago, in simulated mode for now; only the sandbox run is left',
        '67 unit and RLS tests and 24 end to end tests, on desktop and mobile',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Mercado Pago'],
    media: {
      frame: 'desktop',
      src: '/cases/chega-ai/capa.webp',
      video: '/cases/chega-ai/scroll.mp4',
      poster: '/cases/chega-ai/poster.webp',
      alt: {
        pt: 'Hero do Chega Aí, com o título O convite que fala e um celular mostrando um convite de casamento com áudio',
        en: 'Chega Aí hero, with the headline The invitation that talks and a phone showing a wedding invitation with audio',
      },
    },
    problem: {
      pt: [
        'Convite de festa hoje é uma arte no WhatsApp: bonita, mas muda. Ninguém confirma presença direito, o anfitrião passa a semana cobrando resposta no privado, e na porta do buffet a lista é um papel que alguém risca à mão.',
        'O Chega Aí começa por onde o convite de papel nunca chegou: a voz. Quem faz a festa grava os recados, o convidado ouve, e a partir daí o convite resolve o resto da festa, da confirmação à portaria.',
      ],
      en: [
        'Party invitations today are a graphic sent on WhatsApp: pretty, but silent. Nobody RSVPs properly, the host spends the week chasing answers in private messages, and at the venue door the list is a sheet of paper someone crosses off by hand.',
        'Chega Aí starts where the paper invitation never went: the voice. The host records the messages, the guest listens, and from there the invitation takes care of the rest of the party, from the RSVP to the door.',
      ],
    },
    solution: {
      pt: [
        'O anfitrião monta o convite em 7 etapas com a prévia ao lado, grava cada áudio pelo celular (até um minuto) e pode mandar um link pra avó gravar também, sem cadastro. O convidado abre o link, ouve, responde às perguntas e confirma com acompanhantes; o painel do anfitrião atualiza na hora, sem recarregar.',
        'Depois da confirmação, o convite vira a festa: QR de entrada com check-in por câmera ou PIN da equipe, mural de recados com moderação, lista de presentes com cotas por Pix e cartão, e artes prontas pra imprimir. Buffets assinam um plano próprio e publicam os convites dos clientes com a marca deles, no próprio endereço.',
        'Todas as tabelas têm RLS testado, os formulários públicos têm limite de tentativas e o IP é guardado só como hash. Ainda está em desenvolvimento: o pagamento roda em modo simulado até eu ter as credenciais de teste do Mercado Pago, e falta testar a gravação no Safari do iPhone.',
      ],
      en: [
        'The host builds the invitation in 7 steps with the preview alongside, records each audio clip on the phone (up to a minute) and can send grandma a link to record one too, no sign up needed. The guest opens the link, listens, answers the questions and RSVPs with their plus ones; the host dashboard updates instantly, without reloading.',
        'After the RSVP, the invitation becomes the party: an entry QR checked in by camera or by the staff PIN, a moderated guestbook, a gift list with Pix and card contributions, and print-ready artwork. Party venues have their own plan and publish their clients’ invitations under their own brand, on their own address.',
        'Every table has tested RLS, public forms are rate limited and IP addresses are stored only as a hash. It is still in development: payments run in simulated mode until I have Mercado Pago test credentials, and recording still needs testing in Safari on the iPhone.',
      ],
    },
    gallery: [
      {
        src: '/cases/chega-ai/como-funciona.webp',
        alt: {
          pt: 'Três cartões: escolher a festa e o tema, gravar as respostas e mandar o link',
          en: 'Three cards: pick the party and theme, record the answers and send the link',
        },
        caption: {
          pt: 'Os três passos, cada um mostrando o que acontece de verdade: os temas lado a lado, o microfone gravando e a conversa no WhatsApp com o link do convite.',
          en: 'The three steps, each showing what actually happens: the themes side by side, the microphone recording and the WhatsApp chat with the invitation link.',
        },
      },
      {
        src: '/cases/chega-ai/recursos.webp',
        alt: {
          pt: 'Seção escura com os recursos: confirmação de presença, presentes, mural, check-in e artes',
          en: 'Dark section with the features: RSVP, gifts, guestbook, check-in and artwork',
        },
        caption: {
          pt: 'Do “vou sim” ao “pode entrar”: a confirmação com os números de convidados, a lista de presentes com a cota enchendo, o mural, o check-in na porta e as artes pra imprimir.',
          en: 'From “I’ll be there” to “come on in”: the RSVP with guest counts, the gift list with a contribution filling up, the guestbook, the door check-in and the print-ready artwork.',
        },
      },
      {
        src: '/cases/chega-ai/precos.webp',
        alt: {
          pt: 'Planos grátis e completo, com abas para festa infantil, aniversário e casamento',
          en: 'Free and full plans, with tabs for kids party, birthday and wedding',
        },
        caption: {
          pt: 'Paga uma vez, sem mensalidade. O grátis fica 24 horas no ar e, quando a pessoa libera o completo, o link continua o mesmo. Os preços saem de um único arquivo de configuração.',
          en: 'Pay once, no subscription. The free plan stays live for 24 hours, and when the host unlocks the full one, the link stays the same. Prices come from a single configuration file.',
        },
      },
      {
        src: '/cases/chega-ai/buffets.webp',
        alt: {
          pt: 'Seção laranja para buffets, com um convite no endereço próprio do buffet',
          en: 'Orange section for party venues, with an invitation on the venue’s own address',
        },
        caption: {
          pt: 'Para buffets e cerimoniais: o convite sai com a marca do buffet, no endereço dele, com mensalidade fixa e uma taxa por convite publicado.',
          en: 'For party venues and planners: the invitation carries the venue’s brand, on its own address, with a flat monthly fee and a charge per published invitation.',
        },
      },
      {
        src: '/cases/chega-ai/perguntas.webp',
        alt: {
          pt: 'Perguntas frequentes à direita, com o título Ficou alguma dúvida? à esquerda',
          en: 'Frequently asked questions on the right, with the headline Any questions? on the left',
        },
        caption: {
          pt: 'As dúvidas que mais aparecem, respondidas antes de alguém perguntar: o convidado não baixa aplicativo nem cria conta, e o convite não aparece no Google.',
          en: 'The questions that come up most, answered before anyone asks: guests do not download an app or create an account, and the invitation does not show up on Google.',
        },
      },
      {
        src: '/cases/chega-ai/chamada.webp',
        alt: {
          pt: 'Chamada final com o título Bora fazer o convite que todo mundo vai querer ouvir',
          en: 'Closing call to action with the headline Let’s make the invitation everyone will want to hear',
        },
        caption: {
          pt: 'A chamada final, com os balões da marca. A logo é um par de balões que também são aspas: a festa e a fala no mesmo desenho.',
          en: 'The closing call to action, with the brand’s balloons. The logo is a pair of balloons that are also quotation marks: the party and the voice in one drawing.',
        },
      },
    ],
  },
  {
    n: '18',
    slug: 'onboarding-clientes',
    name: 'Onboarding de clientes',
    status: 'live',
    context: 'Produto próprio',
    groups: ['outros'],
    line: {
      pt: 'O formulário que eu mando para quem contrata um site: o cliente responde e envia fotos por um link, no ritmo dele, e eu acompanho todo mundo num quadro.',
      en: 'The form I send to whoever hires me for a website: the client answers and uploads photos through a link, at their own pace, and I follow everyone on a board.',
    },
    stat: {
      pt: [
        'No ar desde outubro de 2026, substituindo um Word e três pastas do Drive',
        '11 etapas, cada campo salvo sozinho; o link não expira e reabre na etapa onde a pessoa parou',
        'Sem login para o cliente: um link único por projeto, com upload direto para o Storage',
        'Banco fechado por RLS sem nenhuma política pública; todo acesso passa pelo servidor',
      ],
      en: [
        'Live since October 2026, replacing a Word file and three Drive folders',
        '11 steps, every field saved on its own; the link never expires and reopens on the step where the person stopped',
        'No login for the client: one unique link per project, uploading straight to Storage',
        'Database locked by RLS with no public policy at all; every access goes through the server',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    media: {
      frame: 'desktop',
      src: '/cases/onboarding-clientes/capa.webp',
      video: '/cases/onboarding-clientes/scroll.mp4',
      poster: '/cases/onboarding-clientes/poster.webp',
      alt: {
        pt: 'Quadro com quatro colunas, de Link enviado a Projeto iniciado, e um cartão por cliente com progresso e selos',
        en: 'Board with four columns, from Link sent to Project started, and one card per client with progress and badges',
      },
    },
    problem: {
      pt: [
        'Todo site que eu faço começa com as mesmas perguntas: o que a pessoa vende, para quem, por quanto, o que prova que funciona. Eu mandava um Word para preencher e três pastas do Drive para a pessoa subir logo, fotos e prints.',
        'O Word voltava pela metade, as fotos chegavam soltas pelo WhatsApp dias depois, e eu não tinha onde ver, de uma vez, quem já tinha respondido e o que ainda faltava de cada um.',
      ],
      en: [
        'Every website I build starts with the same questions: what the person sells, to whom, for how much, what proves it works. I used to send a Word file to fill in and three Drive folders for the logo, photos and screenshots.',
        'The Word file came back half done, the photos arrived loose over WhatsApp days later, and I had nowhere to see, at a glance, who had already answered and what was still missing from each one.',
      ],
    },
    solution: {
      pt: [
        'Eu crio o cliente, copio o link e mando. Ele abre no celular, sem cadastro, e responde em 11 etapas. Cada campo é salvo sozinho enquanto a pessoa digita; se fechar a aba, o link reabre na etapa onde parou, com tudo carregado. Quem ainda não tem as fotos finaliza o texto e volta dias depois no mesmo link, sem preencher nada de novo.',
        'Do meu lado é um quadro: Link enviado, Em preenchimento, Respondido e Projeto iniciado. O cartão anda sozinho quando o cliente começa e quando finaliza, e mostra o que falta: texto, fotos, identidade visual. Na página do cliente ficam as respostas na ordem do formulário, os arquivos por categoria com download em zip e um botão que copia tudo em Markdown, pronto para virar a copy do site.',
        'As perguntas moram em um único arquivo de configuração: mudar o questionário não mexe em nenhuma tela. O cliente nunca fala com o banco. Toda leitura e gravação passa pelo servidor, que confere o link, e os arquivos sobem por endereço assinado depois de checar tipo e tamanho.',
      ],
      en: [
        'I create the client, copy the link and send it. They open it on the phone, with no sign up, and answer in 11 steps. Every field is saved on its own as the person types; if they close the tab, the link reopens on the step where they stopped, with everything loaded. Whoever does not have the photos yet finishes the text and comes back days later on the same link, without filling anything in again.',
        'On my side it is a board: Link sent, Filling in, Answered and Project started. The card moves by itself when the client starts and when they finish, and shows what is missing: text, photos, visual identity. The client page holds the answers in the order of the form, the files by category with a zip download and a button that copies everything as Markdown, ready to become the site copy.',
        'The questions live in a single configuration file: changing the questionnaire touches no screen. The client never talks to the database. Every read and write goes through the server, which checks the link, and files go up through a signed address after type and size are checked.',
      ],
    },
    gallery: [
      {
        src: '/cases/onboarding-clientes/formulario.webp',
        alt: {
          pt: 'Primeira etapa do formulário, Serviço, com a lista das 11 etapas à esquerda e as respostas preenchidas',
          en: 'First step of the form, Service, with the list of 11 steps on the left and the answers filled in',
        },
        caption: {
          pt: 'O formulário que o cliente vê. A barra do topo e a lista ao lado mostram o que já foi respondido, e o aviso no canto diz quando salvou. Os clientes das telas são fictícios.',
          en: 'The form the client sees. The top bar and the side list show what has been answered, and the note in the corner says when it saved. The clients on these screens are fictional.',
        },
      },
      {
        src: '/cases/onboarding-clientes/identidade.webp',
        alt: {
          pt: 'Etapa de identidade visual com a opção Tenho parcialmente marcada e um aviso logo abaixo',
          en: 'Visual identity step with the option I have part of it selected and a note right below',
        },
        caption: {
          pt: 'Quem não tem logo ou cores definidas é avisado na hora de que isso se resolve, e o cartão dele ganha um selo no meu quadro. Eu fico sabendo antes de abrir o projeto.',
          en: 'Whoever has no logo or defined colors is told right away that it can be sorted out, and their card gets a badge on my board. I know before I open the project.',
        },
      },
      {
        src: '/cases/onboarding-clientes/fotos.webp',
        alt: {
          pt: 'Última etapa, Fotos, com a área de envio e as miniaturas das fotos já enviadas',
          en: 'Last step, Photos, with the upload area and thumbnails of the photos already sent',
        },
        caption: {
          pt: 'As fotos sobem direto para o Storage, com barra de progresso por arquivo. No celular a mesma área abre a câmera ou a galeria.',
          en: 'Photos go straight to Storage, with a progress bar per file. On the phone the same area opens the camera or the gallery.',
        },
      },
      {
        src: '/cases/onboarding-clientes/sucesso.webp',
        alt: {
          pt: 'Tela final com o título Tudo certo e o botão Avisar o Winiston no WhatsApp',
          en: 'Final screen with the headline All set and the button Let Winiston know on WhatsApp',
        },
        caption: {
          pt: 'Ao finalizar, um botão abre a conversa no WhatsApp com a mensagem pronta. Se as fotos ficaram para depois, a mensagem já diz isso.',
          en: 'On finishing, a button opens the WhatsApp chat with the message ready. If the photos were left for later, the message already says so.',
        },
      },
      {
        src: '/cases/onboarding-clientes/detalhe.webp',
        alt: {
          pt: 'Página de um cliente no painel, com as respostas por seção, anotações internas e as ações do link',
          en: 'A client page in the dashboard, with answers by section, internal notes and the link actions',
        },
        caption: {
          pt: 'A página de cada cliente: respostas na ordem do formulário, anotações que só eu vejo e o botão que copia tudo em Markdown.',
          en: 'Each client page: answers in the order of the form, notes only I can see and the button that copies everything as Markdown.',
        },
      },
      {
        src: '/cases/onboarding-clientes/arquivos.webp',
        alt: {
          pt: 'Arquivos do cliente agrupados em Fotos e Identidade visual, com miniaturas e botão de baixar tudo',
          en: 'Client files grouped into Photos and Visual identity, with thumbnails and a download all button',
        },
        caption: {
          pt: 'Os arquivos chegam separados por categoria, no lugar das três pastas do Drive. Cada um baixa sozinho ou a categoria inteira vem em um zip.',
          en: 'Files arrive split by category, in place of the three Drive folders. Each one downloads on its own, or the whole category comes as a zip.',
        },
      },
    ],
  },
  {
    n: '19',
    slug: 'dr-alipio',
    name: 'Dr. Alípio Vigolvino',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de um médico de saúde mental do adulto: para quem continua dando conta de tudo por fora, mas percebe que não está bem, e precisa de um caminho curto até a consulta.',
      en: 'Website for a physician in adult mental health: for people who keep everything running on the outside but notice they are not well, and need a short path to an appointment.',
    },
    stat: {
      pt: [
        'No ar na Vercel, em endereço provisório até o domínio próprio',
        'Sete páginas em Astro, sem React: a única biblioteca no navegador é a da rolagem fluida',
        'Lighthouse no celular: 92 de desempenho e 100 de acessibilidade na home',
        'Recálculo forçado na rolagem: de 4,3 ms para 0,02 ms por quadro depois de unificar os efeitos num laço só',
      ],
      en: [
        'Live on Vercel, at a provisional address until the custom domain',
        'Seven pages in Astro, with no React: the only library sent to the browser is the smooth scrolling one',
        'Lighthouse on mobile: 92 performance and 100 accessibility on the home page',
        'Forced recalculation on scroll: from 4.3 ms to 0.02 ms per frame after merging the effects into a single loop',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Canvas', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dr-alipio/capa-v3.webp',
      video: '/cases/dr-alipio/scroll-v2.mp4',
      poster: '/cases/dr-alipio/poster-v2.webp',
      alt: {
        pt: 'Primeira tela do site: um cartão azul escuro com o nome do médico, o título Sua vida segue em frente, mas você não está bem, o botão Agendar consulta e a foto dele de braços cruzados saindo pela borda do cartão',
        en: 'First screen of the site: a dark blue card with the physician’s name, the headline Your life keeps moving, but you are not well, the booking button and his photo with arms crossed breaking out of the card’s edge',
      },
    },
    links: [{ kind: 'site', href: 'https://dr-alipio.vercel.app' }],
    problem: {
      pt: [
        'O Dr. Alípio atende adultos com ansiedade, desânimo e dificuldade de concentração, online e presencial. O público dele é quem trabalha, cumpre compromissos e ninguém percebe nada, mas termina o dia esgotado. Essa pessoa demora a procurar ajuda porque acha que o que sente ainda não é grave o suficiente.',
        'O site precisava falar com ela sem diagnosticar ninguém por lista de sintomas, sem prometer resultado e dentro das regras de publicidade médica. E precisava terminar num gesto simples: chamar a secretaria no WhatsApp.',
      ],
      en: [
        'Dr. Alípio sees adults with anxiety, low mood and trouble concentrating, online and in person. His audience is people who work, keep their commitments and nobody notices anything, but end the day exhausted. That person takes a long time to seek help because they think what they feel is not serious enough yet.',
        'The site had to speak to them without diagnosing anyone through a symptom list, without promising results and within medical advertising rules. And it had to end in one simple gesture: messaging the front desk on WhatsApp.',
      ],
    },
    solution: {
      pt: [
        'A home segue a ordem em que a pessoa decide: primeiro se reconhece em quatro situações, depois entende que sintomas parecidos podem ter causas diferentes, vê como é o acompanhamento e o caminho do agendamento, e só então conhece quem vai atender. Cada página abre o WhatsApp com uma mensagem que já diz de onde a pessoa veio.',
        'Em dois momentos a rolagem conduz a tela. Os cinco passos passam de lado enquanto a página fica presa, e um vídeo curto do médico avança quadro a quadro conforme a janela se abre. O vídeo virou 52 imagens desenhadas num canvas, com cerca de 2 MB em tela grande e menos da metade no celular, baixadas só quando a dobra se aproxima. Quem pede menos movimento no sistema vê o quadro final parado.',
        'A primeira versão tinha efeito demais e engasgava. Medi dentro da própria página: os efeitos alternavam leitura de posição e escrita de estilo no mesmo quadro, e isso custava 4,3 ms de recálculo forçado por quadro num computador rápido. Passei tudo para um laço único, que lê primeiro e escreve depois, e o custo caiu para 0,02 ms. Depois o próprio médico pediu menos animação, e ficou só o que ajuda a ler.',
        'Quando a identidade visual dele ficou pronta, o site passou a segui-la: azul profundo, verde sálvia e cinza claro, títulos numa letra geométrica fina próxima à do logotipo, e uma abertura em que a marca se desenha antes de a página aparecer. O verde da marca não tem contraste para texto, então em texto ele entra mais fechado no fundo claro e mais aberto no escuro.',
      ],
      en: [
        'The home page follows the order in which the person decides: first they recognise themselves in four situations, then they understand that similar symptoms can have different causes, see what the follow-up is like and the path to booking, and only then meet who will see them. Each page opens WhatsApp with a message that already says where the person came from.',
        'At two points scrolling drives the screen. The five steps move sideways while the page stays pinned, and a short video of the physician advances frame by frame as the window opens. The video became 52 images drawn on a canvas, about 2 MB on large screens and less than half of that on phones, downloaded only when the section gets close. Whoever asks the system for less motion sees the final frame, still.',
        'The first version had too many effects and it stuttered. I measured inside the page itself: the effects alternated reading positions and writing styles within the same frame, which cost 4.3 ms of forced recalculation per frame on a fast computer. I moved everything into a single loop that reads first and writes after, and the cost dropped to 0.02 ms. Then the physician himself asked for less animation, and only what helps reading stayed.',
        'When his visual identity was ready, the site started following it: deep blue, sage green and light grey, headlines in a thin geometric typeface close to the logotype, and an opening in which the brand draws itself before the page appears. The brand green lacks contrast for text, so in text it goes darker on the light background and lighter on the dark one.',
      ],
    },
    gallery: [
      {
        src: '/cases/dr-alipio/abertura-v2.webp',
        alt: {
          pt: 'Tela clara com o símbolo AV, o nome Dr Alípio Vigolvino e a linha Médico, Saúde Mental no centro',
          en: 'Light screen with the AV symbol, the name Dr Alípio Vigolvino and the line Physician, Mental Health in the centre',
        },
        caption: {
          pt: 'A abertura: o A e o V se desenham, entram as linhas e o nome letra por letra, e a marca sai para revelar a página. Aparece ao abrir o site e ao atualizar, não nas trocas de página.',
          en: 'The opening: the A and the V draw themselves, the lines and the name come in letter by letter, and the brand leaves to reveal the page. It plays when the site opens and on reload, not when moving between pages.',
        },
      },
      {
        src: '/cases/dr-alipio/sinais-v2.webp',
        alt: {
          pt: 'Dobra escura com o título Tudo parece exigir mais esforço do que deveria e quatro cards',
          en: 'Dark section with the headline Does everything seem to take more effort than it should and four cards',
        },
        caption: {
          pt: 'A pessoa se reconhece em quatro situações do dia a dia, antes de qualquer nome de diagnóstico. A borda do card acende perto do cursor.',
          en: 'The person recognises themselves in four everyday situations, before any diagnosis is named. The card border lights up near the cursor.',
        },
      },
      {
        src: '/cases/dr-alipio/causas-v2.webp',
        alt: {
          pt: 'Seção Sintomas parecidos podem ter causas diferentes, com quatro causas ligadas por linhas a falta de foco',
          en: 'Section Similar symptoms can have different causes, with four causes linked by lines to lack of focus',
        },
        caption: {
          pt: 'O argumento central do médico em um desenho: a mesma queixa pode vir de quatro origens, e é isso que a consulta separa.',
          en: 'The physician’s core argument in one drawing: the same complaint can come from four sources, and telling them apart is what the appointment is for.',
        },
      },
      {
        src: '/cases/dr-alipio/acompanhamento-v2.webp',
        alt: {
          pt: 'Seção de acompanhamento com quatro itens em duas colunas e o botão Agendar consulta',
          en: 'Follow-up section with four items in two columns and the Book an appointment button',
        },
        caption: {
          pt: 'O que a consulta inclui, em quatro frases. A copy desta versão veio do próprio médico.',
          en: 'What the appointment includes, in four sentences. The copy in this version came from the physician himself.',
        },
      },
      {
        src: '/cases/dr-alipio/passos-v2.webp',
        alt: {
          pt: 'Cinco passos numerados lado a lado, com os passos três e quatro no centro da tela',
          en: 'Five numbered steps side by side, with steps three and four in the centre of the screen',
        },
        caption: {
          pt: 'Do agendamento ao acompanhamento em cinco passos. A página fica presa e a rolagem leva os passos para o lado.',
          en: 'From booking to follow-up in five steps. The page stays pinned and scrolling moves the steps sideways.',
        },
      },
      {
        src: '/cases/dr-alipio/video-abrindo-v2.webp',
        alt: {
          pt: 'Janela no centro da tela com o médico escrevendo e o título Quem vai te atender por cima',
          en: 'Window in the centre of the screen with the physician writing and the headline Who will see you over it',
        },
        caption: {
          pt: 'O vídeo começa numa janela pequena, com ele de cabeça baixa escrevendo. A rolagem abre a janela e avança o vídeo ao mesmo tempo.',
          en: 'The video starts in a small window, with him looking down and writing. Scrolling opens the window and advances the video at the same time.',
        },
      },
      {
        src: '/cases/dr-alipio/video-v2.webp',
        alt: {
          pt: 'Vídeo em tela cheia com o médico olhando para a câmera e a frase Ouvir antes de classificar',
          en: 'Full screen video with the physician looking at the camera and the line Listen before labelling',
        },
        caption: {
          pt: 'Com a tela cheia ele já levantou o rosto, e a frase entra. São 52 imagens desenhadas num canvas, baixadas só quando a dobra se aproxima.',
          en: 'At full screen he has already looked up, and the line comes in. It is 52 images drawn on a canvas, downloaded only when the section gets close.',
        },
      },
      {
        src: '/cases/dr-alipio/quem-v2.webp',
        alt: {
          pt: 'Retrato do médico ao lado do texto de apresentação e das credenciais',
          en: 'Portrait of the physician next to the introduction text and credentials',
        },
        caption: {
          pt: 'A apresentação segue as regras de publicidade médica: médico, os dois CRMs e a formação em andamento, sem título de especialista.',
          en: 'The introduction follows medical advertising rules: physician, both licence numbers and the ongoing training, with no specialist title.',
        },
      },
      {
        src: '/cases/dr-alipio/interna-v2.webp',
        alt: {
          pt: 'Abertura da página de Ansiedade, com o título Seu corpo está cansado, mas a cabeça não desliga',
          en: 'Top of the Anxiety page, with the headline Your body is tired, but your head will not switch off',
        },
        caption: {
          pt: 'Cada tema tem sua página, escrita a partir do que a pessoa sente e não de uma lista de sintomas.',
          en: 'Each topic has its own page, written from what the person feels and not from a list of symptoms.',
        },
      },
    ],
  },
  {
    n: '20',
    slug: 'painel-tv',
    name: 'Painel de Operações',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'O monitoramento dos sistemas da empresa virou um escritório em 3D: cada sistema é um boneco, e dá para ver de longe, na TV da sala, quem está bem e quem caiu.',
      en: 'Monitoring for the company systems became a 3D office: each system is a character, and from across the room, on the wall TV, you can tell who is fine and who is down.',
    },
    stat: {
      pt: [
        '71 checagens a cada 30 segundos, em 7 sistemas e no que eles usam de fora',
        '18 personagens, cada um com barra de vida em cinco degraus',
        'As sondas só leem: nenhuma escreve, reinicia ou entra com o usuário de outro sistema',
      ],
      en: [
        '71 checks every 30 seconds, across 7 systems and what they rely on outside',
        '18 characters, each with a five-step health bar',
        'Probes only read: none writes, restarts or signs in as another system',
      ],
    },
    tags: ['React', 'TypeScript', 'Three.js', 'Node', 'SQLite'],
    media: {
      frame: 'desktop',
      src: '/cases/painel-tv/capa.webp',
      video: '/cases/painel-tv/tour.mp4',
      poster: '/cases/painel-tv/poster.webp',
      alt: {
        pt: 'Escritório em 3D visto de cima, com um boneco por sistema e o mostrador do servidor no canto',
        en: '3D office seen from above, with one character per system and the server gauge in the corner',
      },
    },
    problem: {
      pt: [
        'Sete sistemas rodam num servidor só, dentro da empresa, e dependem de coisas que ninguém ali controla: a internet, o ERP na nuvem, a SEFAZ. Quando algo parava, quem avisava era o usuário, no balcão ou pelo telefone.',
        'Os casos que mais doeram nem eram queda. Era sistema de pé e travado por dentro: fila que não andava, nota que não saía, rotina agendada que parou de rodar sem avisar.',
      ],
      en: [
        'Seven systems run on a single server inside the company, and depend on things nobody there controls: the internet link, the cloud ERP, the tax authority. When something stopped, the user was the one who reported it, at the counter or over the phone.',
        'The cases that hurt most were not even outages. They were systems standing but stuck inside: a queue that did not move, an invoice that did not go out, a scheduled job that quietly stopped running.',
      ],
    },
    solution: {
      pt: [
        'Um coletor roda no próprio servidor e faz 71 checagens a cada 30 segundos: processos, páginas, bancos, rotinas agendadas, endereços públicos e leituras de uma linha em cada assunto do ERP. Ele só lê, e guarda as últimas 24 horas num banco que é só dele.',
        'A tela começou como painel de sala de controle, com cartões apagados quando está tudo normal. Depois virou um escritório: cada sistema é um boneco com barra de vida. Falha isolada é um espirro, erro repetido adoece aos poucos, serviço fora do ar derruba na hora. O servidor é o zelador, e é ele quem atravessa o prédio para socorrer quem caiu.',
        'Duas regras deixam a cena honesta. Só o culpado adoece: quem depende de algo que caiu fica esperando na porta, com o pedido na mão. E pendência de negócio não é doença, é papel empilhando na mesa.',
        'No computador a maquete aceita clique: gira, aproxima e abre a ficha de cada sistema, checagem por checagem. Na TV ela fica parada na vista geral, e se a máquina esquentar a cena 3D dá lugar aos cartões sozinha.',
      ],
      en: [
        'A collector runs on the server itself and performs 71 checks every 30 seconds: processes, pages, databases, scheduled jobs, public addresses and one-row reads on each ERP subject. It only reads, and keeps the last 24 hours in a database of its own.',
        'The screen started as a control-room board, with cards that stay dark when everything is normal. Then it became an office: each system is a character with a health bar. A single failure is a sneeze, repeated errors make it sick little by little, a service that is down drops on the spot. The server is the janitor, and he is the one who crosses the building to help whoever fell.',
        'Two rules keep the scene honest. Only the culprit gets sick: whoever depends on something that fell waits at the door, order in hand. And a business backlog is not an illness, it is paper piling up on the desk.',
        'On a computer the model takes clicks: it rotates, zooms and opens a sheet for each system, check by check. On the TV it stays on the overview, and if the machine runs hot the 3D scene gives way to the cards by itself.',
      ],
    },
    gallery: [
      {
        src: '/cases/painel-tv/ficha.webp',
        alt: {
          pt: 'Câmera aproximada numa sala, com a ficha do sistema aberta ao lado',
          en: 'Camera zoomed into one room, with the system sheet open beside it',
        },
        caption: {
          pt: 'Um clique no boneco aproxima a câmera e abre a ficha: o que é o sistema, a saúde, de quem ele depende e cada checagem com as últimas 24 horas em fatias de 15 minutos.',
          en: 'One click on a character zooms the camera in and opens the sheet: what the system is, its health, what it depends on, and each check with the last 24 hours in 15-minute slices.',
        },
      },
      {
        src: '/cases/painel-tv/queda.webp',
        alt: {
          pt: 'Sala com o chão vermelho, um boneco caído e outro ajoelhado ao lado, sob uma faixa de alerta',
          en: 'Room with a red floor, one character on the ground and another kneeling beside it, under an alert banner',
        },
        caption: {
          pt: 'Sistema fora do ar: o boneco cai, o chão da sala fica vermelho e a faixa do topo diz o que parou e desde quando. O servidor sai da sala dele e vai socorrer. Esta queda é encenada por um parâmetro no endereço, nada foi derrubado para a foto.',
          en: 'System down: the character falls, the room floor turns red and the top banner says what stopped and since when. The server leaves his room to help. This fall is staged through a URL parameter, nothing was taken down for the picture.',
        },
      },
      {
        src: '/cases/painel-tv/espera.webp',
        alt: {
          pt: 'Vários bonecos parados na beira das salas com crachá cinza, e um caído na rua',
          en: 'Several characters standing at the edge of their rooms with grey badges, and one down in the street',
        },
        caption: {
          pt: 'A internet caiu, e só ela adoece. Quem depende dela vai para a beira da sala e espera, com o crachá cinza. Assim a tela aponta a causa, em vez de acender vermelho em tudo.',
          en: 'The internet link fell, and it alone gets sick. Whoever depends on it walks to the edge of the room and waits, badge turned grey. That way the screen points at the cause instead of lighting everything red.',
        },
      },
      {
        src: '/cases/painel-tv/cartoes.webp',
        alt: {
          pt: 'Oito cartões com as checagens de cada sistema, um deles vermelho, sob uma faixa de alerta',
          en: 'Eight cards with the checks for each system, one of them red, under an alert banner',
        },
        caption: {
          pt: 'A mesma informação em cartões, que é a versão leve e a que entra sozinha se o servidor esquentar. Tudo apagado quando está normal: a cor aparece só no que foge do normal. Este alerta também é simulado.',
          en: 'The same information as cards, which is the light version and the one that takes over by itself if the server runs hot. Everything stays dark when normal: colour shows up only on what is off. This alert is simulated too.',
        },
      },
      {
        src: '/cases/painel-tv/cafe.webp',
        alt: {
          pt: 'Bonecos reunidos em volta de uma mesa pequena no pátio, com balões de fala',
          en: 'Characters gathered around a small table in the yard, with speech bubbles',
        },
        caption: {
          pt: 'Às 10h e às 15h30 o pessoal da casa vai até a mesa do pátio pegar pão de queijo. Não mede nada. É o que faz alguém olhar para a TV num dia em que está tudo bem, e é nesse dia que o painel precisa continuar sendo olhado.',
          en: 'At 10 and at 3:30 pm the in-house crew walks to the table in the yard for cheese bread. It measures nothing. It is what makes someone look at the TV on a day when everything is fine, and that is the day the board still needs to be looked at.',
        },
      },
    ],
  },
  {
    n: '21',
    slug: 'cardume',
    name: 'Cardume',
    status: 'live',
    context: 'Projeto de portfólio',
    groups: ['sites'],
    line: {
      pt: 'Uma loja de aquário em que você lidera o cardume: a carpa segue o cursor, cada peixe escolhido entra na fila atrás dela e o aquário montado avisa quando dois moradores não combinam.',
      en: 'An aquarium store where you lead the shoal: the koi follows the cursor, each fish you choose joins the line behind it and the tank you build warns you when two residents do not get along.',
    },
    stat: {
      pt: [
        'Água, luz e peixes desenhados na hora em WebGL, com versão mais simples para aparelho sem placa de vídeo',
        'Peixes na mesma escala: a régua mostra o tamanho de cada um adulto',
        'Aviso de convivência no aquário e no carrinho: litros, temperatura, tipo de água e quem come quem',
        'Rolagem medida a 60 quadros por segundo, inclusive simulando computador fraco',
        'Loja inteira no navegador: ficha, carrinho e pedido de demonstração',
      ],
      en: [
        'Water, light and fish drawn live in WebGL, with a simpler version for devices without a graphics card',
        'Fish on the same scale: the ruler shows the adult size of each one',
        'Compatibility warnings in the tank and the cart: litres, temperature, type of water and who eats whom',
        'Scroll measured at 60 frames per second, even when simulating a weak computer',
        'The whole store runs in the browser: spec sheets, cart and a demo checkout',
      ],
    },
    tags: ['React', 'Vite', 'WebGL', 'Canvas', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/cardume/capa-v2.webp',
      video: '/cases/cardume/tour-v2.mp4',
      poster: '/cases/cardume/poster-v2.webp',
      alt: {
        pt: 'Água clara vista de cima com o nome Cardume em letras enormes no fundo e uma carpa branca e vermelha nadando à frente de um grupo de peixes coloridos',
        en: 'Clear water seen from above with the name Cardume in huge letters at the bottom and a white and red koi swimming ahead of a group of colourful fish',
      },
    },
    links: [{ kind: 'site', href: 'https://cardume-beta.vercel.app' }],
    nota: {
      pt: 'A Cardume é uma loja FICTÍCIA, feita para este portfólio. Os produtos e preços são de exemplo, o pedido é uma demonstração e nada é cobrado. As imagens foram geradas com IA, com aviso no rodapé do site.',
      en: 'Cardume is a FICTITIOUS store, built for this portfolio. Products and prices are examples, the checkout is a demo and nothing is charged. The images were generated with AI, as stated in the site footer.',
    },
    problem: {
      pt: [
        'Eu queria uma loja no portfólio que não parecesse template. A primeira versão era escura, com muita dobra e muito texto, e o que funcionava de verdade era uma coisa só: o peixe que seguia o cursor.',
        'Aquário também tem um problema que a vitrine esconde. O peixe é vendido pequeno e cresce, e muitos não podem morar juntos. Quem está começando descobre isso em casa.',
      ],
      en: [
        'I wanted a store in the portfolio that did not look like a template. The first version was dark, with too many sections and too much text, and only one thing really worked: the fish that followed the cursor.',
        'Aquariums also have a problem the shop window hides. Fish are sold small and then grow, and many cannot live together. Beginners find that out at home.',
      ],
    },
    solution: {
      pt: [
        'Refiz o site em volta daquele peixe. A água ficou rasa e clara, vista de cima, com o nome da loja no fundo. A carpa segue o cursor, e cada peixe escolhido entra na fila atrás dela. O carrinho é o próprio cardume.',
        'A página muda de ponto de vista sem trocar de assunto. O rio aparece cortado pela linha da água, os peixes ficam lado a lado na mesma régua e as plantas dividem uma cena com controle de luz: baixou demais, duas delas murcham.',
        'Em Monte o seu, tudo o que a pessoa escolhe aparece dentro do vidro. O site soma o espaço que os peixes vão ocupar adultos e avisa na hora quando falta litro, quando a temperatura não fecha ou quando um pode comer o outro.',
        'No fim, o cardume volta com os peixes da pessoa. Com o cursor parado, eles se juntam e desenham o C da logo.',
      ],
      en: [
        'I rebuilt the site around that fish. The water became shallow and clear, seen from above, with the store name at the bottom. The koi follows the cursor, and every fish chosen joins the line behind it. The cart is the shoal itself.',
        'The page changes point of view without changing subject. The river is cut by the waterline, the fish stand side by side on the same ruler and the plants share a scene with a light control: turn it down too far and two of them wilt.',
        'In the tank builder, everything the visitor picks appears inside the glass. The site adds up the space the fish will take as adults and warns right away when there are not enough litres, when temperatures do not match or when one may eat the other.',
        'At the end the shoal returns with the visitor\'s fish. When the cursor rests, they gather and draw the C of the logo.',
      ],
    },
    gallery: [
      { src: '/cases/cardume/rio-v2.webp', alt: { pt: 'Título Um rio na sua sala em letras enormes, com a linha da água embaixo e uma carpa entre pedras e plantas', en: 'Headline Um rio na sua sala in huge letters, with the waterline below and a koi among rocks and plants' }, caption: { pt: 'A água sobe pelas letras conforme a página rola.', en: 'The water rises over the letters as the page scrolls.' } },
      { src: '/cases/cardume/peixes-v2.webp', alt: { pt: 'Cirurgião-patela, kinguio e cirurgião-amarelo lado a lado sobre uma régua em centímetros', en: 'Blue tang, goldfish and yellow tang side by side on a ruler in centimetres' }, caption: { pt: 'Todos na mesma escala, para mostrar o tamanho que cada peixe terá adulto.', en: 'All on the same scale, to show how big each fish will be as an adult.' } },
      { src: '/cases/cardume/fila-v2.webp', alt: { pt: 'Régua dos peixes com a fila de escolhidos em miniatura no rodapé da tela e o total da compra', en: 'Fish ruler with a miniature line of the chosen fish at the bottom of the screen and the order total' }, caption: { pt: 'Cada peixe escolhido entra na fila atrás da carpa. É ela que abre o carrinho.', en: 'Each chosen fish joins the line behind the koi. That line opens the cart.' } },
      { src: '/cases/cardume/ficha-v2.webp', alt: { pt: 'Painel com a ficha do cirurgião-amarelo: temperatura, pH, tamanho adulto e aquário mínimo', en: 'Panel with the yellow tang spec sheet: temperature, pH, adult size and minimum tank' }, caption: { pt: 'A ficha diz o que o peixe precisa antes do botão de comprar.', en: 'The spec sheet says what the fish needs before the buy button.' } },
      { src: '/cases/cardume/plantas-v2.webp', alt: { pt: 'Seis plantas numa cena submersa escura, com o controle de luz baixo e duas plantas murchas', en: 'Six plants in a dark underwater scene, with the light control low and two wilted plants' }, caption: { pt: 'Baixar a luz escurece a cena e mostra quais plantas continuam de pé.', en: 'Turning the light down darkens the scene and shows which plants keep standing.' } },
      { src: '/cases/cardume/equipamento-v2.webp', alt: { pt: 'Filtro, luminária, ração, aquecedor, termômetro e cascalho sobre uma prateleira de madeira', en: 'Filter, lamp, food, heater, thermometer and gravel on a wooden shelf' }, caption: { pt: 'Os equipamentos ficam numa prateleira, com preço e para que tamanho de aquário servem.', en: 'The equipment sits on a shelf, with prices and the tank size each one suits.' } },
      { src: '/cases/cardume/monte-v2.webp', alt: { pt: 'Aquário montado com neons, acará-bandeira e plantas, e um aviso de que o acará pode comer o neon', en: 'Built tank with neons, an angelfish and plants, and a warning that the angelfish may eat the neon' }, caption: { pt: 'O acará-bandeira entrou no aquário e os dois avisos vieram na hora.', en: 'The angelfish went into the tank and both warnings came up right away.' } },
      { src: '/cases/cardume/fecho-v2.webp', alt: { pt: 'Água clara vista de cima com a carpa e os peixes escolhidos, e o título Este é o seu cardume', en: 'Clear water seen from above with the koi and the chosen fish, and the headline Este é o seu cardume' }, caption: { pt: 'No fim, os peixes do carrinho nadam com a carpa e desenham a marca se o cursor parar.', en: 'At the end, the fish in the cart swim with the koi and draw the logo if the cursor rests.' } },
      { src: '/cases/cardume/celular-v2.webp', alt: { pt: 'Três telas de celular: a água com o nome em pé, o rio e a régua dos peixes', en: 'Three phone screens: the water with the name running vertically, the river and the fish ruler' }, caption: { pt: 'No celular o nome da loja fica em pé, e a carpa segue o dedo.', en: 'On phones the store name runs vertically, and the koi follows the finger.' } },
      { src: '/cases/cardume/celular-2-v2.webp', alt: { pt: 'Três telas de celular: as plantas, o aquário montado e o final da página', en: 'Three phone screens: the plants, the built tank and the end of the page' }, caption: { pt: 'A luz das plantas e o aquário também funcionam com o dedo.', en: 'The plant light and the tank builder also work with a finger.' } },
    ],
  },
  {
    n: '22',
    slug: 'visitantes',
    name: 'Visitantes da Catraca',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'O RH cadastra quem vem de fora, o WhatsApp abre sozinho com o QR pronto e a catraca da empresa libera a entrada e a saída com ele.',
      en: 'HR registers an outside visitor, WhatsApp opens by itself with the QR ready and the company turnstile lets them in and out with it.',
    },
    stat: {
      pt: [
        'Um QR por visita, válido de algumas horas a um mês, que vale na entrada e na saída',
        'Cria e apaga o acesso direto na catraca por API, e o bloqueio vale na hora do cancelamento',
        '29 testes, com uma catraca falsa que roda o sistema inteiro sem o equipamento',
        'Dados apagados sozinhos depois de 90 dias, por causa da LGPD',
      ],
      en: [
        'One QR per visit, valid from a few hours to a month, working on the way in and on the way out',
        'Creates and removes access on the turnstile through its API, and a cancellation blocks the QR at once',
        '29 tests, with a fake turnstile that runs the whole system without the hardware',
        'Data deleted automatically after 90 days, for data protection law',
      ],
    },
    tags: ['Node', 'JavaScript', 'API REST', 'WhatsApp', 'nginx', 'pm2'],
    media: {
      frame: 'desktop',
      src: '/cases/visitantes/capa.webp',
      video: '/cases/visitantes/tour.mp4',
      poster: '/cases/visitantes/poster.webp',
      alt: {
        pt: 'Painel de visitantes com três números do dia e a lista de quem está dentro, quem ainda não chegou e quem já saiu',
        en: 'Visitors board with three numbers for the day and the list of who is inside, who has not arrived and who has left',
      },
    },
    nota: {
      pt: 'Os nomes, empresas e documentos que aparecem nas telas e no vídeo são inventados, gravados numa catraca de teste. O sistema real roda atrás de login, e só a página do QR de cada visitante é aberta.',
      en: 'The names, companies and documents shown on the screens and in the video are made up, recorded on a test turnstile. The real system runs behind a login, and only each visitor’s QR page is open.',
    },
    problem: {
      pt: [
        'Os funcionários já entravam pela catraca com o rosto. Quem vinha de fora ficava de fora do sistema: alguém abria a porta, ninguém sabia dizer quantos visitantes estavam no prédio, e não havia registro de hora de entrada e de saída.',
        'A primeira ideia foi um leitor de cartão na recepção, com o cartão devolvido ao RH na saída. Cartão se perde, precisa de estoque e de gente para entregar e recolher. O QR no celular do próprio visitante resolve sem nada para devolver.',
      ],
      en: [
        'Employees already went through the turnstile with their face. Outside visitors stayed outside the system: someone opened the door, nobody could say how many visitors were in the building, and there was no record of when they came in and left.',
        'The first idea was a card reader at reception, with the card handed back to HR on the way out. Cards get lost, need stock and someone to hand them out and collect them. A QR on the visitor’s own phone solves it with nothing to return.',
      ],
    },
    solution: {
      pt: [
        'O RH preenche nome, documento, WhatsApp e quem vai receber, escolhe a validade e aperta um botão. O sistema cria um usuário temporário direto na catraca, com data de início e de fim, e gera o QR. No mesmo clique o WhatsApp abre com a mensagem pronta e a imagem do QR copiada, é só colar e enviar. O visitante também recebe um link com o QR grande e o horário de validade.',
        'Testando no equipamento de verdade descobri duas coisas que a documentação não diz. A catraca lê um QR só de números como se fosse um cartão, então o acesso é cadastrado como cartão e não como QR. E ela guarda a hora local como se fosse UTC, o que deslocaria toda validade em três horas se eu tivesse seguido o óbvio.',
        'O painel mostra quem está dentro agora, quem ainda tem acesso e quem já saiu, lendo as passagens da própria catraca. Cancelar bloqueia o QR na hora, estender o prazo muda a validade, e a etiqueta impressa serve para quem chega sem celular.',
        'Para ninguém precisar de explicação, o sistema abre com um tutorial em máscara que ilumina uma parte por vez. Ele mora no mesmo endereço do painel da catraca, atrás do mesmo login, com uma página no início para escolher entre as duas áreas. Só a página do QR do visitante é aberta, e ela não mostra documento nem número de acesso.',
      ],
      en: [
        'HR fills in name, ID, WhatsApp and who is hosting, picks the validity and presses one button. The system creates a temporary user straight on the turnstile, with start and end dates, and generates the QR. On the same click WhatsApp opens with the message ready and the QR image copied, so it is just paste and send. The visitor also gets a link with the large QR and the validity time.',
        'Testing on the real equipment I found two things the documentation does not say. The turnstile reads a numbers-only QR as if it were a card, so access is registered as a card and not as a QR. And it stores local time as if it were UTC, which would have shifted every validity by three hours had I followed the obvious path.',
        'The board shows who is inside now, who still has access and who has left, reading the passes from the turnstile itself. Cancelling blocks the QR at once, extending changes the validity, and a printed label covers whoever arrives without a phone.',
        'So nobody needs an explanation, the system opens with a masked tutorial that lights up one part at a time. It lives at the same address as the turnstile panel, behind the same login, with a page up front to choose between the two areas. Only the visitor’s QR page is open, and it shows neither ID nor access number.',
      ],
    },
    gallery: [
      {
        src: '/cases/visitantes/menu.webp',
        alt: { pt: 'Página de escolha com dois cartões: Visitantes e Painel da catraca', en: 'Choice page with two cards: Visitors and Turnstile panel' },
        caption: { pt: 'Depois do login, uma página escolhe a área. O RH e o administrador entram pelo mesmo endereço e com a mesma senha de antes.', en: 'After login, a page picks the area. HR and the administrator come in at the same address with the same password as before.' },
      },
      {
        src: '/cases/visitantes/lista.webp',
        alt: { pt: 'Lista de visitantes com a Helena Moreira recém-criada no topo, ainda não chegou', en: 'Visitor list with Helena Moreira just created at the top, not yet arrived' },
        caption: { pt: 'Cada visita tem situação própria: ainda não chegou, dentro, já saiu, agendada, expirada ou cancelada, com a hora real de entrada e saída.', en: 'Each visit has its own status: not yet arrived, inside, left, scheduled, expired or cancelled, with the real entry and exit times.' },
      },
      {
        src: '/cases/visitantes/cadastro.webp',
        alt: { pt: 'Gaveta lateral com o formulário de novo visitante preenchido e atalhos de duração', en: 'Side drawer with the new visitor form filled in and duration shortcuts' },
        caption: { pt: 'O cadastro cabe numa gaveta e tem atalhos de validade: só hoje, três dias, uma semana ou um mês. O WhatsApp é obrigatório, porque é por ele que o QR chega.', en: 'The form fits in a drawer with validity shortcuts: today only, three days, a week or a month. WhatsApp is required, because that is how the QR arrives.' },
      },
      {
        src: '/cases/visitantes/pronto.webp',
        alt: { pt: 'Painel de confirmação com o QR gerado, aviso de WhatsApp aberto e botões de copiar e imprimir', en: 'Confirmation panel with the generated QR, a WhatsApp-opened notice and copy and print buttons' },
        caption: { pt: 'Ao gerar, o WhatsApp abre sozinho e a imagem do QR já está copiada. Se a janela for bloqueada, os mesmos passos ficam em botões.', en: 'On generating, WhatsApp opens by itself and the QR image is already copied. If the window gets blocked, the same steps stay as buttons.' },
      },
      {
        src: '/cases/visitantes/qr.webp',
        alt: { pt: 'Página pública do visitante com o nome, o selo de acesso liberado e um QR grande', en: 'Visitor public page with the name, an access granted badge and a large QR' },
        caption: { pt: 'O que o visitante recebe: nome inteiro, QR grande para a câmera da catraca, dois passos e a validade. Nenhum documento aparece.', en: 'What the visitor receives: full name, a large QR for the turnstile camera, two steps and the validity. No ID is shown.' },
      },
      {
        src: '/cases/visitantes/tutorial.webp',
        alt: { pt: 'Tutorial com a tela escurecida e o formulário iluminado ao lado de um balão de explicação', en: 'Tutorial with the screen dimmed and the form lit up next to an explanation bubble' },
        caption: { pt: 'O tutorial escurece a tela e ilumina uma parte por vez, em sete passos. Abre sozinho na primeira visita e volta pelo botão Como usar.', en: 'The tutorial dims the screen and lights up one part at a time, in seven steps. It opens by itself on the first visit and returns through the How to use button.' },
      },
      {
        src: '/cases/visitantes/celular.webp',
        alt: { pt: 'Três telas de celular: a escolha de área, a lista de visitantes e a página do QR', en: 'Three phone screens: area choice, the visitor list and the QR page' },
        caption: { pt: 'No celular a tabela vira lista de cartões e o botão de novo visitante fica fixo. O RH cadastra de onde estiver.', en: 'On the phone the table becomes a list of cards and the new visitor button stays fixed. HR can register from wherever they are.' },
      },
    ],
  },
  {
    n: '23',
    slug: 'painel-comercial',
    name: 'Painel Comercial',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'Os supervisores comerciais veem quem parou de comprar, quem ligar hoje, onde a venda está e como cada representante vai na meta, tudo direto do ERP.',
      en: 'Sales supervisors see who stopped buying, who to call today, where sales are concentrated and how each rep is doing against target, straight from the ERP.',
    },
    stat: {
      pt: [
        'Lê o ERP da empresa a cada hora, só em leitura, com um usuário próprio que nunca derruba os outros sistemas',
        'Cada supervisor enxerga só os representantes dele, e a regra vale no servidor, não só na tela',
        'Fila de cobrança com a mensagem de WhatsApp pronta e a medição de quem voltou a comprar depois do contato',
        'Dezesseis telas com tutorial guiado, PDF com gráficos por representante e 20 testes automáticos',
      ],
      en: [
        'Reads the company ERP every hour, read-only, with its own user that never knocks the other systems off',
        'Each supervisor sees only their own reps, and the rule holds on the server, not just on screen',
        'Collection queue with the WhatsApp message ready and a measure of who came back to buy after the contact',
        'Sixteen screens with a guided tutorial, PDF with charts per rep and 20 automated tests',
      ],
    },
    tags: ['React', 'TypeScript', 'Vite', 'Node', 'Hono', 'SQLite', 'API REST', 'MapLibre', 'PDF', 'Excel'],
    media: {
      frame: 'desktop',
      src: '/cases/painel-comercial/capa.webp',
      video: '/cases/painel-comercial/tour.mp4',
      poster: '/cases/painel-comercial/poster.webp',
      alt: {
        pt: 'Visão geral do painel com faturamento, volume, clientes novos e clientes que deixaram de comprar, e o gráfico de evolução do mês',
        en: 'Overview with revenue, volume, new customers and customers who stopped buying, and the month evolution chart',
      },
    },
    nota: {
      pt: 'Todos os nomes, documentos, telefones, representantes e valores das telas, do vídeo e dos PDFs são inventados, gerados só para esta demonstração. Nenhum dado real da empresa aparece. O sistema de verdade roda atrás de login por CPF.',
      en: 'All names, IDs, phone numbers, reps and amounts in the screens, the video and the PDFs are made up, generated only for this demo. No real company data appears. The real system runs behind a CPF login.',
    },
    problem: {
      pt: [
        'Os supervisores comerciais acompanhavam a carteira por planilhas montadas à mão. Quando um cliente bom parava de comprar, ninguém via até a venda do mês já ter caído, e cada pergunta nova virava um pedido de relatório.',
        'Para piorar, a empresa trocou de ERP no meio do caminho. O histórico estava num sistema, as vendas de hoje no outro, e os números só batiam se alguém juntasse os dois com cuidado.',
      ],
      en: [
        'Sales supervisors tracked the portfolio with hand-built spreadsheets. When a good customer stopped buying, nobody noticed until the month’s sales had already dropped, and every new question became a report request.',
        'On top of that, the company switched ERP halfway. The history lived in one system and today’s sales in the other, and the numbers only matched if someone merged them carefully.',
      ],
    },
    solution: {
      pt: [
        'O painel junta o histórico antigo com as vendas novas do ERP e trata os dois como uma coisa só. Venda é a nota de venda líquida de devolução, o cliente é identificado pelo CPF ou CNPJ, e bonificação, remessa e nota cancelada ficam de fora, para o total conferir com o que o financeiro enxerga.',
        'Em vez de esperar a pergunta, ele aponta: cliente que passou de duas vezes o intervalo habitual de compra, cliente que parou de levar uma categoria, oportunidade de venda cruzada. Tudo cai numa fila do dia, do maior valor em risco para o menor, com a mensagem de WhatsApp escrita e um registro do contato. Depois de 30 dias o painel mede quantos dos contatados voltaram a comprar.',
        'As metas são definidas pelo supervisor por representante e acompanhadas com projeção do mês. O mapa mostra onde a venda se concentra, a tela Comparar põe até quatro representantes, regiões ou produtos lado a lado, e a ficha de produto mostra onde e quem mais vende. Toda tabela baixa em planilha e cada representante tem um PDF com gráficos, gerado sozinho toda segunda-feira.',
        'Uma descoberta que mudou o desenho: o ERP só aceita uma sessão por usuário, então usar o login de outro sistema derrubaria a loja. O painel tem usuário de serviço próprio, só de leitura, e uma tela de qualidade dos dados mostra o que está faltando no cadastro. Alterações em meses já fechados e quem baixou o quê ficam registradas.',
      ],
      en: [
        'The panel merges the old history with the ERP’s new sales and treats both as one. A sale is the sales invoice net of returns, the customer is identified by CPF or CNPJ, and giveaways, shipments and cancelled invoices are left out, so the total matches what finance sees.',
        'Instead of waiting for the question, it points things out: a customer past twice their usual buying interval, a customer who stopped taking one category, a cross-sell opportunity. All of it lands in a daily queue, from highest value at risk to lowest, with the WhatsApp message written and a contact log. After 30 days the panel measures how many of the contacted came back to buy.',
        'Targets are set by the supervisor per rep and tracked with a month projection. The map shows where sales are concentrated, the Compare screen puts up to four reps, regions or products side by side, and the product sheet shows where and who sells most. Every table downloads as a spreadsheet and each rep gets a PDF with charts, generated automatically every Monday.',
        'One discovery shaped the design: the ERP accepts only one session per user, so using another system’s login would knock the store offline. The panel has its own read-only service user, and a data quality screen shows what is missing in the records. Changes to already closed months and who downloaded what are logged.',
      ],
    },
    gallery: [
      {
        src: '/cases/painel-comercial/fila.webp',
        alt: { pt: 'Fila de cobrança com quatro números do dia e a lista de clientes com dias sem comprar e botões de WhatsApp e registrar', en: 'Collection queue with four numbers for the day and the customer list with days without buying and WhatsApp and log buttons' },
        caption: { pt: 'A fila do dia, do maior valor em risco para o menor. O WhatsApp abre com a mensagem pronta e quem foi contatado há menos de uma semana sai da frente.', en: 'The daily queue, from highest value at risk to lowest. WhatsApp opens with the message ready and anyone contacted less than a week ago steps aside.' },
      },
      {
        src: '/cases/painel-comercial/gaveta.webp',
        alt: { pt: 'Gaveta do cliente com contato, histórico de compras, o botão Não vou mais vender pra este cliente e o gráfico por mês', en: 'Customer drawer with contact, purchase history, the Stop selling to this customer button and the monthly chart' },
        caption: { pt: 'A ficha do cliente abre numa gaveta. Quem o supervisor decide não atender mais sai das listas de ativos com um clique, e o histórico de vendas continua nos totais.', en: 'The customer sheet opens in a drawer. A customer the supervisor decides to stop serving leaves the active lists in one click, and sales history stays in the totals.' },
      },
      {
        src: '/cases/painel-comercial/metas.webp',
        alt: { pt: 'Tela de metas com a meta de cada representante, barra de andamento, projeção e situação', en: 'Targets screen with each rep’s target, progress bar, projection and status' },
        caption: { pt: 'O supervisor define a meta de cada representante, e o painel mostra quanto já vendeu, para onde vai no ritmo atual e quanto falta por dia.', en: 'The supervisor sets each rep’s target, and the panel shows what has been sold, where the current pace leads and how much is needed per day.' },
      },
      {
        src: '/cases/painel-comercial/mapa.webp',
        alt: { pt: 'Mapa do Distrito Federal e entorno com bolhas por região e a lista das maiores regiões', en: 'Map of the Federal District and surroundings with bubbles per region and the list of largest regions' },
        caption: { pt: 'Cada bolha é uma região e o tamanho mostra o faturamento, o volume ou os clientes. Clicar numa bolha filtra o painel inteiro por ela.', en: 'Each bubble is a region and its size shows revenue, volume or customers. Clicking a bubble filters the whole panel by it.' },
      },
      {
        src: '/cases/painel-comercial/oportunidades.webp',
        alt: { pt: 'Lista de oportunidades de venda cruzada com a categoria a oferecer e o motivo', en: 'Cross-sell opportunity list with the category to offer and the reason' },
        caption: { pt: 'Venda cruzada: clientes que ainda não levam uma categoria que quase todo cliente parecido leva, com o potencial por mês e a oferta pronta no WhatsApp.', en: 'Cross-sell: customers who do not yet take a category that almost every similar customer takes, with monthly potential and the offer ready on WhatsApp.' },
      },
      {
        src: '/cases/painel-comercial/comparar.webp',
        alt: { pt: 'Gráfico de linhas comparando o faturamento de três representantes no mesmo período', en: 'Line chart comparing the revenue of three reps in the same period' },
        caption: { pt: 'Comparar põe de dois a quatro representantes, regiões, categorias ou produtos lado a lado, com os mesmos filtros do topo.', en: 'Compare puts two to four reps, regions, categories or products side by side, with the same filters from the top.' },
      },
      {
        src: '/cases/painel-comercial/produto.webp',
        alt: { pt: 'Ficha de um produto com faturamento, onde mais vende, quem mais vende e clientes que pararam de comprar', en: 'Product sheet with revenue, where it sells most, who sells it most and customers who stopped buying' },
        caption: { pt: 'A ficha do produto responde onde se vende mais, quem mais vende e quem parou de levar, com a posição dele dentro da categoria.', en: 'The product sheet answers where it sells most, who sells it most and who stopped taking it, with its position inside the category.' },
      },
      {
        src: '/cases/painel-comercial/relatorio.webp',
        alt: { pt: 'Página de PDF com quatro números, gráfico de evolução do período contra o anterior e rankings de produtos, categorias e clientes', en: 'PDF page with four numbers, an evolution chart of the period against the previous one and rankings of products, categories and customers' },
        caption: { pt: 'O PDF de cada representante abre com um painel de gráficos: o período contra o anterior, produtos, categorias e maiores clientes, e segue com as tabelas.', en: 'Each rep’s PDF opens with a chart panel: the period against the previous one, products, categories and top customers, and goes on with the tables.' },
      },
      {
        src: '/cases/painel-comercial/resumos.webp',
        alt: { pt: 'Resumos semanais com a lista de semanas à esquerda e os representantes da semana com faturamento e botão de PDF', en: 'Weekly summaries with the week list on the left and the week’s reps with revenue and a PDF button' },
        caption: { pt: 'Toda segunda-feira às 6h o painel gera o PDF da semana de cada representante. Dá para baixar um por um ou todos num zip.', en: 'Every Monday at 6am the panel generates each rep’s weekly PDF. You can download them one by one or all in a zip.' },
      },
      {
        src: '/cases/painel-comercial/auditoria.webp',
        alt: { pt: 'Tela de auditoria com as alterações em meses já fechados, mês, valor antes e depois', en: 'Audit screen with changes to already closed months, month, value before and after' },
        caption: { pt: 'Se uma carga do ERP muda o total de um mês que já fechou, a diferença fica registrada. A mesma tela mostra a qualidade dos dados e quem baixou o quê.', en: 'If an ERP load changes the total of an already closed month, the difference is logged. The same screen shows data quality and who downloaded what.' },
      },
      {
        src: '/cases/painel-comercial/tutorial.webp',
        alt: { pt: 'Tutorial com a tela escurecida e o menu iluminado ao lado de um balão de explicação', en: 'Tutorial with the screen dimmed and the menu lit up next to an explanation bubble' },
        caption: { pt: 'Toda tela nova abre com um tutorial em máscara que ilumina uma parte por vez e explica onde apertar, para ninguém precisar de treinamento.', en: 'Every new screen opens with a masked tutorial that lights up one part at a time and explains where to press, so nobody needs training.' },
      },
      {
        src: '/cases/painel-comercial/celular.webp',
        alt: { pt: 'Três telas de celular: a visão geral, a fila de cobrança e o mapa', en: 'Three phone screens: the overview, the collection queue and the map' },
        caption: { pt: 'No celular o menu vira uma faixa que rola de lado e os filtros ficam recolhidos num botão. O supervisor confere a fila e liga de onde estiver.', en: 'On the phone the menu becomes a strip that scrolls sideways and the filters collapse into a button. The supervisor checks the queue and calls from wherever they are.' },
      },
    ],
  },
  {
    n: '24',
    slug: 'prospecta',
    name: 'Prospecta',
    status: 'live',
    context: 'Produto próprio',
    groups: ['outros'],
    line: {
      pt: 'Acha no Google Maps os negócios que precisam de site, dá uma nota de 0 a 100 que explica o porquê e deixa a mensagem de WhatsApp pronta para quem vende site.',
      en: 'Finds businesses on Google Maps that need a website, gives each a 0 to 100 score that explains itself and leaves the WhatsApp message ready for someone who sells websites.',
    },
    stat: {
      pt: [
        'A área é escolhida no mapa, com raio ajustável, e a coleta de um nicho leva de 1 a 3 minutos',
        'Cada site é analisado sozinho e o lead cai em sem site, só rede social, fora do ar, ruim ou ok',
        'Nota de 0 a 100 com a lista dos motivos ao lado, e o dono achado pelo CNPJ quando o site mostra',
        '460 testes automáticos e nada é enviado sozinho: a ferramenta prepara, eu aperto enviar',
      ],
      en: [
        'The area is picked on the map, with an adjustable radius, and collecting one niche takes 1 to 3 minutes',
        'Each site is analysed automatically and the lead lands as no site, social media only, offline, poor or fine',
        'A 0 to 100 score with the list of reasons beside it, and the owner found through the company ID when the site shows it',
        '460 automated tests and nothing is sent automatically: the tool prepares, I press send',
      ],
    },
    tags: ['React', 'TypeScript', 'Vite', 'Node', 'Hono', 'SQLite', 'MapLibre', 'Go', 'Vitest'],
    media: {
      frame: 'desktop',
      src: '/cases/prospecta/capa.webp',
      video: '/cases/prospecta/tour.mp4',
      poster: '/cases/prospecta/poster.webp',
      alt: {
        pt: 'Mapa com os leads marcados e, à esquerda, a ficha de uma clínica com nota 96, os motivos da nota e a mensagem de WhatsApp pronta',
        en: 'Map with the leads marked and, on the left, a clinic sheet with a score of 96, the reasons for the score and the WhatsApp message ready',
      },
    },
    nota: {
      pt: 'Os nomes, telefones, donos e endereços das telas e do vídeo são inventados, num banco de demonstração. O banco de verdade, com negócios reais, fica só no meu computador e não aparece aqui. O mapa é real e os negócios marcados nele não são.',
      en: 'The names, phone numbers, owners and addresses in the screens and the video are made up, in a demo database. The real database, with real businesses, stays on my computer only and does not appear here. The map is real and the businesses marked on it are not.',
    },
    problem: {
      pt: [
        'Eu vendo sites como freelancer, e o primeiro passo é sempre achar quem precisa de um. As listas de empresas que existem por aí vêm sem critério: nome, telefone e nada sobre o que importa, que é saber se o negócio tem site, se vale a conversa e com quem falar.',
        'Fazer isso à mão era abrir o Maps, procurar negócio por negócio, abrir o site de cada um e anotar numa planilha. Dava uma ou duas dúzias de contatos por tarde, e metade nem era dos bons.',
      ],
      en: [
        'I sell websites as a freelancer, and the first step is always finding who needs one. The business lists out there come with no criteria: name, phone number and nothing about what matters, which is whether the business has a site, whether it is worth the conversation and who to talk to.',
        'Doing it by hand meant opening Maps, going business by business, opening each site and noting it down in a spreadsheet. It gave a dozen or two contacts per afternoon, and half of them were not even good ones.',
      ],
    },
    solution: {
      pt: [
        'O Prospecta começa pelo mapa. Eu busco a cidade, marco o centro com um clique, ajusto o raio e digo o nicho. Um coletor compilado para o chip do Mac traz os negócios do Google Maps daquela área, e os que ficam fora do raio são cortados. Cada site é aberto e analisado em seguida: ele diz se o negócio não tem site, só tem Instagram, tem um site fora do ar ou um site ruim, com os sinais que justificam, como página sem versão para celular ou muito lenta.',
        'A nota vai de 0 a 100 e nunca aparece sozinha. Ao lado dela está a conta: sem site vale 45 pontos, muitas avaliações no Google somam, ter celular provável para WhatsApp soma, saber o nome do dono soma. A lista fica ordenada por ela, então o melhor contato é sempre o primeiro. O dono vem da Receita pelo CNPJ quando o site mostra o número, ou eu preencho na ficha.',
        'A abordagem é toda manual de propósito. A ficha tem a mensagem escrita a partir de um modelo, com o nome da empresa, o bairro, um elogio tirado das avaliações e o meu portfólio no fim, e eu ajusto antes de abrir o WhatsApp. Há modelos para quem não tem site, para quem só tem Instagram, para o retorno em três dias e para quem respondeu. O funil marca em que ponto cada lead está, e o botão Voltar a falar agenda o retorno para amanhã, três dias, uma semana ou três meses.',
        'A tela de resultados mostra a taxa de resposta, o funil, quanto está em negociação e qual primeira mensagem responde mais, para eu parar de adivinhar o que funciona. O sistema abre com um tutorial em máscara, tem tema claro e escuro, exporta em CSV e roda no endereço local do Mac, com um ícone no Dock.',
      ],
      en: [
        'Prospecta starts from the map. I search the city, mark the centre with a click, adjust the radius and name the niche. A collector compiled for the Mac chip brings the businesses from Google Maps for that area, and those outside the radius are cut. Each site is then opened and analysed: it says whether the business has no site, only an Instagram, an offline site or a poor one, with the signals that justify it, such as a page with no mobile version or a very slow one.',
        'The score goes from 0 to 100 and never shows up alone. Beside it is the sum: no site is worth 45 points, many Google reviews add up, a likely WhatsApp mobile number adds up, knowing the owner’s name adds up. The list is sorted by it, so the best contact is always first. The owner comes from the tax authority through the company ID when the site shows the number, or I fill it in on the sheet.',
        'The approach is manual on purpose. The sheet has the message written from a template, with the company name, the neighbourhood, a compliment taken from the reviews and my portfolio at the end, and I adjust it before opening WhatsApp. There are templates for businesses with no site, for those with only Instagram, for the three-day follow-up and for those who replied. The funnel marks where each lead stands, and the Follow up button schedules the return for tomorrow, three days, a week or three months.',
        'The results screen shows the reply rate, the funnel, how much is in negotiation and which first message gets the most replies, so I stop guessing what works. The system opens with a masked tutorial, has light and dark themes, exports to CSV and runs on a local address on the Mac, with a Dock icon.',
      ],
    },
    gallery: [
      {
        src: '/cases/prospecta/lista.webp',
        alt: { pt: 'Mapa com os leads marcados por pontos azuis e, à esquerda, a lista ordenada pela nota com filtros por tipo de presença', en: 'Map with leads marked by blue dots and, on the left, the list sorted by score with filters by type of presence' },
        caption: { pt: 'A lista é ordenada pela nota e cada linha mostra a situação do site, as avaliações e se tem celular. Clicar num lead leva o mapa até ele.', en: 'The list is sorted by score and each row shows the site status, the reviews and whether there is a mobile number. Clicking a lead takes the map to it.' },
      },
      {
        src: '/cases/prospecta/filtros.webp',
        alt: { pt: 'Painel de filtros avançados com etapa do funil, mínimo de avaliações, nota, categoria e bairro', en: 'Advanced filters panel with funnel stage, minimum reviews, rating, category and neighbourhood' },
        caption: { pt: 'Os filtros afinam a lista por etapa do funil, número de avaliações, nota, categoria, bairro e só quem tem celular. O mapa acompanha o que a lista mostra.', en: 'Filters narrow the list by funnel stage, number of reviews, rating, category, neighbourhood and only those with a mobile number. The map follows what the list shows.' },
      },
      {
        src: '/cases/prospecta/busca.webp',
        alt: { pt: 'Mapa com um círculo de raio marcado, o campo de nicho preenchido com pizzaria e o botão Buscar ativo', en: 'Map with a radius circle marked, the niche field filled with pizzeria and the Search button active' },
        caption: { pt: 'Uma busca nova: um clique no mapa marca o centro, o controle ajusta o raio e o nicho é digitado. A coleta roda em segundo plano, uma por vez.', en: 'A new search: one click on the map marks the centre, the control adjusts the radius and the niche is typed. Collection runs in the background, one at a time.' },
      },
      {
        src: '/cases/prospecta/hoje.webp',
        alt: { pt: 'Aba Para hoje com três leads, o aviso de retorno atrasado em vermelho e os botões Avançou e Recusou', en: 'Today tab with three leads, the overdue follow-up notice in red and the Moved forward and Declined buttons' },
        caption: { pt: 'Para hoje junta quem tem retorno marcado ou atrasado. Em cada linha, dois botões levam o lead adiante no funil ou o descartam.', en: 'Today gathers whoever has a follow-up due or overdue. On each row, two buttons move the lead forward in the funnel or discard it.' },
      },
      {
        src: '/cases/prospecta/resultados.webp',
        alt: { pt: 'Tela de resultados com taxa de resposta, valor em negociação, funil em barras e a tabela de qual mensagem responde mais', en: 'Results screen with reply rate, amount in negotiation, a bar funnel and the table of which message gets the most replies' },
        caption: { pt: 'Resultados mostra a taxa de resposta, o funil e, por modelo de mensagem, quantas foram enviadas e quantas responderam, com um aviso quando a amostra ainda é pequena.', en: 'Results shows the reply rate, the funnel and, per message template, how many were sent and how many replied, with a warning while the sample is still small.' },
      },
      {
        src: '/cases/prospecta/mensagens.webp',
        alt: { pt: 'Lista de modelos de mensagem com as variáveis disponíveis e os botões Editar e Apagar', en: 'List of message templates with the available variables and the Edit and Delete buttons' },
        caption: { pt: 'Os modelos aceitam variáveis como nome, bairro, dono, categoria e um elogio tirado das avaliações. Dá para editar, apagar e escolher qual é o padrão.', en: 'Templates accept variables such as name, neighbourhood, owner, category and a compliment taken from the reviews. You can edit, delete and choose the default.' },
      },
      {
        src: '/cases/prospecta/tutorial.webp',
        alt: { pt: 'Tutorial com a tela escurecida e o campo de cidade iluminado ao lado de um balão de explicação', en: 'Tutorial with the screen dimmed and the city field lit up next to an explanation bubble' },
        caption: { pt: 'O tutorial escurece a tela e ilumina uma parte por vez, em vinte passos. Abre sozinho na primeira visita e volta pelo botão Tutorial.', en: 'The tutorial dims the screen and lights up one part at a time, in twenty steps. It opens by itself on the first visit and returns through the Tutorial button.' },
      },
      {
        src: '/cases/prospecta/escuro.webp',
        alt: { pt: 'Tema escuro em azul-marinho com o mapa em tons escuros, o raio da busca e a ficha de um lead', en: 'Dark theme in navy blue with the map in dark tones, the search radius and a lead sheet' },
        caption: { pt: 'O tema escuro troca também o estilo do mapa. O claro é o padrão e a escolha fica salva.', en: 'The dark theme also swaps the map style. Light is the default and the choice is saved.' },
      },
    ],
  },
  {
    n: '25',
    slug: 'cintila',
    name: 'Cintila',
    status: 'live',
    context: 'Projeto de portfólio',
    groups: ['sites'],
    line: {
      pt: 'Uma loja de semijoias pensada para a cliente que vende pelo WhatsApp: vitrine bonita, sacola, cupom e painel simples, com o pedido fechando na conversa.',
      en: 'A costume-jewellery store built for a seller who closes sales on WhatsApp: a pretty shop window, bag, coupon and a simple admin, with the order wrapping up in the chat.',
    },
    stat: {
      pt: [
        '13 peças em 4 categorias, com fotos reais, cores trocáveis, favoritos e busca',
        'Sacola com frete grátis por faixa, cupom de primeira compra e pedido enviado ao WhatsApp',
        'Painel para cadastrar peças, preços e estoque, e páginas de política já no rodapé',
        'Astro, GSAP e Lenis, sem framework de interface: páginas estáticas e leves',
      ],
      en: [
        '13 pieces in 4 categories, with real photos, switchable colours, favourites and search',
        'A bag with free shipping above a threshold, a first-purchase coupon and the order sent to WhatsApp',
        'An admin to register pieces, prices and stock, and policy pages already in the footer',
        'Astro, GSAP and Lenis, no UI framework: static, light pages',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Three.js'],
    media: {
      frame: 'desktop',
      src: '/cases/semijoias/capa.webp',
      video: '/cases/semijoias/tour.mp4',
      poster: '/cases/semijoias/poster.webp',
      alt: {
        pt: 'Primeira tela da loja Cintila: título Peças delicadas para usar todo dia, botões Ver a coleção e Falar no WhatsApp e uma foto de anéis e correntes douradas num arco',
        en: 'First screen of the Cintila store: the headline Delicate pieces for everyday wear, the See the collection and Talk on WhatsApp buttons and a photo of gold rings and chains in an arch',
      },
    },
    links: [{ kind: 'site', href: 'https://semijoias-nine.vercel.app' }],
    nota: {
      pt: 'A Cintila é uma loja FICTÍCIA, feita para este portfólio: nome, preços e dados da empresa são de exemplo. As fotos das peças vêm do Unsplash, de uso livre, e o WhatsApp do pedido é um número de teste.',
      en: 'Cintila is a FICTITIOUS store, built for this portfolio: name, prices and company details are examples. The product photos come from Unsplash, free to use, and the order WhatsApp is a test number.',
    },
    problem: {
      pt: [
        'Quem vende semijoia pequeno costuma começar pelo Instagram e pelo WhatsApp. Funciona, mas cada pedido vira uma conversa longa: qual peça, que cor, quanto fica, se tem estoque. A vendedora repete a mesma explicação o dia todo.',
        'Uma plataforma pronta resolveria, mas cobra mensalidade, comissão e entrega uma loja igual à de todo mundo. Joia vende por delicadeza, e isso se perde num modelo genérico.',
      ],
      en: [
        'People who sell costume jewellery on a small scale usually start on Instagram and WhatsApp. It works, but every order turns into a long chat: which piece, what colour, how much, whether it is in stock. The seller repeats the same explanation all day.',
        'A ready-made platform would solve it, but it charges a subscription, takes a commission and delivers a store like everyone else’s. Jewellery sells through delicacy, and that gets lost in a generic template.',
      ],
    },
    solution: {
      pt: [
        'A Cintila é uma vitrine própria que termina onde a vendedora já trabalha. A pessoa escolhe a peça, troca a cor, junta tudo na sacola e o pedido já sai montado para o WhatsApp, com nome, peças, cores e total. O frete é combinado na conversa, que é como ela já faz.',
        'O visual tem a calma que joia pede: tipografia fina, tons de marfim e dourado, fotos grandes e cartões que mostram uma segunda foto ao passar o mouse. No celular, as categorias aparecem logo no começo, a barra de compra da peça não cobre o conteúdo e a sacola abre por cima da tela.',
        'Para vender mais sem complicar, há cupom de primeira compra, barra de frete grátis que avança conforme a sacola enche, favoritos e busca instantânea. Um painel simples deixa a dona cadastrar peças, preços e estoque sem mexer em código.',
        'A loja é toda estática, por isso abre rápido mesmo em rede ruim. Os dados da empresa e as políticas de troca, envio e privacidade já estão no rodapé como exemplo, porque a lei pede isso de quem vende online.',
      ],
      en: [
        'Cintila is a storefront of its own that ends where the seller already works. The person picks a piece, switches the colour, gathers everything in the bag and the order leaves already assembled for WhatsApp, with name, pieces, colours and total. Shipping is agreed in the chat, which is how she already does it.',
        'The look has the calm that jewellery asks for: thin typography, ivory and gold tones, big photos and cards that show a second photo on hover. On the phone the categories appear right at the start, the buy bar of a piece does not cover the content and the bag opens over the screen.',
        'To sell more without complication there is a first-purchase coupon, a free-shipping bar that advances as the bag fills, favourites and instant search. A simple admin lets the owner register pieces, prices and stock without touching code.',
        'The store is fully static, so it opens fast even on a bad network. The company details and the exchange, shipping and privacy policies are already in the footer as examples, because the law asks that of anyone selling online.',
      ],
    },
    gallery: [
      {
        src: '/cases/semijoias/brincos.webp',
        alt: { pt: 'Página de Brincos com o banner de nós dourados, filtros por cor e ordenação, e a grade de peças com fotos reais', en: 'Earrings page with the gold-knot banner, colour and sort filters and the grid of pieces with real photos' },
        caption: { pt: 'Cada categoria tem banner próprio, filtro por cor e ordenação por novidade ou preço. A segunda foto do cartão aparece ao passar o mouse.', en: 'Each category has its own banner, a colour filter and sorting by newness or price. The card’s second photo appears on hover.' },
      },
      {
        src: '/cases/semijoias/colares.webp',
        alt: { pt: 'Página de Colares com banner de correntes douradas e cartões de corrente de elos, gargantilha e pingente de coração', en: 'Necklaces page with a gold-chain banner and cards for a link chain, a medallion choker and a heart pendant' },
        caption: { pt: 'A grade mantém preço e botão sempre na mesma linha, mesmo quando o nome da peça ocupa duas linhas.', en: 'The grid keeps price and button on the same line, even when a piece’s name takes two lines.' },
      },
      {
        src: '/cases/semijoias/ficha.webp',
        alt: { pt: 'Página de um anel solitário dourado com preço, seletor de cor, botão Adicionar à sacola e garantias de atendimento', en: 'Page of a gold solitaire ring with price, colour picker, an Add to bag button and service guarantees' },
        caption: { pt: 'A ficha da peça troca a cor sem recarregar, explica que o pedido se fecha pelo WhatsApp e deixa a dúvida a um clique.', en: 'The piece page switches colour without reloading, explains that the order is closed on WhatsApp and keeps a question one click away.' },
      },
      {
        src: '/cases/semijoias/carrinho.webp',
        alt: { pt: 'Sacola aberta à direita com dois itens, barra de frete grátis, campos de nome e cupom e o botão Finalizar pelo WhatsApp', en: 'Bag open on the right with two items, a free-shipping bar, name and coupon fields and the Checkout on WhatsApp button' },
        caption: { pt: 'A sacola mostra quanto falta para o frete grátis e finaliza montando a mensagem do pedido no WhatsApp.', en: 'The bag shows how much is missing for free shipping and checks out by building the order message on WhatsApp.' },
      },
      {
        src: '/cases/semijoias/celular.webp',
        alt: { pt: 'Duas telas de celular: o começo da loja com as categorias em círculos e a lista de anéis em duas colunas', en: 'Two phone screens: the start of the store with the categories in circles and the rings list in two columns' },
        caption: { pt: 'No celular as categorias vêm logo no começo e as peças ficam em duas colunas, com a sacola sempre ao alcance do polegar.', en: 'On the phone the categories come right at the start and the pieces sit in two columns, with the bag always within reach of the thumb.' },
      },
    ],
  },
  {
    n: '26',
    slug: 'agentflow',
    name: 'AgentFlow',
    status: 'wip',
    context: 'Produto próprio',
    groups: ['outros'],
    line: {
      pt: 'Um terminal para trabalhar com vários agentes de IA de programar: mostra a cota de cada um, recomenda qual usar e só executa a tarefa depois que eu digito a confirmação.',
      en: 'A terminal for working with several AI coding agents: it shows each one’s quota, recommends which to use and only runs the task after I type the confirmation.',
    },
    stat: {
      pt: [
        'Interface inteira no terminal: conversa com rolagem de um lado, monitor de cotas fixo do outro',
        'Lê as cotas do Claude Code, do Codex e do Antigravity pelo cache local, sem pedir senha nem token',
        'Execução supervisionada: o plano é mostrado e só roda depois de digitar EXECUTAR',
        'Python puro, sem dependência de runtime, mais de 500 testes automáticos',
      ],
      en: [
        'Entire interface in the terminal: a scrolling conversation on one side, a fixed quota monitor on the other',
        'Reads the quotas of Claude Code, Codex and Antigravity from the local cache, without asking for a password or token',
        'Supervised execution: the plan is shown and only runs after typing EXECUTAR',
        'Plain Python, no runtime dependency, more than 500 automated tests',
      ],
    },
    tags: ['Python', 'Terminal', 'TUI', 'CLI', 'SQLite'],
    media: {
      frame: 'desktop',
      src: '/cases/agentflow/capa.webp',
      video: '/cases/agentflow/tour.mp4',
      poster: '/cases/agentflow/poster.webp',
      alt: {
        pt: 'Terminal com a abertura do AgentFlow: logotipo em blocos, a lista de agentes com barras de cota e, à direita, o monitor fixo com as janelas de cada agente',
        en: 'Terminal showing the AgentFlow opening: a block-built logo, the agents list with quota bars and, on the right, the fixed monitor with each agent’s windows',
      },
    },
    nota: {
      pt: 'O AgentFlow ainda está em desenvolvimento. Nas execuções do vídeo e das telas os agentes são simulados, e a tela diz isso com o selo SIMULAÇÃO: nenhum modelo de verdade foi chamado. As leituras de cota vêm da minha própria máquina, no momento da gravação.',
      en: 'AgentFlow is still in development. In the executions in the video and screens the agents are simulated, and the screen says so with a SIMULATION badge: no real model was called. The quota readings come from my own machine at the time of recording.',
    },
    problem: {
      pt: [
        'Eu trabalho com três agentes de IA para programar, cada um com a sua cota de uso por janela de cinco horas e por semana. Saber qual ainda tinha folga significava abrir três lugares diferentes, e eu escolhia pelo hábito, não pelo que sobrava.',
        'Quando a cota acabava no meio de uma tarefa, eu só descobria na hora. E deixar um agente mexer num projeto exigia confiar que ele pediria permissão no momento certo. Como eu já passo o dia no terminal, a ferramenta precisava viver lá.',
      ],
      en: [
        'I work with three AI coding agents, each with its own usage quota per five-hour window and per week. Knowing which one still had room meant opening three different places, and I chose out of habit, not by what was left.',
        'When the quota ran out in the middle of a task, I only found out then. And letting an agent touch a project meant trusting it would ask for permission at the right moment. Since I already spend the day in the terminal, the tool had to live there.',
      ],
    },
    solution: {
      pt: [
        'O AgentFlow abre no terminal com o comando flow. A tela é dividida em duas partes: à esquerda a conversa, que rola por dentro, e à direita um monitor fixo com os agentes instalados e as janelas de cota de cada um. Cada leitura traz a idade, recente ou antiga, e desconhecido nunca vira zero, porque falta de informação não é cota esgotada.',
        'Eu descrevo a tarefa em texto livre e o Smart Router responde com uma recomendação explicada: qual agente, o estado da cota e o que ficou incerto. Em seguida a tela mostra o plano completo, com agente, escopo, diretório, modo, limites e cobrança, e só segue quando eu digito EXECUTAR. Qualquer outra coisa cancela.',
        'Durante a execução o estado vem do processo, nunca de uma barra de progresso inventada. Se a janela de um agente acaba, a interface anima a passagem de contexto para outro e registra o motivo. Se o agente pede uma permissão que o modo supervisionado não concede, a tarefa termina como Needs attention em vez de receber acesso sozinha.',
        'A administração tem um espaço próprio, os comandos :flow, que nunca colidem com os comandos do agente. Tudo é feito só com Python da biblioteca padrão, e o visual usa cor, o logotipo em blocos e barras de texto, com a leitura equivalente em palavras para não depender só de cor.',
      ],
      en: [
        'AgentFlow opens in the terminal with the flow command. The screen is split in two: on the left the conversation, which scrolls inside, and on the right a fixed monitor with the installed agents and each one’s quota windows. Every reading carries its age, recent or old, and unknown never becomes zero, because missing information is not an exhausted quota.',
        'I describe the task in free text and the Smart Router answers with an explained recommendation: which agent, the quota state and what stayed uncertain. Then the screen shows the full plan, with agent, scope, directory, mode, limits and billing, and only goes on when I type EXECUTAR. Anything else cancels.',
        'During execution the state comes from the process, never from an invented progress bar. If an agent’s window runs out, the interface animates the context moving to another one and records the reason. If the agent asks for a permission the supervised mode does not grant, the task ends as Needs attention instead of getting access on its own.',
        'Administration has a namespace of its own, the :flow commands, which never collide with the agent’s commands. Everything runs on the Python standard library only, and the look uses colour, the block-built logo and text bars, with the equivalent reading in words so it does not rely on colour alone.',
      ],
    },
    gallery: [
      {
        src: '/cases/agentflow/confirm.webp',
        alt: { pt: 'Terminal com a recomendação do Smart Router e o bloco Executar tarefa com agente, escopo, diretório, modo, limites e a instrução para digitar EXECUTAR', en: 'Terminal with the Smart Router recommendation and the Run task block with agent, scope, directory, mode, limits and the instruction to type EXECUTAR' },
        caption: { pt: 'Nada roda sem este bloco. Ele repete agente, escopo, diretório e limites, e só aceita a palavra EXECUTAR: qualquer outra coisa cancela.', en: 'Nothing runs without this block. It repeats agent, scope, directory and limits, and only accepts the word EXECUTAR: anything else cancels.' },
      },
      {
        src: '/cases/agentflow/concluida.webp',
        alt: { pt: 'Terminal com a execução concluída, a resposta simulada, o uso de tokens de entrada e saída e o monitor com o estado Concluída', en: 'Terminal with the completed execution, the simulated reply, input and output token usage and the monitor showing the Completed state' },
        caption: { pt: 'A execução termina com resumo, tokens e o aviso de que eles não medem a cota. O monitor à direita acompanha o estado do começo ao fim.', en: 'The execution ends with a summary, tokens and a note that they do not measure the quota. The monitor on the right follows the state from start to finish.' },
      },
      {
        src: '/cases/agentflow/handoff.webp',
        alt: { pt: 'Terminal com o aviso de janela de 5 horas atingida e a animação de handoff do Claude para o Codex', en: 'Terminal with the 5-hour window reached notice and the handoff animation from Claude to Codex' },
        caption: { pt: 'Quando a janela de um agente acaba, o contexto passa para outro com o motivo registrado. O destino precisa confirmar o recebimento e a origem segue intacta.', en: 'When an agent’s window runs out, the context moves to another with the reason recorded. The destination has to confirm receipt and the source stays intact.' },
      },
      {
        src: '/cases/agentflow/aprovacao.webp',
        alt: { pt: 'Terminal com o aviso Precisa de atenção: aprovação pendente, explicando que o modo supervisionado não concede a permissão pedida', en: 'Terminal with the Needs attention: pending approval notice, explaining that supervised mode does not grant the requested permission' },
        caption: { pt: 'Quando o agente pede uma permissão que o modo não concede, a tarefa para e explica. O AgentFlow não aprova nada por mim.', en: 'When the agent asks for a permission the mode does not grant, the task stops and explains. AgentFlow approves nothing on my behalf.' },
      },
      {
        src: '/cases/agentflow/ajuda.webp',
        alt: { pt: 'Terminal com a lista de comandos :flow, cada um com uma linha de explicação, e o guia de como conversar', en: 'Terminal with the list of :flow commands, each with a one-line explanation, and the guide on how to chat' },
        caption: { pt: 'A administração vive no próprio espaço, com :flow na frente, e nunca colide com os comandos do agente. A ajuda diz o que cada um faz.', en: 'Administration lives in its own space, with :flow in front, and never collides with the agent’s commands. Help says what each one does.' },
      },
      {
        src: '/cases/agentflow/agentes.webp',
        alt: { pt: 'Terminal com o comando :flow agents mostrando os agentes instalados, versões, barras de cota e o catálogo de modelos observado', en: 'Terminal with the :flow agents command showing installed agents, versions, quota bars and the observed model catalogue' },
        caption: { pt: 'Cada agente mostra a versão, as barras de cota e o catálogo de modelos lido da máquina, com a ressalva de que a autorização não foi comprovada.', en: 'Each agent shows the version, the quota bars and the model catalogue read from the machine, with the caveat that authorization was not verified.' },
      },
    ],
  },
  {
    n: '27',
    slug: 'mural',
    name: 'Mural',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'O fundo de tela oficial em todos os computadores da empresa, trocado sozinho em feriado, campanha e aviso urgente, com uma janela de Ciente que avisa quem já leu.',
      en: 'The official wallpaper on every company computer, swapped by itself for holidays, campaigns and urgent notices, with an Acknowledge window that reports who has read it.',
    },
    stat: {
      pt: [
        'Um programa de 7 MB para Windows, que instala sem senha de administrador e se atualiza sozinho',
        'Aviso para todos, por setor ou para uma pessoa, com hora de entrar e de sair do ar',
        'Mostra quantos PCs estão com cada aviso na tela e quem apertou Ciente, com a hora',
        'Mais de 70 testes entre o painel, o programa e o caminho completo no navegador',
      ],
      en: [
        'A 7 MB Windows program that installs without an administrator password and updates itself',
        'Notices for everyone, by department or for one person, with a time to go up and come down',
        'Shows how many PCs have each notice on screen and who pressed Acknowledge, with the time',
        'More than 70 tests across the panel, the program and the full path in the browser',
      ],
    },
    tags: ['Next.js', 'Go', 'Supabase', 'Windows', 'Cloudflare Tunnel', 'pm2'],
    media: {
      frame: 'desktop',
      src: '/cases/mural/capa.webp',
      video: '/cases/mural/tour.mp4',
      poster: '/cases/mural/poster.webp',
      alt: {
        pt: 'Painel do Mural com o aviso que está na tela dos PCs em destaque e a lista dos avisos no ar, cada um com quantos PCs estão mostrando',
        en: 'Mural panel with the notice currently on the PCs highlighted and the list of live notices, each with how many PCs are showing it',
      },
    },
    nota: {
      pt: 'As telas e o vídeo foram gravados numa empresa de demonstração: os nomes das pessoas, os PCs e os avisos são inventados. O sistema real roda atrás de login, e só a página de download é aberta aos funcionários.',
      en: 'The screens and the video were recorded on a demo company: the people, PCs and notices are made up. The real system runs behind a login, and only the download page is open to employees.',
    },
    problem: {
      pt: [
        'Cada computador da empresa tinha um fundo de tela diferente, escolhido por quem usava. Aviso importante ia por grupo de WhatsApp, papel na parede ou de boca em boca, e ninguém sabia dizer quem tinha lido. Num feriado ou numa campanha, o TI passava de máquina em máquina.',
        'A ferramenta do próprio Windows para isso exige servidor de domínio, e a empresa não tem. Os computadores ficam em redes diferentes, então a solução precisava funcionar pela internet, sem pedir senha de administrador e sem mexer nos outros sistemas da empresa.',
      ],
      en: [
        'Every company computer had a different wallpaper, picked by whoever used it. Important notices went through a WhatsApp group, paper on the wall or word of mouth, and nobody could say who had read them. On a holiday or for a campaign, IT went from machine to machine.',
        'Windows’ own tool for this needs a domain server, and the company does not have one. The computers sit on different networks, so the solution had to work over the internet, without asking for an administrator password and without touching the company’s other systems.',
      ],
    },
    solution: {
      pt: [
        'O funcionário abre uma página, diz o nome e o setor e baixa o mural.exe, um programa em Go de 7 MB que se instala só para o usuário dele. A cada dez minutos o programa pergunta ao servidor o que deve estar na tela, troca o fundo quando muda e volta para o fundo padrão quando o aviso sai do ar. Quando sai versão nova, ele baixa, confere o código de verificação do arquivo e se troca sozinho.',
        'No painel, o TI cria o aviso em três passos: imagem, datas e para quem. Não precisa de outro programa para a arte: um editor monta a imagem com a logo e as cores da marca em quatro modelos, com o texto sempre dentro da área que nenhuma tela corta. Antes de salvar, dá para ver como fica no Windows. Os feriados nacionais e do DF já estão listados, e um clique cria o aviso com as datas preenchidas.',
        'O aviso urgente passa na frente de qualquer outro e abre uma janela do Windows com a mensagem e o botão Ciente. Quem aperta não vê de novo, e o painel mostra quem confirmou e a que horas. Cada aviso diz em quantos PCs está na tela agora, e um PC que some por mais de três dias acende um alerta no menu.',
        'O banco foi feito para várias empresas desde o começo, cada uma vendo só o que é dela, e o programa nunca fala direto com o banco: passa por uma rota do servidor que acha a empresa pela chave do instalador. Como nos outros sistemas, cada tela nova chega com um tutorial que ilumina uma parte por vez.',
      ],
      en: [
        'The employee opens a page, enters their name and department and downloads mural.exe, a 7 MB Go program that installs for their user only. Every ten minutes it asks the server what should be on screen, swaps the wallpaper when that changes and goes back to the default when the notice comes down. When a new version is out, it downloads it, checks the file’s hash and replaces itself.',
        'In the panel, IT creates a notice in three steps: image, dates and audience. No other program is needed for the artwork: an editor builds the image with the logo and brand colours in four templates, keeping the text inside the area no screen crops. Before saving, you can see how it looks on Windows. National and Federal District holidays are already listed, and one click creates the notice with the dates filled in.',
        'An urgent notice goes ahead of any other and opens a Windows dialog with the message and an Acknowledge button. Whoever presses it does not see it again, and the panel shows who confirmed and when. Each notice says how many PCs have it on screen right now, and a PC missing for more than three days lights up an alert in the menu.',
        'The database was built for many companies from the start, each seeing only its own data, and the program never talks to the database directly: it goes through a server route that finds the company by the installer’s key. As in the other systems, every new screen ships with a tutorial that lights up one part at a time.',
      ],
    },
    gallery: [
      {
        src: '/cases/mural/baixar.webp',
        alt: { pt: 'Página de download com o título O fundo de tela que avisa e um monitor mostrando um aviso urgente com a janela de Ciente', en: 'Download page with the headline The wallpaper that tells you and a monitor showing an urgent notice with the Acknowledge dialog' },
        caption: { pt: 'A página que o funcionário abre. O monitor troca sozinho entre o fundo padrão, um feriado e um aviso urgente, que é o que o programa vai fazer no computador dele.', en: 'The page employees open. The monitor cycles between the default wallpaper, a holiday and an urgent notice, which is what the program will do on their computer.' },
      },
      {
        src: '/cases/mural/como-funciona.webp',
        alt: { pt: 'Seção Recados da empresa direto na sua tela com quatro cartões numerados de 01 a 04', en: 'Section Company messages straight to your screen with four cards numbered 01 to 04' },
        caption: { pt: 'Quatro passos explicam o que acontece depois de instalar. O último cartão é o aviso urgente, o único que pede uma ação de quem está no computador.', en: 'Four steps explain what happens after installing. The last card is the urgent notice, the only one that asks something of whoever is at the computer.' },
      },
      {
        src: '/cases/mural/formulario.webp',
        alt: { pt: 'Janela Antes de baixar com os campos nome e setor preenchidos', en: 'Before downloading dialog with the name and department fields filled in' },
        caption: { pt: 'Antes do download a página pede nome e setor. Os dois vão dentro do próprio instalador, e o PC já aparece no painel com dono e setor.', en: 'Before the download the page asks for name and department. Both travel inside the installer itself, and the PC shows up in the panel with its owner and department.' },
      },
      {
        src: '/cases/mural/editor.webp',
        alt: { pt: 'Editor de arte com o modelo Feriado, campos de rótulo, título, texto e rodapé e a prévia amarela do Dia da Consciência Negra', en: 'Artwork editor with the Holiday template, label, title, text and footer fields and the yellow preview for Black Consciousness Day' },
        caption: { pt: 'O editor de arte monta a imagem em 1920 por 1080 no navegador. O título diminui sozinho se for longo e tudo fica dentro do quadro tracejado.', en: 'The artwork editor builds a 1920 by 1080 image in the browser. The title shrinks by itself when it is long and everything stays inside the dashed frame.' },
      },
      {
        src: '/cases/mural/previa.webp',
        alt: { pt: 'Prévia de uma tela do Windows com o aviso urgente de fundo e a janela com o botão Ciente', en: 'Preview of a Windows screen with the urgent notice as wallpaper and the dialog with the Acknowledge button' },
        caption: { pt: 'Ver como fica no PC mostra a imagem como fundo de tela e, no urgente, a mesma janela que o programa abre. Erro de texto aparece aqui, não na tela de todo mundo.', en: 'See how it looks on the PC shows the image as wallpaper and, for urgent ones, the same dialog the program opens. A typo shows up here, not on everyone’s screen.' },
      },
      {
        src: '/cases/mural/ciente.webp',
        alt: { pt: 'Lista Quem apertou Ciente com seis de oito pessoas confirmadas, cada uma com setor, PC e a hora', en: 'Who pressed Acknowledge list with six of eight people confirmed, each with department, PC and time' },
        caption: { pt: 'No aviso urgente, cada pessoa aparece com o setor, o PC e a hora do Ciente. Quem ainda não confirmou fica separado de quem está com o PC desligado.', en: 'On an urgent notice, each person shows with department, PC and the time they acknowledged. Those who have not confirmed yet are kept apart from those whose PC is off.' },
      },
      {
        src: '/cases/mural/pcs.webp',
        alt: { pt: 'Tela PCs com alerta de um computador sem sinal, três números e a lista de computadores com pessoa, setor e último sinal', en: 'PCs screen with an alert for one computer without signal, three numbers and the list of computers with person, department and last signal' },
        caption: { pt: 'Cada PC mostra quem usa, o setor, a versão e o aviso que está na tela. Sem sinal há mais de três dias vira alerta, porque pode ser máquina formatada ou programa removido.', en: 'Each PC shows who uses it, the department, the version and the notice on screen. More than three days without a signal becomes an alert, since it may be a wiped machine or a removed program.' },
      },
      {
        src: '/cases/mural/feriados.webp',
        alt: { pt: 'Lista de feriados com data, tipo nacional, Distrito Federal ou ponto facultativo e botões de criar aviso', en: 'Holiday list with date, type national, Federal District or optional, and create notice buttons' },
        caption: { pt: 'Os feriados dos próximos doze meses, nacionais e do DF, calculados pelo próprio sistema, inclusive Carnaval e Sexta-feira Santa. Quem já tem aviso mostra o atalho para ele.', en: 'Holidays for the next twelve months, national and Federal District, worked out by the system itself, Carnival and Good Friday included. Those that already have a notice link to it.' },
      },
      {
        src: '/cases/mural/tutorial.webp',
        alt: { pt: 'Tutorial com o painel escurecido e o atalho Aviso urgente iluminado ao lado de um balão de explicação', en: 'Tutorial with the panel dimmed and the Urgent notice shortcut lit up next to an explanation bubble' },
        caption: { pt: 'O tutorial escurece a tela e ilumina uma parte por vez. Abre sozinho na primeira visita e volta pelo botão Ver tour.', en: 'The tutorial dims the screen and lights up one part at a time. It opens by itself on the first visit and comes back through the See tour button.' },
      },
      {
        src: '/cases/mural/celular.webp',
        alt: { pt: 'Três telas de celular: a página de download, os comunicados e os PCs', en: 'Three phone screens: the download page, notices and PCs' },
        caption: { pt: 'No celular o menu vira uma faixa no topo, com os dois atalhos de aviso sempre à mão. Dá para tirar um aviso do ar de onde estiver.', en: 'On the phone the menu becomes a strip at the top, with both notice shortcuts always at hand. A notice can be taken down from anywhere.' },
      },
    ],
  },
  {
    n: '28',
    slug: 'desafio-gowin',
    name: 'Desafio Go Win',
    status: 'live',
    context: 'Cliente',
    groups: ['sites', 'outros'],
    line: {
      pt: 'Um desafio fitness de 31 dias inteiro: a landing que vende, o questionário que monta o plano, o pagamento, o acesso pelo WhatsApp e o app onde a pessoa treina, faz check-in e disputa o ranking.',
      en: 'A complete 31-day fitness challenge: the landing that sells, the quiz that builds the plan, the payment, access over WhatsApp and the app where people train, check in and compete on the ranking.',
    },
    stat: {
      pt: [
        'Da primeira visita ao primeiro treino sem ninguém do suporte no meio',
        'Questionário de 10 perguntas que vira o plano mostrado antes do pagamento',
        'Treino montado sozinho pela anamnese, a partir de uma biblioteca de mais de mil exercícios',
        'Pontos por treino, cardio, água e tarefas surpresa, com multiplicador pela sequência',
      ],
      en: [
        'From the first visit to the first workout with nobody from support in between',
        'A 10-question quiz that becomes the plan shown before payment',
        'Workouts built automatically from the health questionnaire, out of a library of more than a thousand exercises',
        'Points for workouts, cardio, water and surprise tasks, with a streak multiplier',
      ],
    },
    tags: ['Next.js', 'React', 'Supabase', 'AbacatePay', 'WhatsApp', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/desafio-gowin/capa.webp',
      video: '/cases/desafio-gowin/tour.mp4',
      poster: '/cases/desafio-gowin/poster.webp',
      alt: {
        pt: 'Landing do Desafio Go Win com o título Sua melhor versão te espera no fim do ano, a lista do que vem no desafio e o botão de inscrição',
        en: 'Desafio Go Win landing with the headline Your best version is waiting at the end of the year, the list of what the challenge includes and the sign-up button',
      },
    },
    links: [{ kind: 'site', href: 'https://desafio.gowinfit.com.br' }],
    nota: {
      pt: 'O questionário do vídeo foi preenchido com uma pessoa inventada e parou antes do pagamento. O app aparece no modo de demonstração, com participantes e posts de exemplo: nenhum dado de quem se inscreveu de verdade está nas telas.',
      en: 'The quiz in the video was filled in with a made-up person and stopped before payment. The app is shown in demo mode, with sample participants and posts: no data from real sign-ups appears on screen.',
    },
    problem: {
      pt: [
        'O treinador queria transformar o desafio de 30 dias num produto que se repete algumas vezes por ano. Aplicativo de treino pronto resolve a ficha, mas deixa de fora o resto: a venda, a cobrança, a entrega do acesso, o grupo e a pontuação, que acabam feitos à mão, pessoa por pessoa.',
        'Para dar conta disso sem crescer a equipe, o caminho inteiro precisava andar sozinho: vender, cobrar, entregar o acesso, montar um treino seguro para cada nível e manter as pessoas voltando por 31 dias.',
      ],
      en: [
        'The trainer wanted to turn the 30-day challenge into a product that repeats a few times a year. An off-the-shelf workout app handles the plan but leaves out the rest: selling, charging, delivering access, the group and the points, which end up done by hand, person by person.',
        'To manage that without growing the team, the whole path had to run on its own: sell, charge, deliver access, build a safe workout for each level and keep people coming back for 31 days.',
      ],
    },
    solution: {
      pt: [
        'A landing é uma tela só, com a promessa, o que vem no desafio, as datas e o preço da pré-venda. O botão leva a um questionário de dez perguntas: objetivo, como a pessoa se sente, o que travou até hoje, quantos dias e onde vai treinar, e um campo para escrever o maior objetivo com as próprias palavras. No fim aparece o plano dela, com as respostas de volta, e só aí o preço e o botão de pagar, por Pix ou cartão no AbacatePay.',
        'Quando o pagamento cai, o sistema já cria a conta. A página de confirmação tem um vídeo do treinador e um botão que abre o WhatsApp com um código pronto; um robô responde com o link do app, a senha provisória e o grupo da comunidade. Escolhi assim porque um número novo de WhatsApp não consegue começar conversa, então quem escreve primeiro é sempre a pessoa.',
        'No primeiro acesso vem a anamnese, com as perguntas do treinador e da nutricionista. Ela classifica o nível e acende uma bandeira verde, amarela ou vermelha: verde recebe a ficha na hora, montada sozinha a partir da biblioteca de exercícios; amarela espera a aprovação do treinador; vermelha só treina depois da liberação. Um tutorial em máscara apresenta cada parte do app.',
        'O dia a dia acontece em quatro abas: Hoje, com as tarefas e os pontos; Treino, com a ficha do dia; Feed, onde o check-in com foto vira post, curtida e comentário; e o ranking, com pódio e desempate por número de treinos e maior sequência. Do outro lado, o painel da equipe mostra inscrições, as filas da anamnese, as provas das tarefas surpresa e o conteúdo de cada semana.',
      ],
      en: [
        'The landing is a single screen, with the promise, what the challenge includes, the dates and the pre-sale price. The button leads to a ten-question quiz: goal, how the person feels, what has held them back, how many days and where they will train, and a field to write their biggest goal in their own words. At the end their plan appears, echoing the answers, and only then the price and the pay button, by Pix or card through AbacatePay.',
        'When the payment lands, the system already creates the account. The confirmation page has a video from the trainer and a button that opens WhatsApp with a ready code; a bot answers with the app link, a temporary password and the community group. I went this way because a new WhatsApp number cannot start conversations, so the person always writes first.',
        'On first access comes the health questionnaire, with questions from the trainer and the nutritionist. It sets the level and raises a green, yellow or red flag: green gets the workout plan right away, built automatically from the exercise library; yellow waits for the trainer’s approval; red only trains after clearance. A masked tutorial walks through each part of the app.',
        'Daily use happens in four tabs: Today, with tasks and points; Workout, with the day’s plan; Feed, where a photo check-in becomes a post with likes and comments; and the ranking, with a podium and a tiebreak by number of workouts and longest streak. On the other side, the team panel shows sign-ups, the questionnaire queues, the proofs for surprise tasks and each week’s content.',
      ],
    },
    gallery: [
      {
        src: '/cases/desafio-gowin/quiz.webp',
        alt: { pt: 'Questionário na pergunta 2 de 10, O que você quer ver no espelho em 23 de dezembro, com cinco opções numeradas', en: 'Quiz on question 2 of 10, What do you want to see in the mirror on December 23, with five numbered options' },
        caption: { pt: 'Uma pergunta por tela, com número e progresso no topo. O questionário guarda as respostas no aparelho e continua de onde parou se a pessoa sair.', en: 'One question per screen, with the number and progress at the top. The quiz keeps answers on the device and picks up where it stopped if the person leaves.' },
      },
      {
        src: '/cases/desafio-gowin/plano.webp',
        alt: { pt: 'Resultado do questionário com o plano da Ana, a meta um corpo definido, a frase dela e o preço de pré-venda com o botão Garantir minha vaga', en: 'Quiz result with Ana’s plan, the goal a defined body, her own sentence and the pre-sale price with the Secure my spot button' },
        caption: { pt: 'O preço só aparece depois do plano. A página repete a meta, a frase que a pessoa escreveu e o que travou, e mostra quando a pré-venda acaba.', en: 'The price only shows after the plan. The page repeats the goal, the sentence the person wrote and what held them back, and shows when the pre-sale ends.' },
      },
      {
        src: '/cases/desafio-gowin/obrigado.webp',
        alt: { pt: 'Página Ana, você está dentro, com o botão Receber meu acesso no WhatsApp, os próximos passos e o vídeo do treinador', en: 'Page Ana, you are in, with the Get my access on WhatsApp button, the next steps and the trainer’s video' },
        caption: { pt: 'Depois do pagamento, o treinador dá parabéns em vídeo e a página lista os próximos passos. O botão abre o WhatsApp com o código da inscrição já escrito.', en: 'After payment, the trainer congratulates the person on video and the page lists the next steps. The button opens WhatsApp with the sign-up code already written.' },
      },
      {
        src: '/cases/desafio-gowin/celular-site.webp',
        alt: { pt: 'Três telas de celular: a landing, o plano com o preço e a confirmação do pagamento', en: 'Three phone screens: the landing, the plan with the price and the payment confirmation' },
        caption: { pt: 'A divulgação é pelo Instagram, então quase todo acesso vem do celular. A landing cabe numa tela e o botão de pagar fica sempre à vista no plano.', en: 'Promotion happens on Instagram, so almost every visit comes from a phone. The landing fits one screen and the pay button stays in view on the plan.' },
      },
      {
        src: '/cases/desafio-gowin/app-hoje.webp',
        alt: { pt: 'Três telas do app: o tutorial no passo 2 de 17, a aba Hoje com o cartão Bora treinar e a aba Treino com a ficha do dia', en: 'Three app screens: the tutorial at step 2 of 17, the Today tab with the Lets train card and the Workout tab with the day’s plan' },
        caption: { pt: 'O tutorial ilumina uma parte por vez. Na aba Hoje ficam o check-in e as tarefas do dia; na aba Treino, a ficha com séries, repetições e descanso.', en: 'The tutorial lights up one part at a time. The Today tab holds the check-in and the day’s tasks; the Workout tab, the plan with sets, reps and rest.' },
      },
      {
        src: '/cases/desafio-gowin/app-feed.webp',
        alt: { pt: 'Três telas do app: o check-in com foto, o feed com posts dos participantes e o ranking com pódio', en: 'Three app screens: the photo check-in, the feed with participants’ posts and the ranking with a podium' },
        caption: { pt: 'O check-in aceita foto tirada na hora ou da galeria e vira post no feed. O ranking mostra o pódio e a posição de quem está olhando.', en: 'The check-in takes a photo from the camera or the gallery and becomes a post in the feed. The ranking shows the podium and the viewer’s own position.' },
      },
    ],
  },
  {
    n: '29',
    slug: 'dr-guilherme',
    name: 'Dr. Guilherme Lucas',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de página única para um médico de saúde mental: preto e dourado, uma abertura com o monograma dele e um caminho direto até o WhatsApp da consulta.',
      en: 'Single-page website for a mental health physician: black and gold, an opening with his monogram and a direct path to booking on WhatsApp.',
    },
    stat: {
      pt: [
        'No ar na Vercel, fora dos buscadores até o registro de especialista ser confirmado',
        'Uma página em Astro, sem React: no navegador vão só a rolagem fluida e os efeitos da própria página',
        'Agendamento só pelo WhatsApp, com a mensagem já escrita de acordo com o botão clicado',
        'Versão própria para celular, sem rolagem lateral de 375 a 768 px',
      ],
      en: [
        'Live on Vercel, kept out of search engines until his specialist registration is confirmed',
        'One page in Astro, with no React: the browser only gets the smooth scrolling and the page’s own effects',
        'Booking only on WhatsApp, with the message already written according to the button clicked',
        'A layout of its own for phones, with no sideways scroll from 375 to 768 px',
      ],
    },
    tags: ['Astro', 'TypeScript', 'WebGL', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dr-guilherme/capa.webp',
      video: '/cases/dr-guilherme/tour.mp4',
      poster: '/cases/dr-guilherme/poster.webp',
      alt: {
        pt: 'Primeira tela do site em fundo preto: o nome Dr. Guilherme Lucas, o título em dourado, o botão de agendar e a foto do médico à direita com uma luz dourada ao fundo',
        en: 'First screen of the site on a black background: the name Dr. Guilherme Lucas, the headline in gold, the booking button and the physician’s photo on the right with a golden light behind',
      },
    },
    links: [{ kind: 'site', href: 'https://dr-guilherme-lucas.vercel.app' }],
    problem: {
      pt: [
        'O Dr. Guilherme queria um site que tivesse a cara do cartão de visita dele, preto e dourado, e que levasse a pessoa a marcar a consulta sem formulário nem cadastro. O atendimento é online e presencial, e quem procura ajuda em saúde mental costuma chegar pelo celular, com pouca paciência para ler.',
        'Havia também a regra da publicidade médica: nada de prometer resultado nem de usar título de especialista antes do registro estar confirmado.',
      ],
      en: [
        'Dr. Guilherme wanted a site that looked like his business card, black and gold, and that led people to book an appointment with no form or sign-up. He sees patients online and in person, and people looking for mental health care usually arrive on a phone, with little patience for reading.',
        'There were also medical advertising rules: no promised results and no specialist title before the registration is confirmed.',
      ],
    },
    solution: {
      pt: [
        'Tudo cabe numa página só, na ordem em que a pessoa decide: a frase de abertura, quem é o médico, os três pilares do cuidado, o que acontece na consulta, a consulta online, as dúvidas e o convite final. Cada botão abre o WhatsApp com uma mensagem diferente, então a secretaria já sabe de onde a pessoa veio.',
        'O site abre com duas linhas douradas que desenham o monograma GL antes de a página aparecer. No topo, uma aurora dourada em WebGL fica atrás da foto. Ao rolar, o título acende palavra por palavra, os pilares se empilham como cartas e a lista da consulta fica presa enquanto o texto troca. Quem pede menos movimento no sistema vê tudo parado.',
        'No celular a primeira tela cortava o rosto do médico com um cartão por cima. Refiz a dobra para telas estreitas: os pilares viraram uma faixa de três colunas na base da foto e os cartões da consulta foram para baixo da imagem.',
      ],
      en: [
        'Everything fits in a single page, in the order people decide: the opening line, who the physician is, the three pillars of care, what happens in the appointment, the online appointment, questions and the final invitation. Each button opens WhatsApp with a different message, so the front desk already knows where the person came from.',
        'The site opens with two golden lines that draw the GL monogram before the page shows up. At the top, a golden WebGL aurora sits behind the photo. On scroll, the headline lights up word by word, the pillars stack like cards and the appointment list stays pinned while the text changes. Whoever asks the system for less motion sees everything still.',
        'On phones the first screen covered the physician’s face with a card. I rebuilt the section for narrow screens: the pillars became a three-column strip at the bottom of the photo and the appointment cards moved below the image.',
      ],
    },
    gallery: [
      {
        src: '/cases/dr-guilherme/abertura.webp',
        alt: { pt: 'Tela preta com o monograma GL em dourado e o nome do médico no centro', en: 'Black screen with the GL monogram in gold and the physician’s name in the centre' },
        caption: { pt: 'A abertura: as linhas douradas entram pelas bordas, desenham o GL e saem para revelar a página. Só some quando a página terminou de carregar.', en: 'The opening: the golden lines come in from the edges, draw the GL and leave to reveal the page. It only goes away once the page has finished loading.' },
      },
      {
        src: '/cases/dr-guilherme/frase.webp',
        alt: { pt: 'Dobra com a frase Você sente que ainda falta algo, com o final em dourado', en: 'Section with the line Do you feel something is still missing, with the ending in gold' },
        caption: { pt: 'A frase acende palavra por palavra conforme a rolagem passa por ela.', en: 'The line lights up word by word as the scroll moves through it.' },
      },
      {
        src: '/cases/dr-guilherme/areas.webp',
        alt: { pt: 'Seção Três pilares para cuidar de você, com cartas empilhadas', en: 'Section Three pillars to care for you, with stacked cards' },
        caption: { pt: 'Os três pilares se empilham com a rolagem. Quem prende cada carta é o próprio navegador; o script só encolhe e escurece as de baixo.', en: 'The three pillars stack as you scroll. The browser itself pins each card; the script only shrinks and darkens the ones underneath.' },
      },
      {
        src: '/cases/dr-guilherme/atendimento.webp',
        alt: { pt: 'Seção da consulta com quatro pontos numerados à esquerda e o texto do ponto ativo à direita', en: 'Appointment section with four numbered points on the left and the active point’s text on the right' },
        caption: { pt: 'Em tela larga a dobra fica presa e a rolagem passa de um ponto para o outro. Em tela estreita vira uma lista simples.', en: 'On wide screens the section stays pinned and scrolling moves from one point to the next. On narrow screens it becomes a plain list.' },
      },
      {
        src: '/cases/dr-guilherme/escuta.webp',
        alt: { pt: 'Foto da consulta com dois cartões: Online e presencial, e 30 dias para dúvidas', en: 'Photo of the appointment with two cards: Online and in person, and 30 days for questions' },
        caption: { pt: 'A foto se abre de baixo para cima e os dois cartões chegam depois, cada um no seu ritmo.', en: 'The photo opens from the bottom up and the two cards arrive after it, each at its own pace.' },
      },
      {
        src: '/cases/dr-guilherme/duvidas.webp',
        alt: { pt: 'Seção de dúvidas com uma pergunta aberta', en: 'Questions section with one question open' },
        caption: { pt: 'As dúvidas mais comuns antes da primeira consulta, uma aberta por vez.', en: 'The most common questions before the first appointment, one open at a time.' },
      },
      {
        src: '/cases/dr-guilherme/celular.webp',
        alt: { pt: 'Três telas de celular: a primeira tela, a foto com os pilares na base e os cartões da consulta', en: 'Three phone screens: the first screen, the photo with the pillars at the bottom and the appointment cards' },
        caption: { pt: 'No celular os pilares viram uma faixa na base da foto, sem cobrir o rosto, e os cartões descem para baixo da imagem.', en: 'On phones the pillars become a strip at the bottom of the photo, clear of the face, and the cards move below the image.' },
      },
      {
        src: '/cases/dr-guilherme/celular-2.webp',
        alt: { pt: 'Três telas de celular: os pilares, as dúvidas e o convite final', en: 'Three phone screens: the pillars, the questions and the final invitation' },
        caption: { pt: 'O resto da página no celular, até o botão final do WhatsApp.', en: 'The rest of the page on a phone, down to the final WhatsApp button.' },
      },
    ],
  },
  {
    n: '30',
    slug: 'cadastro-rapido',
    name: 'Cadastro Rápido',
    status: 'live',
    context: 'Cliente',
    groups: ['gostinho-mineiro'],
    line: {
      pt: 'O faturamento cola a mensagem ou anexa o arquivo que o vendedor mandou no WhatsApp e o sistema separa os campos, confere na Receita e no CEP, deduz o que falta e grava o cadastro direto no ERP, devolvendo o código.',
      en: 'Billing pastes the message or attaches the file the vendor sent on WhatsApp and the system splits the fields, checks them against the tax registry and the postcode, infers what is missing and writes the record straight into the ERP, handing back the code.',
    },
    stat: {
      pt: [
        'Cliente, vendedor e motorista pelo mesmo caminho; pessoa física ou empresa ele descobre pelo documento',
        'Lê o modelo com asteriscos, texto solto com IA e também PDF, foto, print e Word, sem inventar nenhum dado',
        'Condição de pagamento, tabela de preço e região deduzidas do histórico de mais de 11 mil cadastros',
        'Nunca duplica: se o documento já está no ERP, devolve o código existente',
        'Sem condição de pagamento na mensagem, o cliente entra à vista e vai para a fila do financeiro conferir',
      ],
      en: [
        'Clients, vendors and drivers through the same path; individual or company is worked out from the document',
        'Reads the asterisk template, free text with AI, and PDFs, photos, screenshots and Word files too, without making up any data',
        'Payment term, price table and region inferred from the history of more than 11 thousand records',
        'Never duplicates: if the document is already in the ERP, it returns the existing code',
        'With no payment term in the message, the client goes in as cash and lands in the finance queue for review',
      ],
    },
    tags: ['React', 'TypeScript', 'Vite', 'Node', 'Hono', 'SQLite', 'Groq', 'Tesseract', 'API REST', 'Cloudflare Tunnel', 'pm2'],
    media: {
      frame: 'desktop',
      src: '/cases/cadastro-rapido/capa.webp',
      video: '/cases/cadastro-rapido/tour.mp4',
      poster: '/cases/cadastro-rapido/poster.webp',
      alt: {
        pt: 'Tela Novo cadastro com a mensagem do vendedor colada à esquerda e, à direita, a ficha organizada com as conferências da Receita, do CEP e do ERP e cada campo marcado com a origem',
        en: 'New record screen with the vendor’s message pasted on the left and, on the right, the organized record with the tax registry, postcode and ERP checks and each field tagged with its source',
      },
    },
    nota: {
      pt: 'As telas e o vídeo foram gravados com dados inventados: a empresa, os vendedores e o histórico não existem. O sistema real roda atrás de login, ligado ao ERP da empresa.',
      en: 'The screens and the video were recorded with made-up data: the company, the vendors and the history do not exist. The real system runs behind a login, connected to the company’s ERP.',
    },
    problem: {
      pt: [
        'Todo cliente novo chega ao faturamento como mensagem de WhatsApp. Os vendedores novos usam um modelo com asteriscos; os antigos mandam do jeito que der. Alguém precisava ler, separar campo por campo, achar a condição de pagamento, a tabela de preço e a região certas e só então digitar tudo no ERP, uma tela de cada vez.',
        'Era o trabalho que mais tomava o dia da equipe, e o que mais gerava erro: CEP que perdia um dígito, endereço que não cabia no campo, cliente cadastrado duas vezes porque ninguém lembrou de procurar antes.',
      ],
      en: [
        'Every new client reaches billing as a WhatsApp message. Newer vendors use an asterisk template; older ones send it however they can. Someone had to read it, split it field by field, find the right payment term, price table and region and only then type everything into the ERP, one screen at a time.',
        'It was the task that took up most of the team’s day, and the one with the most mistakes: postcodes losing a digit, addresses too long for the field, clients registered twice because nobody remembered to search first.',
      ],
    },
    solution: {
      pt: [
        'A pessoa cola a mensagem e escolhe o vendedor. Se o vendedor mandou PDF, foto, print ou Word, basta anexar ou arrastar: o servidor tira o texto (foto passa por leitura automática) e põe na caixa. O sistema lê o modelo direto e, quando é texto solto, uma IA separa nome, fantasia, endereço e prazo, proibida de inventar; se ela cair, regras garimpam documento, CEP, telefone, e-mail e prazo. Ao mesmo tempo ele confere o CNPJ na Receita (empresa baixada não passa), busca o endereço pelo CEP e procura o documento no ERP.',
        'A ficha mostra cada campo com a origem: Mensagem, Receita, CEP ou Deduzido. O que o vendedor escreveu vale primeiro; a Receita e o CEP completam o que faltou e, quando discordam, a diferença aparece embaixo do campo. Os campos curtos do ERP são respeitados: "quadra 20 lote 02" vira "QD 20 LT 02", e o que não cabe nem abreviando fica amarelo para alguém conferir.',
        'A parte comercial é deduzida do histórico real: "7/14/21" vira a condição de boleto com esses dias, a tabela de preço é a que aquele vendedor mais usa, e a região sai do bairro e da cidade comparados aos cadastros anteriores. Os campos fixos foram copiados dos cadastros que a equipe fazia à mão.',
        'Ao confirmar, o sistema grava pela API do ERP e mostra o código num carimbo, com a mensagem pronta para devolver ao vendedor. Se o ERP demora, ele confere pelo documento antes de dizer que falhou, para ninguém apertar duas vezes e duplicar. Roda no servidor da empresa, publicado por túnel, com login por pessoa e histórico de quem fez cada cadastro.',
        'Quando a mensagem não diz a condição de pagamento, o cliente entra à vista e cai na fila do financeiro. Lá a pessoa vê o vendedor e a mensagem original e confirma ou troca a condição; a troca regrava o cadastro inteiro no ERP com backup antes e conferência campo a campo depois, porque a API apaga o que não for reenviado. Em Ajustes cada um troca a senha, e o administrador cria acessos por setor: o faturamento cadastra, o financeiro só vê a fila. O sistema abre no tema escuro, azul-marinho, e troca para o claro num círculo que nasce do botão.',
      ],
      en: [
        'The person pastes the message and picks the vendor. If the vendor sent a PDF, photo, screenshot or Word file, just attach or drop it: the server pulls the text out (photos go through automatic reading) and puts it in the box. The system reads the template directly and, for free text, an AI separates name, trade name, address and payment days, forbidden from making anything up; if it is down, rules dig out the document, postcode, phone, email and payment days. At the same time it checks the company ID against the tax registry (closed companies do not pass), looks up the address by postcode and searches the ERP for the document.',
        'The record shows each field with its source: Message, Registry, Postcode or Inferred. What the vendor wrote comes first; the registry and the postcode fill in what is missing and, when they disagree, the difference shows under the field. The ERP’s short fields are respected: "quadra 20 lote 02" becomes "QD 20 LT 02", and whatever does not fit even abbreviated turns yellow for someone to check.',
        'The commercial part is inferred from real history: "7/14/21" becomes the bank slip term with those days, the price table is the one that vendor uses most, and the region comes from the district and city compared with earlier records. The fixed fields were copied from the records the team used to make by hand.',
        'On confirm, the system writes through the ERP’s API and shows the code on a stamp, with a ready message to send back to the vendor. If the ERP is slow, it checks by document before reporting a failure, so nobody presses twice and creates a duplicate. It runs on the company’s server, published through a tunnel, with a login per person and a history of who made each record.',
        'When the message gives no payment term, the client goes in as cash and lands in the finance queue. There the person sees the vendor and the original message and confirms or changes the term; a change rewrites the whole record in the ERP with a backup before and a field by field check after, because the API wipes whatever is not sent again. In Settings everyone changes their password, and the admin creates access per department: billing makes records, finance only sees the queue. The system opens in a navy dark theme and switches to light in a circle that grows from the button.',
      ],
    },
    gallery: [
      {
        src: '/cases/cadastro-rapido/anexo.webp',
        alt: { pt: 'Caixa da mensagem preenchida com o texto tirado de um PDF e o aviso Texto tirado do PDF, confira e aperte Organizar dados', en: 'Message box filled with text pulled from a PDF and the note Text taken from the PDF, check it and press Organize data' },
        caption: { pt: 'Quando o vendedor manda PDF, foto, print ou Word, a pessoa anexa, arrasta ou cola com Ctrl+V. O texto cai na caixa e segue o mesmo caminho da mensagem.', en: 'When the vendor sends a PDF, photo, screenshot or Word file, the person attaches it, drops it or pastes it with Ctrl+V. The text lands in the box and follows the same path as a message.' },
      },
      {
        src: '/cases/cadastro-rapido/busca.webp',
        alt: { pt: 'Campo Vendedor que mandou com rafa digitado e a lista mostrando Rafael Moreira Lima com o código e 58 clientes no ano', en: 'Vendor field with rafa typed and the list showing Rafael Moreira Lima with the code and 58 clients this year' },
        caption: { pt: 'A busca de vendedor acha por pedaço do nome em qualquer ordem, sem acento, pelo código ou pelo telefone, e aguenta um erro de digitação. Quando a mensagem cita o vendedor, ele já vem escolhido.', en: 'The vendor search finds by any part of the name in any order, without accents, by code or by phone, and tolerates one typo. When the message mentions the vendor, they come preselected.' },
      },
      {
        src: '/cases/cadastro-rapido/comercial.webp',
        alt: { pt: 'Parte de baixo da ficha com endereço, número SN em amarelo, complemento abreviado e o bloco comercial com vendedor, condição 214, tabela 024 e região Goiânia', en: 'Lower part of the record with the address, number SN in yellow, abbreviated complement and the commercial block with vendor, payment term 214, price table 024 and region Goiânia' },
        caption: { pt: 'O bloco comercial é todo deduzido: a condição vem dos dias escritos na mensagem, a tabela é a que o vendedor mais usa e a região vem do CEP. O complemento é abreviado para caber nas 15 letras do campo do ERP.', en: 'The commercial block is entirely inferred: the payment term comes from the days written in the message, the price table is the one the vendor uses most and the region comes from the postcode. The complement is abbreviated to fit the ERP field’s 15 characters.' },
      },
      {
        src: '/cases/cadastro-rapido/pronto.webp',
        alt: { pt: 'Tela Pronto com o carimbo do código 012345, o nome da empresa e a mensagem pronta para devolver ao vendedor', en: 'Done screen with the stamp of code 012345, the company name and the ready message to send back to the vendor' },
        caption: { pt: 'O código do ERP aparece grande, com a mensagem pronta para colar de volta no WhatsApp do vendedor. Se o ERP demora a responder, o sistema confere pelo documento se gravou antes de dizer que deu erro.', en: 'The ERP code shows up large, with a ready message to paste back into the vendor’s WhatsApp. If the ERP is slow to answer, the system checks by document whether it saved before reporting an error.' },
      },
      {
        src: '/cases/cadastro-rapido/ja-existe.webp',
        alt: { pt: 'Ficha com o aviso Esse CNPJ já está no CIGAM, código 009876, e o botão Usar este código', en: 'Record with the warning This CNPJ is already in the ERP, code 009876, and the Use this code button' },
        caption: { pt: 'Antes de qualquer coisa o sistema procura o documento no ERP. Se o cliente já existe, não deixa cadastrar de novo e devolve o código que já estava lá.', en: 'Before anything else the system looks the document up in the ERP. If the client already exists, it blocks a duplicate and hands back the code that was already there.' },
      },
      {
        src: '/cases/cadastro-rapido/historico.webp',
        alt: { pt: 'Histórico com sete cadastros do dia, cada um com hora, nome, documento, código, tipo, quem fez e a situação', en: 'History with seven records from the day, each with time, name, document, code, type, who did it and status' },
        caption: { pt: 'No ERP todo cadastro aparece feito pelo mesmo usuário de serviço, então o histórico guarda quem fez de verdade. Busca por nome, CPF, CNPJ ou código, e um clique copia o código.', en: 'In the ERP every record shows as made by the same service user, so the history keeps who actually did it. Search by name, CPF, CNPJ or code, and one click copies the code.' },
      },
      {
        src: '/cases/cadastro-rapido/fila.webp',
        alt: { pt: 'Fila do financeiro com três clientes à vista, cada um com vendedor, quem cadastrou e a condição, e o primeiro trocado para boleto 14/21/28 com o botão Alterar no CIGAM', en: 'Finance queue with three cash clients, each with vendor, who registered them and the payment term, the first one changed to a 14/21/28 slip with the Change in ERP button' },
        caption: { pt: 'A fila do financeiro: cada cliente que entrou à vista por falta de condição aparece com o vendedor e a mensagem original. Confirmar à vista tira da fila; trocar a condição grava no ERP e confere se nada mais mudou.', en: 'The finance queue: every client that went in as cash for lack of a payment term shows with the vendor and the original message. Confirming cash takes it off the queue; changing the term writes to the ERP and checks nothing else changed.' },
      },
      {
        src: '/cases/cadastro-rapido/ajustes.webp',
        alt: { pt: 'Tela Ajustes com Minha senha e a lista de usuários, com a senha provisória queijo-4705 gerada para um acesso novo do financeiro', en: 'Settings screen with My password and the user list, with the temporary password queijo-4705 generated for a new finance account' },
        caption: { pt: 'Em Ajustes o administrador cria o acesso escolhendo o setor, e a senha provisória sai pronta para copiar e mandar. Gerar senha nova resolve quem esqueceu; desativar corta o acesso sem apagar o histórico.', en: 'In Settings the admin creates an account by picking the department, and the temporary password comes ready to copy and send. Generating a new password solves forgotten ones; deactivating cuts access without erasing the history.' },
      },
      {
        src: '/cases/cadastro-rapido/tema.webp',
        alt: { pt: 'Meio da troca de tema: um círculo claro crescendo a partir do botão no rodapé do menu sobre a tela escura', en: 'Mid theme switch: a light circle growing from the button at the foot of the menu over the dark screen' },
        caption: { pt: 'O sistema abre sempre no escuro, azul-marinho com o amarelo da marca. O botão no rodapé troca para o claro num círculo que nasce dele; quem pediu menos movimento no computador vê a troca direta.', en: 'The system always opens in the dark, navy with the brand yellow. The button at the foot switches to light in a circle that grows from it; anyone who asked for reduced motion gets an instant switch.' },
      },
      {
        src: '/cases/cadastro-rapido/tutorial.webp',
        alt: { pt: 'Tutorial com a tela escurecida e o botão Organizar dados iluminado ao lado do balão do tutorial', en: 'Tutorial with the screen dimmed and the Organize data button lit next to the tutorial bubble' },
        caption: { pt: 'O tutorial abre sozinho no primeiro acesso e ilumina uma parte por vez, e cada setor vê só os passos das telas dele. Volta pelo menu Como usar.', en: 'The tutorial opens by itself on first access and lights up one part at a time, and each department sees only the steps for its own screens. It comes back through the How to use menu.' },
      },
      {
        src: '/cases/cadastro-rapido/entrar.webp',
        alt: { pt: 'Tela de entrada com a logo, os campos de usuário e senha sobre a foto desfocada de pão de queijo', en: 'Sign-in screen with the logo and the user and password fields over a blurred photo of cheese bread' },
        caption: { pt: 'Cada pessoa do faturamento tem o próprio login, com senha provisória trocada no primeiro acesso. A foto do produto ficou só na entrada, sob um véu escuro; dentro, o fundo é liso para não cansar quem passa o dia na tela.', en: 'Each billing person has their own login, with a temporary password changed on first access. The product photo stays on the sign-in only, under a dark veil; inside, the background is plain so it does not tire whoever spends the day on it.' },
      },
      {
        src: '/cases/cadastro-rapido/celular.webp',
        alt: { pt: 'Três telas de celular: a mensagem colada com o vendedor escolhido, a ficha com as conferências e o código pronto', en: 'Three phone screens: the pasted message with the vendor chosen, the record with its checks and the finished code' },
        caption: { pt: 'No celular o menu vira uma faixa no topo e a ficha desce em uma coluna. Dá para cadastrar do telefone quando a mensagem chega fora do escritório.', en: 'On a phone the menu becomes a strip at the top and the record flows into one column. Records can be made from the phone when a message arrives away from the office.' },
      },
    ],
  },
  {
    n: '31',
    slug: 'meus-estudos',
    name: 'Meus estudos',
    status: 'live',
    context: 'Produto próprio',
    groups: ['outros'],
    line: {
      pt: 'Um painel pessoal que junta 462 cursos, trilhas, provas e plataformas de 31 provedores, separa por tema, mostra o que estou fazendo e monta um plano de um certificado grátis por dia.',
      en: 'A personal dashboard that gathers 462 courses, tracks, exams and platforms from 31 providers, sorts them by topic, shows what I am taking and builds a plan of one free certificate a day.',
    },
    stat: {
      pt: [
        '462 itens de 31 provedores em 10 temas, cada um com link oficial, duração e custo do certificado',
        'Plano de dezembro com 29 certificados grátis confirmados, um por dia, e o resto do catálogo em 6 fases',
        'Certificado só conta como grátis quando a página oficial confirma; o resto fica marcado como a confirmar',
        'Um único arquivo HTML, sem framework e sem servidor; o progresso fica no navegador, com cópia de segurança',
        '79 testes automáticos no navegador, auditoria de acessibilidade limpa e contagens que batem com os filtros',
      ],
      en: [
        '462 items from 31 providers across 10 topics, each with its official link, duration and certificate cost',
        'A December plan with 29 confirmed free certificates, one a day, and the rest of the catalog in 6 phases',
        'A certificate only counts as free when the official page confirms it; the rest stays marked as unconfirmed',
        'A single HTML file, no framework and no server; progress lives in the browser, with a backup copy',
        '79 automated browser tests, a clean accessibility audit and counts that match the filters',
      ],
    },
    tags: ['Python', 'HTML', 'CSS', 'JavaScript', 'localStorage', 'Playwright', 'axe'],
    media: {
      frame: 'desktop',
      src: '/cases/meus-estudos/capa.webp',
      video: '/cases/meus-estudos/tour.mp4',
      poster: '/cases/meus-estudos/poster.webp',
      alt: {
        pt: 'Tela inicial do painel Meus estudos com três cursos em Fazendo agora e, embaixo, o bloco azul Hoje no plano com o curso AI Foundations',
        en: 'Home screen of the Meus estudos dashboard with three courses in Taking now and, below, the blue Today in the plan block with the AI Foundations course',
      },
    },
    nota: {
      pt: 'Ferramenta de uso pessoal, que roda no meu computador. As telas mostram a pesquisa real, sem o progresso que fica salvo no meu navegador.',
      en: 'A tool for my own use that runs on my computer. The screens show the real research, without the progress saved in my browser.',
    },
    problem: {
      pt: [
        'Eu juntava cursos de todo lado: acesso vitalício da Asimov, academias da OpenAI e da Anthropic, Google, Microsoft, AWS, NVIDIA, posts do Instagram prometendo certificação grátis. Ficava tudo em abas, prints e anotações soltas, e eu não sabia o que já tinha feito, o que estava pela metade nem qual certificado servia de verdade para o LinkedIn.',
        'Pior: muito post chama de certificado o que é só material de estudo, ou esconde que a prova é paga. Sem conferir na página oficial, a lista crescia com promessas que não se cumpriam.',
      ],
      en: [
        'I collected courses from everywhere: lifetime access to Asimov, the OpenAI and Anthropic academies, Google, Microsoft, AWS, NVIDIA, Instagram posts promising free certification. It all lived in tabs, screenshots and loose notes, and I did not know what I had finished, what was half done or which certificate was actually worth putting on LinkedIn.',
        'Worse: many posts call study material a certificate, or hide that the exam is paid. Without checking the official page, the list kept growing with promises that did not hold up.',
      ],
    },
    solution: {
      pt: [
        'Um script em Python lê a pesquisa, classifica cada item por provedor, tema, tipo e custo do certificado e gera um único arquivo HTML com tudo dentro, fontes e logos incluídos. Cada curso novo que chega por um post passa pela página oficial antes de entrar, com a data da conferência e o que ainda falta confirmar.',
        'O catálogo abre por tema ou por provedor, com busca e filtros de tempo, tipo e certificado. O número em cada tema é exatamente o que aparece ao clicar nele, conferido por teste. A ficha de cada curso mostra duração, custo do certificado e os dados da pesquisa, e o botão Começar abre o curso e já coloca ele em Fazendo agora.',
        'A aba Plano monta dezembro com um certificado por dia: os 29 cursos com certificado grátis confirmado, do básico de IA até agentes, dados e negócios, cada um com a data. O curso do dia aparece em destaque no início e avança sozinho quando marco o certificado. Depois do mês, o resto do catálogo segue em seis fases, do básico ao avançado dentro de cada tema.',
        'O progresso fica salvo no navegador, sem conta e sem servidor, com cópia de segurança em arquivo e um link para levar tudo a outro aparelho. Há tema claro e escuro, versão de celular com barra de abas e um tutorial que ilumina uma parte da tela por vez.',
      ],
      en: [
        'A Python script reads the research, classifies each item by provider, topic, type and certificate cost and generates a single HTML file with everything inside, fonts and logos included. Every new course that arrives through a post goes through the official page before it gets in, with the check date and what is still unconfirmed.',
        'The catalog opens by topic or by provider, with search and filters for time, type and certificate. The number on each topic is exactly what shows up when you click it, checked by a test. Each course sheet shows the duration, the certificate cost and the research data, and the Start button opens the course and puts it in Taking now.',
        'The Plan tab lays out December with one certificate a day: the 29 courses with a confirmed free certificate, from AI basics to agents, data and business, each with its date. The course of the day stands out on the home screen and moves forward by itself when I mark the certificate. After the month, the rest of the catalog follows in six phases, from basic to advanced within each topic.',
        'Progress is saved in the browser, with no account and no server, with a backup file and a link to carry everything to another device. There are light and dark themes, a phone layout with a tab bar and a tutorial that lights up one part of the screen at a time.',
      ],
    },
    gallery: [
      {
        src: '/cases/meus-estudos/plano.webp',
        alt: { pt: 'Aba Plano de dezembro com o contador 0 de 29 e a Semana 1, com o dia 1 AI Foundations em destaque azul', en: 'December plan tab with the 0 of 29 counter and Week 1, with day 1 AI Foundations highlighted in blue' },
        caption: { pt: 'Um certificado grátis por dia, de 3 a 31 de dezembro, em quatro semanas com tema. O dia atual fica em destaque e cada linha já traz a data, o provedor e a duração.', en: 'One free certificate a day, from December 3 to 31, in four themed weeks. The current day stands out and each row already shows the date, the provider and the duration.' },
      },
      {
        src: '/cases/meus-estudos/fases.webp',
        alt: { pt: 'Fase 2 aberta com 101 cursos da Asimov Academy, começando por Introdução à Lógica de Programação e seguindo para Python', en: 'Phase 2 open with 101 Asimov Academy courses, starting with Introduction to Programming Logic and moving on to Python' },
        caption: { pt: 'Depois de dezembro, o resto do catálogo em fases. Dentro de cada uma a ordem vai do básico ao avançado: lógica antes de Python, Python básico antes do intermediário.', en: 'After December, the rest of the catalog in phases. Within each one the order goes from basic to advanced: logic before Python, basic Python before intermediate.' },
      },
      {
        src: '/cases/meus-estudos/catalogo.webp',
        alt: { pt: 'Catálogo com a busca, dez temas com ícone e contagem e a lista de provedores com logo e número de itens', en: 'Catalog with the search box, ten topics with icon and count and the list of providers with logo and number of items' },
        caption: { pt: 'O catálogo abre por tema ou por provedor. O número de cada bloco é o mesmo que aparece depois do clique, e um teste confere isso a cada mudança.', en: 'The catalog opens by topic or by provider. The number on each tile is the same one that shows after the click, and a test checks it on every change.' },
      },
      {
        src: '/cases/meus-estudos/ficha.webp',
        alt: { pt: 'Ficha do curso Claude Code in action com duração, tema, tipo, selo de badge gratuito, o botão Começar e as seis opções de situação', en: 'Course sheet for Claude Code in action with duration, topic, type, free badge label, the Start button and the six status options' },
        caption: { pt: 'A ficha de cada curso: duração, custo do certificado e seis situações, de Ainda não comecei a Tenho o certificado. Salva sozinha e dá para desfazer.', en: 'Each course sheet: duration, certificate cost and six statuses, from Not started yet to I have the certificate. It saves by itself and can be undone.' },
      },
      {
        src: '/cases/meus-estudos/conquistas.webp',
        alt: { pt: 'Tela Conquistas com 10 certificados registrados, 2 para pegar e a lista do que falta emitir', en: 'Achievements screen with 10 certificates recorded, 2 to collect and the list of what is still to be issued' },
        caption: { pt: 'Conquistas separa o que já está em mãos do que falta pegar. Emissão liberada pela plataforma não conta como certificado emitido.', en: 'Achievements separates what is already in hand from what is still to collect. A platform unlocking the certificate does not count as an issued one.' },
      },
      {
        src: '/cases/meus-estudos/tutorial.webp',
        alt: { pt: 'Tutorial com a tela escurecida e o bloco Hoje no plano iluminado ao lado do balão do passo 2 de 6', en: 'Tutorial with the screen dimmed and the Today in the plan block lit next to the step 2 of 6 bubble' },
        caption: { pt: 'O tutorial ilumina uma parte da tela por vez e volta sempre que uma tela nova entra no painel.', en: 'The tutorial lights up one part of the screen at a time and comes back whenever a new screen joins the dashboard.' },
      },
      {
        src: '/cases/meus-estudos/celular.webp',
        alt: { pt: 'Três telas de celular: o início com Fazendo agora, o plano de dezembro e o catálogo por tema', en: 'Three phone screens: home with Taking now, the December plan and the catalog by topic' },
        caption: { pt: 'No celular o menu vira uma barra de abas na base, e o plano e o catálogo descem em uma coluna.', en: 'On a phone the menu becomes a tab bar at the bottom, and the plan and the catalog flow into one column.' },
      },
    ],
  },
  {
    n: '32',
    slug: 'duboi',
    name: 'DUBOI Vendas',
    status: 'live',
    context: 'Cliente',
    groups: ['outros'],
    line: {
      pt: 'Sistema de vendas de uma usina de torta de algodão no sertão da Paraíba: o vendedor lança a venda no celular na hora e a gestão vê tudo ao vivo para organizar entrega e produção.',
      en: 'A sales system for a cottonseed cake mill in the backlands of Paraíba, Brazil: sellers log each sale on their phone on the spot and management sees everything live to plan deliveries and production.',
    },
    stat: {
      pt: [
        'Substituiu o talão de papel de saída de mercadoria; a venda chega na gestão no segundo em que é enviada',
        'Vendedor lança a venda numa tela só e vê apenas as próprias vendas; a regra mora no banco, não na tela',
        'Gestão com resumo ao vivo, entregas por cidade, produção com saldo, vendas, fichas e equipe',
        'Site instalável no celular (PWA), com layout próprio para computador na gestão',
        '57 testes automáticos e um teste de segurança do banco com usuários temporários',
      ],
      en: [
        'Replaced the paper goods-out pad; a sale reaches management the second it is sent',
        'A seller logs a sale on a single screen and sees only their own sales; the rule lives in the database, not the screen',
        'Management with a live summary, deliveries by city, production with stock balance, sales, records and team',
        'An installable phone app (PWA), with its own desktop layout for management',
        '57 automated tests and a database security test with temporary users',
      ],
    },
    tags: ['React', 'TypeScript', 'Vite', 'Supabase', 'Postgres', 'RLS', 'Realtime', 'PWA', 'Vitest'],
    media: {
      frame: 'desktop',
      src: '/cases/duboi/capa.webp',
      video: '/cases/duboi/tour.mp4',
      poster: '/cases/duboi/poster.webp',
      alt: {
        pt: 'Resumo da gestão da DUBOI no computador: faixa verde com o total de hoje e a marca Ao vivo, o mês de dezembro comparado ao mês passado e o valor a receber',
        en: 'DUBOI management summary on a computer: green band with today\'s total and the Live mark, December compared with last month and the amount to receive',
      },
    },
    nota: {
      pt: 'O sistema roda com vendas reais da usina. Todas as telas deste case usam pessoas, clientes e números inventados.',
      en: 'The system runs with the mill\'s real sales. Every screen in this case uses made-up people, customers and numbers.',
    },
    problem: {
      pt: [
        'A DUBOI é uma usina de torta de algodão em Sousa, na Paraíba, vendida em sacos para fazendas e sítios da região. Cada venda era anotada num talão de papel pelos vendedores, que passam o dia na estrada, e só chegava ao escritório quando o vendedor voltava.',
        'Com o papel, a dona não sabia quanto tinha vendido no dia até a noite, o gerente montava a carga do caminhão de cabeça e ninguém sabia ao certo quanto da produção já estava vendido mas ainda não tinha saído da usina.',
      ],
      en: [
        'DUBOI is a cottonseed cake mill in Sousa, Paraíba, selling bags to farms across the region. Each sale was written on a paper pad by sellers who spend the day on the road, and it only reached the office when they got back.',
        'With paper, the owner did not know the day\'s sales until evening, the manager planned the truck load from memory and nobody knew for sure how much of the production was already sold but had not left the mill yet.',
      ],
    },
    solution: {
      pt: [
        'Na tela do vendedor tem só o que ele precisa: cliente, sacos em pasta e moída, preço combinado, frete ou retirada e se já pagou. O total é calculado, nunca digitado. Antes de enviar aparece uma conferência com tudo em letras grandes, e o envio é à prova de sinal ruim: se a internet cair no meio, a venda não sai duplicada.',
        'A gestão abre num resumo que se atualiza sozinho a cada venda: total de hoje, o mês comparado com o mês passado até o mesmo dia, gráfico dia a dia, pasta contra moída, ticket médio, quanto já foi recebido e o desempenho de cada vendedor.',
        'Entregas mostra o que precisa sair separado por cidade, com a soma de sacos para carregar o caminhão e um toque para marcar entregue ou retirado. Produção recebe o lançamento diário e mostra o saldo: produzido, vendido e vendido que ainda não saiu. Cada venda, cliente e vendedor tem uma ficha com o histórico.',
        'As permissões ficam no banco, não só na tela: vendedor enxerga e corrige apenas as próprias vendas e só no mesmo dia, e cancelar é exclusivo da gestão. Equipe, senha padrão no primeiro acesso e tutorial guiado em todas as telas deixam a dona cuidar de tudo sem depender de mim.',
      ],
      en: [
        'The seller\'s screen has only what they need: customer, bags of whole and ground cake, the agreed price, freight or pickup and whether it is paid. The total is calculated, never typed. Before sending, a review shows everything in large type, and sending survives bad signal: if the connection drops halfway, the sale is not duplicated.',
        'Management opens on a summary that updates itself with every sale: today\'s total, the month compared with last month up to the same day, a day by day chart, whole against ground, average ticket, how much has been received and how each seller is doing.',
        'Deliveries lists what needs to go out, grouped by city, with the bag count to load the truck and one tap to mark it delivered or picked up. Production takes the daily entry and shows the balance: produced, sold and sold but not yet out. Every sale, customer and seller has a record with its history.',
        'Permissions live in the database, not just on screen: sellers see and fix only their own sales and only on the same day, and cancelling belongs to management alone. Team management, a default password on first login and a guided tutorial on every screen let the owner run it all without depending on me.',
      ],
    },
    gallery: [
      {
        src: '/cases/duboi/celular.webp',
        alt: { pt: 'Três telas de celular do vendedor: a nova venda preenchida, a conferência antes de enviar e a confirmação Venda enviada', en: 'Three seller phone screens: the filled new sale, the review before sending and the Sale sent confirmation' },
        caption: { pt: 'O vendedor escolhe o cliente, digita os sacos e o preço, confere e envia. O total vai sendo calculado embaixo, e a confirmação traz o número da venda.', en: 'The seller picks the customer, types the bags and the price, reviews and sends. The total is worked out at the bottom, and the confirmation shows the sale number.' },
      },
      {
        src: '/cases/duboi/entregas.webp',
        alt: { pt: 'Tela Entregas com as abas A entregar, Retirada e Saíram hoje, o total de sacos para carregar e as vendas separadas por cidade com o botão Entregue', en: 'Deliveries screen with the To deliver, Pickup and Out today tabs, the bag total to load and sales grouped by city with the Delivered button' },
        caption: { pt: 'O que precisa sair, separado por cidade, com a soma para carregar o caminhão. Venda parada há três dias ou mais ganha um aviso vermelho.', en: 'What needs to go out, grouped by city, with the total to load the truck. A sale waiting three days or more gets a red warning.' },
      },
      {
        src: '/cases/duboi/producao.webp',
        alt: { pt: 'Tela Produção com o lançamento do dia em pasta e moída, os saldos disponíveis para vender e a lista dos últimos dias lançados', en: 'Production screen with the day\'s entry in whole and ground, the balances available to sell and the list of recent days' },
        caption: { pt: 'A produção do dia entra em dois números, e o saldo mostra quanto ainda dá para vender e quanto já foi vendido mas não saiu da usina.', en: 'The day\'s production goes in as two numbers, and the balance shows how much is left to sell and how much is sold but still at the mill.' },
      },
      {
        src: '/cases/duboi/vendas.webp',
        alt: { pt: 'Tela Vendas com filtro de 7 dias, busca por cliente, filtro por vendedor e a lista de vendas com situação de entrega e pagamento', en: 'Sales screen with the 7 days filter, customer search, seller filter and the list of sales with delivery and payment status' },
        caption: { pt: 'Todas as vendas por período, cliente, vendedor ou situação, com o total do recorte no topo.', en: 'Every sale by period, customer, seller or status, with the total for the selection at the top.' },
      },
      {
        src: '/cases/duboi/ficha.webp',
        alt: { pt: 'Ficha de uma venda aberta ao lado da lista, com o valor, as ações de marcar retirado, pagamento, corrigir e cancelar, e quem comprou e vendeu', en: 'A sale record open beside the list, with the amount, actions to mark picked up, payment, fix and cancel, and who bought and sold' },
        caption: { pt: 'A ficha da venda abre ao lado da lista. Dali a gestão marca a saída, o pagamento, corrige ou cancela, e segue para a ficha do cliente ou do vendedor.', en: 'The sale record opens beside the list. From there management marks it out, records payment, fixes or cancels it, and moves on to the customer or seller record.' },
      },
      {
        src: '/cases/duboi/gestao-celular.webp',
        alt: { pt: 'Três telas da gestão no celular: o resumo ao vivo, o gráfico do mês dia a dia e as entregas por cidade', en: 'Three management phone screens: the live summary, the month\'s day by day chart and deliveries by city' },
        caption: { pt: 'A gestão também cabe no celular, com o menu embaixo. O gráfico compara pasta e moída em cores que continuam distintas para quem não enxerga cores.', en: 'Management also fits on a phone, with the menu at the bottom. The chart compares whole and ground cake in colours that stay distinct for colour blind users.' },
      },
      {
        src: '/cases/duboi/tutorial.webp',
        alt: { pt: 'Tutorial de primeiro acesso com a tela escurecida e as abas de Entregas iluminadas ao lado do balão do passo 1 de 4', en: 'First access tutorial with the screen dimmed and the Deliveries tabs lit next to the step 1 of 4 bubble' },
        caption: { pt: 'No primeiro acesso, cada tela explica a si mesma iluminando uma parte por vez.', en: 'On first access, each screen explains itself by lighting up one part at a time.' },
      },
    ],
  },
  {
    n: '33',
    slug: 'dra-lais-noe',
    name: 'Dra. Laís Noé',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma médica psiquiatra de João Pessoa, nas cores e fontes das artes que ela já posta, com um teste rápido de ansiedade, mitos que viram com um toque e o caminho direto até o WhatsApp.',
      en: 'Website for a psychiatrist in João Pessoa, in the colours and typefaces of the posts she already publishes, with a quick anxiety check, myths that flip with a tap and a direct path to WhatsApp.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar a ela, e virou reunião marcada pelo próprio site',
        'Página inicial e páginas de Sobre, Atendimento, Laudos e Consulta online, todas em Astro',
        'Conteúdo tirado do portfólio oficial dela: carreira, 14 áreas de atendimento, endereço e como funciona a consulta',
        'Fora dos buscadores até ela aprovar; valores só pelo WhatsApp, por decisão dela',
      ],
      en: [
        'Built as a preview to show her, and it turned into a meeting booked through the site itself',
        'Home page plus About, Care, Medical reports and Online appointment pages, all in Astro',
        'Content taken from her official portfolio: career, 14 areas of care, address and how the appointment works',
        'Kept out of search engines until she approves; prices only on WhatsApp, her decision',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-lais-noe/capa.webp',
      video: '/cases/dra-lais-noe/tour.mp4',
      poster: '/cases/dra-lais-noe/poster.webp',
      alt: {
        pt: 'Primeira tela do site em tons de areia: o título Como está sua Saúde Mental?, o botão de agendar e a foto da médica numa forma orgânica à direita',
        en: 'First screen of the site in sand tones: the headline How is your Mental Health?, the booking button and the physician’s photo in an organic shape on the right',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-lais-noe.vercel.app' }],
    problem: {
      pt: [
        'A Dra. Laís atende em consultório em João Pessoa e online para o Brasil e o exterior, e tinha só o Instagram para mostrar isso. Quem chega até uma psiquiatra muitas vezes ainda carrega ideias erradas sobre o tratamento e precisa de um empurrão gentil para mandar a primeira mensagem.',
        'O site precisava parecer dela, e não um modelo de clínica: as artes que ela posta já têm paleta, fontes e voz próprias.',
      ],
      en: [
        'Dr. Laís sees patients at her office in João Pessoa and online across Brazil and abroad, and only had Instagram to show it. People who reach a psychiatrist often still carry wrong ideas about treatment and need a gentle nudge to send the first message.',
        'The site had to feel like her, not like a clinic template: the posts she publishes already have their own palette, typefaces and voice.',
      ],
    },
    solution: {
      pt: [
        'A paleta e as fontes saíram das artes do Instagram dela: areia, linho, caramelo e café, com o vinho como único destaque, Playfair estreita nos títulos e Poppins no texto. Entre as dobras correm ondas suaves, e o menu só desce quando a pessoa começa a rolar.',
        'A página conversa antes de vender: quando procurar um psiquiatra, quem é a Dra. Laís, uma frase que acende com a rolagem, mitos e verdades em cartas que viram com um toque e um teste de sete perguntas sobre as últimas duas semanas, com aviso claro de que não é diagnóstico. No fim, um mapa do consultório e o convite para o WhatsApp.',
        'Depois da reunião, o marido dela mandou o portfólio oficial e o site ganhou o conteúdo de verdade: a história de Rondônia a João Pessoa, a aprovação em 1º lugar no Ministério da Saúde, as 14 áreas de atendimento e páginas próprias para laudos e consulta online, sempre sem prometer laudo, só a avaliação.',
      ],
      en: [
        'The palette and typefaces came from her Instagram posts: sand, linen, caramel and coffee, with wine red as the only accent, a narrow Playfair for headings and Poppins for text. Soft waves run between sections, and the menu only comes down once the person starts scrolling.',
        'The page talks before it sells: when to see a psychiatrist, who Dr. Laís is, a line that lights up as you scroll, myths and truths on cards that flip with a tap and a seven-question check about the last two weeks, clearly marked as not a diagnosis. At the end, a map of the office and the invitation to WhatsApp.',
        'After the meeting, her husband sent the official portfolio and the site got the real content: the story from Rondônia to João Pessoa, first place in the Ministry of Health exam, the 14 areas of care and pages of their own for medical reports and online appointments, never promising a report, only the assessment.',
      ],
    },
    gallery: [
      {
        src: '/cases/dra-lais-noe/procurar.webp',
        alt: { pt: 'Dobra Quando procurar um psiquiatra?, com a foto da médica e um cartão café listando ansiedade, depressão, TDAH, burnout, insônia e transtornos de humor', en: 'When to see a psychiatrist? section, with the physician’s photo and a coffee-coloured card listing anxiety, depression, ADHD, burnout, insomnia and mood disorders' },
        caption: { pt: 'Os sinais mais comuns, em linguagem do dia a dia, para a pessoa se reconhecer antes de pensar em diagnóstico.', en: 'The most common signs, in everyday language, so people recognise themselves before thinking about a diagnosis.' },
      },
      {
        src: '/cases/dra-lais-noe/sobre.webp',
        alt: { pt: 'Dobra Prazer, eu sou a Laís, com a história dela, a linha do tempo da carreira e a foto de blazer preto', en: 'Nice to meet you, I am Laís section, with her story, the career timeline and the photo in a black blazer' },
        caption: { pt: 'A história dela e a carreira em linha do tempo, tiradas do portfólio oficial.', en: 'Her story and career as a timeline, taken from the official portfolio.' },
      },
      {
        src: '/cases/dra-lais-noe/manifesto.webp',
        alt: { pt: 'Dobra escura com a frase Nem sempre quem sorri está bem, com o final em itálico apagado', en: 'Dark section with the line Not everyone who smiles is okay, with the ending in faded italics' },
        caption: { pt: 'A frase acende enquanto a rolagem passa por ela.', en: 'The line lights up as the scroll moves through it.' },
      },
      {
        src: '/cases/dra-lais-noe/mitos.webp',
        alt: { pt: 'Grade de seis cartas de Mito ou verdade? com frases como Psiquiatra é só para quem está muito mal', en: 'Grid of six Myth or truth? cards with lines such as Psychiatrists are only for people who are really unwell' },
        caption: { pt: 'Cada carta vira com um toque e mostra a resposta. É o jeito de desfazer preconceito sem sermão.', en: 'Each card flips with a tap and shows the answer. It is a way to undo prejudice without a lecture.' },
      },
      {
        src: '/cases/dra-lais-noe/teste.webp',
        alt: { pt: 'Dobra Como anda a sua ansiedade? com o cartão da primeira pergunta e o botão Começar', en: 'How is your anxiety? section with the first question card and the Start button' },
        caption: { pt: 'Sete perguntas sobre as últimas duas semanas, em cartões. As respostas ficam no aparelho da pessoa.', en: 'Seven questions about the last two weeks, on cards. The answers stay on the person’s device.' },
      },
      {
        src: '/cases/dra-lais-noe/instagram.webp',
        alt: { pt: 'Mosaico inclinado com as artes do Instagram da médica', en: 'Tilted mosaic of the physician’s Instagram posts' },
        caption: { pt: 'As artes dela deslizam em fileiras, como uma amostra do que ela já publica.', en: 'Her posts slide by in rows, as a sample of what she already publishes.' },
      },
      {
        src: '/cases/dra-lais-noe/mapa.webp',
        alt: { pt: 'Dobra Onde me encontrar, com o mapa do consultório em Manaíra e o endereço ao lado', en: 'Where to find me section, with the map of the office in Manaíra and the address beside it' },
        caption: { pt: 'O consultório no mapa e, logo abaixo, a opção online pelo Google Meet.', en: 'The office on the map and, right below, the online option through Google Meet.' },
      },
      {
        src: '/cases/dra-lais-noe/celular.webp',
        alt: { pt: 'Três telas de celular: a primeira tela, os sinais de quando procurar e os cartões de como posso ajudar', en: 'Three phone screens: the first screen, the signs of when to seek help and the how I can help cards' },
        caption: { pt: 'No celular a foto vem primeiro e o menu vira uma gaveta.', en: 'On phones the photo comes first and the menu becomes a drawer.' },
      },
      {
        src: '/cases/dra-lais-noe/celular-2.webp',
        alt: { pt: 'Três telas de celular: os mitos, o teste de ansiedade e o convite final', en: 'Three phone screens: the myths, the anxiety check and the final invitation' },
        caption: { pt: 'As cartas e o teste foram pensados primeiro para o dedo.', en: 'The cards and the check were designed for a thumb first.' },
      },
    ],
  },
  {
    n: '34',
    slug: 'dr-diogo-bonifacio',
    name: 'Dr. Diogo Bonifácio',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de ozonioterapia e medicina regenerativa para dor crônica em Belém, com as terapias em cartas que se empilham, um teste de quatro perguntas sobre a dor e uma página só para os profissionais que fazem os cursos dele.',
      en: 'Website for ozone therapy and regenerative medicine for chronic pain in Belém, with the therapies on stacking cards, a four-question pain check and a separate page for the professionals who take his courses.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar a ele, publicado fora dos buscadores',
        'Dois públicos separados na entrada: paciente vai para o WhatsApp da clínica, aluno para o WhatsApp dos cursos',
        'Teste da dor que monta a mensagem do WhatsApp com as respostas da pessoa',
        'Identidade tirada do perfil dele: títulos estreitos em caixa alta, azul-marinho e o monograma db redesenhado em vetor',
      ],
      en: [
        'Built as a preview to show him, published out of search engines',
        'Two audiences split at the entrance: patients go to the clinic’s WhatsApp, students to the courses’ WhatsApp',
        'Pain check that writes the WhatsApp message with the person’s answers',
        'Identity taken from his profile: narrow all-caps headings, navy blue and the db monogram redrawn as a vector',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dr-diogo-bonifacio/entrada-v2.webp',
      video: '/cases/dr-diogo-bonifacio/tour-v2.mp4',
      poster: '/cases/dr-diogo-bonifacio/poster-v2.webp',
      alt: {
        pt: 'Tela de entrada em azul claro com o Dr. Diogo no centro e dois caminhos embaixo: Consultas e Cursos',
        en: 'Entrance screen in light blue with Dr. Diogo in the centre and two paths below: Consultas and Cursos',
      },
    },
    links: [{ kind: 'site', href: 'https://dr-diogo-bonifacio.vercel.app' }],
    problem: {
      pt: [
        'O Dr. Diogo trata dor crônica com ozonioterapia e terapias regenerativas guiadas por ultrassom, e também forma outros profissionais. Paciente e aluno chegavam pelo mesmo Instagram, e cada um precisava de um caminho diferente até o WhatsApp certo.',
        'Terapia injetável assusta quem nunca fez, e o site não podia prometer cura nem exagerar no tom.',
      ],
      en: [
        'Dr. Diogo treats chronic pain with ozone therapy and ultrasound-guided regenerative therapies, and also trains other professionals. Patients and students arrived through the same Instagram, and each needed a different path to the right WhatsApp.',
        'Injectable therapy scares people who have never had it, and the site could not promise a cure or overdo the tone.',
      ],
    },
    solution: {
      pt: [
        'A primeira tela pergunta só uma coisa: consultas ou cursos. Cada caminho leva a uma página própria, clara para o paciente e azul-marinho para o profissional.',
        'O topo da página de consultas segue uma referência que ele escolheu: o recorte dele no centro, OZONIOTERAPIA enorme atrás e um bloco de vidro azul na base, tudo com paralaxe na rolagem e no mouse. Logo depois vem a frase que resume o trabalho dele: a dor crônica não se resume a queixas e sintomas, ela é a própria doença.',
        'O ozônio tem dobra própria, com os três efeitos (anti-inflamatório, analgésico, oxigenação). As outras terapias se empilham como cartas enquanto a pessoa rola, cada uma com a foto, para que serve e quando é indicada. O caminho do tratamento corre num trilho lateral preso na tela, da avaliação ao acompanhamento.',
        'Para quem ainda está em dúvida, um teste de quatro perguntas sobre a dor: onde dói, há quanto tempo, o que já tentou e quanto atrapalha. As respostas vão prontas para o WhatsApp, e a conversa começa do ponto certo. A página de cursos mostra a formação, as turmas e a mentoria, e leva o profissional para outro número.',
      ],
      en: [
        'The first screen asks a single thing: appointments or courses. Each path leads to its own page, light for patients and navy blue for professionals.',
        'The top of the appointments page follows a reference he picked: his cut-out in the centre, OZONIOTERAPIA huge behind him and a blue glass block at the bottom, all with parallax on scroll and mouse. Right after comes the line that sums up his work: chronic pain is not just complaints and symptoms, it is the disease itself.',
        'Ozone has a section of its own, with the three effects (anti-inflammatory, pain relief, oxygenation). The other therapies stack like cards as people scroll, each with its photo, what it is for and when it is indicated. The treatment path runs along a side rail pinned on screen, from assessment to follow-up.',
        'For those still unsure, a four-question pain check: where it hurts, for how long, what they have tried and how much it gets in the way. The answers go ready to WhatsApp, and the conversation starts at the right point. The courses page covers the training, the class dates and the mentoring, and sends professionals to a different number.',
      ],
    },
    gallery: [
      { src: '/cases/dr-diogo-bonifacio/capa-v2.webp', alt: { pt: 'Página de consultas com o Dr. Diogo no centro, a palavra OZONIOTERAPIA atrás e Dor crônica tem tratamento embaixo', en: 'Appointments page with Dr. Diogo in the centre, the word OZONIOTERAPIA behind him and Dor crônica tem tratamento below' }, caption: { pt: 'A página do paciente abre com o tratamento e o botão de agendar.', en: 'The patient page opens with the treatment and the booking button.' } },
      {
        src: '/cases/dr-diogo-bonifacio/ozonio.webp',
        alt: { pt: 'Dobra azul Ozonioterapia, o centro do tratamento, com a foto da aplicação e os três efeitos embaixo', en: 'Blue section Ozone therapy, the heart of the treatment, with the photo of the procedure and the three effects below' },
        caption: { pt: 'O ozônio explicado em três efeitos, sem jargão.', en: 'Ozone explained in three effects, without jargon.' },
      },
      {
        src: '/cases/dr-diogo-bonifacio/terapias.webp',
        alt: { pt: 'Carta da Proloterapia em cima da pilha de terapias, com a foto da seringa e para que serve', en: 'The Prolotherapy card on top of the therapy stack, with the syringe photo and what it is for' },
        caption: { pt: 'As terapias se empilham com a rolagem. Cada carta diz para que serve e quando é indicada.', en: 'The therapies stack as you scroll. Each card says what it is for and when it is indicated.' },
      },
      {
        src: '/cases/dr-diogo-bonifacio/tratamento.webp',
        alt: { pt: 'Dobra Como é o tratamento, com os passos em fotos lado a lado e o cartão Comece pela avaliação no fim', en: 'How the treatment works section, with the steps as photos side by side and the Start with an assessment card at the end' },
        caption: { pt: 'Os passos correm para o lado enquanto a página fica presa, e terminam no convite para a avaliação.', en: 'The steps move sideways while the page stays pinned, ending with the invitation to an assessment.' },
      },
      {
        src: '/cases/dr-diogo-bonifacio/quiz.webp',
        alt: { pt: 'Dobra Vamos entender a sua dor?, com o cartão das quatro perguntas e o botão Começar', en: 'Let’s understand your pain? section, with the four-question card and the Start button' },
        caption: { pt: 'Quatro perguntas, menos de um minuto. No fim, as respostas já vão escritas na mensagem do WhatsApp.', en: 'Four questions, under a minute. At the end, the answers are already written into the WhatsApp message.' },
      },
      {
        src: '/cases/dr-diogo-bonifacio/sobre.webp',
        alt: { pt: 'Dobra Dr. Diogo Bonifácio, com a foto dele dando aula, os números de carreira e a lista de títulos', en: 'Dr. Diogo Bonifácio section, with a photo of him teaching, career numbers and the list of credentials' },
        caption: { pt: 'Vinte e cinco anos de carreira e mais de mil profissionais formados, com as fotos das aulas dele.', en: 'Twenty-five years of career and more than a thousand professionals trained, with photos of his classes.' },
      },
      { src: '/cases/dr-diogo-bonifacio/curso-v2.webp', alt: { pt: 'Página de cursos em azul-marinho com o Dr. Diogo de blazer, a palavra CURSOS atrás e Da teoria à mão na técnica', en: 'Courses page in navy blue with Dr. Diogo in a blazer, the word CURSOS behind him and Da teoria à mão na técnica' }, caption: { pt: 'A página dos cursos repete a composição em azul-marinho, com outro retrato e outro WhatsApp.', en: 'The courses page repeats the composition in navy blue, with another portrait and another WhatsApp.' } },
      { src: '/cases/dr-diogo-bonifacio/turmas-v2.webp', alt: { pt: 'Lista de turmas de 2026 por cidade, com duas marcadas como esgotadas e o botão Quero entrar na próxima', en: 'List of 2026 classes by city, two of them marked as sold out, with the button Quero entrar na próxima' }, caption: { pt: 'As turmas do ano por cidade, com o caminho para entrar na próxima.', en: 'The year\'s classes by city, with the way to join the next one.' } },
      { src: '/cases/dr-diogo-bonifacio/celular-v2.webp', alt: { pt: 'Três telas de celular: a entrada com Consultas e Cursos, a página do paciente e a página dos cursos', en: 'Three phone screens: the entrance with Consultas and Cursos, the patient page and the courses page' }, caption: { pt: 'No celular, os dois caminhos já aparecem inteiros na primeira tela.', en: 'On phones, both paths show in full on the first screen.' } },
      {
        src: '/cases/dr-diogo-bonifacio/celular-2.webp',
        alt: { pt: 'Três telas de celular: os passos do tratamento, o teste da dor e as dúvidas', en: 'Three phone screens: the treatment steps, the pain check and the questions' },
        caption: { pt: 'O trilho e o teste também funcionam no dedo.', en: 'The rail and the check work with a thumb too.' },
      },
    ],
  },
  {
    n: '35',
    slug: 'dr-cristiano-sampaio',
    name: 'Dr. Cristiano Sampaio',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de um nutricionista que trata o emagrecimento a partir do intestino: uma linha faz curvas pela página e acende os sinais do corpo, e um almoço brasileiro se monta no prato conforme a rolagem.',
      en: 'Website for a nutritionist who approaches weight loss through the gut: a line curves down the page lighting up the body’s signs, and a Brazilian lunch builds itself on the plate as you scroll.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar a ele, publicado fora dos buscadores',
        'Segunda versão, refeita do zero: ideia, cores, textos e dobras novas',
        'O título parte de uma frase que ele disse na TV',
        'A pessoa marca o que sente e a lista já vai escrita para o WhatsApp, sem diagnóstico',
        'O retrato da primeira tela vem do ensaio dele; a comida e as fotos de apoio foram geradas com IA',
      ],
      en: [
        'Built as a preview to show him, published out of search engines',
        'Second version, rebuilt from scratch: new idea, colours, copy and sections',
        'The headline comes from something he said on TV',
        'Visitors tick what they feel and the list goes to WhatsApp already written, with no diagnosis',
        'The first-screen portrait comes from his own shoot; the food and supporting photos were generated with AI',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dr-cristiano-sampaio/capa-v2.webp',
      video: '/cases/dr-cristiano-sampaio/tour-v2.mp4',
      poster: '/cases/dr-cristiano-sampaio/poster-v2.webp',
      alt: {
        pt: 'Primeira tela verde-escura com o título Emagrecer muitas vezes começa no intestino e o nutricionista de gola alta preta e braços cruzados à direita',
        en: 'Dark green first screen with the headline Emagrecer muitas vezes começa no intestino and the nutritionist in a black turtleneck with crossed arms on the right',
      },
    },
    links: [{ kind: 'site', href: 'https://dr-cristiano-sampaio.vercel.app' }],
    problem: {
      pt: [
        'O Dr. Cristiano trabalha emagrecimento pelo intestino, com nutrição ortomolecular, e atende presencialmente em duas cidades, Brasília e Crateús, só em datas de agenda aberta. O site precisava explicar esse método e deixar claro como descobrir a próxima data.',
        'A primeira versão tinha comida voando por toda parte e nenhuma ideia que fosse só dele. Em vez de remendar, recomecei do zero.',
      ],
      en: [
        'Dr. Cristiano works on weight loss through the gut, with orthomolecular nutrition, and sees patients in person in two cities, Brasília and Crateús, only on open-schedule dates. The site had to explain that method and make it clear how to find out the next date.',
        'The first version had food flying everywhere and no idea that was truly his. Instead of patching it, I started over.',
      ],
    },
    solution: {
      pt: [
        'A ideia nova veio de uma frase dele na TV: emagrecer muitas vezes começa no intestino. Ela virou o título, e a molécula da logo virou uma corrente que faz curvas como o intestino. A corrente se desenha atrás dele na primeira tela e, logo abaixo, desce a página acendendo quatro sinais: inchaço, vontade de doce, cansaço e efeito sanfona.',
        'No método, quatro painéis com foto se alargam para mostrar cada pilar. Depois a tela fica presa enquanto bolinhas descem por um caminho pontilhado e viram arroz, feijão, frango e salada num prato visto de cima. É comida de casa, sem dieta da moda.',
        'As cores são verde quase preto, creme e verde-limão. O fim responde à dúvida da agenda: Brasília e Crateús em dois cartões, cada um abrindo o WhatsApp com a pergunta da próxima data já escrita.',
      ],
      en: [
        'The new idea came from something he said on TV: losing weight often starts in the gut. It became the headline, and the molecule in his logo became a chain that curves like the intestine. The chain draws itself behind him on the first screen and, right below, runs down the page lighting up four signs: bloating, sugar cravings, tiredness and yo-yo dieting.',
        'In the method, four photo panels widen to show each pillar. Then the screen stays pinned while small dots travel down a dotted path and turn into rice, beans, chicken and salad on a plate seen from above. It is home food, with no fad diet.',
        'The colours are near-black green, cream and lime. The ending answers the schedule question: Brasília and Crateús on two cards, each opening WhatsApp with the question about the next date already written.',
      ],
    },
    gallery: [
      { src: '/cases/dr-cristiano-sampaio/sinais-v2.webp', alt: { pt: 'Linha verde-limão em curvas ligando os sinais Inchaço e retenção, Vontade de doce e Cansaço, com Efeito sanfona ainda apagado', en: 'Lime line curving between the signs bloating, sugar cravings and tiredness, with yo-yo dieting still unlit' }, caption: { pt: 'A linha se desenha com a rolagem e acende cada sinal quando passa.', en: 'The line draws itself as you scroll and lights up each sign as it passes.' } },
      { src: '/cases/dr-cristiano-sampaio/marcar-v2.webp', alt: { pt: 'Cartão Algum desses é seu? com o sinal Inchaço e retenção marcado e o botão Mandar o que marquei', en: 'Card asking Algum desses é seu? with the bloating sign ticked and the button Mandar o que marquei' }, caption: { pt: 'A pessoa marca o que sente e a mensagem do WhatsApp já sai pronta.', en: 'Visitors tick what they feel and the WhatsApp message comes out ready.' } },
      { src: '/cases/dr-cristiano-sampaio/metodo-v2.webp', alt: { pt: 'Quatro painéis do método, com o de Saúde intestinal aberto mostrando chucrute e kefir', en: 'Four method panels, with the gut health one open showing sauerkraut and kefir' }, caption: { pt: 'O painel escolhido se alarga e os outros se recolhem.', en: 'The chosen panel widens and the others fold in.' } },
      { src: '/cases/dr-cristiano-sampaio/prato-meio-v2.webp', alt: { pt: 'Prato pela metade, com arroz, feijão, frango e folhas, e parte da lista ainda apagada', en: 'Half-built plate with rice, beans, chicken and greens, and part of the list still unlit' }, caption: { pt: 'A tela fica presa enquanto cada alimento chega ao prato.', en: 'The screen stays pinned while each food reaches the plate.' } },
      { src: '/cases/dr-cristiano-sampaio/prato-v2.webp', alt: { pt: 'Prato completo visto de cima, com arroz, frango, salada, couve, cenoura e ovo, e feijão, castanhas e abacate ao lado', en: 'Full plate seen from above with rice, chicken, salad, kale, carrot and egg, and beans, nuts and avocado beside it' }, caption: { pt: 'O almoço completo, com comida do dia a dia.', en: 'The full lunch, made of everyday food.' } },
      { src: '/cases/dr-cristiano-sampaio/quem-v2.webp', alt: { pt: 'Lista Para quem é a consulta com emagrecimento, saúde intestinal, composição corporal, TDAH e alergias', en: 'List of who the consultation is for, with weight loss, gut health, body composition, ADHD and allergies' }, caption: { pt: 'Cada caso abre o WhatsApp com o assunto. No computador, uma foto segue o mouse.', en: 'Each case opens WhatsApp on that subject. On a computer, a photo follows the mouse.' } },
      { src: '/cases/dr-cristiano-sampaio/sobre-v2.webp', alt: { pt: 'Dobra sobre o Dr. Cristiano, com ele sentado de camiseta preta, o registro e a frase dita na TV', en: 'About Dr. Cristiano section, with him seated in a black T-shirt, his registration and the line he said on TV' }, caption: { pt: 'Registro, área, cidades e a frase que deu origem ao site.', en: 'Registration, field, cities and the line that started the site.' } },
      { src: '/cases/dr-cristiano-sampaio/onde-v2.webp', alt: { pt: 'Dobra Duas cidades, agenda por datas, com os cartões Brasília e Crateús', en: 'Two cities, schedule by dates section, with the Brasília and Crateús cards' }, caption: { pt: 'Cada cidade abre o WhatsApp perguntando a próxima data.', en: 'Each city opens WhatsApp asking for the next date.' } },
      { src: '/cases/dr-cristiano-sampaio/fim-v2.webp', alt: { pt: 'Fechamento verde-escuro com o título A primeira consulta começa por uma conversa e ele de terno num banco de madeira', en: 'Dark green ending with the headline A primeira consulta começa por uma conversa and him in a suit on a wooden stool' }, caption: { pt: 'O fechamento volta ao verde da abertura, com um só botão.', en: 'The ending returns to the opening green, with a single button.' } },
      { src: '/cases/dr-cristiano-sampaio/celular-v2.webp', alt: { pt: 'Três telas de celular: a primeira tela, os sinais e os painéis do método', en: 'Three phone screens: the first screen, the signs and the method panels' }, caption: { pt: 'No celular a linha desce reta ao lado dos sinais e os painéis abrem para baixo.', en: 'On phones the line runs straight beside the signs and the panels open downwards.' } },
      { src: '/cases/dr-cristiano-sampaio/celular-2-v2.webp', alt: { pt: 'Três telas de celular: o prato, a lista de quem ele atende e o fechamento', en: 'Three phone screens: the plate, the list of who he sees and the ending' }, caption: { pt: 'O prato também se monta no celular, e cada caso ganha uma foto pequena.', en: 'The plate builds itself on phones too, and each case gets a small photo.' } },
    ],
  },
  {
    n: '36',
    slug: 'dra-elisangela-avallone',
    name: 'Elisangela Avallone',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma psicanalista que atende online mulheres brasileiras no Brasil e no exterior, em azul-marinho e dourado, com cartas que viram para a pessoa dizer como está e mandar o tema pelo WhatsApp.',
      en: 'Website for a psychoanalyst who sees Brazilian women online in Brazil and abroad, in navy and gold, with cards that flip so people can say how they feel and send the topic on WhatsApp.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar a ela, publicado fora dos buscadores',
        'Paleta e fontes tiradas das artes do Instagram dela: marinho, dourado e marfim',
        'Cinco cartas de Como você está hoje? que abrem o WhatsApp com o tema escolhido, sem nenhum diagnóstico',
        'Página única em Astro, com versão de celular conferida em cada rodada',
      ],
      en: [
        'Built as a preview to show her, published out of search engines',
        'Palette and typefaces taken from her Instagram posts: navy, gold and ivory',
        'Five How are you today? cards that open WhatsApp with the chosen topic, with no diagnosis at all',
        'Single page in Astro, with the phone version checked every round',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-elisangela-avallone/capa.webp',
      video: '/cases/dra-elisangela-avallone/tour.mp4',
      poster: '/cases/dra-elisangela-avallone/poster.webp',
      alt: {
        pt: 'Primeira tela: o título Algumas coisas só cabem em português, com o final em dourado, à esquerda, e a psicanalista sentada numa poltrona azul com uma xícara à direita',
        en: 'First screen: the headline Some things only fit in Portuguese, ending in gold, on the left, and the psychoanalyst sitting in a blue armchair with a cup on the right',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-elisangela-avallone.vercel.app' }],
    problem: {
      pt: [
        'A Elisangela atende por videochamada mulheres brasileiras que vivem fora do país e também quem está no Brasil. O que ela oferece é simples de dizer e difícil de mostrar: um lugar para falar em português sobre saudade, cansaço, sono e cuidado de si.',
        'Para muitas dessas mulheres, mandar a primeira mensagem já é o passo mais difícil. O site precisava baixar essa barreira sem parecer teste nem diagnóstico.',
      ],
      en: [
        'Elisangela sees, by video call, Brazilian women living abroad and also those in Brazil. What she offers is simple to say and hard to show: a place to talk in Portuguese about homesickness, tiredness, sleep and self-care.',
        'For many of these women, sending the first message is already the hardest step. The site had to lower that barrier without looking like a test or a diagnosis.',
      ],
    },
    solution: {
      pt: [
        'O título saiu de um carrossel dela: algumas coisas só cabem em português. As cores e fontes também vieram das artes que ela posta, com faixas marfim e marinho separadas por ondas e o dourado guardado para os destaques.',
        'A dobra principal é um baralho de cartas: saudade, cansaço, sono, cuidado de si e viver fora. A pessoa arrasta, toca na que mais parece com o momento dela e a carta vira com uma frase e o botão que abre o WhatsApp já com o tema escrito. Logo depois, quem ela atende aparece numa pilha de cartões com fotos e frases tiradas dos posts dela.',
        'O resto da página responde as dúvidas de quem mora longe: como funciona em três passos, quem é ela, os conteúdos do Instagram em fileiras que deslizam e as perguntas mais comuns, uma aberta por vez. O fecho diz o que o site inteiro promete: aqui, você não precisa traduzir nada.',
      ],
      en: [
        'The headline came from one of her carousels: some things only fit in Portuguese. The colours and typefaces also came from the posts she publishes, with ivory and navy bands separated by waves and gold kept for highlights.',
        'The main section is a deck of cards: homesickness, tiredness, sleep, self-care and living abroad. People drag, tap the one closest to how they feel and the card flips to a line and a button that opens WhatsApp with the topic already written. Right after, who she sees appears in a stack of cards with photos and lines taken from her posts.',
        'The rest of the page answers the questions of people who live far away: how it works in three steps, who she is, her Instagram content in sliding rows and the most common questions, one open at a time. The ending says what the whole site promises: here, you do not need to translate anything.',
      ],
    },
    gallery: [
      {
        src: '/cases/dra-elisangela-avallone/frase.webp',
        alt: { pt: 'Faixa marinho com a frase Você acorda, trabalha, resolve tudo em outra língua, com o final em itálico dourado', en: 'Navy band with the line You wake up, work, sort everything out in another language, ending in gold italics' },
        caption: { pt: 'Uma frase dos posts dela acende palavra por palavra com a rolagem.', en: 'A line from her posts lights up word by word as you scroll.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/cartas.webp',
        alt: { pt: 'Carrossel de cartas Como você está hoje?, com Saudade no centro e Viver fora e Cansaço dos lados', en: 'How are you today? card carousel, with Homesickness in the centre and Living abroad and Tiredness on the sides' },
        caption: { pt: 'Arraste, setas ou toque. A carta do meio vira e leva ao WhatsApp com o tema escolhido.', en: 'Drag, arrows or tap. The middle card flips and leads to WhatsApp with the chosen topic.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/pilha.webp',
        alt: { pt: 'Pilha de cartões com Andam dormindo mal e Cuidam de todo mundo, cada um com foto e uma frase dela', en: 'Stack of cards with Sleeping badly and Taking care of everyone, each with a photo and a line of hers' },
        caption: { pt: 'Quem ela atende, em cartões que se empilham com a rolagem, cada um com uma frase dela no Instagram.', en: 'Who she sees, on cards that stack as you scroll, each with a line of hers from Instagram.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/funciona.webp',
        alt: { pt: 'Três cartões de Como funciona: Você chama no WhatsApp, Vocês combinam o horário e A conversa acontece', en: 'Three How it works cards: You message on WhatsApp, You agree on a time and The conversation happens' },
        caption: { pt: 'Do primeiro oi até a sessão em três passos, pensando em quem está em outro fuso.', en: 'From the first hello to the session in three steps, with other time zones in mind.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/sobre.webp',
        alt: { pt: 'Faixa marinho Olá, eu sou a Elisangela, com a foto dela no escritório', en: 'Navy band Hello, I am Elisangela, with her photo in the office' },
        caption: { pt: 'Quem ela é e como trabalha, em poucas linhas.', en: 'Who she is and how she works, in a few lines.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/instagram.webp',
        alt: { pt: 'Fileiras inclinadas com as artes do Instagram dela, incluindo a aula 2027 Planejamento com Propósito', en: 'Tilted rows of her Instagram posts, including the 2027 Planning with Purpose class' },
        caption: { pt: 'Os conteúdos dela deslizam em fileiras, com as lives e aulas que ela já divulga.', en: 'Her content slides by in rows, with the live sessions and classes she already promotes.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/duvidas.webp',
        alt: { pt: 'Dúvidas comuns com a pergunta A sessão é por videochamada? aberta em marinho e o cartão Ficou alguma dúvida?', en: 'Common questions with A sessão é por videochamada? open in navy and the Still have a question? card' },
        caption: { pt: 'A pergunta aberta vira marinho, e o cartão do lado leva direto ao WhatsApp.', en: 'The open question turns navy, and the card beside it goes straight to WhatsApp.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/celular.webp',
        alt: { pt: 'Três telas de celular: a primeira tela, as cartas e a pilha de cartões', en: 'Three phone screens: the first screen, the cards and the card stack' },
        caption: { pt: 'No celular as cartas se arrastam com o dedo e a pilha ocupa a tela toda.', en: 'On phones the cards are dragged with a thumb and the stack fills the screen.' },
      },
      {
        src: '/cases/dra-elisangela-avallone/celular-2.webp',
        alt: { pt: 'Três telas de celular: mais cartões da pilha, quem ela é e o convite final', en: 'Three phone screens: more stack cards, who she is and the final invitation' },
        caption: { pt: 'O resto da página no celular, até o botão final do WhatsApp.', en: 'The rest of the page on a phone, down to the final WhatsApp button.' },
      },
    ],
  },
  {
    n: '37',
    slug: 'dra-jordana-lopes',
    name: 'Dra. Jordana Lopes',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de saúde mental feminina para uma médica pós-graduada em psiquiatria, com logo própria que se desenha na abertura, a abordagem que troca de cor com a rolagem e quatro páginas no mesmo tom.',
      en: 'Women’s mental health website for a physician with a postgraduate degree in psychiatry, with a logo of her own that draws itself in the opening, an approach section that changes colour as you scroll and four pages in the same tone.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar a ela, publicado fora dos buscadores',
        'Início, Como posso ajudar, Sobre mim e Dúvidas, em Astro',
        'Monograma JL desenhado do zero, usado na abertura, no topo, no rodapé e no ícone da aba',
        'Fundo animado em WebGL só no fecho, desenhado em resolução 1x e parado fora da tela',
      ],
      en: [
        'Built as a preview to show her, published out of search engines',
        'Home, How I can help, About me and Questions, in Astro',
        'JL monogram drawn from scratch, used in the opening, the header, the footer and the tab icon',
        'WebGL animated background only in the closing section, drawn at 1x resolution and paused off screen',
      ],
    },
    tags: ['Astro', 'TypeScript', 'WebGL', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-jordana-lopes/capa.webp',
      video: '/cases/dra-jordana-lopes/tour.mp4',
      poster: '/cases/dra-jordana-lopes/poster.webp',
      alt: {
        pt: 'Primeira tela em tom papel: a frase Minha missão é te ajudar a viver de verdade, não sobreviver, à esquerda, e a foto da médica sorrindo no campo à direita',
        en: 'First screen in a paper tone: the line My mission is to help you truly live, not survive, on the left, and the physician’s photo smiling in a field on the right',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-jordana-lopes.vercel.app' }],
    problem: {
      pt: [
        'A Dra. Jordana cuida da saúde mental de mulheres por consulta online e olha para além do sintoma: sono, inflamação, nutrição, intestino e hormônios. No Instagram ela já tinha voz e quase cinco mil seguidoras, mas nenhum lugar que explicasse esse jeito de cuidar e levasse à consulta.',
        'Havia regras firmes: nada de título de especialista, nada de prometer cura, nada de preço ou depoimento inventado.',
      ],
      en: [
        'Dr. Jordana looks after women’s mental health through online appointments and looks beyond the symptom: sleep, inflammation, nutrition, gut and hormones. On Instagram she already had a voice and almost five thousand followers, but no place that explained this way of caring and led to an appointment.',
        'There were firm rules: no specialist title, no promise of a cure, no made-up prices or testimonials.',
      ],
    },
    solution: {
      pt: [
        'A marca nasceu aqui: as iniciais J e L em traço fino dentro de uma órbita inclinada, com um ponto cor de argila. Na primeira visita, a órbita se desenha, depois as letras e o nome, e a tela sobe como uma cortina. O título é a frase de missão que ela usa nos posts, em serifa leve, ao lado da foto dela.',
        'O centro da página é a abordagem: a tela fica presa e a rolagem passa por sono, inflamação, nutrição, microbiota e hormônios, trocando o fundo e a cor de destaque a cada fator, sempre dentro da paleta de areia, argila e sálvia. As crenças dela giram num anel, os posts do Instagram enchem um painel inclinado, e o fecho e o rodapé dividem um único fundo animado.',
        'As páginas internas aprofundam: em Como posso ajudar cada tema tem sinais, uma foto de clima numa forma orgânica que respira e um título que fica preso enquanto a pessoa lê; em Sobre mim os fatos correm num trilho lateral; em Dúvidas os cartões escurecem ao abrir. Para ficar leve, nada de desfoque animado nem vidro fosco, e quem pede menos movimento vê tudo parado.',
      ],
      en: [
        'The brand was born here: the initials J and L in a thin stroke inside a tilted orbit, with a clay-coloured dot. On the first visit, the orbit draws itself, then the letters and the name, and the screen lifts like a curtain. The headline is the mission line she uses in her posts, in a light serif, next to her photo.',
        'The heart of the page is the approach: the screen stays pinned and scrolling moves through sleep, inflammation, nutrition, microbiota and hormones, changing the background and the accent colour with each factor, always within the sand, clay and sage palette. Her beliefs turn on a ring, her Instagram posts fill a tilted panel, and the closing section and footer share a single animated background.',
        'The inner pages go deeper: in How I can help each topic has its signs, a mood photo in a breathing organic shape and a heading that stays pinned while people read; in About me the facts run along a side rail; in Questions the cards turn dark when opened. To keep it light, there is no animated blur or frosted glass, and whoever asks for less motion sees everything still.',
      ],
    },
    gallery: [
      {
        src: '/cases/dra-jordana-lopes/abertura.webp',
        alt: { pt: 'Tela clara com o monograma JL dentro de uma órbita, o nome Jordana Lopes e Saúde mental feminina embaixo', en: 'Light screen with the JL monogram inside an orbit, the name Jordana Lopes and Saúde mental feminina below' },
        caption: { pt: 'A abertura: a órbita se desenha, depois o J, o L e o ponto, e o nome sobe letra por letra. Só na primeira visita.', en: 'The opening: the orbit draws itself, then the J, the L and the dot, and the name rises letter by letter. Only on the first visit.' },
      },
      {
        src: '/cases/dra-jordana-lopes/crencas.webp',
        alt: { pt: 'Dobra Eu acredito em uma medicina humana e de confiança, com quatro crenças ao longo de um anel', en: 'I believe in humane and trustworthy medicine section, with four beliefs along a ring' },
        caption: { pt: 'As crenças dela, tiradas de um post, se acendem uma a uma enquanto o anel gira.', en: 'Her beliefs, taken from a post, light up one by one as the ring turns.' },
      },
      {
        src: '/cases/dra-jordana-lopes/abordagem.webp',
        alt: { pt: 'Dobra O que está por trás do sintoma no fator Sono, com o diagrama de cinco fatores ao redor de Sua mente', en: 'What lies behind the symptom section on the Sleep factor, with the five-factor diagram around Your mind' },
        caption: { pt: 'A abordagem fica presa na tela e a rolagem passa de um fator para o outro.', en: 'The approach stays pinned on screen and scrolling moves from one factor to the next.' },
      },
      {
        src: '/cases/dra-jordana-lopes/abordagem-cores.webp',
        alt: { pt: 'A mesma dobra no fator Nutrição, com o fundo e o destaque em verde sálvia', en: 'The same section on the Nutrition factor, with the background and accent in sage green' },
        caption: { pt: 'Cada fator tem seu tom: areia, rosado, sálvia, mel e cacau.', en: 'Each factor has its own tone: sand, blush, sage, honey and cocoa.' },
      },
      {
        src: '/cases/dra-jordana-lopes/temas.webp',
        alt: { pt: 'Página Como posso ajudar no tema Ansiedade, com três sinais e uma foto de clima numa forma orgânica', en: 'How I can help page on the Anxiety topic, with three signs and a mood photo in an organic shape' },
        caption: { pt: 'Cada tema com seus sinais e uma foto numa forma que respira devagar. O título fica preso enquanto a pessoa lê.', en: 'Each topic with its signs and a photo in a slowly breathing shape. The heading stays pinned while people read.' },
      },
      {
        src: '/cases/dra-jordana-lopes/trilho.webp',
        alt: { pt: 'Dobra Algumas coisas sobre mim que não cabem em uma bio, com fatos numerados correndo para o lado', en: 'Some things about me that do not fit in a bio section, with numbered facts moving sideways' },
        caption: { pt: 'Em Sobre mim, os fatos correm para o lado enquanto a página fica presa, até a foto dela no campo.', en: 'In About me, the facts move sideways while the page stays pinned, ending at her photo in a field.' },
      },
      {
        src: '/cases/dra-jordana-lopes/duvidas.webp',
        alt: { pt: 'Página de dúvidas com a primeira pergunta aberta em cacau e o cartão Não encontrou a sua pergunta? com a foto dela', en: 'Questions page with the first question open in cocoa and the Did not find your question? card with her photo' },
        caption: { pt: 'Os cartões sobem ao passar o mouse e escurecem ao abrir. A última dúvida traz os números do CVV e do SAMU.', en: 'The cards lift on hover and turn dark when opened. The last question gives the crisis hotline numbers.' },
      },
      {
        src: '/cases/dra-jordana-lopes/instagram.webp',
        alt: { pt: 'Painel inclinado com as capas dos posts e reels dela', en: 'Tilted panel with the covers of her posts and reels' },
        caption: { pt: 'Os posts e reels dela enchem um painel inclinado que se mexe com a rolagem.', en: 'Her posts and reels fill a tilted panel that moves with the scroll.' },
      },
      {
        src: '/cases/dra-jordana-lopes/fecho.webp',
        alt: { pt: 'Fecho em fundo cacau animado com a frase Alguns dias, seu corpo vai precisar de mais apoio e suporte, e não de mais disciplina', en: 'Closing section on an animated cocoa background with the line Some days, your body will need more support, not more discipline' },
        caption: { pt: 'Uma frase dela acende com a rolagem, e o fecho e o rodapé dividem o mesmo fundo animado, sem divisão.', en: 'A line of hers lights up with the scroll, and the closing and the footer share the same animated background, with no seam.' },
      },
      {
        src: '/cases/dra-jordana-lopes/celular.webp',
        alt: { pt: 'Três telas de celular: a primeira tela com a foto em cima, as crenças no anel e a abordagem no fator Sono', en: 'Three phone screens: the first screen with the photo on top, the beliefs on the ring and the approach on the Sleep factor' },
        caption: { pt: 'No celular a foto vem primeiro e o diagrama da abordagem sobe para cima do texto.', en: 'On phones the photo comes first and the approach diagram moves above the text.' },
      },
      {
        src: '/cases/dra-jordana-lopes/celular-2.webp',
        alt: { pt: 'Três telas de celular: a lista de temas, a abordagem em Nutrição e a frase do fecho', en: 'Three phone screens: the topic list, the approach on Nutrition and the closing line' },
        caption: { pt: 'O resto da página no celular, com as cores da abordagem mudando a cada fator.', en: 'The rest of the page on a phone, with the approach colours changing with each factor.' },
      },
    ],
  },
  {
    n: '38',
    slug: 'clinica-mais-amor',
    name: 'Clínica Mais Amor',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica médica e odontológica em Patos, PB, com o coração da logo em 3D viajando pela página, vidro líquido sobre fotos e uma escolha guiada que já deixa a mensagem do WhatsApp pronta.',
      en: 'Website for a medical and dental clinic in Patos, Brazil, with the logo’s heart in 3D travelling down the page, liquid glass over photos and a guided choice that leaves the WhatsApp message ready to send.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à clínica, publicado fora dos buscadores',
        'Página única em Astro, com Lenis na rolagem',
        'Coração da logo redesenhado em vetor e montado em 3D com three.js, carregado só no computador e depois que a página abre',
        '28 botões de WhatsApp, cada um com a mensagem certa para o que a pessoa escolheu',
      ],
      en: [
        'Built as a preview to show the clinic, published out of search engines',
        'Single page in Astro, with Lenis scrolling',
        'Logo heart redrawn as a vector and built in 3D with three.js, loaded only on desktop and after the page opens',
        '28 WhatsApp buttons, each with the right message for what the visitor picked',
      ],
    },
    tags: ['Astro', 'TypeScript', 'three.js', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/clinica-mais-amor/capa.webp',
      video: '/cases/clinica-mais-amor/tour.mp4',
      poster: '/cases/clinica-mais-amor/poster.webp',
      alt: {
        pt: 'Primeira tela em azul: o título Cuidar da sua saúde é um ato de amor sobre a foto de uma médica conversando com mãe e filha, o coração da logo em 3D e uma barra de vidro com 6h30, 12 áreas e 9 exames',
        en: 'First screen in blue: the headline Cuidar da sua saúde é um ato de amor over a photo of a doctor talking with a mother and daughter, the logo heart in 3D and a glass bar with 6:30, 12 areas and 9 tests',
      },
    },
    links: [{ kind: 'site', href: 'https://clinica-mais-amor.vercel.app' }],
    problem: {
      pt: [
        'A Clínica Mais Amor atende consulta médica, dentista, exames e várias especialidades no Centro de Patos, abrindo às 6h30. Tudo isso só aparecia no Instagram, em artes semanais, e o único link da bio levava direto para o WhatsApp, sem explicar nada.',
        'O site precisava mostrar quanta coisa cabe num endereço só e encurtar o caminho até o agendamento, sem inventar preço, convênio, CRM ou depoimento.',
      ],
      en: [
        'Clínica Mais Amor offers medical appointments, dentistry, tests and several specialties in central Patos, opening at 6:30 am. All of it lived only on Instagram, in weekly posts, and the only link in the bio went straight to WhatsApp without explaining anything.',
        'The site had to show how much fits in a single address and shorten the path to booking, without making up prices, insurance, medical registration numbers or testimonials.',
      ],
    },
    solution: {
      pt: [
        'O coração com cruz da logo virou o fio da página: redesenhado em vetor e montado em 3D, ele pousa no hero, acompanha a rolagem pela margem e para em pontos escolhidos de cada dobra, sem nunca passar por cima de texto ou do botão do WhatsApp. O hero usa foto inteira com vidro líquido nos números; o cabeçalho só aparece depois que a pessoa sai dele.',
        'Em O que você precisa hoje?, a caixa fica presa na tela e a rolagem passa por consulta, dentista, exame, psicólogo, nutrição, fisioterapia e o Cartão +Vida. Cada opção mostra o que a clínica faz ali e monta a mensagem do WhatsApp com o que a pessoa marcou.',
        'As especialidades viraram cartões que se empilham com fotos fundidas na cor de cada um; os exames ganharam um bloco azul com cartões de vidro; o dentista tem foto que se aproxima com a rolagem; e o Cartão +Vida é só o cartão, grande, flutuando e virando com o mouse. Tudo o que está no site saiu dos posts da clínica.',
      ],
      en: [
        'The logo’s heart with a cross became the thread of the page: redrawn as a vector and built in 3D, it lands in the hero, follows the scroll along the margin and stops at chosen spots in each section, never passing over text or the WhatsApp button. The hero uses a full photo with liquid glass on the numbers; the header only appears once you leave it.',
        'In What do you need today?, the box stays pinned and scrolling moves through appointment, dentist, test, psychologist, nutrition, physiotherapy and the Cartão +Vida health card. Each option shows what the clinic does there and builds the WhatsApp message from what the visitor ticked.',
        'The specialties became stacking cards with photos blended into each card’s colour; the tests got a blue block with glass cards; the dentist section has a photo that moves closer as you scroll; and the Cartão +Vida is just the card, large, floating and turning with the mouse. Everything on the site came from the clinic’s own posts.',
      ],
    },
    gallery: [
      { src: '/cases/clinica-mais-amor/sobre.webp', alt: { pt: 'Dobra Uma clínica de família no Centro de Patos, com foto da recepção, um cartão azul de 6h30 e o coração 3D no espaço entre as colunas', en: 'A family clinic in central Patos section, with a reception photo, a blue 6:30 card and the 3D heart in the gap between columns' }, caption: { pt: 'Na dobra Sobre, o coração para no vão entre a foto e o texto.', en: 'In the About section, the heart stops in the gap between photo and text.' } },
      { src: '/cases/clinica-mais-amor/precisa.webp', alt: { pt: 'Dobra O que você precisa hoje? na opção Dentista, com a lista de opções à esquerda e o painel com foto, serviços e a mensagem pronta', en: 'What do you need today? section on the Dentist option, with the options on the left and the panel with photo, services and the ready message' }, caption: { pt: 'A caixa ocupa a tela e troca de opção com a rolagem. A mensagem do WhatsApp se monta com o que a pessoa marca.', en: 'The box fills the screen and changes option with the scroll. The WhatsApp message builds itself from what the visitor ticks.' } },
      { src: '/cases/clinica-mais-amor/especialidades.webp', alt: { pt: 'Cartões de especialidades empilhados, com o cartão Especialistas do corpo todo em cima e a foto se fundindo no fundo', en: 'Stacked specialty cards, with the Specialists for the whole body card on top and the photo blending into the background' }, caption: { pt: 'Quatro grupos de especialidades que se empilham. Cada linha tem seu botão de agendar.', en: 'Four specialty groups that stack up. Each row has its own booking button.' } },
      { src: '/cases/clinica-mais-amor/exames.webp', alt: { pt: 'Bloco azul de exames com cartões de vidro: laboratoriais, ultrassonografia, ecocardiograma, eletrocardiograma, MAPA, Holter, EEG, raio-X e exame de vista', en: 'Blue tests block with glass cards: lab tests, ultrasound, echocardiogram, ECG, ambulatory blood pressure, Holter, EEG, X-ray and eye test' }, caption: { pt: 'Os nove exames que a clínica divulga, num bloco azul com cartões de vidro.', en: 'The nine tests the clinic advertises, in a blue block with glass cards.' } },
      { src: '/cases/clinica-mais-amor/odonto.webp', alt: { pt: 'Dobra de odontologia com a foto de uma dentista sob o título E o sorriso também se cuida aqui e os serviços em cartões', en: 'Dentistry section with a photo of a dentist under the headline E o sorriso também se cuida aqui and the services in cards' }, caption: { pt: 'A foto se aproxima com a rolagem e os cartões entram pelo lado.', en: 'The photo moves closer with the scroll and the cards slide in from the side.' } },
      { src: '/cases/clinica-mais-amor/equipe.webp', alt: { pt: 'Dobra Quem cuida de você com quatro profissionais e o coração 3D no canto', en: 'Who takes care of you section with four professionals and the 3D heart in the corner' }, caption: { pt: 'Profissionais citados nos posts da clínica, com o coração descansando no canto.', en: 'Professionals named in the clinic’s posts, with the heart resting in the corner.' } },
      { src: '/cases/clinica-mais-amor/cartao.webp', alt: { pt: 'O Cartão +Vida grande, azul com chip dourado, flutuando sobre o fundo claro, com o botão Quero saber do Cartão +Vida', en: 'The large Cartão +Vida, blue with a gold chip, floating over the light background, with the Quero saber do Cartão +Vida button' }, caption: { pt: 'O Cartão +Vida é só o cartão: flutua, um brilho passa pela face e ele vira seguindo o mouse.', en: 'The Cartão +Vida is just the card: it floats, a sheen runs across it and it turns with the mouse.' } },
      { src: '/cases/clinica-mais-amor/onde.webp', alt: { pt: 'Dobra Onde fica com endereço, horários com o dia de hoje marcado e o mapa', en: 'Where we are section with the address, opening hours with today highlighted and the map' }, caption: { pt: 'Endereço, horários com o dia de hoje marcado e o mapa.', en: 'Address, opening hours with today highlighted and the map.' } },
      { src: '/cases/clinica-mais-amor/fecho.webp', alt: { pt: 'Fecho com foto de uma família inteira e o título Cuidar de você é nossa missão', en: 'Closing section with a photo of a whole family and the headline Cuidar de você é nossa missão' }, caption: { pt: 'O fecho usa a frase de missão da clínica sobre uma foto inteira, e o coração termina a viagem ali.', en: 'The closing uses the clinic’s mission line over a full photo, and the heart ends its journey there.' } },
      { src: '/cases/clinica-mais-amor/celular.webp', alt: { pt: 'Três telas de celular: o hero com a foto em cima, a escolha O que você precisa hoje? e o cartão Clínica e família', en: 'Three phone screens: the hero with the photo on top, the What do you need today? choice and the Clinic and family card' }, caption: { pt: 'No celular o 3D fica de fora para a página abrir leve, e as abas viram uma faixa que desliza.', en: 'On phones the 3D is left out so the page opens light, and the tabs become a sliding strip.' } },
      { src: '/cases/clinica-mais-amor/celular-2.webp', alt: { pt: 'Três telas de celular: os exames, o Cartão +Vida e o fecho', en: 'Three phone screens: the tests, the Cartão +Vida and the closing section' }, caption: { pt: 'O resto da página no celular, até o botão final do WhatsApp.', en: 'The rest of the page on a phone, down to the final WhatsApp button.' } },
    ],
  },
  {
    n: '39',
    slug: 'clinica-aurea',
    name: 'Clínica Áurea',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica de odontologia e harmonização orofacial em Queimadas, PB, em creme e dourado, com água dourada animada no topo, uma pérola em 3D, um filme de marca feito do zero e um carrossel que já deixa a mensagem do WhatsApp pronta.',
      en: 'Website for a dental and orofacial harmonization clinic in Queimadas, Brazil, in cream and gold, with animated golden water at the top, a 3D pearl, a brand film made from scratch and a carousel that leaves the WhatsApp message ready to send.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à clínica, publicado fora dos buscadores',
        'Página única em Astro, com GSAP e Lenis na rolagem',
        'Dois shaders WebGL próprios: cáusticas douradas no hero e a pérola da harmonização',
        'Filme de marca de 16 segundos feito em HTML animado, nas versões 16:9 e 4:5',
        'Medido em celular com CPU 4x mais lenta: a pior tarefa caiu de 579 ms para 24 ms',
      ],
      en: [
        'Built as a preview to show the clinic, published out of search engines',
        'Single page in Astro, with GSAP and Lenis scrolling',
        'Two custom WebGL shaders: golden caustics in the hero and the harmonization pearl',
        '16-second brand film made in animated HTML, in 16:9 and 4:5',
        'Measured on a phone with a 4x slower CPU: the worst task dropped from 579 ms to 24 ms',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'WebGL', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/clinica-aurea/capa.webp',
      video: '/cases/clinica-aurea/tour.mp4',
      poster: '/cases/clinica-aurea/poster.webp',
      alt: {
        pt: 'Primeira tela em creme: o título Saúde, estética e excelência no seu sorriso, com excelência em dourado fino, e reflexos de água dourada à direita',
        en: 'First screen in cream: the headline Saúde, estética e excelência no seu sorriso, with excelência in thin gold, and golden water reflections on the right',
      },
    },
    links: [{ kind: 'site', href: 'https://clinica-aurea-queimadas.vercel.app' }],
    problem: {
      pt: [
        'A Clínica Áurea é nova no Centro de Queimadas e atende odontologia, estética do sorriso e harmonização orofacial. Tudo o que existia dela estava no Instagram, e o caminho até agendar era procurar o número na bio.',
        'O site precisava passar o cuidado e o acabamento que a marca promete, em creme e dourado, sem inventar preço, depoimento, resultado ou antes e depois, e abrir leve em qualquer celular.',
      ],
      en: [
        'Clínica Áurea is new in central Queimadas and offers dentistry, smile aesthetics and orofacial harmonization. Everything about it lived on Instagram, and booking meant hunting for the number in the bio.',
        'The site had to carry the care and finish the brand promises, in cream and gold, without making up prices, testimonials, results or before and after photos, and still open light on any phone.',
      ],
    },
    solution: {
      pt: [
        'O topo tem água dourada desenhada num shader próprio, que mexe com o mouse e faz onda no clique. A tipografia é uma família só: títulos firmes e o destaque em dourado no peso fino, sem serifa. A logo foi redesenhada em traço para abrir a página.',
        'Cada dobra tem um movimento diferente: as especialidades viram linhas que enchem de dourado com uma foto seguindo o cursor, a harmonização ganha uma pérola em 3D, o Como funciona anda para o lado com a rolagem e o carrossel curva nas pontas e monta a mensagem do WhatsApp com o que a pessoa marcou.',
        'O vídeo da vitrine é um filme de marca que eu mesmo fiz em HTML animado, com a logo se desenhando, frases da clínica e fotos dela. Depois veio uma rodada só de desempenho: sem máscara nem camada à toa nos cartões, vídeos virando imagem no celular e o shader compilando antes de ser preciso.',
      ],
      en: [
        'The top has golden water drawn in a custom shader that moves with the mouse and ripples on click. The type is a single family: firm headings and the gold accent in a thin weight, no serif. The logo was redrawn as a line mark to open the page.',
        'Each section moves its own way: the specialties become rows that fill with gold with a photo following the cursor, harmonization gets a 3D pearl, How it works slides sideways with the scroll, and the carousel bends at the edges and builds the WhatsApp message from what the visitor ticked.',
        'The showcase video is a brand film I made in animated HTML, with the logo drawing itself, the clinic’s lines and its photos. Then came a pass just for performance: no masks or needless layers on the cards, videos turning into images on phones and the shader compiling before it is needed.',
      ],
    },
    gallery: [
      { src: '/cases/clinica-aurea/umbrella.webp', alt: { pt: 'Dobra Todas as especialidades com três linhas grandes, Odontologia, Estética do sorriso e Harmonização orofacial, uma delas preenchida de dourado', en: 'All specialties section with three large rows, Dentistry, Smile aesthetics and Orofacial harmonization, one of them filled with gold' }, caption: { pt: 'Três linhas grandes no lugar de uma grade de cartões. Ao passar o mouse, a linha enche de dourado e uma foto segue o cursor.', en: 'Three large rows instead of a card grid. On hover the row fills with gold and a photo follows the cursor.' } },
      { src: '/cases/clinica-aurea/casos.webp', alt: { pt: 'Dobra Três cuidados em destaque com o cartão Restaurações dentárias ao lado da fachada da clínica', en: 'Three highlighted treatments section with the Dental restorations card next to the clinic front' }, caption: { pt: 'Os três tratamentos que a clínica escolheu mostrar primeiro, em cartões que se empilham com a rolagem.', en: 'The three treatments the clinic chose to show first, in cards that stack as you scroll.' } },
      { src: '/cases/clinica-aurea/vitrine.webp', alt: { pt: 'Quadro do filme de marca com a frase Saúde e estética do seu sorriso e uma foto da Dra. no consultório', en: 'Frame from the brand film with the line Saúde e estética do seu sorriso and a photo of the dentist at work' }, caption: { pt: 'O filme da vitrine foi feito do zero, em HTML animado, com a logo, frases da clínica e fotos dela. Roda em loop, sem som.', en: 'The showcase film was made from scratch in animated HTML, with the logo, the clinic’s lines and its photos. It loops with no sound.' } },
      { src: '/cases/clinica-aurea/dra.webp', alt: { pt: 'Dobra Quem cuida de você com a Dra. Rebeka Sousa, o número do CRO em destaque e a foto dela no consultório', en: 'Who takes care of you section with Dra. Rebeka Sousa, her registration number set large and her photo at the clinic' }, caption: { pt: 'A dentista responsável, com o CRO grande como peça de design e só o que dá para confirmar sobre a formação.', en: 'The dentist in charge, with her registration number set large as a design element and only what can be confirmed about her training.' } },
      { src: '/cases/clinica-aurea/harmonia.webp', alt: { pt: 'Dobra de harmonização orofacial com a palavra gigante e uma pérola dourada em 3D por trás', en: 'Orofacial harmonization section with the giant word and a gold 3D pearl behind it' }, caption: { pt: 'A pérola dourada é um shader próprio. Compila quando o navegador está ocioso, para não travar a rolagem quando chega a vez dela.', en: 'The gold pearl is a custom shader. It compiles while the browser is idle, so it never stalls the scroll when its turn comes.' } },
      { src: '/cases/clinica-aurea/cuidar.webp', alt: { pt: 'Carrossel Do sorriso à harmonia com cartões grandes de foto e vídeo que se curvam nas pontas', en: 'From smile to harmony carousel with large photo and video cards that bend at the edges' }, caption: { pt: 'Um carrossel infinito de arrastar, que curva nas pontas. Cada cartão tem Quero cuidar disso, e a mensagem do WhatsApp se monta com o que a pessoa marcou.', en: 'An endless drag carousel that bends at the edges. Each card has an I want this button, and the WhatsApp message builds from what the visitor ticked.' } },
      { src: '/cases/clinica-aurea/como.webp', alt: { pt: 'Dobra Como funciona com os passos em cartões que andam para o lado, com a agenda do passo 02 no centro', en: 'How it works section with the steps in cards moving sideways, with the step 02 calendar in the middle' }, caption: { pt: 'A página para e os três passos passam para o lado com a rolagem, com uma barra que mostra o progresso.', en: 'The page holds still and the three steps slide sideways with the scroll, with a bar showing progress.' } },
      { src: '/cases/clinica-aurea/duvidas.webp', alt: { pt: 'Dobra Dúvidas frequentes com as perguntas numeradas em lista', en: 'Frequently asked questions section with the numbered questions in a list' }, caption: { pt: 'Dúvidas numeradas que abrem no lugar, só com respostas que a clínica confirmou.', en: 'Numbered questions that open in place, only with answers the clinic confirmed.' } },
      { src: '/cases/clinica-aurea/contato.webp', alt: { pt: 'Fecho Vamos conversar com o botão do WhatsApp e o cartão Onde fica a Clínica Áurea com mapa', en: 'Closing Vamos conversar section with the WhatsApp button and the Where is Clínica Áurea card with a map' }, caption: { pt: 'Fecho com endereço, estacionamento, Instagram e o mapa.', en: 'Closing with the address, parking, Instagram and the map.' } },
      { src: '/cases/clinica-aurea/celular.webp', alt: { pt: 'Três telas de celular: o hero, as especialidades com miniaturas e o carrossel', en: 'Three phone screens: the hero, the specialties with thumbnails and the carousel' }, caption: { pt: 'No celular as linhas ganham miniatura no lugar da foto que segue o mouse, e os vídeos viram imagem para a página rolar lisa.', en: 'On phones the rows get thumbnails instead of the cursor photo, and the videos become still images so the page scrolls smoothly.' } },
      { src: '/cases/clinica-aurea/celular-2.webp', alt: { pt: 'Três telas de celular: a Dra., as dúvidas e o fecho', en: 'Three phone screens: the dentist, the questions and the closing' }, caption: { pt: 'O resto da página no celular, até o mapa.', en: 'The rest of the page on a phone, down to the map.' } },
    ],
  },
  {
    n: '40',
    slug: 'dra-ianka-duda',
    name: 'Dra. Ianka Duda',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma cirurgiã-dentista em Santa Luzia, PB, em porcelana e rosé, com um dente em 3D que viaja pela página toda, abertura com a marca se desenhando, cursor líquido e uma escolha que já deixa a mensagem do WhatsApp pronta.',
      en: 'Website for a dentist in Santa Luzia, Brazil, in porcelain and rose, with a 3D tooth that travels down the whole page, an opening where the brand draws itself, a liquid cursor and a choice that leaves the WhatsApp message ready to send.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à dentista, publicado fora dos buscadores',
        'Página única em Astro, com Lenis na rolagem e three.js só no computador',
        'Dente esculpido em código: uma forma por distância com coroa, cúspides, colo e duas raízes, sem modelo 3D baixado',
        'Rolagem medida de cima a baixo a 60 quadros por segundo, sem nenhum quadro travado',
        'Card do link em 1200x630 para quando o site for mandado no WhatsApp',
      ],
      en: [
        'Built as a preview to show the dentist, published out of search engines',
        'Single page in Astro, with Lenis scrolling and three.js on desktop only',
        'Tooth sculpted in code: a distance field with crown, cusps, neck and two roots, no downloaded 3D model',
        'Scroll measured top to bottom at 60 frames per second, with no dropped frame',
        '1200x630 link card for when the site is shared on WhatsApp',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Three.js', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-ianka-duda/capa.webp',
      video: '/cases/dra-ianka-duda/tour.mp4',
      poster: '/cases/dra-ianka-duda/poster.webp',
      alt: {
        pt: 'Primeira tela em porcelana: o nome IANKA DUDA gigante em letra fina, a dentista recortada dentro de um dente rosé, o título Cuidado e saúde para o seu sorriso e um cartão de tratamentos',
        en: 'First screen in porcelain: the name IANKA DUDA set huge in a thin weight, the dentist cut out inside a rose tooth, the headline Cuidado e saúde para o seu sorriso and a treatments card',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-ianka-duda.vercel.app' }],
    problem: {
      pt: [
        'A Dra. Ianka atende clínica geral e endodontia em Santa Luzia, PB. Tudo dela estava no Instagram, e para agendar a pessoa precisava mandar direct.',
        'As únicas fotos dela estavam nos posts, em baixa resolução, e o site não podia inventar CRO, endereço, horário, preço, depoimento ou resultado. Tinha que ser bonito e bem animado só com o que dava para confirmar.',
      ],
      en: [
        'Dra. Ianka offers general dentistry and root canal treatment in Santa Luzia, Brazil. Everything about her lived on Instagram, and booking meant sending a direct message.',
        'The only photos of her were in her posts, at low resolution, and the site could not make up a registration number, address, hours, prices, testimonials or results. It had to look good and move a lot with only what could be confirmed.',
      ],
    },
    solution: {
      pt: [
        'O personagem do site é um dente em 3D. Ele foi esculpido em código, com esmalte branco na coroa e marfim nas raízes, e voa de dobra em dobra com a rolagem: sai da abertura, pousa nos tratamentos, no centro da roda da estética, ao lado da conversa e no fecho.',
        'A abertura tem o nome dela gigante em letra fina e ela recortada da foto de apresentação do Instagram, dentro de um dente rosé, com um cartão que passa pelos tratamentos. Depois vêm a lista grande que enche de cor, cartões que se empilham com foto se fundindo na cor de cada um e uma escolha que monta a mensagem do WhatsApp. As outras imagens foram geradas sem rosto e sem ambiente, de propósito.',
        'Depois veio uma rodada de acabamento: abertura com a marca, cursor líquido que vira Agendar, menu que só aparece fora da abertura, e uma rodada só de fluidez, em que o dente parou de medir a página a cada quadro.',
      ],
      en: [
        'The site’s character is a 3D tooth. It was sculpted in code, with white enamel on the crown and ivory on the roots, and it flies from section to section as you scroll: out of the opening, onto the treatments, into the aesthetics wheel, next to the chat and onto the closing.',
        'The opening has her name set huge in a thin weight and her, cut out from her Instagram intro photo, inside a rose tooth, with a card that cycles through the treatments. Then come a large list that fills with colour, stacking cards with photos blending into each colour and a choice that builds the WhatsApp message. The other images were generated with no faces and no rooms, on purpose.',
        'Then came a finishing pass: an opening with the brand, a liquid cursor that turns into Agendar, a menu that only shows past the opening, and a pass just for smoothness, where the tooth stopped measuring the page every frame.',
      ],
    },
    gallery: [
      { src: '/cases/dra-ianka-duda/abertura.webp', alt: { pt: 'Abertura da página com o dente desenhado em traço rosé e o nome IANKA DUDA em letras espaçadas', en: 'Page opening with the tooth drawn in a rose line and the name IANKA DUDA in spaced letters' }, caption: { pt: 'A marca se monta na abertura: o dente se desenha em traço, as letras sobem e uma cortina com a borda curva revela a página. Só na primeira visita.', en: 'The brand builds itself at the start: the tooth draws as a line, the letters rise and a curtain with a curved edge reveals the page. First visit only.' } },
      { src: '/cases/dra-ianka-duda/tratamentos.webp', alt: { pt: 'Dobra de tratamentos com três linhas grandes, Tratamento de canal, Clínica geral e Limpeza dentária, a do meio preenchida de rosé com o cursor Agendar', en: 'Treatments section with three large rows, Root canal, General dentistry and Cleaning, the middle one filled with rose under the Agendar cursor' }, caption: { pt: 'Três linhas grandes no lugar de uma grade de cartões. A linha enche de rosé e o cursor vira Agendar, já com a mensagem certa do WhatsApp.', en: 'Three large rows instead of a card grid. The row fills with rose and the cursor turns into Agendar, with the right WhatsApp message.' } },
      { src: '/cases/dra-ianka-duda/estetica.webp', alt: { pt: 'Dobra de estética com facetas e clareamento em lista, uma roda com anéis, o dente 3D no centro e cartões com a foto de um sorriso e a escala de cor', en: 'Aesthetics section with veneers and whitening in a list, a wheel of rings, the 3D tooth in the middle and cards with a smile photo and the shade guide' }, caption: { pt: 'O dente 3D pousa no centro da roda da estética, entre a foto das facetas e a escala de cor do clareamento.', en: 'The 3D tooth lands in the middle of the aesthetics wheel, between the veneers photo and the whitening shade guide.' } },
      { src: '/cases/dra-ianka-duda/cuidados.webp', alt: { pt: 'Cartões que se empilham, com Limpeza dentária por cima de Clínica geral e as fotos se fundindo na cor de cada cartão', en: 'Stacking cards, with Cleaning over General dentistry and the photos blending into each card colour' }, caption: { pt: 'Um cartão por tratamento, presos com a rolagem. A foto some num degradê e se funde na cor do cartão, e o de baixo encolhe e escurece.', en: 'One card per treatment, pinned as you scroll. The photo fades into the card colour, and the one underneath shrinks and darkens.' } },
      { src: '/cases/dra-ianka-duda/escolha.webp', alt: { pt: 'Dobra O que você precisa hoje com a opção Quero clarear os dentes marcada e um celular mostrando a mensagem pronta', en: 'What do you need today section with I want whiter teeth selected and a phone showing the ready message' }, caption: { pt: 'A pessoa marca o motivo e a conversa ao lado mostra digitando e monta a mensagem do WhatsApp na hora.', en: 'The visitor picks a reason and the chat next to it shows typing and builds the WhatsApp message on the spot.' } },
      { src: '/cases/dra-ianka-duda/como.webp', alt: { pt: 'Faixa rosé Como funciona com um celular inclinado saindo do painel e três passos numerados', en: 'Rose How it works band with a tilted phone breaking out of the panel and three numbered steps' }, caption: { pt: 'Os três passos para agendar, com um celular inclinado que sai de dentro do painel.', en: 'The three steps to book, with a tilted phone breaking out of the panel.' } },
      { src: '/cases/dra-ianka-duda/sobre.webp', alt: { pt: 'Dobra Sobre com a foto da dentista de máscara atendendo e a frase Mais do que cuidar de dentes, cuidar de pessoas', en: 'About section with a photo of the dentist in a mask at work and the line Mais do que cuidar de dentes, cuidar de pessoas' }, caption: { pt: 'Foto e frases dela, tiradas dos posts. Sem CRO, formação ou endereço até ela confirmar.', en: 'Her photo and lines, taken from her posts. No registration number, degree or address until she confirms them.' } },
      { src: '/cases/dra-ianka-duda/fecho.webp', alt: { pt: 'Fecho rosé Seu sorriso merece ser mimado com o dente 3D pousado em cima e o botão do WhatsApp', en: 'Rose closing Seu sorriso merece ser mimado with the 3D tooth resting on top and the WhatsApp button' }, caption: { pt: 'O dente termina a viagem no fecho, em cima da frase que ela usa no Instagram.', en: 'The tooth ends its trip at the closing, above the line she uses on Instagram.' } },
      { src: '/cases/dra-ianka-duda/celular.webp', alt: { pt: 'Três telas de celular: a abertura com a dentista dentro do dente, a lista de tratamentos com miniaturas e os cartões', en: 'Three phone screens: the opening with the dentist inside the tooth, the treatment list with thumbnails and the cards' }, caption: { pt: 'No celular o dente 3D fica parado ao lado dela, as linhas ganham miniatura e os cartões viram uma pilha simples.', en: 'On phones the 3D tooth stays still beside her, the rows get thumbnails and the cards become a simple stack.' } },
      { src: '/cases/dra-ianka-duda/celular-2.webp', alt: { pt: 'Três telas de celular: a conversa do WhatsApp, a dobra Sobre e o fecho', en: 'Three phone screens: the WhatsApp chat, the About section and the closing' }, caption: { pt: 'O resto da página no celular, até o rodapé.', en: 'The rest of the page on a phone, down to the footer.' } },
    ],
  },
  {
    n: '41',
    slug: 'dra-monica-lorena',
    name: 'Dra. Mônica Lorena',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma cirurgiã-dentista em Paracatu, MG, em rosa bebê e vinho, com uma cortina que abre a página, letras que entram em onda, botões que se enchem de cor de onde o mouse entra e uma lista de sinais do sono que já escreve a mensagem do WhatsApp.',
      en: 'Website for a dentist in Paracatu, Brazil, in baby pink and wine, with a curtain that opens the page, letters that come in as a wave, buttons that fill with colour from where the mouse comes in and a list of sleep signs that writes the WhatsApp message for you.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à dentista, publicado fora dos buscadores',
        'Página única em Astro, com Lenis na rolagem e nenhum framework de interface',
        'Nota 100 de desempenho, acessibilidade e boas práticas no Lighthouse do celular, com 373 KB no total',
        'Rolagem medida a 60 quadros por segundo e página inteira navegável pelo teclado',
        'Fotos do Instagram tratadas e ampliadas no próprio Mac, sem enviar para nenhum serviço',
      ],
      en: [
        'Built as a preview to show the dentist, published out of search engines',
        'Single page in Astro, with Lenis scrolling and no UI framework',
        'Score of 100 for performance, accessibility and best practices in mobile Lighthouse, 373 KB in total',
        'Scroll measured at 60 frames per second and the whole page usable from the keyboard',
        'Instagram photos cleaned up and upscaled on the Mac itself, without sending them to any service',
      ],
    },
    tags: ['Astro', 'TypeScript', 'Lenis', 'Web Animations', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-monica-lorena/capa.webp',
      video: '/cases/dra-monica-lorena/tour.mp4',
      poster: '/cases/dra-monica-lorena/poster.webp',
      alt: {
        pt: 'Primeira tela em rosa bebê com a dentista sorrindo de mão no queixo, o título Cuidar do seu sorriso é a nossa especialidade em vinho e um selo redondo de Dentista Destaque',
        en: 'First screen in baby pink with the dentist smiling, hand on her chin, the headline Cuidar do seu sorriso é a nossa especialidade in wine and a round Dentista Destaque seal',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-monica-lorena.vercel.app' }],
    problem: {
      pt: [
        'A Dra. Mônica atende em Paracatu, MG, e tem dois diferenciais que pouca gente na cidade oferece: tratamento de canal e aparelho para apneia do sono. Tudo isso estava só no Instagram, e quem procurava dentista no Google não achava.',
        'A referência era um site de clínica do Dribbble, cheio de movimento. O desafio foi chegar naquele nível com identidade própria e só com fatos confirmados: sem preço, horário, depoimento, especialização ou promessa de cura da apneia.',
      ],
      en: [
        'Dra. Mônica works in Paracatu, Brazil, and offers two things few people in town do: root canal treatment and an oral appliance for sleep apnea. All of it lived only on Instagram, and people searching for a dentist on Google could not find her.',
        'The reference was a clinic site on Dribbble, full of motion. The challenge was to reach that level with its own identity and only confirmed facts: no prices, hours, testimonials, specialist titles or promises to cure apnea.',
      ],
    },
    solution: {
      pt: [
        'A paleta passou por roxo, café e azul bebê até fechar em rosa bebê, vinho, bege e branco. A abertura tem uma cortina com uma bolinha que cresce, a foto dela recortada e o título entrando letra por letra. Um letreiro de Tratamentos corre mais rápido conforme a rolagem e muda de lado quando a pessoa sobe.',
        'Os tratamentos viram uma lista grande que abre a foto ao passar o mouse. Na dobra da apneia, a pessoa marca o que sente, como Eu ronco ou Durmo mal, e isso já vai escrito na mensagem do WhatsApp, com o aviso de que só a avaliação confirma. Crianças, adolescentes e adultos aparecem dentro de formas de coração, trevo e arco, cada um com o próprio link de agendamento.',
        'Depois veio uma rodada só de reação: botões que se enchem de cor a partir do ponto onde o mouse entra, estrelinhas e corações saltando do toque, cartões que inclinam, retratos para arrastar e um selo que gira mais rápido quando tocado. As fotos de ilustração foram geradas no ChatGPT na paleta do site, e as dela vieram do Instagram, limpas e ampliadas.',
      ],
      en: [
        'The palette went through purple, coffee and baby blue before settling on baby pink, wine, beige and white. The opening has a curtain with a growing dot, her cut-out photo and the headline arriving letter by letter. A Tratamentos marquee speeds up with the scroll and changes direction when you scroll back up.',
        'Treatments become a large list that opens the photo on hover. In the apnea section, visitors tick what they feel, like Eu ronco or Durmo mal, and it is written into the WhatsApp message, with a note that only an assessment can confirm it. Children, teenagers and adults appear inside heart, clover and arch shapes, each with its own booking link.',
        'Then came a pass just for reactions: buttons that fill with colour from where the mouse comes in, little stars and hearts bursting from a tap, tilting cards, portraits you can drag and a seal that spins faster when touched. The illustration photos were generated in ChatGPT in the site palette, and hers came from Instagram, cleaned up and upscaled.',
      ],
    },
    gallery: [
      { src: '/cases/dra-monica-lorena/tratamentos.webp', alt: { pt: 'Lista de tratamentos com o letreiro Tratamentos gigante em cima e a linha Aparelho para apneia aberta com a foto de um homem dormindo', en: 'Treatments list with a huge Tratamentos marquee above and the Aparelho para apneia row open with a photo of a man sleeping' }, caption: { pt: 'A lista abre a foto e o texto do tratamento ao passar o mouse. O letreiro de cima acelera com a rolagem.', en: 'The list opens the treatment photo and text on hover. The marquee above speeds up with the scroll.' } },
      { src: '/cases/dra-monica-lorena/apneia.webp', alt: { pt: 'Dobra vinho Ronca e acorda cansado com Eu ronco e Durmo mal marcados, o aparelho intraoral dentro de uma moldura oval e o selo', en: 'Wine Ronca e acorda cansado section with Eu ronco and Durmo mal ticked, the oral appliance inside an oval frame and the seal' }, caption: { pt: 'A pessoa marca o que sente e a mensagem do WhatsApp sai escrita, sempre com o aviso de que só a avaliação confirma.', en: 'Visitors tick what they feel and the WhatsApp message comes out written, always with the note that only an assessment confirms it.' } },
      { src: '/cases/dra-monica-lorena/sobre.webp', alt: { pt: 'Dobra Quem cuida de você com quatro retratos da dentista em círculos e setas para passar', en: 'Quem cuida de você section with four portraits of the dentist in circles and arrows to browse' }, caption: { pt: 'Quatro retratos dela, do Instagram, limpos e ampliados. Dá para arrastar com o mouse ou passar pelas setas.', en: 'Four portraits of her from Instagram, cleaned up and upscaled. You can drag them with the mouse or use the arrows.' } },
      { src: '/cases/dra-monica-lorena/quem.webp', alt: { pt: 'Dobra Para todas as fases com uma criança dentro de um trevo, um adolescente dentro de um coração e uma adulta dentro de um arco', en: 'Para todas as fases section with a child inside a clover, a teenager inside a heart and an adult inside an arch' }, caption: { pt: 'Uma forma para cada fase da vida, com fotos geradas por IA. Cada cartão inclina com o mouse e tem o próprio link de agendamento.', en: 'A shape for each stage of life, with AI generated photos. Each card tilts with the mouse and has its own booking link.' } },
      { src: '/cases/dra-monica-lorena/passos.webp', alt: { pt: 'Dobra Como funciona com três cartões rosados numerados e o começo das dúvidas', en: 'Como funciona section with three numbered pink cards and the start of the questions' }, caption: { pt: 'Três passos até o agendamento, sem prometer prazo de resposta nem resultado.', en: 'Three steps to booking, with no promised reply time or result.' } },
      { src: '/cases/dra-monica-lorena/duvidas.webp', alt: { pt: 'Dúvidas com Tratamento de canal dói aberto e outras três perguntas fechadas', en: 'Questions with Tratamento de canal dói open and three other questions closed' }, caption: { pt: 'As dúvidas abrem deslizando, com respostas tranquilas e sem promessa.', en: 'The questions slide open, with calm answers and no promises.' } },
      { src: '/cases/dra-monica-lorena/fecho.webp', alt: { pt: 'Fecho rosa Agende sua avaliação com botão do WhatsApp, rodapé com menu, tratamentos, contato e endereço', en: 'Pink Agende sua avaliação closing with WhatsApp button, footer with menu, treatments, contact and address' }, caption: { pt: 'O fecho abre em círculo com a rolagem e termina com o endereço e o link do mapa.', en: 'The closing opens in a circle as you scroll and ends with the address and the map link.' } },
      { src: '/cases/dra-monica-lorena/celular.webp', alt: { pt: 'Três telas de celular: a abertura com a dentista, a lista de tratamentos com miniaturas e a dobra da apneia com dois sinais marcados', en: 'Three phone screens: the opening with the dentist, the treatment list with thumbnails and the apnea section with two signs ticked' }, caption: { pt: 'No celular, a lista ganha miniaturas e a escolha dos sinais funciona com o dedo.', en: 'On phones the list gets thumbnails and the sign picker works with a finger.' } },
      { src: '/cases/dra-monica-lorena/celular-2.webp', alt: { pt: 'Três telas de celular: os retratos, o cartão das crianças e o rodapé com o endereço', en: 'Three phone screens: the portraits, the children card and the footer with the address' }, caption: { pt: 'O resto da página no celular, até o rodapé.', en: 'The rest of the page on a phone, down to the footer.' } },
    ],
  },
  {
    n: '42',
    slug: 'inoface',
    name: 'INOFACE',
    status: 'live',
    context: 'Projeto de portfólio',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica de odontologia e harmonização facial em Sousa, PB, em que a estrela da logo conduz a página: abre como uma janela iluminada para a recepção, cresce até virar a tela toda, une os dois doutores e ainda esconde surpresas para quem mexe.',
      en: 'Website for a dental and facial aesthetics clinic in Sousa, Brazil, where the star from the logo leads the page: it opens as a glowing window onto the reception, grows until it fills the screen, joins the two doctors and hides surprises for anyone who plays with it.',
    },
    stat: {
      pt: [
        'Projeto de portfólio sobre uma clínica real, publicado fora dos buscadores',
        'Cada tratamento abre o WhatsApp com a mensagem daquele assunto já escrita',
        'Lighthouse no celular: 99 em desempenho e 100 em acessibilidade e boas práticas',
        'Rolagem medida a 60 quadros por segundo, inclusive com o processador simulado 4 vezes mais lento',
        'Página única em Astro, conferida do celular pequeno ao tablet e ao monitor grande',
      ],
      en: [
        'Portfolio project about a real clinic, published out of search engines',
        'Each treatment opens WhatsApp with a message on that subject already written',
        'Mobile Lighthouse: 99 for performance and 100 for accessibility and best practices',
        'Scroll measured at 60 frames per second, even with the processor simulated 4 times slower',
        'Single page in Astro, checked from a small phone to a tablet and a large monitor',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/inoface/capa-2.webp',
      video: '/cases/inoface/tour-2.mp4',
      poster: '/cases/inoface/poster-2.webp',
      alt: {
        pt: 'Primeira tela quase preta com uma grande estrela dourada acesa, mostrando o balcão da recepção por dentro, e o título O seu rosto por inteiro',
        en: 'Almost black first screen with a large glowing golden star showing the reception desk inside it, and the headline O seu rosto por inteiro',
      },
    },
    links: [{ kind: 'site', href: 'https://inoface.vercel.app' }],
    problem: {
      pt: [
        'A INOFACE reúne implantes, cirurgia, lentes e harmonização facial numa casa nova no Centro de Sousa, na Paraíba. A história de 20 anos, o prédio e a formação dos dois profissionais estavam espalhados em três perfis do Instagram.',
        'O foco precisava ser a clínica, com os dois doutores aparecendo depois. E a página tinha que explicar tratamento de rosto sem cair no de sempre: nada de antes e depois, rosto de paciente, preço ou promessa de resultado.',
      ],
      en: [
        'INOFACE brings implants, surgery, veneers and facial aesthetics together in a new building in downtown Sousa, Brazil. Its 20-year story, the building and the training of its two professionals were scattered across three Instagram profiles.',
        'The focus had to be the clinic, with the two doctors coming in later. And the page had to explain facial treatments without the usual shortcuts: no before and after, no patient faces, no prices and no promised results.',
      ],
    },
    solution: {
      pt: [
        'A estrela da logo virou a protagonista. Ela se desenha na abertura, ilumina o fundo e vira uma janela para a recepção, que cresce com a rolagem até a página passar do preto para a luz do dia. A logo, os dourados, o bronze e a textura de estrelas saíram direto do manual da marca, em vetor.',
        'O caminho até o contato ficou curto. A harmonização facial tem uma dobra só dela, e os outros tratamentos viram uma pergunta: o que você quer resolver primeiro? Cada foto responde e abre a conversa pronta no WhatsApp. As pessoas dessas imagens foram geradas por IA e o site avisa que são ilustrativas; os doutores, a obra e a inauguração são fotos reais.',
        'O site passou por várias rodadas de retorno. Saíram uma escultura 3D, uma versão com vídeos de atendimento e fotos que ocupavam a tela inteira. Também mudou a regra das transições: a rolagem só dá a deixa e a troca corre sozinha até o fim, para ninguém parar no meio dela.',
        'Quem mexe encontra mais: puxar a estrela apaga a luz da sala, o letreiro do rodapé liga e desliga e há cinco estrelas escondidas.',
      ],
      en: [
        'The star from the logo became the lead. It draws itself in the opening, lights the background and becomes a window onto the reception, which grows with the scroll until the page goes from black to daylight. The logo, the golds, the bronze and the star texture came straight from the brand manual, as vectors.',
        'The path to getting in touch is short. Facial aesthetics has a section of its own, and the other treatments become a question: what do you want to sort out first? Each photo answers it and opens a ready-made WhatsApp chat. The people in those images were generated with AI and the site labels them as illustrative; the doctors, the construction and the opening night are real photos.',
        'The site went through several rounds of feedback. A 3D sculpture, a version with treatment videos and photos that took over the whole screen all came out. The rule for transitions changed too: the scroll only gives the cue and the change plays through to the end, so nobody gets stuck halfway.',
        'Anyone who plays with it finds more: pulling the star turns off the room light, the footer sign switches on and off and there are five hidden stars.',
      ],
    },
    gallery: [
      { src: '/cases/inoface/recepcao.webp', alt: { pt: 'Recepção clara com balcão de madeira e escada em curva atrás da frase Agora, em uma clínica feita para cuidar do rosto inteiro', en: 'Bright reception with a wooden desk and a curved staircase behind the line Agora, em uma clínica feita para cuidar do rosto inteiro' }, caption: { pt: 'A estrela cresce até virar a tela toda e a página clareia. A recepção vem do vídeo do projeto da clínica, tratado quadro a quadro.', en: 'The star grows until it fills the screen and the page brightens. The reception comes from the clinic design video, retouched frame by frame.' } },
      { src: '/cases/inoface/harmonizacao.webp', alt: { pt: 'Mulher de olhos fechados em luz quente, ao lado do título Harmonização facial', en: 'Woman with her eyes closed in warm light, next to the headline Harmonização facial' }, caption: { pt: 'O destaque da página: uma foto, um título e um botão que já leva o assunto para a conversa.', en: 'The highlight of the page: one photo, one headline and a button that takes the subject straight into the chat.' } },
      { src: '/cases/inoface/tratamentos-2.webp', alt: { pt: 'Quatro fotos em alturas diferentes, com os nomes Sorriso, Implantes, Mordida e Contorno', en: 'Four photos at different heights, named Sorriso, Implantes, Mordida and Contorno' }, caption: { pt: 'Cada foto é um botão para o WhatsApp, com a mensagem daquele tratamento pronta para enviar.', en: 'Each photo is a WhatsApp button, with the message for that treatment ready to send.' } },
      { src: '/cases/inoface/dois-2.webp', alt: { pt: 'Dr. Ramon e Dra. Anacely lado a lado, com uma estrela dourada na emenda e a frase Dois olhares, um só rosto', en: 'Dr. Ramon and Dra. Anacely side by side, with a golden star on the seam and the line Dois olhares, um só rosto' }, caption: { pt: 'Os dois entram depois da clínica, cada um na sua luz, unidos pela estrela.', en: 'The two come in after the clinic, each in their own light, joined by the star.' } },
      { src: '/cases/inoface/doutor-2.webp', alt: { pt: 'Retrato do Dr. Ramon ao lado do nome na assinatura da marca e da trajetória dele em tópicos', en: 'Portrait of Dr. Ramon next to his name in the brand lettering and his path in short entries' }, caption: { pt: 'O nome usa a assinatura do manual da marca, e a estrela desce pela trajetória com a rolagem.', en: 'The name uses the lettering from the brand manual, and the star moves down the path as you scroll.' } },
      { src: '/cases/inoface/casa-2.webp', alt: { pt: 'Os dois doutores ao lado do letreiro aceso da INOFACE e a frase Hoje, de portas abertas', en: 'Both doctors next to the lit INOFACE sign and the line Hoje, de portas abertas' }, caption: { pt: 'A história da casa em três tempos: o projeto, a obra e a noite da inauguração.', en: 'The story of the building in three stages: the project, the construction and the opening night.' } },
      { src: '/cases/inoface/hipro-2.webp', alt: { pt: 'Título O HIPRO agora mora em Sousa ao lado da Dra. Anacely com o aparelho HIPRO', en: 'Headline O HIPRO agora mora em Sousa next to Dra. Anacely with the HIPRO device' }, caption: { pt: 'A tecnologia nova da clínica. As fotos alternam de lado na página para o ritmo não repetir.', en: 'The clinic\'s new technology. Photos switch sides down the page so the rhythm does not repeat.' } },
      { src: '/cases/inoface/fecho-2.webp', alt: { pt: 'Fim da dobra dourada e rodapé cinza com endereço, telefone e o letreiro INOFACE aceso', en: 'End of the golden section and grey footer with the address, phone number and the INOFACE sign lit' }, caption: { pt: 'O letreiro do rodapé acende e apaga com um toque, como o da fachada.', en: 'The footer sign turns on and off with a tap, like the one on the building.' } },
      { src: '/cases/inoface/celular-3.webp', alt: { pt: 'Três telas de celular: a abertura com a estrela, a harmonização facial e a escolha do tratamento', en: 'Three phone screens: the opening with the star, the facial aesthetics section and the treatment choice' }, caption: { pt: 'No celular, a estrela mede o espaço livre e os tratamentos passam de lado com o dedo.', en: 'On phones, the star measures the free space and the treatments swipe sideways.' } },
      { src: '/cases/inoface/celular-4.webp', alt: { pt: 'Três telas de celular: a recepção em tela cheia, a noite da inauguração e o rodapé com o letreiro', en: 'Three phone screens: the full-screen reception, the opening night and the footer with the sign' }, caption: { pt: 'O resto da página no celular, até o letreiro do rodapé.', en: 'The rest of the page on a phone, down to the footer sign.' } },
    ],
  },
  {
    n: '43',
    slug: 'es-beauty-clinic',
    name: 'ES Beauty Clinic',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica de estética em Buritis, MG, em rosa claro e dourado: a câmera passeia por um rosto de perfil, um traço dourado desenha cada região e as dúvidas são respondidas numa conversa dentro de um celular.',
      en: 'Website for an aesthetics clinic in Buritis, Brazil, in light pink and gold: the camera travels across a face in profile, a gold line draws each region and questions are answered in a chat inside a phone.',
    },
    stat: {
      pt: [
        'Feito como prévia, publicado fora dos buscadores e ajustado com os pedidos da Dra. Elen',
        'Cada procedimento abre o WhatsApp com a mensagem daquele assunto já escrita',
        'Rolagem medida a 60 quadros por segundo, inclusive com a placa de vídeo desligada',
        'Página abre com cerca de 0,6 MB: as fotos só carregam quando estão chegando na tela',
        'Conferido no Chrome e no motor do Safari, do celular pequeno ao monitor grande',
      ],
      en: [
        'Built as a preview, published out of search engines and refined with Dr. Elen\'s requests',
        'Each procedure opens WhatsApp with a message on that subject already written',
        'Scroll measured at 60 frames per second, even with the graphics card turned off',
        'The page opens at around 0.6 MB: photos only load as they get close to the screen',
        'Checked in Chrome and in the Safari engine, from a small phone to a large monitor',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/es-beauty-clinic/capa-v3.webp',
      video: '/cases/es-beauty-clinic/tour-v4.mp4',
      poster: '/cases/es-beauty-clinic/poster-v4.webp',
      alt: {
        pt: 'Primeira tela rosa clara com a Dra. Elen Soares de camisa de cetim claro e o título A sua estética segura',
        en: 'Light pink first screen with Dr. Elen Soares in a light satin shirt and the headline A sua estética segura',
      },
    },
    links: [{ kind: 'site', href: 'https://es-beauty-clinic.vercel.app' }],
    problem: {
      pt: [
        'A ES Beauty Clinic já tinha aplicativo de agendamento e um Instagram ativo. Faltava um lugar para quem ainda não conhece a clínica entender os procedimentos e quem atende antes de marcar.',
        'São muitos cuidados, do botox à remoção de tatuagem, e uma lista comprida não ajuda ninguém a escolher. A página também precisava falar de rosto e corpo sem prometer resultado, e deixar os preços onde eles já estão atualizados: no aplicativo.',
      ],
      en: [
        'ES Beauty Clinic already had a booking app and an active Instagram. What was missing was a place for people who do not know the clinic yet to understand the procedures and who is behind them before booking.',
        'There are many treatments, from botox to tattoo removal, and a long list helps nobody choose. The page also had to talk about face and body without promising results, and leave prices where they are already up to date: in the app.',
      ],
    },
    solution: {
      pt: [
        'A logo da clínica é um rosto de perfil em traço, e essa linha virou a ideia do site. Ela se desenha na abertura e volta em dourado sobre a foto: a câmera anda pelo rosto com a rolagem, para em testa, olhar, nariz, lábios, pele e contorno, e cada parada mostra só os cuidados daquela região. No corpo, o mesmo traço marca o assunto de cada foto.',
        'As dúvidas viraram conversa. A pessoa toca numa pergunta, ela aparece como mensagem no celular da foto e a resposta chega em seguida, com o caminho para agendar. Embaixo, na mesma tela, dá para montar a própria mensagem trocando palavras de uma frase, e o que está escrito é exatamente o que vai para o WhatsApp.',
        'As imagens foram dirigidas e geradas com IA, menos as fotos da clínica, que são dela. Os retratos da abertura e do final foram refeitos quando a Dra. Elen mandou fotos novas, só com fotos reais dela como referência, para ficarem mais fiéis. As outras pessoas são inventadas.',
        'Depois de ver a prévia, a Dra. Elen pediu rosa mais claro, dourado, preto e branco, os preenchimentos separados por área e as três limpezas de pele. A página também ficou mais curta: saíram as dobras que repetiam assunto. Para aparelhos sem placa de vídeo, a dobra do rosto troca de técnica sozinha, e a rolagem continua lisa.',
      ],
      en: [
        'The clinic logo is a face in profile drawn in a single line, and that line became the idea for the site. It draws itself in the opening and returns in gold over the photo: the camera moves across the face with the scroll, stops at forehead, eyes, nose, lips, skin and contour, and each stop shows only the treatments for that region. In the body section, the same line marks the subject of each photo.',
        'Questions became a chat. Visitors tap a question, it shows up as a message on the phone in the photo and the answer follows, with the way to book. Below it, on the same screen, they can build their own message by swapping words in a sentence, and what they read is exactly what goes to WhatsApp.',
        'The images were directed and generated with AI, except the photos of the clinic, which are her own. The portraits in the opening and at the end were redone when Dr. Elen sent new photos, using only real photos of her as reference, to be more faithful. Everyone else is fictional.',
        'After seeing the preview, Dr. Elen asked for a lighter pink, gold, black and white, fillers listed by area and the three skin cleansing treatments. The page also got shorter: sections that repeated a subject came out. On devices without a graphics card, the face section switches technique by itself, and the scroll stays smooth.',
      ],
    },
    gallery: [
      { src: '/cases/es-beauty-clinic/labios-v3.webp', alt: { pt: 'Mulher de perfil em parede rosa clara, com traços dourados nos lábios e o título Lábios', en: 'Woman in profile against a light pink wall, with gold lines around the lips and the headline Lábios' }, caption: { pt: 'A câmera para em seis regiões do rosto. Cada uma mostra só o que a clínica faz ali.', en: 'The camera stops at six regions of the face. Each one shows only what the clinic does there.' } },
      { src: '/cases/es-beauty-clinic/contorno-v3.webp', alt: { pt: 'Rosto de perfil inteiro com todos os traços dourados desenhados e o título Contorno', en: 'Full face in profile with every gold line drawn and the headline Contorno' }, caption: { pt: 'Na última parada, o rosto aparece inteiro, com todos os traços já desenhados.', en: 'At the last stop the whole face appears, with every line already drawn.' } },
      { src: '/cases/es-beauty-clinic/pele-v3.webp', alt: { pt: 'Blocos em fundo preto: Limpeza tradicional, ES Glow Treatment em dourado, ES Radiance e Peelings', en: 'Blocks on a black background: Limpeza tradicional, ES Glow Treatment in gold, ES Radiance and Peelings' }, caption: { pt: 'As três limpezas de pele e os peelings, cada um com o seu caminho para o WhatsApp.', en: 'The three skin cleansing treatments and the peels, each with its own path to WhatsApp.' } },
      { src: '/cases/es-beauty-clinic/corpo-v3.webp', alt: { pt: 'Seis painéis de fotos em tons de bege, com Harmonização corporal aberto e os outros em frestas', en: 'Six photo panels in beige tones, with Harmonização corporal open and the others as narrow strips' }, caption: { pt: 'O painel em foco abre e o traço da logo se desenha na foto. No celular, eles passam com o dedo.', en: 'The focused panel opens and the line from the logo draws itself on the photo. On phones they swipe.' } },
      { src: '/cases/es-beauty-clinic/duvidas-v3.webp', alt: { pt: 'Mão segurando um celular de moldura dourada com uma conversa, ao lado de cinco perguntas em balões', en: 'Hand holding a phone with a gold frame showing a chat, next to five questions in speech bubbles' }, caption: { pt: 'Tocar na pergunta manda a mensagem no celular, e a resposta chega logo depois.', en: 'Tapping a question sends the message on the phone, and the answer arrives right after.' } },
      { src: '/cases/es-beauty-clinic/quem-v4.webp', alt: { pt: 'Fachada da clínica com letreiro dourado, ao lado do título A mulher por trás da ES Beauty Clinic em fundo preto', en: 'Clinic façade with a gold sign, next to the headline A mulher por trás da ES Beauty Clinic on a black background' }, caption: { pt: 'A visita começa na fachada. A foto troca conforme o texto anda, com o movimento de uma porta de vidro.', en: 'The visit starts at the façade. The photo changes as the text moves, like a sliding glass door.' } },
      { src: '/cases/es-beauty-clinic/historia-v4.webp', alt: { pt: 'Sala de atendimento da clínica ao lado de uma linha do tempo dourada com 2020, 2022, 2025 e 2026', en: 'Treatment room next to a gold timeline with 2020, 2022, 2025 and 2026' }, caption: { pt: 'A história em quatro datas, com o texto da própria Dra. Elen, termina dentro da sala de atendimento.', en: 'The story in four dates, in Dr. Elen\'s own words, ends inside the treatment room.' } },
      { src: '/cases/es-beauty-clinic/fecho-v3.webp', alt: { pt: 'Dra. Elen de blazer branco e braços cruzados em parede rosa clara, com o título Seja bem-vinda', en: 'Dr. Elen in a white blazer with her arms crossed against a light pink wall, with the headline Seja bem-vinda' }, caption: { pt: 'No fim, só os dois caminhos que importam: agendar ou conversar.', en: 'At the end, only the two paths that matter: book or chat.' } },
      { src: '/cases/es-beauty-clinic/celular-v3.webp', alt: { pt: 'Três telas de celular: a abertura com a Dra. Elen, a parada nos lábios e as limpezas de pele', en: 'Three phone screens: the opening with Dr. Elen, the stop at the lips and the skin treatments' }, caption: { pt: 'No celular, a foto fica em cima e o texto embaixo, com o botão de agendar já na primeira tela.', en: 'On phones the photo sits on top and the text below, with the booking button on the first screen.' } },
      { src: '/cases/es-beauty-clinic/celular-2-v3.webp', alt: { pt: 'Três telas de celular: os cuidados do corpo, a conversa com as dúvidas e o final da página', en: 'Three phone screens: the body treatments, the chat with the questions and the end of the page' }, caption: { pt: 'O resto da página no celular, com a conversa em tamanho de tela de verdade.', en: 'The rest of the page on a phone, with the chat at real screen size.' } },
    ],
  },
  {
    n: '44',
    slug: 'cardo-odontologia',
    name: 'CARDO Odontologia',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica odontológica em Vazante, MG: a lente que está sendo esculpida na primeira tela se levanta da mesa, gira em 3D, se abre em camadas de resina e vira a luz que acende um sorriso.',
      en: 'Website for a dental clinic in Vazante, Brazil: the veneer being sculpted on the first screen lifts off the table, turns in 3D, opens into layers of resin and becomes the light that brings up a smile.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à clínica, publicado fora dos buscadores',
        'Objetos 3D modelados em three.js e entregues como quadros e vídeo: nenhum 3D roda no aparelho de quem visita',
        'Rolagem medida a 60 quadros por segundo, inclusive com a placa de vídeo desligada',
        'Página abre com cerca de 0,7 MB, sem contar os vídeos',
        'Conferido no Chrome e no motor do Safari, do celular pequeno ao monitor grande',
      ],
      en: [
        'Built as a preview to show the clinic, published out of search engines',
        '3D objects modeled in three.js and delivered as frames and video: no 3D runs on the visitor device',
        'Scroll measured at 60 frames per second, even with the graphics card turned off',
        'The page opens at around 0.7 MB, not counting the videos',
        'Checked in Chrome and in the Safari engine, from a small phone to a large monitor',
      ],
    },
    tags: ['Astro', 'TypeScript', 'three.js', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/cardo-odontologia/capa.webp',
      video: '/cases/cardo-odontologia/tour.mp4',
      poster: '/cases/cardo-odontologia/poster.webp',
      alt: {
        pt: 'Primeira tela azul escura com mãos de luva esculpindo uma lente de resina sob luz de cobre e o título Feito para o seu rosto',
        en: 'Dark blue first screen with gloved hands sculpting a resin veneer under copper light and the headline Feito para o seu rosto',
      },
    },
    links: [{ kind: 'site', href: 'https://cardo-odontologia.vercel.app' }],
    problem: {
      pt: [
        'A CARDO é conhecida pelas lentes e facetas em resina, feitas em camadas e à mão. No Instagram isso aparece em pedaços, um post de cada vez, e quem chega de fora não entende o que há de especial nesse trabalho.',
        'O site precisava explicar uma técnica de consultório para quem nunca ouviu falar dela, sem jargão e sem os atalhos comuns da área: nada de antes e depois, paciente, preço ou promessa de resultado.',
      ],
      en: [
        'CARDO is known for resin veneers, built in layers and by hand. On Instagram that shows up in pieces, one post at a time, and newcomers do not get what is special about the work.',
        'The site had to explain a clinical technique to people who had never heard of it, without jargon and without the usual shortcuts in the field: no before and after, no patients, no prices and no promised results.',
      ],
    },
    solution: {
      pt: [
        'A lente conduz o começo da página. Ela sai da foto do hero, gira no ar e pousa na dobra seguinte, onde se separa em camadas: primeiro as de tom quente, que dão a cor, depois as translúcidas, que dão o brilho. No fim ela vira um ponto de luz, e a luz acende o sorriso.',
        'A logo da clínica é uma flor feita de dentes, e a abertura conta isso: um dente se desenha, vira a flor e a câmera atravessa o centro. No fim da página, a mesma flor está em relevo numa porta 3D que se abre para a sala verdadeira da clínica.',
        'A Dra. Carla fala por ela mesma, num trecho de vídeo que a clínica já tinha publicado, e a frase acende no tempo da voz. As dúvidas são uma conversa dentro de um celular: cada pergunta tocada vira mensagem e a resposta chega na tela.',
        'Foram três heros até este. As mãos, o rapaz e os objetos foram gerados com IA, e o retrato da Dra. Carla partiu de fotos reais dela. Uma troca de imagens que engasgava foi refeita, e daí nasceu um teste que hoje mede cada dobra dos meus sites separadamente.',
      ],
      en: [
        'The veneer leads the start of the page. It leaves the hero photo, turns in the air and lands in the next section, where it splits into layers: first the warm ones, which give the color, then the translucent ones, which give the shine. At the end it becomes a point of light, and that light brings up the smile.',
        'The clinic logo is a flower made of teeth, and the opening tells that story: a tooth draws itself, becomes the flower and the camera goes through its center. At the end of the page, the same flower sits in relief on a 3D door that opens onto the real treatment room.',
        'Dr. Carla speaks for herself, in a video excerpt the clinic had already published, and the sentence lights up in time with her voice. The questions are a conversation inside a phone: each one you tap becomes a message and the answer arrives on screen.',
        'It took three heroes to get here. The hands, the young man and the objects were generated with AI, and the portrait of Dr. Carla started from real photos of her. An image swap that stuttered was rebuilt, and it led to a test that now measures each section of my sites separately.',
      ],
    },
    gallery: [
      { src: '/cases/cardo-odontologia/camadas.webp', alt: { pt: 'Cinco camadas de resina separadas no ar, do âmbar ao transparente, com o título Seu sorriso, camada por camada', en: 'Five resin layers floating apart, from amber to clear, with the headline Seu sorriso, camada por camada' }, caption: { pt: 'A lente do hero pousa aqui e se abre nas camadas de resina que a formam.', en: 'The veneer from the hero lands here and opens into the resin layers it is made of.' } },
      { src: '/cases/cardo-odontologia/sorriso.webp', alt: { pt: 'Homem de cabelo escuro sorrindo em fundo azul, com o título No fim, o seu sorriso', en: 'Dark haired man smiling on a blue background, with the headline No fim, o seu sorriso' }, caption: { pt: 'As camadas se juntam, viram luz e a luz acende o sorriso.', en: 'The layers come together, turn into light and the light brings up the smile.' } },
      { src: '/cases/cardo-odontologia/tratamentos.webp', alt: { pt: 'Alinhador transparente sobre fundo azul claro, com os três tratamentos em abas abaixo', en: 'Clear aligner on a light blue background, with the three treatments as tabs below' }, caption: { pt: 'Cada tratamento traz o próprio objeto, que entra girando enquanto o anterior sai.', en: 'Each treatment brings its own object, turning in as the previous one leaves.' } },
      { src: '/cases/cardo-odontologia/fala.webp', alt: { pt: 'Dra. Carla falando no corredor da clínica, com a frase dela em letras grandes ao lado', en: 'Dr. Carla speaking in the clinic hallway, with her sentence in large type next to her' }, caption: { pt: 'Vídeo real da clínica. As palavras acendem conforme ela fala.', en: 'Real footage from the clinic. The words light up as she speaks.' } },
      { src: '/cases/cardo-odontologia/irlanda.webp', alt: { pt: 'Janela de avião com um pôr do sol sobre morros e o título Da Irlanda até Vazante', en: 'Airplane window with a sunset over hills and the headline Da Irlanda até Vazante' }, caption: { pt: 'A clínica atende quem mora fora. A persiana desce na costa da Irlanda e sobe no cerrado.', en: 'The clinic sees people who live abroad. The shade closes on the Irish coast and opens on the Brazilian hills.' } },
      { src: '/cases/cardo-odontologia/duvidas.webp', alt: { pt: 'Mão segurando um celular com uma conversa da CARDO, ao lado de perguntas em balões', en: 'Hand holding a phone with a CARDO conversation, next to questions in speech bubbles' }, caption: { pt: 'Tocar numa pergunta manda a mensagem, e a resposta chega no celular da foto.', en: 'Tapping a question sends the message, and the answer arrives on the phone in the photo.' } },
      { src: '/cases/cardo-odontologia/porta.webp', alt: { pt: 'Porta laranja com a flor da logo em relevo, aberta para o consultório, ao lado do título A porta está aberta', en: 'Orange door with the logo flower in relief, open onto the treatment room, next to the headline A porta está aberta' }, caption: { pt: 'A porta 3D abre para a sala real. O que a pessoa marca vira a mensagem do WhatsApp.', en: 'The 3D door opens onto the real room. What people check becomes the WhatsApp message.' } },
      { src: '/cases/cardo-odontologia/celular.webp', alt: { pt: 'Três telas de celular: o hero das mãos, as camadas da lente e o sorriso', en: 'Three phone screens: the hero with the hands, the veneer layers and the smile' }, caption: { pt: 'A mesma viagem da lente no celular, com o botão de agendar já na primeira tela.', en: 'The same veneer journey on a phone, with the booking button on the first screen.' } },
      { src: '/cases/cardo-odontologia/celular-2.webp', alt: { pt: 'Três telas de celular: os tratamentos, a janela de avião e a conversa', en: 'Three phone screens: the treatments, the airplane window and the conversation' }, caption: { pt: 'Tratamentos, pacientes que vêm de fora e dúvidas, desenhados para o celular.', en: 'Treatments, patients from abroad and questions, designed for the phone.' } },
    ],
  },
  {
    n: '45',
    slug: 'center-fisio',
    name: 'Center Fisio',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica de fisioterapia de coluna e Pilates em Unaí, MG: uma coluna de porcelana com discos de ouro gira para mostrar onde dói, e as costas de um homem mostram, uma por uma, os sinais da escoliose.',
      en: 'Website for a spine physiotherapy and Pilates clinic in Unaí, Brazil: a porcelain spine with gold discs turns to show where it hurts, and a man seen from behind shows the signs of scoliosis one by one.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à clínica, publicado fora dos buscadores',
        'Endereço e telefone já na primeira tela, e cada cuidado abre o WhatsApp com a mensagem daquele assunto',
        'A coluna gira com 40 quadros desenhados, sem 3D rodando no aparelho de quem visita',
        'Rolagem medida a 60 quadros por segundo em computador fraco, celular simples e Mac',
        'Duas rodadas de revisão de um designer de fora, aplicadas antes de ir para a clínica',
      ],
      en: [
        'Built as a preview to show the clinic, published out of search engines',
        'Address and phone number on the first screen, and each treatment opens WhatsApp with a message on that subject',
        'The spine turns with 40 drawn frames, with no 3D running on the visitor device',
        'Scroll measured at 60 frames per second on a weak computer, a basic phone and a Mac',
        'Two review rounds by an outside designer, applied before going to the clinic',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/center-fisio/capa.webp',
      video: '/cases/center-fisio/tour.mp4',
      poster: '/cases/center-fisio/poster.webp',
      alt: {
        pt: 'Primeira tela clara com uma mulher de costas recebendo a mão da fisioterapeuta no ombro, o título Cada coluna é única e o endereço da clínica',
        en: 'Light first screen with a woman seen from behind and the physiotherapist hand on her shoulder, the headline Cada coluna é única and the clinic address',
      },
    },
    links: [{ kind: 'site', href: 'https://center-fisio.vercel.app' }],
    problem: {
      pt: [
        'A Center Fisio cuida de escoliose, dor na coluna, RPG e Pilates terapêutico, inclusive em crianças, e vivia só do Instagram. Quem procurava fisioterapia de coluna em Unaí não tinha onde entender o que a clínica faz nem por onde começar.',
        'Saúde pede cuidado no texto: nada de prometer resultado, inventar número ou mostrar paciente. A página precisava ensinar a pessoa a perceber um sinal no próprio corpo sem dar diagnóstico.',
      ],
      en: [
        'Center Fisio treats scoliosis, back pain, postural reeducation and therapeutic Pilates, children included, and lived on Instagram alone. People looking for spine physiotherapy in Unaí had nowhere to understand what the clinic does or where to start.',
        'Health calls for care in the copy: no promised results, no invented numbers, no patients. The page had to teach people to notice a sign in their own body without giving a diagnosis.',
      ],
    },
    solution: {
      pt: [
        'A ideia veio da logo e do assunto: uma coluna de porcelana com discos de ouro. Ela gira na dobra Onde a sua coluna pede atenção, e a pessoa escolhe pescoço, meio das costas, lombar ou quadril; o botão de agendar já leva a escolha para o WhatsApp.',
        'Na dobra dos sinais, as costas de um homem aproximam em cada sinal (ombros, escápulas, quadris e coluna) e uma marcação se desenha na pele, com a explicação numa legenda ao lado. O texto avisa que um sinal sozinho não quer dizer escoliose.',
        'A fisioterapeuta aparece com um retrato do Instagram da clínica e uma frase tirada de um vídeo dela, que acende palavra por palavra com a rolagem. O fim mostra um vídeo de verdade da sala de Pilates, para quem chegar reconhecer o lugar. As outras pessoas são geradas com IA e nunca fazem papel de paciente com relato.',
        'O site passou por duas rodadas de revisão de um designer de fora e pelas minhas próprias. Entraram endereço na primeira tela, botões que puxam na direção do mouse e cartões que inclinam; saíram uma paleta café, um voo da coluna entre as dobras e marcações finas demais.',
      ],
      en: [
        'The idea came from the logo and the subject: a porcelain spine with gold discs. It turns in the section Onde a sua coluna pede atenção, and visitors pick neck, mid back, lower back or hip; the booking button carries that choice to WhatsApp.',
        'In the signs section, a man seen from behind zooms in on each sign (shoulders, shoulder blades, hips and spine) and a mark draws itself on the skin, with the explanation in a caption beside it. The copy warns that one sign alone does not mean scoliosis.',
        'The physiotherapist appears in a portrait from the clinic Instagram, with a sentence taken from one of her videos that lights up word by word as you scroll. The ending shows a real video of the Pilates room, so whoever visits recognizes the place. Everyone else is generated with AI and never plays a patient with a testimonial.',
        'The site went through two review rounds by an outside designer and through my own. In came the address on the first screen, buttons that pull toward the mouse and cards that tilt; out went a coffee palette, a spine flying between sections and marks that were too thin.',
      ],
    },
    gallery: [
      { src: '/cases/center-fisio/onde.webp', alt: { pt: 'Coluna de porcelana com discos dourados ao lado do título Onde a sua coluna pede atenção e das opções pescoço, meio das costas, lombar, quadril e não sei dizer', en: 'Porcelain spine with gold discs next to the headline Onde a sua coluna pede atenção and the options neck, mid back, lower back, hip and not sure' }, caption: { pt: 'A coluna gira até a região escolhida, e o botão leva a escolha para o WhatsApp.', en: 'The spine turns to the chosen region, and the button carries the choice to WhatsApp.' } },
      { src: '/cases/center-fisio/sinais.webp', alt: { pt: 'Homem de costas com uma linha dourada ligando os dois ombros sobre uma referência branca tracejada, e a lista Ombros, Escápulas, Quadris e Coluna', en: 'Man seen from behind with a gold line joining both shoulders over a dashed white reference, and the list Ombros, Escápulas, Quadris and Coluna' }, caption: { pt: 'Cada sinal aproxima a foto e desenha a marcação na pele. A legenda fica fora do zoom.', en: 'Each sign zooms the photo and draws the mark on the skin. The caption stays out of the zoom.' } },
      { src: '/cases/center-fisio/escapulas.webp', alt: { pt: 'As mesmas costas com as duas escápulas contornadas em dourado', en: 'The same back with both shoulder blades outlined in gold' }, caption: { pt: 'Sem mouse, os sinais trocam sozinhos enquanto a dobra está na tela.', en: 'Without a mouse, the signs change by themselves while the section is on screen.' } },
      { src: '/cases/center-fisio/elaine.webp', alt: { pt: 'Retrato da fisioterapeuta Elaine Aguiar ao lado da frase Escoliose não tem tratamento igual para todo mundo', en: 'Portrait of physiotherapist Elaine Aguiar next to the sentence Escoliose não tem tratamento igual para todo mundo' }, caption: { pt: 'A frase é dela, de um vídeo da clínica, e acende palavra por palavra.', en: 'The sentence is hers, from a clinic video, and lights up word by word.' } },
      { src: '/cases/center-fisio/pilates.webp', alt: { pt: 'Dobra amarela com o título Nem todo Pilates é igual e uma mulher alongando o corpo sobre um barril de madeira', en: 'Yellow section with the headline Nem todo Pilates é igual and a woman stretching over a wooden barrel' }, caption: { pt: 'O fundo do vídeo é exatamente o amarelo da dobra, para a pessoa parecer estar na página.', en: 'The video background is exactly the section yellow, so the woman seems to be on the page.' } },
      { src: '/cases/center-fisio/outros.webp', alt: { pt: 'Três cartões numerados: Dor na coluna, RPG e Pilates infantil, cada um com uma foto do mesmo ensaio', en: 'Three numbered cards: Dor na coluna, RPG and Pilates infantil, each with a photo from the same shoot' }, caption: { pt: 'Os cartões inclinam com o mouse e cada link abre o WhatsApp com o assunto.', en: 'The cards tilt with the mouse and each link opens WhatsApp on that subject.' } },
      { src: '/cases/center-fisio/duvidas.webp', alt: { pt: 'Título Antes de marcar preso à esquerda com um botão do WhatsApp, e as perguntas frequentes à direita', en: 'Headline Antes de marcar pinned on the left with a WhatsApp button, and the frequent questions on the right' }, caption: { pt: 'O título fica preso enquanto as perguntas passam.', en: 'The headline stays pinned while the questions scroll by.' } },
      { src: '/cases/center-fisio/fim.webp', alt: { pt: 'Dobra amarela com o título Vamos olhar a sua coluna, o endereço e um vídeo da sala de Pilates ocupando a metade direita', en: 'Yellow section with the headline Vamos olhar a sua coluna, the address and a video of the Pilates room filling the right half' }, caption: { pt: 'O vídeo é da sala de verdade e se abre como uma janela quando chega.', en: 'The video is of the real room and opens like a window as it arrives.' } },
      { src: '/cases/center-fisio/celular.webp', alt: { pt: 'Três telas de celular: a primeira tela, a coluna de porcelana e os sinais nas costas', en: 'Three phone screens: the first screen, the porcelain spine and the signs on the back' }, caption: { pt: 'No celular, endereço e botão de agendar já aparecem na primeira tela.', en: 'On phones, the address and booking button already show on the first screen.' } },
      { src: '/cases/center-fisio/celular-2.webp', alt: { pt: 'Três telas de celular: os outros cuidados, as dúvidas e o fechamento com o vídeo da sala', en: 'Three phone screens: the other treatments, the questions and the ending with the room video' }, caption: { pt: 'O resto da página no celular, com os cuidados passando de lado com o dedo.', en: 'The rest of the page on a phone, with the treatments swiping sideways.' } },
    ],
  },
  {
    n: '46',
    slug: 'beniclin',
    name: 'Beniclin',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Site de uma clínica de estética em Águas Lindas de Goiás: a pessoa toca no que incomoda no espelho, e a pétala da logo mostra no rosto por onde a Dra. Dara começa a olhar.',
      en: 'Website for an aesthetics clinic in Águas Lindas de Goiás, Brazil: visitors tap what bothers them in the mirror, and the logo petal shows on the face where Dr. Dara starts looking.',
    },
    stat: {
      pt: [
        'Feito como prévia para apresentar à clínica, publicado fora dos buscadores',
        'Cinco queixas comuns, cada uma com sua marcação no rosto e sua mensagem pronta no WhatsApp',
        'Abertura em que a logo se desenha e a flor vira janela para a foto da Dra. Dara',
        'Voz e vídeos reais, tirados do Instagram da clínica',
        'Rolagem perto de 60 quadros por segundo no motor do Safari, em computador e celular',
      ],
      en: [
        'Built as a preview to show the clinic, published out of search engines',
        'Five common complaints, each with its own mark on the face and its own WhatsApp message',
        'An opening where the logo draws itself and the flower becomes a window to the photo of Dr. Dara',
        'Real voice and videos, taken from the clinic Instagram',
        'Scroll close to 60 frames per second on the Safari engine, at desktop and phone sizes',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/beniclin/capa.webp',
      video: '/cases/beniclin/tour.mp4',
      poster: '/cases/beniclin/poster.webp',
      alt: {
        pt: 'Primeira tela areia com a Dra. Dara apoiada na mesa, de blusa vinho, e o título Antes de tratar, eu olho o rosto inteiro',
        en: 'Sand colored first screen with Dr. Dara leaning on a table in a wine colored top, and the headline Antes de tratar, eu olho o rosto inteiro',
      },
    },
    links: [{ kind: 'site', href: 'https://beniclin.vercel.app' }],
    problem: {
      pt: [
        'A Beniclin é a clínica da Dra. Dara Beatrice, biomédica esteta, e a presença dela na internet era o Instagram. Quem chega costuma pedir um procedimento pelo nome, e ela explica nos vídeos que a queixa nem sempre é o que vai ser tratado primeiro.',
        'O site precisava mostrar esse jeito de avaliar sem virar diagnóstico, e respeitar as regras de publicidade da profissão: nome e registro à vista, sem preço, promoção nem promessa de resultado.',
      ],
      en: [
        'Beniclin is the clinic of Dr. Dara Beatrice, an aesthetic biomedical professional, and Instagram was its presence online. People usually arrive asking for a procedure by name, and she explains in her videos that the complaint is not always what gets treated first.',
        'The site had to show that way of assessing without becoming a diagnosis, and follow the advertising rules of the profession: name and license in view, with no prices, promotions or promised results.',
      ],
    },
    solution: {
      pt: [
        'A ideia saiu da logo, uma flor de pétalas. Na abertura ela se desenha, vira janela e abre no rosto da Dra. Dara. Na cena principal, a pétala deixa de ser enfeite: anda pelo rosto e marca por onde a avaliação começa em cada queixa.',
        'A escolha segue com a pessoa. Quem toca em Meu perfil chega ao WhatsApp com essa mensagem já escrita, e um aviso ao lado lembra que quem define é a avaliação.',
        'A primeira versão do retrato, gerada com IA, foi recusada porque não parecia com ela. Refiz a partir de uma foto real do Instagram e usei IA só para trocar a roupa e o fundo. As outras mulheres também foram trocadas, e nenhuma delas aparece ligada a relato ou resultado.',
        'A frase grande é da própria Dra. Dara e acende junto com a voz dela no vídeo. No fim, imagens reais da clínica ajudam quem vai chegar a reconhecer o lugar.',
      ],
      en: [
        'The idea came from the logo, a flower made of petals. In the opening it draws itself, becomes a window and opens onto the face of Dr. Dara. In the main scene the petal stops being decoration: it moves across the face and marks where the assessment starts for each complaint.',
        'The choice travels with the visitor. Tapping Meu perfil leads to WhatsApp with that message already written, and a note beside it says the assessment has the final word.',
        'The first portrait, generated with AI, was rejected because it did not look like her. I rebuilt it from a real Instagram photo and used AI only to change the clothes and the background. The other women were replaced too, and none of them is tied to a testimonial or a result.',
        'The large sentence is by Dr. Dara herself and lights up along with her voice in the video. At the end, real footage of the clinic helps visitors recognize the place.',
      ],
    },
    gallery: [
      { src: '/cases/beniclin/queixa.webp', alt: { pt: 'Rosto de uma mulher sobre fundo vinho com pétalas douradas nas maçãs do rosto, ao lado do título O que mais incomoda no espelho e de cinco opções', en: 'Face of a woman on a wine background with golden petals on her cheeks, next to the headline O que mais incomoda no espelho and five options' }, caption: { pt: 'A pétala da logo marca o rosto: a linha branca é a queixa, a pétala é onde a avaliação começa.', en: 'The logo petal marks the face: the white line is the complaint, the petal is where the assessment starts.' } },
      { src: '/cases/beniclin/perfil.webp', alt: { pt: 'A mesma cena com a opção Meu perfil escolhida e as pétalas no nariz, nos lábios e no queixo', en: 'The same scene with the option Meu perfil chosen and the petals on the nose, lips and chin' }, caption: { pt: 'Trocar de queixa move as pétalas, muda a explicação e a mensagem do WhatsApp.', en: 'Changing the complaint moves the petals and changes the explanation and the WhatsApp message.' } },
      { src: '/cases/beniclin/fala.webp', alt: { pt: 'Frase da Dra. Dara em letras grandes ao lado do vídeo dela com o botão Ouvir a Dra. Dara', en: 'A sentence by Dr. Dara in large type next to her video with the button Ouvir a Dra. Dara' }, caption: { pt: 'A frase é dela, de um vídeo do Instagram, e acende junto com a voz.', en: 'The sentence is hers, from an Instagram video, and lights up along with her voice.' } },
      { src: '/cases/beniclin/cuidados.webp', alt: { pt: 'Fita de cartões com recorte de pétala: Harmonização facial, Botox, Preenchimentos e outros cuidados', en: 'Strip of cards with a petal shaped crop: Harmonização facial, Botox, Preenchimentos and other treatments' }, caption: { pt: 'Cada cuidado abre o WhatsApp já no assunto. As pessoas destes cartões são geradas com IA.', en: 'Each treatment opens WhatsApp already on that subject. The people on these cards are generated with AI.' } },
      { src: '/cases/beniclin/duvidas.webp', alt: { pt: 'Mão segurando um celular com uma conversa da Beniclin, ao lado do título Pode perguntar e de cinco perguntas', en: 'Hand holding a phone with a Beniclin chat, next to the headline Pode perguntar and five questions' }, caption: { pt: 'As dúvidas viram conversa: a pessoa toca na pergunta e a resposta chega no aparelho.', en: 'The questions become a chat: tap one and the answer arrives on the phone.' } },
      { src: '/cases/beniclin/clinica.webp', alt: { pt: 'Vídeo de uma sacola com o selo da Beniclin ao lado do título Vem tomar um café com ela, o endereço e o WhatsApp', en: 'Video of a bag with the Beniclin seal next to the headline Vem tomar um café com ela, the address and WhatsApp' }, caption: { pt: 'O vídeo é da clínica de verdade, publicado no Instagram dela.', en: 'The video is from the real clinic, published on its Instagram.' } },
      { src: '/cases/beniclin/fim.webp', alt: { pt: 'Rodapé areia com a flor da logo e o nome Beniclin Saúde e Estética em tamanho grande', en: 'Sand colored footer with the logo flower and the name Beniclin Saúde e Estética in large size' }, caption: { pt: 'A logo foi redesenhada em vetor a partir de uma arte do Instagram.', en: 'The logo was redrawn as a vector from an Instagram post.' } },
      { src: '/cases/beniclin/celular.webp', alt: { pt: 'Três telas de celular: a primeira tela, a cena da queixa e a fala da Dra. Dara', en: 'Three phone screens: the first screen, the complaint scene and the words of Dr. Dara' }, caption: { pt: 'No celular, o botão de agendar e o endereço já aparecem na primeira tela.', en: 'On phones, the booking button and the address already show on the first screen.' } },
      { src: '/cases/beniclin/celular-2.webp', alt: { pt: 'Três telas de celular: os cuidados, as dúvidas em conversa e o convite para o café', en: 'Three phone screens: the treatments, the questions as a chat and the invitation for coffee' }, caption: { pt: 'Cuidados e perguntas passam de lado com o dedo.', en: 'Treatments and questions swipe sideways.' } },
    ],
  },
  {
    n: '47',
    slug: 'dra-lais-noe-v2',
    name: 'Dra. Laís Noé, versão 2',
    status: 'live',
    context: 'Cliente',
    groups: ['sites'],
    line: {
      pt: 'Segunda versão do site da psiquiatra Laís Noé: o traço da logo vira um fio embolado que se acalma com a rolagem e desata, resposta a resposta, no teste de ansiedade.',
      en: 'Second version of the website for psychiatrist Laís Noé: the line in her logo becomes a tangled thread that calms down as you scroll and loosens, answer by answer, in the anxiety check.',
    },
    stat: {
      pt: [
        'Feito como segunda opção para a cliente comparar; a primeira versão continua no ar',
        'O mesmo conteúdo da primeira versão, com outra direção visual',
        'Cinco páginas em Astro, publicadas fora dos buscadores',
        'Teste de ansiedade em sete cartas; as respostas não saem do aparelho',
        'Rolagem perto de 60 quadros por segundo no motor do Safari, em computador e celular',
      ],
      en: [
        'Built as a second option for the client to compare; the first version is still online',
        'The same content as the first version, with a different visual direction',
        'Five pages in Astro, published out of search engines',
        'Anxiety check on seven cards; the answers never leave the device',
        'Scroll close to 60 frames per second on the Safari engine, at desktop and phone sizes',
      ],
    },
    tags: ['Astro', 'TypeScript', 'GSAP', 'Lenis', 'Vercel'],
    media: {
      frame: 'desktop',
      src: '/cases/dra-lais-noe-v2/capa.webp',
      video: '/cases/dra-lais-noe-v2/tour.mp4',
      poster: '/cases/dra-lais-noe-v2/poster.webp',
      alt: {
        pt: 'Primeira tela areia com a Dra. Laís em uma poltrona de couro, o título Ser forte o tempo todo dói. passando por trás dela e um fio caramelo embolado que vira linha',
        en: 'Sand coloured first screen with Dr. Laís in a leather armchair, the headline Ser forte o tempo todo dói. passing behind her and a tangled caramel thread that turns into a line',
      },
    },
    links: [{ kind: 'site', href: 'https://dra-lais-noe-v2.vercel.app' }],
    problem: {
      pt: [
        'O primeiro site da Dra. Laís foi também um dos meus primeiros na área da saúde. Depois dele vieram muitos outros, e dava para contar a mesma história com mais força.',
        'O conteúdo já estava quase todo validado, então o desafio era mudar a direção inteira sem mexer no que ela tinha aprovado.',
      ],
      en: [
        'The first site for Dr. Laís was also one of my first in healthcare. Many others came after it, and the same story could be told with more strength.',
        'The content was almost fully approved, so the challenge was to change the whole direction without touching what she had signed off.',
      ],
    },
    solution: {
      pt: [
        'A ideia estava na logo dela, um L que vira cérebro em um traço só. Esse traço saiu da logo e virou o fio do site: começa embolado ao lado dela, se acalma com a rolagem e liga as duas poltronas da consulta.',
        'O título saiu de uma arte que ela já tinha postado: ser forte o tempo todo dói. A cor de destaque começou em vinho e acabou no caramelo do couro das fotos dela, que aparece mais no perfil.',
        'O retrato do hero foi refeito com IA a partir do ensaio dela, só para trocar a roupa, a luz e o cenário. As pessoas dos sinais e do espelho são inventadas, e nenhuma delas aparece ligada a relato.',
        'O teste orienta e não diagnostica. Quando os sinais são intensos, o resultado mostra os telefones do CVV e do SAMU antes do botão de conversar.',
      ],
      en: [
        'The idea was in her logo, an L that becomes a brain in a single stroke. That stroke left the logo and became the thread of the site: it starts tangled beside her, calms down as you scroll and joins the two armchairs of the appointment.',
        'The headline came from a post she had already published: being strong all the time hurts. The accent colour started as wine red and ended as the caramel of the leather in her photos, which shows up more on her profile.',
        'The hero portrait was remade with AI from her own photo shoot, only to change the clothes, the light and the setting. The people in the signs and in the mirror are invented, and none of them is tied to a testimonial.',
        'The check guides and does not diagnose. When the signs are intense, the result shows the Brazilian crisis and emergency numbers before the button to talk.',
      ],
    },
    gallery: [
      { src: '/cases/dra-lais-noe-v2/cuidado.webp', alt: { pt: 'Dois cartões grandes lado a lado: Presencial, com a foto da médica em uma poltrona, e Online, com ela na tela de um notebook', en: 'Two large cards side by side: Presencial, with the physician in an armchair, and Online, with her on a laptop screen' }, caption: { pt: 'Duas poltronas vazias, ligadas pelo fio, viram os dois jeitos de ser atendido.', en: 'Two empty armchairs, joined by the thread, lead into the two ways of being seen.' } },
      { src: '/cases/dra-lais-noe-v2/sinais.webp', alt: { pt: 'Mulher inquieta no sofá, de mãos apertadas, ao lado do título Quando procurar um psiquiatra? e da lista com Ansiedade em destaque', en: 'Restless woman on a sofa, hands clasped, next to the headline Quando procurar um psiquiatra? and a list with Ansiedade highlighted' }, caption: { pt: 'Cada sinal tem a própria cena, que troca com a rolagem ou com o mouse. As pessoas são geradas com IA.', en: 'Each sign has its own scene, which changes with the scroll or the mouse. The people are generated with AI.' } },
      { src: '/cases/dra-lais-noe-v2/espelho-antes.webp', alt: { pt: 'Dobra escura com uma mulher de blazer caramelo sorrindo e o espelho ao lado dela apagado, com a frase Nem sempre quem sorri', en: 'Dark section with a smiling woman in a caramel blazer and an unlit mirror beside her, with the words Nem sempre quem sorri' }, caption: { pt: 'Primeiro só se vê o sorriso.', en: 'At first, only the smile shows.' } },
      { src: '/cases/dra-lais-noe-v2/espelho.webp', alt: { pt: 'A mesma cena com a mulher na sombra e o reflexo dela iluminado, cansado, de olhar baixo', en: 'The same scene with the woman in shadow and her reflection lit, tired, looking down' }, caption: { pt: 'Com a rolagem, o reflexo acende e a frase se completa.', en: 'As you scroll, the reflection lights up and the sentence is completed.' } },
      { src: '/cases/dra-lais-noe-v2/teste.webp', alt: { pt: 'Título Como anda a sua ansiedade?, o fio embolado e um monte de cartas com a pergunta 1 de 7', en: 'Headline Como anda a sua ansiedade?, the tangled thread and a stack of cards showing question 1 of 7' }, caption: { pt: 'As perguntas são um baralho. A cada resposta a carta voa e o nó se desfaz um pouco: ele mostra avanço, nunca gravidade.', en: 'The questions are a deck. With each answer the card flies off and the knot loosens a little: it shows progress, never severity.' } },
      { src: '/cases/dra-lais-noe-v2/mitos.webp', alt: { pt: 'Seis cartas de mitos e verdades com foto, uma delas virada mostrando a palavra Mito e a explicação', en: 'Six myth and truth cards with photos, one of them flipped to show the word Mito and the explanation' }, caption: { pt: 'As seis cartas saem de um monte no centro e viram com um toque.', en: 'The six cards are dealt from a pile in the centre and flip with a tap.' } },
      { src: '/cases/dra-lais-noe-v2/duvidas.webp', alt: { pt: 'Mão segurando um celular com uma conversa, ao lado do título Perguntas frequentes e de oito perguntas', en: 'Hand holding a phone with a chat, next to the headline Perguntas frequentes and eight questions' }, caption: { pt: 'A pessoa toca na pergunta e a resposta chega como mensagem.', en: 'Tap a question and the answer arrives as a message.' } },
      { src: '/cases/dra-lais-noe-v2/instagram.webp', alt: { pt: 'Duas fileiras inclinadas com as artes do Instagram da médica, abaixo do título Saúde mental sem tabu', en: 'Two tilted rows of the physician’s Instagram posts below the headline Saúde mental sem tabu' }, caption: { pt: 'As fileiras correm em sentidos opostos. Esta dobra veio da primeira versão.', en: 'The rows slide in opposite directions. This section came from the first version.' } },
      { src: '/cases/dra-lais-noe-v2/areas.webp', alt: { pt: 'Página Áreas de atendimento com o grupo Ansiedade, pânico e fobias aberto', en: 'Areas of care page with the group Ansiedade, pânico e fobias open' }, caption: { pt: 'As 14 áreas viraram quatro grupos que abrem, para ninguém precisar ler uma lista enorme.', en: 'The 14 areas became four groups that open, so nobody has to read a huge list.' } },
      { src: '/cases/dra-lais-noe-v2/laudos.webp', alt: { pt: 'Página de laudos com as etapas da avaliação dos dois lados de uma linha curva', en: 'Medical reports page with the assessment steps on both sides of a curved line' }, caption: { pt: 'Nas etapas da avaliação, o mesmo fio vira caminho.', en: 'In the assessment steps, the same thread becomes a path.' } },
      { src: '/cases/dra-lais-noe-v2/celular.webp', alt: { pt: 'Três telas de celular: a primeira tela, os sinais com a foto presa em cima e o espelho', en: 'Three phone screens: the first screen, the signs with the photo pinned on top and the mirror' }, caption: { pt: 'No celular a foto fica presa em cima enquanto os sinais passam.', en: 'On phones the photo stays pinned on top while the signs scroll by.' } },
      { src: '/cases/dra-lais-noe-v2/celular-2.webp', alt: { pt: 'Três telas de celular: o teste em cartas, os mitos e as artes do Instagram', en: 'Three phone screens: the card check, the myths and the Instagram posts' }, caption: { pt: 'O teste e as cartas foram feitos para o polegar.', en: 'The check and the cards were made for the thumb.' } },
    ],
  },
];
