// «boundary» TelaBuscarVagas — aba "Buscar Vagas" (UC03 e UC04).
// Métodos do diagrama: abrir, aplicarFiltros, exibirVagas, selecionarVaga, exibirDetalhes, solicitarCandidatura, exibirMensagem.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TelaBuscarVagas() {
  const [filtros, setFiltros] = useState({ area: '', cidade: '', modalidade: '' });
  const [vagas, setVagas] = useState(null);
  const [detalhe, setDetalhe] = useState(null);
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }
  function exibirVagas(lista) { setVagas(lista); }
  function exibirDetalhes(vaga) { setDetalhe(vaga); }

  async function aplicarFiltros(e) {
    if (e) e.preventDefault();
    exibirMensagem('');
    setDetalhe(null);
    try {
      const lista = await api.buscarVagas(filtros);
      exibirVagas(lista);
      if (lista.length === 0) exibirMensagem('Nenhuma vaga encontrada para os filtros informados.');
    } catch (erro) { exibirMensagem(erro.message); }
  }

  async function selecionarVaga(idVaga) {
    try { exibirDetalhes(await api.detalharVaga(idVaga)); } catch (erro) { exibirMensagem(erro.message); }
  }

  async function solicitarCandidatura(idVaga) {
    try {
      await api.candidatar(idVaga);
      exibirMensagem('Candidatura registrada! Acompanhe em "Minhas Candidaturas".', true);
    } catch (erro) { exibirMensagem(erro.message); }
  }

  useEffect(() => { aplicarFiltros(); }, []); // abrir()

  return (
    <section>
      <h2>Buscar vagas</h2>
      <form className="filtros" onSubmit={aplicarFiltros}>
        <input placeholder="Área" value={filtros.area} onChange={(e) => setFiltros({ ...filtros, area: e.target.value })} />
        <input placeholder="Cidade" value={filtros.cidade} onChange={(e) => setFiltros({ ...filtros, cidade: e.target.value })} />
        <select value={filtros.modalidade} onChange={(e) => setFiltros({ ...filtros, modalidade: e.target.value })}>
          <option value="">Qualquer modalidade</option>
          <option>Presencial</option><option>Híbrido</option><option>Remoto</option>
        </select>
        <button type="submit">Buscar</button>
      </form>
      {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
      {detalhe ? (
        <article className="cartao">
          <h3>{detalhe.titulo}</h3>
          <p><strong>{detalhe.empresaNome}</strong> · {detalhe.area} · {detalhe.cidade} · {detalhe.modalidade} · {detalhe.cargaHoraria}h/semana</p>
          <p>{detalhe.descricao}</p>
          <button onClick={() => solicitarCandidatura(detalhe.id)}>Candidatar-se</button>{' '}
          <button className="secundario" onClick={() => setDetalhe(null)}>Voltar à lista</button>
        </article>
      ) : (
        <ul className="lista">
          {(vagas || []).map((v) => (
            <li key={v.id}>
              <div><strong>{v.titulo}</strong><br /><small>{v.empresaNome} · {v.area} · {v.cidade} · {v.modalidade}</small></div>
              <button onClick={() => selecionarVaga(v.id)}>Ver detalhes</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
