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
  Estudante: [['Buscar Vagas', TelaBuscarVagas], ['Minhas Candidaturas', TelaMinhasCandidaturas], ['Meus Documentos', TelaMeusDocumentos]],
  Empresa: [['Minhas Vagas', TelaMinhasVagas]],
  Coordenador: [['Documentos Pendentes', TelaDocumentosPendentes], ['Estágios', TelaEstagios]],
};

export default function TelaPainel({ perfil, nome, sair }) {
  const abas = ABAS[perfil] || [];
  const [ativa, setAtiva] = useState(abas[0]?.[0]);
  const Atual = abas.find(([titulo]) => titulo === ativa)?.[1];

  return (
    <div>
      <header className="topo">
        <strong>Gestão de Estágio Acadêmico</strong>
        <span>{nome} ({perfil})</span>
        <button onClick={sair}>Sair</button>
      </header>
      <nav className="abas">
        {abas.map(([titulo]) => (
          <button key={titulo} className={titulo === ativa ? 'ativa' : ''} onClick={() => setAtiva(titulo)}>{titulo}</button>
        ))}
      </nav>
      <main className="conteudo">{Atual && <Atual key={ativa} />}</main>
    </div>
  );
}
