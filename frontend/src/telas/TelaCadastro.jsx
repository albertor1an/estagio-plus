// «boundary» TelaCadastro — UC01. Métodos do diagrama: abrir, exibirFormulario, enviarCadastro, exibirMensagem.
import { useState } from 'react';
import { api } from '../api.js';

export default function TelaCadastro({ irParaLogin }) {
  const [perfil, setPerfil] = useState('Estudante');
  const [dados, setDados] = useState({});
  const [mensagem, setMensagem] = useState({ texto: '', ok: false });

  function exibirMensagem(texto, ok = false) { setMensagem({ texto, ok }); }
  const campo = (nome) => ({ value: dados[nome] || '', onChange: (e) => setDados({ ...dados, [nome]: e.target.value }) });

  async function enviarCadastro(e) {
    e.preventDefault();
    try {
      await api.cadastrar(perfil, dados);
      exibirMensagem('Cadastro realizado! Agora é só entrar.', true);
      setDados({});
    } catch (erro) {
      exibirMensagem(erro.message);
    }
  }

  return (
    <main className="cartao centro">
      <h1>Criar conta</h1>
      <form onSubmit={enviarCadastro}>
        <label>Perfil
          <select value={perfil} onChange={(e) => { setPerfil(e.target.value); setDados({}); }}>
            <option>Estudante</option>
            <option>Empresa</option>
          </select>
        </label>
        <label>Nome<input {...campo('nome')} /></label>
        <label>E-mail<input type="email" {...campo('email')} /></label>
        <label>Senha<input type="password" {...campo('senha')} /></label>
        {perfil === 'Estudante' ? (
          <>
            <label>Matrícula<input {...campo('matricula')} /></label>
            <label>Curso<input {...campo('curso')} /></label>
          </>
        ) : (
          <>
            <label>CNPJ<input {...campo('cnpj')} /></label>
            <label>Razão social<input {...campo('razaoSocial')} /></label>
          </>
        )}
        {mensagem.texto && <p className={mensagem.ok ? 'ok' : 'erro'}>{mensagem.texto}</p>}
        <button type="submit">Cadastrar</button>
      </form>
      <p><button className="link" onClick={irParaLogin}>Voltar ao login</button></p>
    </main>
  );
}
