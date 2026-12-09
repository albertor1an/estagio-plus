// «boundary» TelaPainel — menu de abas por perfil e saída do sistema (RF03 e RF04).
// Métodos do diagrama: abrir(perfil), exibirAbas(abas), sair().
import { useState } from 'react';
import TelaBuscarVagas from './TelaBuscarVagas.jsx';
import TelaMinhasCandidaturas from './TelaMinhasCandidaturas.jsx';
import TelaMeusDocumentos from './TelaMeusDocumentos.jsx';
import TelaMinhasVagas from './TelaMinhasVagas.jsx';
import TelaDocumentosPendentes from './TelaDocumentosPendentes.jsx';
import TelaEstagios from './TelaEstagios.jsx';

// Cada perfil enxerga só as suas abas.
const ABAS = {
  Estudante: [
    ['Buscar Vagas', TelaBuscarVagas],
    ['Minhas Candidaturas', TelaMinhasCandidaturas],
    ['Meus Documentos', TelaMeusDocumentos],
  ],
  Empresa: [
    ['Minhas Vagas', TelaMinhasVagas],
  ],
  Coordenador: [
    ['Documentos Pendentes', TelaDocumentosPendentes],
    ['Estágios', TelaEstagios],
  ],
};

export default function TelaPainel({ perfil, nome, sair }) {
  const abas = ABAS[perfil] || [];
  const [ativa, setAtiva] = useState(abas[0]?.[0]);
  const Atual = abas.find(([titulo]) => titulo === ativa)?.[1];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div>
          <div className="marca-badge">
            <div className="marca-icone">E+</div>
            <span>Estágio+</span>
          </div>

          <nav className="sidebar-nav">
            {abas.map(([titulo]) => (
              <button
                key={titulo}
                type="button"
                className={`nav-item ${titulo === ativa ? 'ativo' : ''}`}
                onClick={() => setAtiva(titulo)}
              >
                {titulo}
              </button>
            ))}
          </nav>
        </div>

        <button type="button" className="nav-item nav-sair" onClick={sair}>
          Sair
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1>{ativa || 'Painel de Gestão'}</h1>
            <p>Bem-vindo(a), {nome}! Gerencie suas atividades de estágio.</p>
          </div>

          <div className="user-pill">
            <div className="user-avatar">
              {nome ? nome.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-info">
              <strong>{nome}</strong>
              <span>{perfil}</span>
            </div>
          </div>
        </header>

        <div className="conteudo-card">
          {Atual && <Atual key={ativa} />}
        </div>
      </main>
    </div>
  );
}