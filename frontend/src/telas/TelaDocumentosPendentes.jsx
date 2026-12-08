// «boundary» TelaDocumentosPendentes — aba "Documentos Pendentes" (UC10).
// Métodos do diagrama: abrir, exibirDocumentos, decidir, exibirDocumento, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TelaDocumentosPendentes() {
  const [documentos, setDocumentos] = useState(null);
  const [motivos, setMotivos] = useState({});
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }

  async function abrir() {
    try {
      const lista = await api.listarPendentes();
      setDocumentos(lista);   // exibirDocumentos
      if (lista.length === 0) exibirMensagem('Não há documentos pendentes de validação.', true);
    } catch (e) { exibirMensagem(e.message); }
  }
  useEffect(() => { abrir(); }, []);

  async function decidir(idDocumento, decisao) {
    try {
      const r = await api.validarDocumento(idDocumento, decisao, motivos[idDocumento]);   // exibirDocumento
      exibirMensagem(r.estagioCriado ? 'Documento aprovado. Todos os documentos foram validados e o estágio foi criado!'
        : `Documento ${r.documento.status.toLowerCase()}.`, true);
      await abrir();
    } catch (e) { exibirMensagem(e.message); }
  }

  return (
    <section>
      <h2>Documentos pendentes</h2>
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      <ul className="lista">
        {(documentos || []).map((d) => (
          <li key={d.id}>
            <div>
              <strong>{d.tipo}</strong><br />
              <small>{d.estudanteNome} · {d.vagaTitulo}</small><br />
              <button className="link" onClick={() => api.abrirArquivo(d.id).catch((e) => exibirMensagem(e.message))}>Abrir PDF</button>
            </div>
            <div className="acoes">
              <input placeholder="Motivo (se rejeitar)" value={motivos[d.id] || ''} onChange={(e) => setMotivos({ ...motivos, [d.id]: e.target.value })} />
              <button onClick={() => decidir(d.id, 'aprovar')}>Aprovar</button>{' '}
              <button className="secundario" onClick={() => decidir(d.id, 'rejeitar')}>Rejeitar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
