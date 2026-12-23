import { useEffect, useState } from 'react';

/* A hora de quem está vendo. `null` até montar: a hora do servidor é outra, e
   renderizar ela no HTML daria erro de hidratação. */
export function useAgora(): Date | null {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    const tique = () => setAgora(new Date());
    const primeiro = window.setTimeout(tique, 0);
    const timer = window.setInterval(tique, 15_000);
    return () => {
      window.clearTimeout(primeiro);
      window.clearInterval(timer);
    };
  }, []);
  return agora;
}
