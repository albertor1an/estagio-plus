// «entity» Vaga
const { banco } = require('../db');

const SELECT = `SELECT v.*, u.razao_social AS empresa_nome FROM vagas v JOIN usuarios u ON u.id = v.empresa_id`;

class Vaga {
  constructor(d = {}) {
    this.id = d.id;
    this.empresaId = d.empresaId;
    this.empresaNome = d.empresaNome;
    this.titulo = d.titulo;
    this.descricao = d.descricao;
    this.area = d.area;
    this.cidade = d.cidade;
    this.modalidade = d.modalidade;
    this.cargaHoraria = d.cargaHoraria;
    this.status = d.status || 'Aberta';
  }

  static daLinha(l) {
    return new Vaga({ id: l.id, empresaId: l.empresa_id, empresaNome: l.empresa_nome, titulo: l.titulo, descricao: l.descricao,
      area: l.area, cidade: l.cidade, modalidade: l.modalidade, cargaHoraria: l.carga_horaria, status: l.status });
  }

  salvar() {
    const r = banco()
      .prepare('INSERT INTO vagas (empresa_id,titulo,descricao,area,cidade,modalidade,carga_horaria,status) VALUES (?,?,?,?,?,?,?,?)')
      .run(this.empresaId, this.titulo, this.descricao, this.area, this.cidade, this.modalidade, this.cargaHoraria, this.status);
    this.id = Number(r.lastInsertRowid);
    return this;
  }

  // Filtros do UC03: área, cidade e modalidade. Só devolve vagas abertas.
  static buscarPorFiltros(filtros = {}) {
    const cond = ["v.status = 'Aberta'"];
    const args = [];
    if (filtros.area && filtros.area.trim()) { cond.push('lower(v.area) LIKE lower(?)'); args.push(`%${filtros.area.trim()}%`); }
    if (filtros.cidade && filtros.cidade.trim()) { cond.push('lower(v.cidade) LIKE lower(?)'); args.push(`%${filtros.cidade.trim()}%`); }
    if (filtros.modalidade && filtros.modalidade.trim()) { cond.push('v.modalidade = ?'); args.push(filtros.modalidade.trim()); }
    return banco().prepare(`${SELECT} WHERE ${cond.join(' AND ')} ORDER BY v.id DESC`).all(...args).map(Vaga.daLinha);
  }

  static buscarPorEmpresa(idEmpresa) {
    return banco().prepare(`${SELECT} WHERE v.empresa_id = ? ORDER BY v.id DESC`).all(idEmpresa).map(Vaga.daLinha);
  }

  static buscarPorId(idVaga) {
    const l = banco().prepare(`${SELECT} WHERE v.id = ?`).get(idVaga);
    return l ? Vaga.daLinha(l) : null;
  }

  estaAberta() {
    return this.status === 'Aberta';
  }

  encerrar() {
    banco().prepare("UPDATE vagas SET status = 'Encerrada' WHERE id = ?").run(this.id);
    this.status = 'Encerrada';
  }
}

module.exports = { Vaga };
