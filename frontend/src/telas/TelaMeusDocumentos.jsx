// «boundary» TelaMeusDocumentos — aba "Meus Documentos" (UC06).
// Métodos do diagrama: abrir, enviarArquivo, exibirDocumento, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const TIPOS = ['Currículo', 'Termo de Compromisso de Estágio'];

function lerComoBase64(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result).split(',')[1]);
    leitor.onerror = reject;
    leitor.readAsDataURL(arquivo);
  });
}

export default function TelaMeusDocumentos() {
  const [aprovadas, setAprovadas] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [idCandidatura, setIdCandidatura] = useState('');
  const [tipo, setTipo] = useState(TIPOS[0]);
  const [arquivo, setArquivo] = useState(null);
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }

  async function abrir() {
    try {
      const candidaturas = await api.acompanharCandidaturas();
      const ok = candidaturas.filter((c) => c.status === 'Aprovada');
      setAprovadas(ok);
      if (ok.length && !idCandidatura) setIdCandidatura(String(ok[0].id));
      setDocumentos(await api.listarMeusDocumentos());
    } catch (e) { exibirMensagem(e.message); }
  }
  useEffect(() => { abrir(); }, []);

  async function enviarArquivo(e) {
    e.preventDefault();
    if (!arquivo) return exibirMensagem('Escolha um arquivo PDF.');
    try {
      const conteudoBase64 = await lerComoBase64(arquivo);
      const documento = await api.enviarDocumento(Number(idCandidatura), tipo, { nome: arquivo.name, conteudoBase64 });
      exibirMensagem(`${documento.tipo} enviado! Status: ${documento.status}.`, true);
      setArquivo(null); e.target.reset();
      setDocumentos(await api.listarMeusDocumentos());
    } catch (erro) { exibirMensagem(erro.message); }
  }

  return (
    <section>
      <h2>Meus documentos</h2>
      {aprovadas.length === 0 ? (
        <p>Você só pode enviar documentos depois que uma candidatura for aprovada pela empresa.</p>
      ) : (
        <form className="filtros" onSubmit={enviarArquivo}>
          <select value={idCandidatura} onChange={(e) => setIdCandidatura(e.target.value)}>
            {aprovadas.map((c) => <option key={c.id} value={c.id}>{c.vagaTitulo}</option>)}
          </select>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select>
          <input type="file" accept="application/pdf" onChange={(e) => setArquivo(e.target.files[0])} />
          <button type="submit">Enviar (PDF até 5 MB)</button>
        </form>
      )}
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      <ul className="lista">
        {documentos.map((d) => (   // exibirDocumento
          <li key={d.id}>
            <div>
              <strong>{d.tipo}</strong> <span className={`selo ${d.status}`}>{d.status}</span><br />
              <small>{d.vagaTitulo} · enviado em {new Date(d.dataEnvio).toLocaleDateString('pt-BR')}</small>
              {d.status === 'Rejeitado' && <p className="erro">Motivo da rejeição: {d.motivoRejeicao}. Envie o arquivo novamente.</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
