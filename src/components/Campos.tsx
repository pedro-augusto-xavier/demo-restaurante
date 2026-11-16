import { ui } from '../lib/textos';

/** Aviso dos formulários no site de demonstração. */
export function AvisoDemo() {
  return (
    <p className="aviso-demo" role="note">
      {ui.avisoDemo}
    </p>
  );
}

/** Nome e telefone, iguais na reserva e no pedido. */
export function NomeTelefone({ prefixo, nome, telefone }: { prefixo: string; nome: string; telefone: string }) {
  return (
    <div className="campos">
      <label className="campo">
        <span className="rotulo">{ui.nome}</span>
        <input name="nome" defaultValue={nome} autoComplete="name" required minLength={2} maxLength={60} placeholder={ui.nomeExemplo} id={`${prefixo}-nome`} />
      </label>
      <label className="campo">
        <span className="rotulo">{ui.telefone}</span>
        <input
          name="telefone"
          defaultValue={telefone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={25}
          placeholder={ui.telefoneExemplo}
          id={`${prefixo}-telefone`}
        />
      </label>
    </div>
  );
}

/**
 * Campo escondido contra robôs: fica fora da tela e longe do teclado. Gente não preenche;
 * robô que preenche tudo é recusado em silêncio pelo servidor.
 */
export function CampoRobo() {
  return (
    <label className="campo-robo" aria-hidden="true">
      {ui.robo}
      <input name="site" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
    </label>
  );
}
