// Cliente da API. O token da sessão fica no navegador e vai em toda chamada (cabeçalho Authorization).
const BASE = '/api';

export function lerSessao() {
  try { return JSON.parse(localStorage.getItem('sessao')) || null; } catch { return null; }
}
export function salvarSessao(sessao) {
  if (sessao) localStorage.setItem('sessao', JSON.stringify(sessao));
  else localStorage.removeItem('sessao');
}

async function chamar(metodo, caminho, corpo) {
  const sessao = lerSessao();
  const resposta = await fetch(BASE + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(sessao ? { Authorization: `Bearer ${sessao.token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Erro inesperado. Tente novamente.');
  return dados;
}

export const api = {
  // Autenticação (AutenticacaoController)
  cadastrar: (perfil, dados) => chamar('POST', '/auth/cadastro', { perfil, dados }),
  login: (email, senha) => chamar('POST', '/auth/login', { email, senha }),
  logout: () => chamar('POST', '/auth/logout'),
  // Vagas (VagaController)
  buscarVagas: (filtros) => chamar('GET', '/vagas?' + new URLSearchParams(Object.entries(filtros).filter(([, v]) => v))),
  detalharVaga: (idVaga) => chamar('GET', `/vagas/${idVaga}`),
  listarMinhasVagas: () => chamar('GET', '/minhas-vagas'),
  publicarVaga: (dados) => chamar('POST', '/vagas', dados),
  encerrarVaga: (idVaga) => chamar('POST', `/vagas/${idVaga}/encerrar`),
  // Candidaturas (CandidaturaController)
  candidatar: (idVaga) => chamar('POST', `/vagas/${idVaga}/candidaturas`),
  acompanharCandidaturas: () => chamar('GET', '/minhas-candidaturas'),
  listarCandidatos: (idVaga) => chamar('GET', `/vagas/${idVaga}/candidatos`),
  avaliarCandidato: (idCandidatura, status) => chamar('POST', `/candidaturas/${idCandidatura}/avaliacao`, { status }),
  // Documentos (DocumentoController)
  listarMeusDocumentos: () => chamar('GET', '/meus-documentos'),
  enviarDocumento: (idCandidatura, tipo, arquivo) => chamar('POST', `/candidaturas/${idCandidatura}/documentos`, { tipo, arquivo }),
  listarPendentes: () => chamar('GET', '/documentos/pendentes'),
  validarDocumento: (idDocumento, decisao, motivo) => chamar('POST', `/documentos/${idDocumento}/validacao`, { decisao, motivo }),
  async abrirArquivo(idDocumento) {
    const sessao = lerSessao();
    const r = await fetch(`${BASE}/documentos/${idDocumento}/arquivo`, { headers: { Authorization: `Bearer ${sessao.token}` } });
    if (!r.ok) throw new Error('Não foi possível abrir o arquivo.');
    window.open(URL.createObjectURL(await r.blob()), '_blank');
  },
  // Estágios (EstagioController)
  listarEstagios: () => chamar('GET', '/estagios'),
  atualizarStatusEstagio: (idEstagio, status, motivo) => chamar('POST', `/estagios/${idEstagio}/status`, { status, motivo }),
};
