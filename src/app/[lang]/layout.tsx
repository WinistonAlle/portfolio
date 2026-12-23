import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Geist,
  Instrument_Serif,
  JetBrains_Mono,
} from 'next/font/google';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { lang } from 'next/root-params';
import '../globals.css';
import ParticlesBackground from '@/components/background/ParticlesBackground';
import Header from '@/components/Header';
import AvisoCookies from '@/components/ui/AvisoCookies';
import { PixelTransitionProvider } from '@/components/transition/PixelTransition';
import OndaNoVazio from '@/components/interacoes/OndaNoVazio';
import SmoothScroll from '@/components/scroll/SmoothScroll';
import { SISTEMA_INICIAL } from '@/lib/sistema-inicial';
import { SITE_URL } from '@/config/site';
import { getDictionary } from '@/i18n';
import { HTML_LANG, LOCALES, isLocale } from '@/i18n/config';

/* Quatro famílias, cada uma com um trabalho que as outras não fazem. Antes
   eram três sem divisão clara: a Geist fazia corpo E todos os títulos, a mono
   aparecia em vinte lugares (inclusive na navegação, onde não há dado nenhum),
   e a Space Grotesk baixava inteira pra ser usada em dois títulos.

   1. DISPLAY (Bricolage Grotesque) — marca, navegação, títulos, rótulos de
      interface. Tem eixo óptico (`opsz`), então a mesma família serve a um
      título de 13rem e a um link de 13px sem parecer a mesma letra esticada.
   2. TEXTO (Geist) — parágrafo. Fica porque ler texto longo é o que ela faz
      melhor, e os textos dos cases são longos.
   3. ACENTO (Instrument Serif itálica) — uma expressão dentro de um título,
      nunca um título inteiro. É o contraste que tira o site do genérico.
   4. DADO (JetBrains Mono) — número, tag de stack, id de ERP. Só onde
      monoespaçado significa alguma coisa. */
const display = Bricolage_Grotesque({
  variable: '--font-display-face',
  subsets: ['latin'],
  axes: ['opsz'],
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

/* Só o itálico: o romano desta serifa não é usado em lugar nenhum, e pedir os
   dois dobraria o download por nada. */
const serifAccent = Instrument_Serif({
  variable: '--font-serif-accent',
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
});

const mono = JetBrains_Mono({
  variable: '--font-mono-data',
  subsets: ['latin'],
  weight: ['400', '500'],
});

/* Os dois idiomas são gerados no build. Sem isto, /en existiria só quando
   alguém pedisse, e o que a gente quer é HTML pronto pro robô de busca. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const atual = await lang();
  if (!atual || !isLocale(atual)) return {};
  const dict = await getDictionary(atual);

  return {
    /* Base dos endereços relativos dos metadados: é o que transforma '/pt'
       em https://winiston.com.br/pt nas tags de idioma e no cartão de
       compartilhamento. Sem ela o Next resolve contra o endereço do deploy. */
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    /* Cartão que aparece quando o link é colado no WhatsApp, LinkedIn etc. */
    openGraph: {
      type: 'website',
      siteName: 'Winiston Alle',
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${atual}`,
      locale: atual === 'pt' ? 'pt_BR' : 'en_US',
      /* 1200x630, uma por idioma (public/og/). Feitas fora do build, como
         imagem pronta: o título muda pouco e assim não há fonte nem
         renderização no servidor a cada compartilhamento. */
      images: [{ url: `/og/${atual}.jpg`, width: 1200, height: 630, alt: dict.meta.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
      images: [`/og/${atual}.jpg`],
    },
    /* hreflang: diz ao buscador que estas duas páginas são a MESMA página em
       idiomas diferentes, e não conteúdo duplicado. Sem isso, as duas
       competem entre si no índice em vez de se complementarem. */
    alternates: {
      languages: {
        'pt-BR': '/pt',
        en: '/en',
        'x-default': '/pt',
      },
    },
  };
}

/* Roda antes da primeira pintura, para a página não piscar no tema errado.
   O padrão é SEMPRE o escuro (pedido do usuário): toda visita nova começa no
   escuro. O claro vale só durante a visita em que a pessoa escolheu no botão
   (sessionStorage), e o tema do aparelho não decide nada. */
const TEMA_INICIAL = `try{document.documentElement.dataset.tema=sessionStorage.getItem('tema')==='claro'?'claro':'escuro'}catch(e){}`;

/* Quanto efeito rodar (lib/nivel.ts): o que a visita já descobriu, ou o que
   veio forçado no endereço. Sem nada, fica em branco e vale 'alto'. */
const NIVEL_INICIAL = `try{var n=new URLSearchParams(location.search).get('nivel')||sessionStorage.getItem('nivel');if(/^(alto|medio|leve)$/.test(n))document.documentElement.dataset.nivel=n}catch(e){}`;

/* Microsoft Clarity (mapa de calor e gravação de sessão). Entra com
   lazyOnload, no tempo ocioso do navegador: a visita fria já disputa CPU com
   o shader da abertura, e analytics não pode custar quadro.
   O id do <Script> NÃO pode ser "clarity": elemento com id vira global
   (window.clarity), o snippet acha que já iniciou e nada é enviado.
   Sem cookie até a pessoa aceitar no AvisoCookies (consentv2). */
const CLARITY = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","yz81s764fa");var a;try{a=localStorage.getItem('cookies')==='aceito'}catch(e){}clarity('consentv2',{ad_Storage:'denied',analytics_Storage:a?'granted':'denied'});`;

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const atual = await lang();
  /* Um caminho como /fr chega aqui como segmento válido de rota, mas não é
     idioma que exista: 404 é a resposta honesta, e não a página em português
     servida numa URL que promete francês. */
  if (!atual || !isLocale(atual)) notFound();

  const dict = await getDictionary(atual);

  return (
    <html
      lang={HTML_LANG[atual]}
      className={`${display.variable} ${geistSans.variable} ${serifAccent.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${TEMA_INICIAL};${NIVEL_INICIAL};${SISTEMA_INICIAL}` }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ParticlesBackground />
        <PixelTransitionProvider>
          {/* Dentro do provider: precisa saber quando o boot trava a rolagem. */}
          <SmoothScroll />
          <OndaNoVazio />
          {/* O Header é componente de cliente, então recebe texto por prop em
              vez de importar dicionário: import atravessaria a fronteira e
              levaria as duas traduções inteiras pro bundle. */}
          <Header
            locale={atual}
            nav={dict.nav}
            switchLabel={dict.header.switchLabel}
          />
          {children}
          <AvisoCookies texto={dict.cookies} />
        </PixelTransitionProvider>
        <Script id="ms-clarity-init" strategy="lazyOnload">
          {CLARITY}
        </Script>
      </body>
    </html>
  );
}
