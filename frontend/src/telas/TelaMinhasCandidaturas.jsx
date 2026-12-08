// «boundary» TelaMinhasCandidaturas — aba "Minhas Candidaturas" (UC05).
// Métodos do diagrama: abrir, exibirCandidaturas, selecionarCandidatura, exibirDetalhes, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TelaMinhasCandidaturas() {
  const [candidaturas, setCandidaturas] = useState(null);
  const [aberta, setAberta] = useState(null);
  const [mensagem, setMensagem] = useState('');

  function exibirMensagem(msg) { setMensagem(msg); }
  function selecionarCandidatura(idCandidatura) { setAberta(aberta === idCandidatura ? null : idCandidatura); } // exibirDetalhes

  useEffect(() => { // abrir()
    api.acompanharCandidaturas().then((lista) => {
      setCandidaturas(lista);
      if (lista.length === 0) exibirMensagem('Você ainda não tem candidaturas.');
    }).catch((e) => exibirMensagem(e.message));
  }, []);

  return (
    <section>
      <h2>Minhas candidaturas</h2>
      {mensagem && <p className="erro">{mensagem}</p>}
      <ul className="lista">
        {(candidaturas || []).map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.vagaTitulo}</strong> <span className={`selo ${c.status.replace(' ', '-')}`}>{c.status}</span><br />
              <small>{c.empresaNome} · enviada em {new Date(c.data).toLocaleDateString('pt-BR')}</small>
              {aberta === c.id && (
                <p>{c.status === 'Aprovada' ? 'Parabéns! Envie seus documentos na aba "Meus Documentos".'
                  : c.status === 'Reprovada' ? 'A empresa não seguiu com a sua candidatura.' : 'Aguardando a decisão da empresa.'}</p>
              )}
            </div>
            <button className="secundario" onClick={() => selecionarCandidatura(c.id)}>{aberta === c.id ? 'Ocultar' : 'Detalhes'}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
