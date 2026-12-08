// «control» EstagioController — UC11 (atualizar status do estágio)
const { Estagio } = require('../entidades/Estagio');
const { ErroNegocio } = require('../util/erros');

class EstagioController {
  static listarEstagios() {
    return Estagio.buscarTodos();
  }

  // UC11 — Atualizar Status do Estágio (Concluído ou Cancelado; cancelamento exige motivo)
  static atualizarStatusEstagio(usuario, idEstagio, status, motivo) {
    if (!EstagioController.validarStatus(status, motivo)) {
      throw new ErroNegocio(status === 'Cancelado' ? 'Informe o motivo do cancelamento.' : 'Status inválido. Use Concluído ou Cancelado.');
    }
    const estagio = Estagio.buscarPorId(idEstagio);
    if (!estagio) throw new ErroNegocio('Estágio não encontrado.', 404);
    if (estagio.status !== 'Em andamento') throw new ErroNegocio('Este estágio já foi encerrado.');
    estagio.atualizarStatus(status, status === 'Cancelado' ? String(motivo).trim() : null, usuario.id);
    return estagio;
  }

  static validarStatus(status, motivo) {
    if (status === 'Concluído') return true;
    if (status === 'Cancelado') return !!(motivo && String(motivo).trim());
    return false;
  }
}

module.exports = { EstagioController };
