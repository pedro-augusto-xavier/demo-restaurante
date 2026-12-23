import { describe, expect, it } from 'vitest';
import { chaveDoIp, ErroHttp, lerJson, resumoDoErro } from '../api/_lib/http';
import { dataValida, diasEntre, somarDias } from '../api/_lib/tempo';
import { eRobo, gerarCodigo, lerNome, lerTelefone } from '../api/_lib/validacao';

const post = (corpo: string, cabecalhos: Record<string, string> = {}) =>
  new Request('https://site.test/api/reservas', {
    method: 'POST',
    headers: { host: 'site.test', 'content-type': 'application/json', ...cabecalhos },
    body: corpo,
  });

describe('validação dos campos', () => {
  it('aceita nome com acento e recusa marcação HTML', () => {
    expect(lerNome('  João   da Silva ')).toBe('João da Silva');
    expect(() => lerNome('<script>')).toThrow(ErroHttp);
  });
  it('guarda só os dígitos do telefone', () => {
    expect(lerTelefone('+55 (21) 99999-0000')).toBe('5521999990000');
    expect(() => lerTelefone('123')).toThrow(ErroHttp);
  });
  it('reconhece o campo que só robô preenche', () => {
    expect(eRobo({ site: 'http://x' })).toBe(true);
    expect(eRobo({ site: '' })).toBe(false);
  });
  it('gera código sem letras que se confundem', () => {
    expect(gerarCodigo('R')).toMatch(/^R-[A-HJ-NP-Z2-9]{5}$/);
  });
});

describe('datas', () => {
  it('recusa data que não existe', () => {
    expect(dataValida('2026-02-30')).toBe(false);
    expect(dataValida('2026-02-28')).toBe(true);
  });
  it('soma e conta dias na virada do ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3);
  });
});

describe('proteções da API', () => {
  it('lê o corpo enviado pelo próprio site', async () => {
    await expect(lerJson(post('{"nome":"Ana"}'))).resolves.toEqual({ nome: 'Ana' });
  });
  it('recusa outra origem, outro tipo e JSON quebrado', async () => {
    await expect(lerJson(post('{}', { origin: 'https://outro.test' }))).rejects.toMatchObject({ status: 403 });
    await expect(lerJson(post('{}', { 'content-type': 'text/plain' }))).rejects.toMatchObject({ status: 415 });
    await expect(lerJson(post('{'))).rejects.toMatchObject({ status: 400 });
  });
  it('agrupa IPv6 por bloco /56 no limite de envios', () => {
    expect(chaveDoIp('2001:db8:1:2aff::1')).toBe(chaveDoIp('2001:db8:1:2a00::9'));
    expect(chaveDoIp('::ffff:1.2.3.4')).toBe('1.2.3.4');
  });
  it('não leva dado pessoal do erro do banco para o log', () => {
    const erro = Object.assign(new Error('x'), { code: '23514', detail: 'Ana, 2199999' });
    expect(JSON.stringify(resumoDoErro(erro))).not.toContain('Ana');
  });
});
