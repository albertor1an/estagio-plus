// Servidor HTTP do protótipo. Só usa módulos do Node: não precisa de "npm install".
// Atende a API (/api/...) e, se existir, o front-end compilado em ../frontend/dist.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const rotas = require('./rotas');
const { AutenticacaoController } = require('./controladores/AutenticacaoController');
const { ErroNegocio } = require('./util/erros');

const PASTA_FRONT = path.join(__dirname, '..', '..', 'frontend', 'dist');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.pdf': 'application/pdf' };

const tabela = rotas.map((r) => {
  const nomes = [];
  const re = new RegExp('^' + r.caminho.replace(/:([a-zA-Z]+)/g, (_, n) => { nomes.push(n); return '([^/]+)'; }) + '$');
  return { ...r, re, nomes };
});

async function lerCorpo(req) {
  const partes = [];
  let total = 0;
  for await (const p of req) {
    total += p.length;
    if (total > 8 * 1024 * 1024) throw new ErroNegocio('Corpo da requisição grande demais.', 413);
    partes.push(p);
  }
  const texto = Buffer.concat(partes).toString('utf8');
  if (!texto) return {};
  try { return JSON.parse(texto); } catch (e) { throw new ErroNegocio('JSON inválido.'); }
}

function json(res, status, dados) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(dados));
}

function servirFront(caminhoUrl, res) {
  if (!fs.existsSync(PASTA_FRONT)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('API no ar. O front-end ainda não foi compilado: rode "npm run build" em frontend/ ou use "npm run dev" em frontend/.');
  }
  let arquivo = path.normalize(path.join(PASTA_FRONT, decodeURIComponent(caminhoUrl)));
  if (!arquivo.startsWith(PASTA_FRONT)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) arquivo = path.join(PASTA_FRONT, 'index.html');
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream' });
  fs.createReadStream(arquivo).pipe(res);
}

async function tratar(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return servirFront(url.pathname, res);

  const rota = tabela.find((r) => r.metodo === req.method && r.re.test(url.pathname));
  if (!rota) throw new ErroNegocio('Rota não encontrada.', 404);
  const m = url.pathname.match(rota.re);
  const params = {};
  rota.nomes.forEach((n, i) => { params[n] = decodeURIComponent(m[i + 1]); });

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || null;
  let usuario = null;
  if (rota.perfis) {
    usuario = AutenticacaoController.identificarUsuario(token);                    // 401 se o token for inválido
    if (!AutenticacaoController.verificarPermissao(token, rota.perfis)) {           // 403 se o perfil não pode
      throw new ErroNegocio('Seu perfil não tem acesso a esta funcionalidade.', 403);
    }
  }
  const corpo = req.method === 'GET' ? {} : await lerCorpo(req);
  const resultado = await rota.tratar({ usuario, params, query: Object.fromEntries(url.searchParams), corpo, token });

  if (resultado && resultado.enviarArquivo) {
    if (!fs.existsSync(resultado.enviarArquivo)) throw new ErroNegocio('Arquivo não encontrado.', 404);
    res.writeHead(200, { 'Content-Type': 'application/pdf' });
    return fs.createReadStream(resultado.enviarArquivo).pipe(res);
  }
  json(res, 200, resultado === undefined ? { ok: true } : resultado);
}

function criarServidor() {
  return http.createServer((req, res) => {
    tratar(req, res).catch((e) => {
      if (e instanceof ErroNegocio) return json(res, e.status, { erro: e.message });
      console.error(e);
      json(res, 500, { erro: 'Erro interno do servidor.' });
    });
  });
}

if (require.main === module) {
  const porta = Number(process.env.PORT) || 3001;
  criarServidor().listen(porta, () => console.log(`Servidor em http://localhost:${porta}`));
}

module.exports = { criarServidor };
