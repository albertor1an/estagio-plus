// «boundary» TelaMinhasVagas — aba "Minhas Vagas" (UC07, UC08 e entrada para a sub-aba Candidatos do UC09).
// Métodos do diagrama: abrir, exibirVagas, novaVaga, enviarVaga, exibirVaga, encerrar, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import TelaCandidatos from './TelaCandidatos.jsx';

const VAZIA = { titulo: '', descricao: '', area: '', cidade: '', modalidade: 'Presencial', cargaHoraria: '' };

export default function TelaMinhasVagas() {
  const [vagas, setVagas] = useState([]);
  const [formulario, setFormulario] = useState(null);   // null = fechado
  const [candidatosDe, setCandidatosDe] = useState(null);
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }
  function exibirVagas(lista) { setVagas(lista); }
  function novaVaga() { setFormulario({ ...VAZIA }); exibirMensagem(''); }

  async function abrir() {
    try { exibirVagas(await api.listarMinhasVagas()); } catch (e) { exibirMensagem(e.message); }
  }
  useEffect(() => { abrir(); }, []);

  async function enviarVaga(e) {
    e.preventDefault();
    try {
      const vaga = await api.publicarVaga(formulario);
      setFormulario(null);
      exibirMensagem(`Vaga "${vaga.titulo}" publicada!`, true);   // exibirVaga
      await abrir();
    } catch (erro) { exibirMensagem(erro.message); }
  }

  async function encerrar(idVaga) {
    try { await api.encerrarVaga(idVaga); exibirMensagem('Vaga encerrada.', true); await abrir(); }
    catch (erro) { exibirMensagem(erro.message); }
  }

  if (candidatosDe) return <TelaCandidatos vaga={candidatosDe} voltar={() => setCandidatosDe(null)} />;

  const campo = (nome) => ({ value: formulario[nome], onChange: (e) => setFormulario({ ...formulario, [nome]: e.target.value }) });
  return (
    <section>
      <h2>Minhas vagas</h2>
      {!formulario && <button onClick={novaVaga}>Nova vaga</button>}
      {formulario && (
        <form className="cartao" onSubmit={enviarVaga}>
          <label>Título<input {...campo('titulo')} /></label>
          <label>Descrição<textarea rows="3" {...campo('descricao')} /></label>
          <label>Área<input {...campo('area')} /></label>
          <label>Cidade<input {...campo('cidade')} /></label>
          <label>Modalidade
            <select {...campo('modalidade')}><option>Presencial</option><option>Híbrido</option><option>Remoto</option></select>
          </label>
          <label>Carga horária semanal<input type="number" min="1" {...campo('cargaHoraria')} /></label>
          <button type="submit">Publicar vaga</button>{' '}
          <button type="button" className="secundario" onClick={() => setFormulario(null)}>Cancelar</button>
        </form>
      )}
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      <ul className="lista">
        {vagas.map((v) => (
          <li key={v.id}>
            <div>
              <strong>{v.titulo}</strong> <span className={`selo ${v.status}`}>{v.status}</span><br />
              <small>{v.area} · {v.cidade} · {v.modalidade} · {v.cargaHoraria}h/semana</small>
            </div>
            <div>
              <button onClick={() => setCandidatosDe(v)}>Candidatos</button>{' '}
              {v.status === 'Aberta' && <button className="secundario" onClick={() => encerrar(v.id)}>Encerrar</button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
