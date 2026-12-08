// Teste de ponta a ponta pela API HTTP: percorre os 11 casos de uso e as principais exceções.
process.env.DB_PATH = ':memory:';
process.env.UPLOADS_DIR = require('node:os').tmpdir() + '/estagio-teste-uploads';
const test = require('node:test');
const assert = require('node:assert/strict');
const { criarServidor } = require('../src/servidor');

const PDF = Buffer.from('%PDF-1.4\n% arquivo de teste\n').toString('base64');
let base, servidor;

async function api(metodo, caminho, { token, corpo } = {}) {
  const r = await fetch(base + caminho, { method: metodo, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined });
  const ct = r.headers.get('content-type') || '';
  return { status: r.status, dados: ct.includes('json') ? await r.json() : await r.text() };
}
const login = async (email) => (await api('POST', '/api/auth/login', { corpo: { email, senha: '123456' } })).dados.token;

test.before(async () => { servidor = criarServidor(); await new Promise((r) => servidor.listen(0, r)); base = `http://localhost:${servidor.address().port}`; });
test.after(() => servidor.close());

test('fluxo completo dos casos de uso', async () => {
  // UC01 cadastro (e exceções)
  let r = await api('POST', '/api/auth/cadastro', { corpo: { perfil: 'Estudante', dados: { nome: 'Bia', email: 'bia@exemplo.com', senha: 'abc123', matricula: '20269999', curso: 'Telemática' } } });
  assert.equal(r.status, 200);
  r = await api('POST', '/api/auth/cadastro', { corpo: { perfil: 'Estudante', dados: { nome: 'Bia', email: 'bia@exemplo.com', senha: 'abc123', matricula: '1', curso: 'T' } } });
  assert.equal(r.status, 409);                                            // e-mail já cadastrado
  r = await api('POST', '/api/auth/cadastro', { corpo: { perfil: 'Estudante', dados: { nome: 'X' } } });
  assert.equal(r.status, 400);                                            // campos pendentes
  r = await api('POST', '/api/auth/cadastro', { corpo: { perfil: 'Coordenador', dados: {} } });
  assert.equal(r.status, 400);                                            // coordenador é pré-cadastrado

  // UC02 login
  r = await api('POST', '/api/auth/login', { corpo: { email: 'estudante@exemplo.com', senha: 'errada' } });
  assert.equal(r.status, 401);
  const est = await login('estudante@exemplo.com'), emp = await login('empresa@exemplo.com'), coo = await login('coordenador@ifce.edu.br');
  assert.ok(est && emp && coo);
  r = await api('GET', '/api/vagas', { token: emp });
  assert.equal(r.status, 403);                                            // RNF03: perfil errado
  r = await api('GET', '/api/vagas');
  assert.equal(r.status, 401);

  // UC07 publicar vaga + lista de Minhas Vagas
  r = await api('POST', '/api/vagas', { token: emp, corpo: { titulo: 'Estágio em Suporte' } });
  assert.equal(r.status, 400);
  r = await api('POST', '/api/vagas', { token: emp, corpo: { titulo: 'Estágio em Suporte', descricao: 'Atendimento', area: 'Suporte', cidade: 'Caucaia', modalidade: 'Remoto', cargaHoraria: 20 } });
  assert.equal(r.status, 200);
  const novaVaga = r.dados.id;
  r = await api('GET', '/api/minhas-vagas', { token: emp });
  assert.equal(r.dados.length, 3);

  // UC03 buscar com filtros
  r = await api('GET', '/api/vagas', { token: est });
  assert.equal(r.dados.length, 3);
  r = await api('GET', '/api/vagas?area=redes&cidade=fortaleza&modalidade=Presencial', { token: est });
  assert.equal(r.dados.length, 1);
  r = await api('GET', '/api/vagas?area=inexistente', { token: est });
  assert.equal(r.dados.length, 0);                                        // nenhuma vaga encontrada
  const vagaRedes = (await api('GET', '/api/vagas?area=redes', { token: est })).dados[0].id;

  // UC04 candidatar (e exceções)
  r = await api('POST', `/api/vagas/${vagaRedes}/candidaturas`, { token: est });
  assert.equal(r.status, 200); assert.equal(r.dados.status, 'Em análise');
  const idCand = r.dados.id;
  r = await api('POST', `/api/vagas/${vagaRedes}/candidaturas`, { token: est });
  assert.equal(r.status, 409);                                            // duplicada
  r = await api('POST', `/api/vagas/${novaVaga}/encerrar`, { token: emp });            // UC08
  assert.equal(r.status, 200);
  r = await api('POST', `/api/vagas/${novaVaga}/candidaturas`, { token: est });
  assert.equal(r.status, 400);                                            // vaga encerrada
  r = await api('POST', `/api/vagas/${novaVaga}/encerrar`, { token: emp });
  assert.equal(r.status, 400);                                            // já encerrada

  // UC05 acompanhar
  r = await api('GET', '/api/minhas-candidaturas', { token: est });
  assert.equal(r.dados[0].status, 'Em análise');

  // UC06 antes da aprovação: bloqueado
  r = await api('POST', `/api/candidaturas/${idCand}/documentos`, { token: est, corpo: { tipo: 'Currículo', arquivo: { nome: 'cv.pdf', conteudoBase64: PDF } } });
  assert.equal(r.status, 400);

  // UC09 avaliar candidatos
  r = await api('GET', `/api/vagas/${vagaRedes}/candidatos`, { token: emp });
  assert.equal(r.dados.length, 1);
  r = await api('POST', `/api/candidaturas/${idCand}/avaliacao`, { token: emp, corpo: { status: 'Aprovada' } });
  assert.equal(r.dados.status, 'Aprovada');

  // UC06 enviar documentos (e exceções)
  r = await api('POST', `/api/candidaturas/${idCand}/documentos`, { token: est, corpo: { tipo: 'Currículo', arquivo: { nome: 'cv.txt', conteudoBase64: PDF } } });
  assert.equal(r.status, 400);                                            // formato inválido
  r = await api('POST', `/api/candidaturas/${idCand}/documentos`, { token: est, corpo: { tipo: 'Currículo', arquivo: { nome: 'cv.pdf', conteudoBase64: PDF } } });
  assert.equal(r.status, 200); assert.equal(r.dados.status, 'Pendente');
  r = await api('POST', `/api/candidaturas/${idCand}/documentos`, { token: est, corpo: { tipo: 'Termo de Compromisso de Estágio', arquivo: { nome: 'termo.pdf', conteudoBase64: PDF } } });
  assert.equal(r.status, 200);

  // UC10 validar: rejeita, reenvio, aprova -> estágio criado
  r = await api('GET', '/api/documentos/pendentes', { token: coo });
  assert.equal(r.dados.length, 2);
  const [d1, d2] = r.dados;
  r = await api('POST', `/api/documentos/${d1.id}/validacao`, { token: coo, corpo: { decisao: 'rejeitar' } });
  assert.equal(r.status, 400);                                            // motivo obrigatório
  r = await api('POST', `/api/documentos/${d1.id}/validacao`, { token: coo, corpo: { decisao: 'rejeitar', motivo: 'Arquivo ilegível' } });
  assert.equal(r.dados.documento.status, 'Rejeitado');
  r = await api('GET', '/api/meus-documentos', { token: est });
  assert.ok(r.dados.some((d) => d.motivoRejeicao === 'Arquivo ilegível'));
  r = await api('POST', `/api/candidaturas/${idCand}/documentos`, { token: est, corpo: { tipo: d1.tipo, arquivo: { nome: 'novo.pdf', conteudoBase64: PDF } } });
  assert.equal(r.status, 200); assert.equal(r.dados.status, 'Pendente');   // reenvio
  r = await api('POST', `/api/documentos/${d2.id}/validacao`, { token: coo, corpo: { decisao: 'aprovar' } });
  assert.equal(r.dados.estagioCriado, false);                             // falta um documento
  r = await api('POST', `/api/documentos/${d1.id}/validacao`, { token: coo, corpo: { decisao: 'aprovar' } });
  assert.equal(r.dados.estagioCriado, true);                              // último aprovado: cria o estágio
  r = await api('GET', `/api/documentos/${d1.id}/arquivo`, { token: coo });
  assert.equal(r.status, 200);

  // UC11 status do estágio
  r = await api('GET', '/api/estagios', { token: coo });
  assert.equal(r.dados.length, 1); assert.equal(r.dados[0].status, 'Em andamento');
  const idEst = r.dados[0].id;
  r = await api('POST', `/api/estagios/${idEst}/status`, { token: coo, corpo: { status: 'Cancelado' } });
  assert.equal(r.status, 400);                                            // cancelamento exige motivo
  r = await api('POST', `/api/estagios/${idEst}/status`, { token: coo, corpo: { status: 'Concluído' } });
  assert.equal(r.dados.status, 'Concluído');

  // logout
  r = await api('POST', '/api/auth/logout', { token: est });
  r = await api('GET', '/api/minhas-candidaturas', { token: est });
  assert.equal(r.status, 401);
});
