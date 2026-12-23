import type { Shot } from '@/data/projects';
import { pick, type Locale } from '@/i18n/config';
import GaleriaZoom, { type RotulosZoom } from './GaleriaZoom';

/* Galeria de prints da página do projeto. Sem moldura de aparelho aqui: a
 * moldura já apareceu no topo, e repetir ela em cada print rouba pixel da
 * tela, que é o que a pessoa veio ver. Cada print é uma figura com legenda,
 * porque um print sem legenda não conta o que está acontecendo nele.
 *
 * O idioma é escolhido aqui, no servidor: a parte de cliente (GaleriaZoom) só
 * recebe o texto pronto.
 */
export default function Gallery({ shots, locale, t }: { shots: Shot[]; locale: Locale; t: RotulosZoom }) {
  if (!shots.length) return null;
  return (
    <GaleriaZoom
      t={t}
      fotos={shots.map((s) => ({
        src: s.src,
        alt: pick(s.alt, locale),
        caption: s.caption ? pick(s.caption, locale) : undefined,
      }))}
    />
  );
}
