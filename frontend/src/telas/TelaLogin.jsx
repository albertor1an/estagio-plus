// «boundary» TelaLogin — UC02. Métodos do diagrama: abrir, exibirFormulario, enviarCredenciais, exibirMensagem, redirecionarPainel.
import { useState } from 'react';
import { api } from '../api.js';

export default function TelaLogin({ aoEntrar, irParaCadastro }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  function exibirMensagem(msg) { setMensagem(msg); }

  async function enviarCredenciais(e) {
    e.preventDefault();
    exibirMensagem('');
    setCarregando(true);
    try {
      const sessao = await api.login(email, senha);
      redirecionarPainel(sessao);
    } catch (erro) {
      exibirMensagem(erro.message);
    } finally {
      setCarregando(false);
    }
  }

  function redirecionarPainel(sessao) { aoEntrar(sessao); }

  return (
    <div className="login-wrapper">
      <div className="login-hero">
        <h1>
          Sistema de
          <span>Gerenciamento de Estágio</span>
        </h1>
        <p>
          Plataforma web do IFCE que conecta estudantes, empresas e coordenação
          para simplificar a gestão de vagas, documentos e estágios acadêmicos.
        </p>

        <div className="hero-pilares">
          <div className="pilar-item">
            <div className="pilar-icone">🎓</div>
            <h3>Estudante</h3>
            <p>Encontre vagas, candidate-se e acompanhe seus documentos.</p>
          </div>
          <div className="pilar-item">
            <div className="pilar-icone">🏢</div>
            <h3>Empresa</h3>
            <p>Publique vagas, receba candidatos e selecione talentos.</p>
          </div>
          <div className="pilar-item">
            <div className="pilar-icone">🏛️</div>
            <h3>Instituição</h3>
            <p>Valide documentos e acompanhe estágios em andamento.</p>
          </div>
        </div>
      </div>

      <div className="login-card">
        <div className="marca-badge">
          <div className="marca-icone">E+</div>
          <span>Estágio+ • IFCE</span>
        </div>

        <h2>Bem-vindo de volta!</h2>
        <p className="login-sub">Faça login para acessar seu painel.</p>

        <form onSubmit={enviarCredenciais}>
          <label>E-mail</label>
          <input
            type="email"
            placeholder="seuemail@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Senha</label>
          <input
            type="password"
            placeholder="••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          {mensagem && <p className="erro">{mensagem}</p>}

          <button type="submit" className="btn-full" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <button type="button" className="btn-link" onClick={irParaCadastro}>
          Criar conta (Estudante ou Empresa)
        </button>

        <details className="dica">
          <summary>Contas de teste (senha 123456)</summary>
          <ul style={{ marginTop: 6, paddingLeft: 18 }}>
            <li>Estudante: estudante@exemplo.com</li>
            <li>Empresa: empresa@exemplo.com</li>
            <li>Coordenador: coordenador@ifce.edu.br</li>
          </ul>
        </details>
      </div>
    </div>
  );
}