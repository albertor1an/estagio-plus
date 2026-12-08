// «entity» Documento (Currículo e Termo de Compromisso de Estágio, em PDF)
const fs = require('node:fs');
const path = require('node:path');
const { banco } = require('../db');

const TIPOS_DOCUMENTO = ['Currículo', 'Termo de Compromisso de Estágio'];
const PASTA = () => process.env.UPLOADS_DIR || path.join(__dirname, '..', '..', 'uploads');

const SELECT = `SELECT d.*, u.id AS estudante_id, u.nome AS estudante_nome, v.titulo AS vaga_titulo
  FROM documentos d JOIN candidaturas c ON c.id = d.candidatura_id
  JOIN usuarios u ON u.id = c.estudante_id JOIN vagas v ON v.id = c.vaga_id`;

class Documento {
  constructor(d = {}) {
    Object.assign(this, { id: d.id, candidaturaId: d.candidaturaId, tipo: d.tipo, arquivo: d.arquivo, status: d.status,
      motivoRejeicao: d.motivoRejeicao, dataEnvio: d.dataEnvio });
    for (const k of ['estudanteId', 'estudanteNome', 'vagaTitulo']) if (d[k] !== undefined) this[k] = d[k];
  }

  static daLinha(l) {
    return new Documento({ id: l.id, candidaturaId: l.candidatura_id, tipo: l.tipo, arquivo: l.arquivo, status: l.status,
      motivoRejeicao: l.motivo_rejeicao, dataEnvio: l.data_envio, estudanteId: l.estudante_id, estudanteNome: l.estudante_nome, vagaTitulo: l.vaga_titulo });
  }

  static gravarArquivo(nomeBase, arquivo) {
    fs.mkdirSync(PASTA(), { recursive: true });
    const nome = `${Date.now()}-${nomeBase}.pdf`;
    fs.writeFileSync(path.join(PASTA(), nome), arquivo.conteudo);
    return nome;
  }

  // arquivo = { nome, conteudo: Buffer }
  static enviar(idCandidatura, tipo, arquivo) {
    const guardado = Documento.gravarArquivo(`c${idCandidatura}-${tipo === 'Currículo' ? 'curriculo' : 'termo'}`, arquivo);
    const r = banco().prepare("INSERT INTO documentos (candidatura_id,tipo,arquivo,status,data_envio) VALUES (?,?,?,'Pendente',?)")
      .run(idCandidatura, tipo, guardado, new Date().toISOString());
    return Documento.buscarPorId(Number(r.lastInsertRowid));
  }

  // Reenvio de um documento rejeitado: troca o arquivo e volta para Pendente.
  reenviar(arquivo) {
    const guardado = Documento.gravarArquivo(`c${this.candidaturaId}-reenvio`, arquivo);
    banco().prepare("UPDATE documentos SET arquivo = ?, status = 'Pendente', motivo_rejeicao = NULL, data_envio = ?, validado_por = NULL WHERE id = ?")
      .run(guardado, new Date().toISOString(), this.id);
    this.arquivo = guardado; this.status = 'Pendente'; this.motivoRejeicao = null;
  }

  static buscarRejeitado(idCandidatura, tipo) {
    const l = banco().prepare(`${SELECT} WHERE d.candidatura_id = ? AND d.tipo = ? AND d.status = 'Rejeitado'`).get(idCandidatura, tipo);
    return l ? Documento.daLinha(l) : null;
  }

  static buscarPendentes() {
    return banco().prepare(`${SELECT} WHERE d.status = 'Pendente' ORDER BY d.id`).all().map(Documento.daLinha);
  }

  // O estágio só nasce quando os dois documentos exigidos estão aprovados.
  static todosAprovados(idCandidatura) {
    const aprovados = banco().prepare("SELECT tipo FROM documentos WHERE candidatura_id = ? AND status = 'Aprovado'").all(idCandidatura).map((l) => l.tipo);
    return TIPOS_DOCUMENTO.every((t) => aprovados.includes(t));
  }

  atualizarStatus(status, motivo, idCoordenador = null) {
    const m = status === 'Rejeitado' ? motivo : null;
    banco().prepare('UPDATE documentos SET status = ?, motivo_rejeicao = ?, validado_por = ? WHERE id = ?').run(status, m, idCoordenador, this.id);
    this.status = status; this.motivoRejeicao = m;
  }

  // ----- apoio às telas (não aparecem no diagrama de classes) -----
  static buscarPorId(idDocumento) {
    const l = banco().prepare(`${SELECT} WHERE d.id = ?`).get(idDocumento);
    return l ? Documento.daLinha(l) : null;
  }
  static buscarPorCandidaturaETipo(idCandidatura, tipo) {
    const l = banco().prepare(`${SELECT} WHERE d.candidatura_id = ? AND d.tipo = ?`).get(idCandidatura, tipo);
    return l ? Documento.daLinha(l) : null;
  }
  static buscarPorEstudante(idEstudante) {
    return banco().prepare(`${SELECT} WHERE u.id = ? ORDER BY d.id DESC`).all(idEstudante).map(Documento.daLinha);
  }
  caminhoDoArquivo() {
    return path.join(PASTA(), this.arquivo);
  }
}

module.exports = { Documento, TIPOS_DOCUMENTO };
