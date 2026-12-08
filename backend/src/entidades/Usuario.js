// «entity» Usuario (abstrata) e suas especializações Estudante, Empresa e Coordenador.
const { banco } = require('../db');
const { conferir } = require('../util/senha');

class Usuario {
  constructor(d = {}) {
    if (new.target === Usuario) throw new Error('Usuario é abstrata: use Estudante, Empresa ou Coordenador.');
    this.id = d.id;
    this.nome = d.nome;
    this.email = d.email;
    this.senhaHash = d.senhaHash;
    this.perfil = d.perfil;
  }

  static existePorEmail(email) {
    return !!banco().prepare('SELECT 1 AS ok FROM usuarios WHERE lower(email) = lower(?)').get(email);
  }

  static buscarPorEmail(email) {
    const l = banco().prepare('SELECT * FROM usuarios WHERE lower(email) = lower(?)').get(email);
    return l ? Usuario.daLinha(l) : null;
  }

  // Cria a especialização correta a partir de uma linha do banco (ou dos dados do token).
  static daLinha(l) {
    const base = { id: l.id, nome: l.nome, email: l.email, senhaHash: l.senha_hash, perfil: l.perfil };
    if (l.perfil === 'Estudante') return new Estudante({ ...base, matricula: l.matricula, curso: l.curso });
    if (l.perfil === 'Empresa') return new Empresa({ ...base, cnpj: l.cnpj, razaoSocial: l.razao_social });
    return new Coordenador({ ...base, curso: l.curso });
  }

  verificarSenha(senha) {
    return conferir(senha, this.senhaHash);
  }

  salvar() {
    const e = this.camposExtras();
    const r = banco()
      .prepare('INSERT INTO usuarios (nome,email,senha_hash,perfil,matricula,curso,cnpj,razao_social) VALUES (?,?,?,?,?,?,?,?)')
      .run(this.nome, this.email, this.senhaHash, this.perfil, e.matricula, e.curso, e.cnpj, e.razao_social);
    this.id = Number(r.lastInsertRowid);
    return this;
  }

  camposExtras() {
    return { matricula: null, curso: null, cnpj: null, razao_social: null };
  }

  toJSON() {
    const { senhaHash, ...resto } = this;
    return resto;
  }
}

class Estudante extends Usuario {
  constructor(d = {}) { super({ ...d, perfil: 'Estudante' }); this.matricula = d.matricula; this.curso = d.curso; }
  camposExtras() { return { matricula: this.matricula, curso: this.curso, cnpj: null, razao_social: null }; }
}

class Empresa extends Usuario {
  constructor(d = {}) { super({ ...d, perfil: 'Empresa' }); this.cnpj = d.cnpj; this.razaoSocial = d.razaoSocial; }
  camposExtras() { return { matricula: null, curso: null, cnpj: this.cnpj, razao_social: this.razaoSocial }; }
}

class Coordenador extends Usuario {
  constructor(d = {}) { super({ ...d, perfil: 'Coordenador' }); this.curso = d.curso; }
  camposExtras() { return { matricula: null, curso: this.curso, cnpj: null, razao_social: null }; }
}

module.exports = { Usuario, Estudante, Empresa, Coordenador };
