// Token de sessão assinado (HMAC-SHA256) com validade. Substitui o JWT sem precisar de biblioteca.
const crypto = require('node:crypto');
const { ErroNegocio } = require('./erros');

const SEGREDO = process.env.TOKEN_SECRET || 'segredo-de-desenvolvimento-troque-em-producao';

function assinar(corpo) {
  return crypto.createHmac('sha256', SEGREDO).update(corpo).digest('base64url');
}

function gerarToken(dados, horas = 8) {
  const corpo = Buffer.from(JSON.stringify({ ...dados, exp: Date.now() + horas * 3600 * 1000 })).toString('base64url');
  return `${corpo}.${assinar(corpo)}`;
}

function lerToken(token) {
  if (!token || !String(token).includes('.')) throw new ErroNegocio('Sessão inválida. Faça login novamente.', 401);
  const [corpo, assinatura] = String(token).split('.');
  const esperada = assinar(corpo);
  if (assinatura.length !== esperada.length || !crypto.timingSafeEqual(Buffer.from(assinatura), Buffer.from(esperada))) {
    throw new ErroNegocio('Sessão inválida. Faça login novamente.', 401);
  }
  const dados = JSON.parse(Buffer.from(corpo, 'base64url').toString('utf8'));
  if (dados.exp < Date.now()) throw new ErroNegocio('Sessão expirada. Faça login novamente.', 401);
  return dados;
}

module.exports = { gerarToken, lerToken };
