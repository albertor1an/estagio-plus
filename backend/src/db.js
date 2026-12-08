// Conexão com o banco SQLite, criação das tabelas e dados de exemplo.
// Usa o SQLite embutido do Node (node:sqlite, Node >= 22.13). Se não existir, tenta o pacote better-sqlite3.
const fs = require('node:fs');
const path = require('node:path');
const { gerarHash } = require('./util/senha');

let instancia = null;

function abrir(caminho) {
  try {
    const { DatabaseSync } = require('node:sqlite');
    return new DatabaseSync(caminho);
  } catch (e1) {
    try {
      const Banco = require('better-sqlite3');
      return new Banco(caminho);
    } catch (e2) {
      throw new Error('Não foi possível abrir o SQLite. Use Node 22.13 ou superior, ou rode "npm install" na pasta backend.');
    }
  }
}

function criarTabelas(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha_hash TEXT NOT NULL,
      perfil TEXT NOT NULL CHECK (perfil IN ('Estudante','Empresa','Coordenador')),
      matricula TEXT, curso TEXT, cnpj TEXT, razao_social TEXT
    );
    CREATE TABLE IF NOT EXISTS vagas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      empresa_id INTEGER NOT NULL REFERENCES usuarios(id),
      titulo TEXT NOT NULL, descricao TEXT NOT NULL, area TEXT NOT NULL, cidade TEXT NOT NULL,
      modalidade TEXT NOT NULL CHECK (modalidade IN ('Presencial','Híbrido','Remoto')),
      carga_horaria INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Aberta' CHECK (status IN ('Aberta','Encerrada'))
    );
    CREATE TABLE IF NOT EXISTS candidaturas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      estudante_id INTEGER NOT NULL REFERENCES usuarios(id),
      vaga_id INTEGER NOT NULL REFERENCES vagas(id),
      data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Em análise' CHECK (status IN ('Em análise','Aprovada','Reprovada')),
      UNIQUE (estudante_id, vaga_id)
    );
    CREATE TABLE IF NOT EXISTS documentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      candidatura_id INTEGER NOT NULL REFERENCES candidaturas(id),
      tipo TEXT NOT NULL CHECK (tipo IN ('Currículo','Termo de Compromisso de Estágio')),
      arquivo TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente','Aprovado','Rejeitado')),
      motivo_rejeicao TEXT,
      data_envio TEXT NOT NULL,
      validado_por INTEGER REFERENCES usuarios(id),
      UNIQUE (candidatura_id, tipo)
    );
    CREATE TABLE IF NOT EXISTS estagios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      candidatura_id INTEGER NOT NULL UNIQUE REFERENCES candidaturas(id),
      coordenador_id INTEGER REFERENCES usuarios(id),
      data_inicio TEXT NOT NULL, data_fim TEXT,
      status TEXT NOT NULL DEFAULT 'Em andamento' CHECK (status IN ('Em andamento','Concluído','Cancelado')),
      motivo_cancelamento TEXT
    );
  `);
}

function semear(db) {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM usuarios').get();
  if (n > 0) return;
  const hash = gerarHash('123456');
  const inserir = db.prepare('INSERT INTO usuarios (nome,email,senha_hash,perfil,matricula,curso,cnpj,razao_social) VALUES (?,?,?,?,?,?,?,?)');
  inserir.run('Coordenação de Estágios', 'coordenador@ifce.edu.br', hash, 'Coordenador', null, 'Telemática', null, null);
  const emp = inserir.run('Tech Fortaleza', 'empresa@exemplo.com', hash, 'Empresa', null, null, '12.345.678/0001-90', 'Tech Fortaleza Ltda');
  inserir.run('Ana Souza', 'estudante@exemplo.com', hash, 'Estudante', '20261234', 'Telemática', null, null);
  const vaga = db.prepare('INSERT INTO vagas (empresa_id,titulo,descricao,area,cidade,modalidade,carga_horaria) VALUES (?,?,?,?,?,?,?)');
  vaga.run(emp.lastInsertRowid, 'Estágio em Redes de Computadores', 'Apoio à infraestrutura de redes e monitoramento.', 'Redes', 'Fortaleza', 'Presencial', 30);
  vaga.run(emp.lastInsertRowid, 'Estágio em Desenvolvimento Web', 'Desenvolvimento de telas e APIs em Node e React.', 'Desenvolvimento', 'Fortaleza', 'Híbrido', 25);
}

function banco() {
  if (instancia) return instancia;
  const caminho = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'estagio.db');
  if (caminho !== ':memory:') fs.mkdirSync(path.dirname(caminho), { recursive: true });
  instancia = abrir(caminho);
  criarTabelas(instancia);
  semear(instancia);
  return instancia;
}

module.exports = { banco };
