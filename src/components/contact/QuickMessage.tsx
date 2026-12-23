'use client';

/* Formulário curto que abre a conversa no WhatsApp com a mensagem montada.
 *
 * Sem backend, e aqui isso não é remendo: wa.me é uma URL https comum, então
 * ela sempre carrega alguma coisa. Quem tem WhatsApp cai na conversa, quem
 * não tem cai na página do próprio WhatsApp explicando o que fazer. É o
 * oposto do mailto, que em máquina sem cliente de e-mail configurado não faz
 * nada visível e deixa a pessoa achando que o site quebrou.
 *
 * Assunto é uma lista fechada em vez de campo livre: quem chega decidido não
 * trava escrevendo, e a mensagem já chega classificada.
 */

import { useState } from 'react';
import { WHATSAPP_NUMBER } from '@/data/socials';
import PreviaConversa from './PreviaConversa';
import GlowButton, { GlowArrow } from '@/components/ui/GlowButton';

type Texto = {
  name: string;
  namePlaceholder: string;
  subject: string;
  message: string;
  messagePlaceholder: string;
  submit: string;
  opened: string;
  openedLink: string;
  subjects: string[];
  greeting: string;
  subjectLine: string;
  preview: string;
};

const CAMPO =
  'mt-3 w-full rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent';

export default function QuickMessage({ t }: { t: Texto }) {
  const [abriu, setAbriu] = useState(false);
  const [link, setLink] = useState('');
  const [campos, setCampos] = useState({ nome: '', assunto: t.subjects[0], mensagem: '' });

  const montar = (c: typeof campos) =>
    `${t.greeting.replace('{nome}', c.nome.trim() || '...')}\n\n${t.subjectLine}: ${c.assunto}\n\n${c.mensagem.trim()}`.trim();

  const ler = (form: HTMLFormElement) => {
    const f = new FormData(form);
    const s = (k: string) => String(f.get(k) ?? '');
    return { nome: s('nome'), assunto: s('assunto'), mensagem: s('mensagem') };
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const texto = montar(ler(e.currentTarget));
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;

    /* Aba nova para a pessoa não perder o portfólio de vista. Como a chamada
       vem do clique dela, o bloqueador de pop-up deixa passar. */
    window.open(url, '_blank', 'noopener,noreferrer');
    setLink(url);
    setAbriu(true);
  };

  return (
    <div>
      <form
        onSubmit={onSubmit}
        onInput={(e) => { setCampos(ler(e.currentTarget)); setAbriu(false); }}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1fr_1.1fr_1.5fr_auto] lg:items-end"
      >
        <label className="block">
          <span className="label">{t.name}</span>
          <input
            name="nome"
            required
            autoComplete="name"
            placeholder={t.namePlaceholder}
            className={CAMPO}
          />
        </label>

        <label className="block">
          <span className="label">{t.subject}</span>
          {/* color-scheme dark: sem isso a lista que o sistema desenha abre
              branca por cima de uma página preta. */}
          <select
            name="assunto"
            required
            defaultValue={t.subjects[0]}
            className={`${CAMPO} [color-scheme:dark] cursor-pointer appearance-none bg-[length:11px] bg-[right_1rem_center] bg-no-repeat pr-10`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%2378879f' stroke-width='1.6'><path d='M1 1.5 6 6.5 11 1.5'/></svg>\")",
            }}
          >
            {t.subjects.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label">{t.message}</span>
          <input
            name="mensagem"
            required
            placeholder={t.messagePlaceholder}
            className={CAMPO}
          />
        </label>

        <GlowButton type="submit" className="justify-center">
          {t.submit}
          <GlowArrow />
        </GlowButton>
      </form>

      <PreviaConversa
        texto={montar(campos)}
        vazia={!campos.nome.trim() && !campos.mensagem.trim()}
        enviada={abriu}
        rotulo={t.preview}
      />

      {/* Se o navegador barrar a aba nova, nada acontece na tela e a pessoa
          fica sem saber. O link fica aqui como saída. */}
      {abriu && (
        <p className="mt-5 text-sm text-muted">
          {t.opened}{' '}
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent"
          >
            {t.openedLink}
          </a>
          .
        </p>
      )}
    </div>
  );
}
