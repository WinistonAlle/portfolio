'use client';

import { Fragment, useMemo, useRef, useState, type ReactNode } from 'react';
import { rolarAte } from '@/components/scroll/SmoothScroll';

/* Filtro + grade de /projetos.

   Este arquivo NÃO importa `@/data/projects`, e isso é o ponto. Código atravessa
   a fronteira do 'use client' por import: bastava importar uma constante do
   módulo dos projetos pra arrastar o módulo inteiro pro bundle, e com ele o
   texto de todo case (problem, solution e as legendas da galeria) que esta
   página não usa. Medido: eram 29 KB de dados num chunk de cliente, e crescendo
   a cada projeto novo.

   Então quem monta os cards é o servidor, e o que chega aqui é o elemento já
   renderizado. Dado atravessa por prop, e elemento React é prop serializável
   como qualquer outra. Os tipos são `string` de propósito, e não `ProjectGroup`:
   importar o tipo seria seguro (tipo se apaga na compilação), mas deixaria uma
   linha de import apontando pro módulo pesado, esperando pra virar import de
   valor no primeiro descuido.

   Sem filtro na URL de propósito: ninguém manda "olha essa gaveta" pra alguém,
   é a própria pessoa varrendo a página. Estado local é o que o caso pede.

   O servidor só manda gaveta que tem projeto dentro, então não dá pra chegar
   numa grade vazia clicando, e não existe estado vazio a desenhar. */

export type Aba = { chave: string; total: number };
/* `grupos` no plural: um projeto pode aparecer em mais de um filtro. Os
   rótulos já chegam traduzidos, então este componente segue sem conhecer o
   módulo dos projetos. */
export type Item = { slug: string; grupos: string[]; card: ReactNode };

export default function ProjectGrid({
  abas,
  itens,
  filterLabel,
  countOne,
  countMany,
  drawLabel,
}: {
  abas: Aba[];
  itens: Item[];
  filterLabel: string;
  countOne: string;
  countMany: string;
  drawLabel: string;
}) {
  /* O estado começa na primeira aba, que o servidor sempre monta como o
     "todos" do idioma. Guardar a string literal 'Todos' aqui deixaria o filtro
     quebrado em inglês, onde essa aba se chama 'All'. */
  const [filtro, setFiltro] = useState(abas[0]?.chave ?? '');

  const visiveis = useMemo(
    () =>
      filtro === abas[0]?.chave
        ? itens
        : itens.filter((i) => i.grupos.includes(filtro)),
    [filtro, itens, abas],
  );

  const lista = useRef<HTMLUListElement>(null);
  const [sorteando, setSorteando] = useState(false);

  /* Sorteio: um card aceso pula de projeto em projeto enquanto a página corre
     até o escolhido, freando como roleta. Não abre sozinho: quem decide é a
     pessoa, com o foco já no link. */
  const sortear = () => {
    const cards = [...(lista.current?.children ?? [])] as HTMLElement[];
    const antes = cards.findIndex((c) => c.dataset.sorteio === 'caiu');
    cards.forEach((c) => delete c.dataset.sorteio);
    if (cards.length < 2 || sorteando) return;
    let alvo = Math.floor(Math.random() * (cards.length - (antes < 0 ? 0 : 1)));
    if (antes >= 0 && alvo >= antes) alvo++;
    const escolhido = cards[alvo];
    const r = escolhido.getBoundingClientRect();
    const topo = r.top + scrollY - Math.max(90, (innerHeight - r.height) / 2);
    const cair = () => {
      escolhido.dataset.sorteio = 'caiu';
      escolhido.querySelector('a')?.focus({ preventScroll: true });
      setSorteando(false);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: topo });
      return cair();
    }
    setSorteando(true);
    rolarAte(topo, 2.1, true);
    let atual: HTMLElement | null = null;
    const passo = (n: number) => {
      if (atual) delete atual.dataset.sorteio;
      if (!escolhido.isConnected) return setSorteando(false);
      if (n === 17) return cair();
      const naTela = cards.filter((c) => {
        const b = c.getBoundingClientRect();
        return c !== atual && b.bottom > 80 && b.top < innerHeight - 60;
      });
      atual = naTela[Math.floor(Math.random() * naTela.length)] ?? null;
      if (atual) atual.dataset.sorteio = 'passa';
      setTimeout(() => passo(n + 1), 70 + n * n * 0.75);
    };
    passo(0);
  };

  return (
    <>
      <div
        role="group"
        aria-label={filterLabel}
        className="mt-12 flex flex-wrap gap-2.5"
      >
        {abas.map(({ chave, total }) => {
          const ativo = filtro === chave;
          return (
            <button
              key={chave}
              type="button"
              aria-pressed={ativo}
              onClick={() => setFiltro(chave)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.8rem] font-medium transition-colors ${
                ativo
                  ? 'border-accent/55 bg-accent/10 text-foreground'
                  : 'border-line text-muted hover:border-white/25 hover:text-foreground'
              }`}
            >
              {chave}
              {/* tabular-nums: o número não muda de largura entre 1 e 9, então
                  a fileira de botões não dança ao trocar de filtro. */}
              <span className="text-[0.6rem] tabular-nums opacity-55">
                {total}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={sortear}
          disabled={sorteando}
          className="sorteio inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[0.8rem] font-medium text-foreground transition-colors hover:border-accent/70"
        >
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <g fill="currentColor"><circle cx="5" cy="5" r="1.1" /><circle cx="11" cy="5" r="1.1" /><circle cx="8" cy="8" r="1.1" /><circle cx="5" cy="11" r="1.1" /><circle cx="11" cy="11" r="1.1" /></g>
          </svg>
          {drawLabel}
        </button>
      </div>

      {/* Quem navega por leitor de tela clica no filtro e ouve quantos projetos
          sobraram, em vez de sair varrendo a grade pra saber se mudou algo. */}
      <p aria-live="polite" className="sr-only">
        {visiveis.length} {visiveis.length === 1 ? countOne : countMany}
      </p>

      {/* Fragment e não <li> em volta: o ProjectCard já é o próprio <li>, e
          envolver de novo daria lista dentro de item de lista. */}
      <ul ref={lista} className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8 xl:grid-cols-3 xl:gap-6">
        {visiveis.map((i) => (
          <Fragment key={i.slug}>{i.card}</Fragment>
        ))}
      </ul>
    </>
  );
}
