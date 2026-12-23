/* A mensagem do formulário como ela vai chegar no WhatsApp, montada enquanto a
 * pessoa digita. É enfeite do que já está nos campos, então fica fora do
 * leitor de tela. */

export default function PreviaConversa({ texto, vazia, enviada, rotulo }: {
  texto: string; vazia: boolean; enviada: boolean; rotulo: string;
}) {
  return (
    <div className="previa" aria-hidden="true">
      <p className="previa__rotulo">{rotulo}</p>
      <div className="previa__conversa">
        <div className={`previa__balao${enviada ? ' previa__balao--foi' : ''}`}>
          {vazia ? <span className="previa__digitando"><i /><i /><i /></span> : texto}
          <span className="previa__pe">
            <svg viewBox="0 0 18 11" width="17" height="11"><path d="m1 6 3.4 3.6L11 1.4M7.6 8.6l1 1L15.4 1.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
      </div>
    </div>
  );
}
