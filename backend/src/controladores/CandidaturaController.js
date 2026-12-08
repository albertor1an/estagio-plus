// «control» CandidaturaController — UC04 (candidatar), UC05 (acompanhar) e UC09 (avaliar candidatos)
const { Candidatura } = require('../entidades/Candidatura');
const { Vaga } = require('../entidades/Vaga');
const { ErroNegocio } = require('../util/erros');

class CandidaturaController {
  // UC04 — Candidatar-se a Vaga
  static candidatar(usuario, idVaga) {
    const vaga = Vaga.buscarPorId(idVaga);
    if (!vaga) throw new ErroNegocio('Vaga não encontrada.', 404);
    if (!vaga.estaAberta()) throw new ErroNegocio('Esta vaga não está mais disponível: foi encerrada.');
    if (Candidatura.existeCandidatura(usuario.id, idVaga)) throw new ErroNegocio('Você já se candidatou a esta vaga.', 409);
    return new Candidatura({ estudanteId: usuario.id, vagaId: idVaga, status: 'Em análise' }).salvar();
  }

  // UC05 — Acompanhar Candidaturas
  static acompanharCandidaturas(usuario) {
    return Candidatura.buscarPorEstudante(usuario.id);
  }

  // UC09 — Avaliar Candidatos (sub-aba "Candidatos" de uma vaga)
  static listarCandidatos(usuario, idVaga) {
    const vaga = Vaga.buscarPorId(idVaga);
    if (!vaga) throw new ErroNegocio('Vaga não encontrada.', 404);
    if (vaga.empresaId !== usuario.id) throw new ErroNegocio('Você só pode ver candidatos das suas próprias vagas.', 403);
    return Candidatura.buscarPorVaga(idVaga);
  }

  static avaliarCandidato(usuario, idCandidatura, status) {
    if (status !== 'Aprovada' && status !== 'Reprovada') throw new ErroNegocio('Decisão inválida. Use Aprovada ou Reprovada.');
    const candidatura = Candidatura.buscarPorId(idCandidatura);
    if (!candidatura) throw new ErroNegocio('Candidatura não encontrada.', 404);
    const vaga = Vaga.buscarPorId(candidatura.vagaId);
    if (vaga.empresaId !== usuario.id) throw new ErroNegocio('Você só pode avaliar candidatos das suas próprias vagas.', 403);
    candidatura.atualizarStatus(status);
    return candidatura;
  }
}

module.exports = { CandidaturaController };
