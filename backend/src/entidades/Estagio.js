// «entity» Estagio
const { banco } = require('../db');

const SELECT = `SELECT e.*, u.nome AS estudante_nome, v.titulo AS vaga_titulo, emp.razao_social AS empresa_nome
  FROM estagios e JOIN candidaturas c ON c.id = e.candidatura_id JOIN usuarios u ON u.id = c.estudante_id
  JOIN vagas v ON v.id = c.vaga_id JOIN usuarios emp ON emp.id = v.empresa_id`;

class Estagio {
  constructor(d = {}) {
    Object.assign(this, { id: d.id, candidaturaId: d.candidaturaId, dataInicio: d.dataInicio, dataFim: d.dataFim,
      status: d.status, motivoCancelamento: d.motivoCancelamento, estudanteNome: d.estudanteNome, vagaTitulo: d.vagaTitulo, empresaNome: d.empresaNome });
  }

  static daLinha(l) {
    return new Estagio({ id: l.id, candidaturaId: l.candidatura_id, dataInicio: l.data_inicio, dataFim: l.data_fim, status: l.status,
      motivoCancelamento: l.motivo_cancelamento, estudanteNome: l.estudante_nome, vagaTitulo: l.vaga_titulo, empresaNome: l.empresa_nome });
  }

  // Criado automaticamente quando todos os documentos da candidatura são aprovados (UC10).
  static criar(idCandidatura) {
    const existente = banco().prepare('SELECT id FROM estagios WHERE candidatura_id = ?').get(idCandidatura);
    if (existente) return Estagio.buscarPorId(existente.id);
    const r = banco().prepare("INSERT INTO estagios (candidatura_id,data_inicio,status) VALUES (?,?,'Em andamento')")
      .run(idCandidatura, new Date().toISOString());
    return Estagio.buscarPorId(Number(r.lastInsertRowid));
  }

  static buscarTodos() {
    return banco().prepare(`${SELECT} ORDER BY e.id DESC`).all().map(Estagio.daLinha);
  }

  atualizarStatus(status, motivo, idCoordenador = null) {
    const fim = status === 'Em andamento' ? null : new Date().toISOString();
    const m = status === 'Cancelado' ? motivo : null;
    banco().prepare('UPDATE estagios SET status = ?, motivo_cancelamento = ?, data_fim = ?, coordenador_id = ? WHERE id = ?')
      .run(status, m, fim, idCoordenador, this.id);
    this.status = status; this.motivoCancelamento = m; this.dataFim = fim;
  }

  // apoio às telas (não aparece no diagrama de classes)
  static buscarPorId(idEstagio) {
    const l = banco().prepare(`${SELECT} WHERE e.id = ?`).get(idEstagio);
    return l ? Estagio.daLinha(l) : null;
  }
}

module.exports = { Estagio };
