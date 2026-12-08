// «control» VagaController — UC03 (buscar), UC07 (publicar) e UC08 (encerrar)
const { Vaga } = require('../entidades/Vaga');
const { ErroNegocio } = require('../util/erros');
const { faltantes } = require('../util/validacao');

const MODALIDADES = ['Presencial', 'Híbrido', 'Remoto'];
const OBRIGATORIOS = ['titulo', 'descricao', 'area', 'cidade', 'modalidade', 'cargaHoraria'];

class VagaController {
  // UC07 — Publicar Vaga
  static publicarVaga(usuario, dados) {
    if (!VagaController.validarCampos(dados)) {
      throw new ErroNegocio(`Preencha os campos obrigatórios: ${faltantes(dados, OBRIGATORIOS).join(', ')}.`);
    }
    if (!MODALIDADES.includes(dados.modalidade)) throw new ErroNegocio(`Modalidade inválida. Use: ${MODALIDADES.join(', ')}.`);
    const carga = Number(dados.cargaHoraria);
    if (!Number.isInteger(carga) || carga <= 0) throw new ErroNegocio('A carga horária deve ser um número inteiro positivo.');
    return new Vaga({ empresaId: usuario.id, titulo: dados.titulo.trim(), descricao: dados.descricao.trim(), area: dados.area.trim(),
      cidade: dados.cidade.trim(), modalidade: dados.modalidade, cargaHoraria: carga, status: 'Aberta' }).salvar();
  }

  static validarCampos(dados) {
    return faltantes(dados, OBRIGATORIOS).length === 0;
  }

  // UC03 — Buscar Vagas (área, cidade, modalidade)
  static buscarVagas(filtros) {
    return Vaga.buscarPorFiltros(filtros || {});
  }

  static detalharVaga(idVaga) {
    const vaga = Vaga.buscarPorId(idVaga);
    if (!vaga) throw new ErroNegocio('Vaga não encontrada.', 404);
    return vaga;
  }

  // Lista da aba "Minhas Vagas"
  static listarMinhasVagas(usuario) {
    return Vaga.buscarPorEmpresa(usuario.id);
  }

  // UC08 — Encerrar Vaga
  static encerrarVaga(usuario, idVaga) {
    const vaga = VagaController.detalharVaga(idVaga);
    if (vaga.empresaId !== usuario.id) throw new ErroNegocio('Você só pode encerrar as suas próprias vagas.', 403);
    if (!vaga.estaAberta()) throw new ErroNegocio('Esta vaga já está encerrada.');
    vaga.encerrar();
    return vaga;
  }
}

module.exports = { VagaController };
