// «control» AutenticacaoController — cadastro, login, logout e controle de acesso por perfil (RF01 a RF04).
const { Usuario, Estudante, Empresa } = require('../entidades/Usuario');
const { gerarHash } = require('../util/senha');
const { gerarToken, lerToken } = require('../util/token');
const { ErroNegocio } = require('../util/erros');
const { faltantes } = require('../util/validacao');

const revogados = new Set();

class AutenticacaoController {
  // UC01 — Cadastrar-se (Coordenador não se cadastra: a conta é pré-cadastrada)
  static cadastrar(perfil, dados) {
    if (perfil !== 'Estudante' && perfil !== 'Empresa') {
      throw new ErroNegocio('Perfil inválido. Escolha Estudante ou Empresa (contas de Coordenador são pré-cadastradas).');
    }
    const obrigatorios = ['nome', 'email', 'senha', ...(perfil === 'Estudante' ? ['matricula', 'curso'] : ['cnpj', 'razaoSocial'])];
    if (!AutenticacaoController.validarCampos(dados, obrigatorios)) {
      throw new ErroNegocio(`Preencha os campos obrigatórios: ${faltantes(dados, obrigatorios).join(', ')}.`);
    }
    if (Usuario.existePorEmail(dados.email)) throw new ErroNegocio('E-mail já cadastrado.', 409);
    const base = { nome: dados.nome.trim(), email: dados.email.trim(), senhaHash: gerarHash(dados.senha) };
    const usuario = perfil === 'Estudante'
      ? new Estudante({ ...base, matricula: dados.matricula, curso: dados.curso })
      : new Empresa({ ...base, cnpj: dados.cnpj, razaoSocial: dados.razaoSocial });
    return usuario.salvar();
  }

  static validarCampos(dados, campos = ['nome', 'email', 'senha']) {
    return faltantes(dados, campos).length === 0;
  }

  // UC02 — Fazer Login
  static login(email, senha) {
    const usuario = email ? Usuario.buscarPorEmail(email) : null;
    if (!usuario || !senha || !usuario.verificarSenha(senha)) throw new ErroNegocio('E-mail ou senha inválidos.', 401);
    const token = gerarToken({ id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil });
    return { token, perfil: usuario.perfil, nome: usuario.nome };
  }

  static logout(token) {
    if (token) revogados.add(token);
  }

  // Transforma o token da sessão no usuário logado (o token acompanha toda chamada e fica implícito nos diagramas).
  static identificarUsuario(token) {
    if (revogados.has(token)) throw new ErroNegocio('Sessão encerrada. Faça login novamente.', 401);
    const dados = lerToken(token);
    return Usuario.daLinha({ id: dados.id, nome: dados.nome, email: dados.email, perfil: dados.perfil });
  }

  // RNF03: cada perfil só acessa as suas funcionalidades. Aceita um perfil ou uma lista de perfis.
  static verificarPermissao(token, perfis) {
    try {
      const usuario = AutenticacaoController.identificarUsuario(token);
      return [].concat(perfis).includes(usuario.perfil);
    } catch (e) {
      return false;
    }
  }
}

module.exports = { AutenticacaoController };
