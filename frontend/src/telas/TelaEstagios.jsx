// «boundary» TelaEstagios — aba "Estágios" (UC11).
// Métodos do diagrama: abrir, exibirEstagios, alterarStatus, exibirEstagio, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TelaEstagios() {
  const [estagios, setEstagios] = useState(null);
  const [motivos, setMotivos] = useState({});
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }

  async function abrir() {
    try {
      const lista = await api.listarEstagios();
      setEstagios(lista);   // exibirEstagios
      if (lista.length === 0) exibirMensagem('Ainda não há estágios. Eles são criados quando todos os documentos de uma candidatura são aprovados.');
    } catch (e) { exibirMensagem(e.message); }
  }
  useEffect(() => { abrir(); }, []);

  async function alterarStatus(idEstagio, status) {
    try {
      const e = await api.atualizarStatusEstagio(idEstagio, status, motivos[idEstagio]);   // exibirEstagio
      exibirMensagem(`Estágio de ${e.estudanteNome} marcado como ${e.status.toLowerCase()}.`, true);
      await abrir();
    } catch (erro) { exibirMensagem(erro.message); }
  }

  return (
    <section>
      <h2>Estágios</h2>
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      <ul className="lista">
        {(estagios || []).map((e) => (
          <li key={e.id}>
            <div>
              <strong>{e.estudanteNome}</strong> <span className={`selo ${e.status.replace(' ', '-')}`}>{e.status}</span><br />
              <small>{e.vagaTitulo} · {e.empresaNome} · início {new Date(e.dataInicio).toLocaleDateString('pt-BR')}</small>
              {e.motivoCancelamento && <p className="erro">Motivo do cancelamento: {e.motivoCancelamento}</p>}
            </div>
            {e.status === 'Em andamento' && (
              <div className="acoes">
                <input placeholder="Motivo (se cancelar)" value={motivos[e.id] || ''} onChange={(ev) => setMotivos({ ...motivos, [e.id]: ev.target.value })} />
                <button onClick={() => alterarStatus(e.id, 'Concluído')}>Concluir</button>{' '}
                <button className="secundario" onClick={() => alterarStatus(e.id, 'Cancelado')}>Cancelar</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
