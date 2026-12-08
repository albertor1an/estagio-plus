// «entity» Candidatura
const { banco } = require('../db');

class Candidatura {
  constructor(d = {}) {
    Object.assign(this, { id: d.id, estudanteId: d.estudanteId, vagaId: d.vagaId, data: d.data, status: d.status || 'Em análise' });
    // dados extras (vindos de joins) para exibição nas telas
    for (const k of ['vagaTitulo', 'empresaNome', 'estudanteNome', 'curso', 'matricula']) if (d[k] !== undefined) this[k] = d[k];
  }

  static daLinha(l) {
    return new Candidatura({ id: l.id, estudanteId: l.estudante_id, vagaId: l.vaga_id, data: l.data, status: l.status,
      vagaTitulo: l.vaga_titulo, empresaNome: l.empresa_nome, estudanteNome: l.estudante_nome, curso: l.curso, matricula: l.matricula });
  }

  salvar() {
    this.data = this.data || new Date().toISOString();
    const r = banco().prepare('INSERT INTO candidaturas (estudante_id,vaga_id,data,status) VALUES (?,?,?,?)')
      .run(this.estudanteId, this.vagaId, this.data, this.status);
    this.id = Number(r.lastInsertRowid);
    return this;
  }

  static existeCandidatura(idEstudante, idVaga) {
    return !!banco().prepare('SELECT 1 AS ok FROM candidaturas WHERE estudante_id = ? AND vaga_id = ?').get(idEstudante, idVaga);
  }

  static buscarPorEstudante(idEstudante) {
    return banco().prepare(`
      SELECT c.*, v.titulo AS vaga_titulo, u.razao_social AS empresa_nome
      FROM candidaturas c JOIN vagas v ON v.id = c.vaga_id JOIN usuarios u ON u.id = v.empresa_id
      WHERE c.estudante_id = ? ORDER BY c.id DESC`).all(idEstudante).map(Candidatura.daLinha);
  }

  static buscarPorVaga(idVaga) {
    return banco().prepare(`
      SELECT c.*, u.nome AS estudante_nome, u.curso AS curso, u.matricula AS matricula
      FROM candidaturas c JOIN usuarios u ON u.id = c.estudante_id
      WHERE c.vaga_id = ? ORDER BY c.id`).all(idVaga).map(Candidatura.daLinha);
  }

  static buscarPorId(idCandidatura) {
    const l = banco().prepare('SELECT * FROM candidaturas WHERE id = ?').get(idCandidatura);
    return l ? Candidatura.daLinha(l) : null;
  }

  estaAprovada() {
    return this.status === 'Aprovada';
  }

  atualizarStatus(status) {
    banco().prepare('UPDATE candidaturas SET status = ? WHERE id = ?').run(status, this.id);
    this.status = status;
  }
}

module.exports = { Candidatura };
