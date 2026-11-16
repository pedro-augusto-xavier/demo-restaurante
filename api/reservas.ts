import { config } from '../src/config/restaurante.js';
import { DENTRO_DOS_LIMITES, gravarComLimites } from './_lib/banco.js';
import { ErroHttp, hashDoIp, json, lerJson, respostaDeErro } from './_lib/http.js';
import { LIMITES } from '../src/lib/limites.js';
import { agoraNoRestaurante, dataValida, diaDaSemana, diasEntre } from './_lib/tempo.js';
import { eRobo, gerarCodigo, lerIdioma, lerNome, lerTelefone } from './_lib/validacao.js';

const INSERCAO = `
  INSERT INTO restaurante.reservas (ip_hash, codigo, nome, telefone, dia, horario, pessoas, comemoracao, idioma)
  SELECT $1, $5, $6, $7, $8::date, $9::time, $10::smallint, $11::boolean, $12 FROM c
  WHERE ${DENTRO_DOS_LIMITES}
  RETURNING codigo`;

/** Dia e horário: um dos horários da configuração, num dia em que a casa abre, de hoje até 14 dias. */
function lerDiaEHorario(dia: unknown, horario: unknown) {
  if (!dataValida(dia)) throw new ErroHttp(400, 'dados', 'dia');
  const agora = agoraNoRestaurante();
  const distancia = diasEntre(agora.data, dia);
  if (distancia < 0 || distancia > LIMITES.diasAFrente) throw new ErroHttp(400, 'dados', 'dia');
  if (!config.horario.dias[diaDaSemana(dia)]) throw new ErroHttp(400, 'fechado', 'dia');
  const slot = config.reserva.horarios.find((h) => h.h === horario);
  if (!slot) throw new ErroHttp(400, 'dados', 'horario');
  const [hh, mm] = slot.h.split(':').map(Number);
  if (distancia === 0 && hh * 60 + mm < agora.minutos + LIMITES.antecedenciaMin) {
    throw new ErroHttp(400, 'horario_passou', 'horario');
  }
  return { dia, horario: slot.h };
}

export async function POST(req: Request): Promise<Response> {
  try {
    if (!config.secoes.reserva) return json(404, { erro: 'sem_reserva' });
    const d = await lerJson(req);
    // Robô: responde como se tivesse dado certo e não grava nada.
    if (eRobo(d)) return json(201, { codigo: gerarCodigo('R') });

    const nome = lerNome(d.nome);
    const telefone = lerTelefone(d.telefone);
    const { dia, horario } = lerDiaEHorario(d.dia, d.horario);
    if (typeof d.pessoas !== 'number' || !config.reserva.pessoas.includes(d.pessoas)) {
      throw new ErroHttp(400, 'dados', 'pessoas');
    }
    const pessoas = d.pessoas;
    const comemoracao = d.comemoracao === true;
    const idioma = lerIdioma(d.idioma);

    const r = await gravarComLimites(
      hashDoIp(req),
      INSERCAO,
      [nome, telefone, dia, horario, pessoas, comemoracao, idioma],
      () => gerarCodigo('R'),
    );
    if (!r.ok) return json(r.motivo === 'cheio' ? 503 : 429, { erro: r.motivo === 'cheio' ? 'demo_cheia' : 'limite' });
    return json(201, { codigo: r.codigo, dia, horario, pessoas });
  } catch (e) {
    return respostaDeErro(e);
  }
}
