import { useState } from 'react';
import { lerSessao, salvarSessao, api } from './api.js';
import TelaLogin from './telas/TelaLogin.jsx';
import TelaCadastro from './telas/TelaCadastro.jsx';
import TelaPainel from './telas/TelaPainel.jsx';

export default function App() {
  const [sessao, setSessao] = useState(lerSessao());
  const [modo, setModo] = useState('login');

  function entrar(nova) { salvarSessao(nova); setSessao(nova); }
  async function sair() {
    try { await api.logout(); } catch { /* sessão já inválida */ }
    salvarSessao(null); setSessao(null); setModo('login');
  }

  if (!sessao) {
    return modo === 'login'
      ? <TelaLogin aoEntrar={entrar} irParaCadastro={() => setModo('cadastro')} />
      : <TelaCadastro irParaLogin={() => setModo('login')} />;
  }
  return <TelaPainel perfil={sessao.perfil} nome={sessao.nome} sair={sair} />;
}
