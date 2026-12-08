// Tabela de rotas da API. Cada rota liga um endereço a um método de um controlador.
// perfis: lista de perfis autorizados (null = rota pública). O token da sessão vira o objeto "usuario".
const { AutenticacaoController } = require('./controladores/AutenticacaoController');
const { VagaController } = require('./controladores/VagaController');
const { CandidaturaController } = require('./controladores/CandidaturaController');
const { DocumentoController } = require('./controladores/DocumentoController');
const { EstagioController } = require('./controladores/EstagioController');
const { ErroNegocio } = require('./util/erros');

const EST = ['Estudante'], EMP = ['Empresa'], COO = ['Coordenador'];
const id = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n)) throw new ErroNegocio('Identificador inválido.');
  return n;
};

module.exports = [
  // ---- Autenticação (UC01, UC02) ----
  { metodo: 'POST', caminho: '/api/auth/cadastro', perfis: null,
    tratar: ({ corpo }) => AutenticacaoController.cadastrar(corpo.perfil, corpo.dados || {}) },
  { metodo: 'POST', caminho: '/api/auth/login', perfis: null,
    tratar: ({ corpo }) => AutenticacaoController.login(corpo.email, corpo.senha) },
  { metodo: 'POST', caminho: '/api/auth/logout', perfis: null,
    tratar: ({ token }) => { AutenticacaoController.logout(token); return { ok: true }; } },

  // ---- Vagas (UC03, UC07, UC08) ----
  { metodo: 'GET', caminho: '/api/vagas', perfis: EST, tratar: ({ query }) => VagaController.buscarVagas(query) },
  { metodo: 'GET', caminho: '/api/vagas/:id', perfis: ['Estudante', 'Empresa'], tratar: ({ params }) => VagaController.detalharVaga(id(params.id)) },
  { metodo: 'GET', caminho: '/api/minhas-vagas', perfis: EMP, tratar: ({ usuario }) => VagaController.listarMinhasVagas(usuario) },
  { metodo: 'POST', caminho: '/api/vagas', perfis: EMP, tratar: ({ usuario, corpo }) => VagaController.publicarVaga(usuario, corpo) },
  { metodo: 'POST', caminho: '/api/vagas/:id/encerrar', perfis: EMP, tratar: ({ usuario, params }) => VagaController.encerrarVaga(usuario, id(params.id)) },

  // ---- Candidaturas (UC04, UC05, UC09) ----
  { metodo: 'POST', caminho: '/api/vagas/:id/candidaturas', perfis: EST, tratar: ({ usuario, params }) => CandidaturaController.candidatar(usuario, id(params.id)) },
  { metodo: 'GET', caminho: '/api/minhas-candidaturas', perfis: EST, tratar: ({ usuario }) => CandidaturaController.acompanharCandidaturas(usuario) },
  { metodo: 'GET', caminho: '/api/vagas/:id/candidatos', perfis: EMP, tratar: ({ usuario, params }) => CandidaturaController.listarCandidatos(usuario, id(params.id)) },
  { metodo: 'POST', caminho: '/api/candidaturas/:id/avaliacao', perfis: EMP,
    tratar: ({ usuario, params, corpo }) => CandidaturaController.avaliarCandidato(usuario, id(params.id), corpo.status) },

  // ---- Documentos (UC06, UC10) ----
  { metodo: 'GET', caminho: '/api/meus-documentos', perfis: EST, tratar: ({ usuario }) => DocumentoController.listarMeusDocumentos(usuario) },
  { metodo: 'POST', caminho: '/api/candidaturas/:id/documentos', perfis: EST,
    tratar: ({ usuario, params, corpo }) => {
      const a = corpo.arquivo || {};
      const arquivo = { nome: a.nome, conteudo: Buffer.from(String(a.conteudoBase64 || ''), 'base64') };
      return DocumentoController.enviarDocumento(usuario, id(params.id), corpo.tipo, arquivo);
    } },
  { metodo: 'GET', caminho: '/api/documentos/pendentes', perfis: COO, tratar: () => DocumentoController.listarPendentes() },
  { metodo: 'POST', caminho: '/api/documentos/:id/validacao', perfis: COO,
    tratar: ({ usuario, params, corpo }) => DocumentoController.validarDocumento(usuario, id(params.id), corpo.decisao, corpo.motivo) },
  { metodo: 'GET', caminho: '/api/documentos/:id/arquivo', perfis: ['Estudante', 'Coordenador'],
    tratar: ({ usuario, params }) => ({ enviarArquivo: DocumentoController.abrirArquivo(usuario, id(params.id)) }) },

  // ---- Estágios (UC11) ----
  { metodo: 'GET', caminho: '/api/estagios', perfis: COO, tratar: () => EstagioController.listarEstagios() },
  { metodo: 'POST', caminho: '/api/estagios/:id/status', perfis: COO,
    tratar: ({ usuario, params, corpo }) => EstagioController.atualizarStatusEstagio(usuario, id(params.id), corpo.status, corpo.motivo) },
];
