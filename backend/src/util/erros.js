// Erro de regra de negócio: vira uma resposta HTTP com a mensagem para o usuário.
class ErroNegocio extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}
module.exports = { ErroNegocio };
