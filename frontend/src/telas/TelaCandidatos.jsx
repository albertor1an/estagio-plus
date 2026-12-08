// «boundary» TelaCandidatos — sub-aba "Candidatos" dentro de uma vaga (UC09).
// Métodos do diagrama: abrir(idVaga), exibirCandidatos, avaliar, exibirCandidatura, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TelaCandidatos({ vaga, voltar }) {
  const [candidatos, setCandidatos] = useState(null);
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }

  async function abrir(idVaga) {
    try {
      const lista = await api.listarCandidatos(idVaga);
      setCandidatos(lista);   // exibirCandidatos
      if (lista.length === 0) exibirMensagem('Esta vaga ainda não recebeu candidaturas.');
    } catch (e) { exibirMensagem(e.message); }
  }
  useEffect(() => { abrir(vaga.id); }, []);

  async function avaliar(idCandidatura, status) {
    try {
      await api.avaliarCandidato(idCandidatura, status);   // exibirCandidatura
      exibirMensagem(`Candidatura marcada como ${status.toLowerCase()}.`, true);
      await abrir(vaga.id);
    } catch (e) { exibirMensagem(e.message); }
  }

  return (
    <section>
      <button className="secundario" onClick={voltar}>← Minhas vagas</button>
      <h2>Candidatos: {vaga.titulo}</h2>
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      <ul className="lista">
        {(candidatos || []).map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.estudanteNome}</strong> <span className={`selo ${c.status.replace(' ', '-')}`}>{c.status}</span><br />
              <small>{c.curso} · matrícula {c.matricula}</small>
            </div>
            {c.status === 'Em análise' && (
              <div>
                <button onClick={() => avaliar(c.id, 'Aprovada')}>Aprovar</button>{' '}
                <button className="secundario" onClick={() => avaliar(c.id, 'Reprovada')}>Reprovar</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
