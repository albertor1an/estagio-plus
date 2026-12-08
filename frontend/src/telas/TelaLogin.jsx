// «boundary» TelaLogin — UC02. Métodos do diagrama: abrir, exibirFormulario, enviarCredenciais, exibirMensagem, redirecionarPainel.
import { useState } from 'react';
import { api } from '../api.js';

export default function TelaLogin({ aoEntrar, irParaCadastro }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');

  function exibirMensagem(msg) { setMensagem(msg); }

  async function enviarCredenciais(e) {
    e.preventDefault();
    exibirMensagem('');
    try {
      const sessao = await api.login(email, senha);
      redirecionarPainel(sessao);
    } catch (erro) {
      exibirMensagem(erro.message);
    }
  }

  function redirecionarPainel(sessao) { aoEntrar(sessao); }

  return (
    <main className="cartao centro">
      <h1>Gestão de Estágio Acadêmico</h1>
      <form onSubmit={enviarCredenciais}>
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
        {mensagem && <p className="erro">{mensagem}</p>}
        <button type="submit">Entrar</button>
      </form>
      <p><button className="link" onClick={irParaCadastro}>Criar conta (Estudante ou Empresa)</button></p>
      <details className="dica">
        <summary>Contas de teste (senha 123456)</summary>
        <ul>
          <li>Estudante: estudante@exemplo.com</li>
          <li>Empresa: empresa@exemplo.com</li>
          <li>Coordenador: coordenador@ifce.edu.br</li>
        </ul>
      </details>
    </main>
  );
}
