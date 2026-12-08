# Gestão de Estágio Acadêmico (protótipo)

Plataforma web que unifica a busca de vagas, as candidaturas e o acompanhamento do estágio, conectando **Estudante**, **Empresa** e **Coordenador**.
Projeto acadêmico do IFCE. Os documentos de análise (requisitos, casos de uso, diagramas de classes, de interação e de estados) estão em [`docs/`](docs/).

## Como rodar

Precisa do **Node.js 22.13 ou superior**.

**1. Back-end (API + banco SQLite)**
```bash
cd backend
npm start          # sobe em http://localhost:3001 (não precisa de npm install)
```
O banco é criado sozinho em `backend/data/estagio.db`, já com dados de exemplo.

**2. Front-end, para desenvolver**
```bash
cd frontend
npm install
npm run dev        # abre em http://localhost:5173 (as chamadas /api vão para a porta 3001)
```

**3. Front-end compilado, para entregar**
```bash
cd frontend
npm install
npm run build      # gera frontend/dist
cd ../backend
npm start          # agora http://localhost:3001 já mostra o sistema completo
```

### Contas de teste (senha `123456`)
| Perfil | E-mail |
|---|---|
| Estudante | estudante@exemplo.com |
| Empresa | empresa@exemplo.com |
| Coordenador | coordenador@ifce.edu.br |

Contas de Coordenador são pré-cadastradas. Estudante e Empresa podem se cadastrar pela tela de cadastro.

### Testes
```bash
cd backend
npm test           # percorre os 11 casos de uso e as exceções pela API HTTP
```

## Estrutura
```
backend/src/
  servidor.js, rotas.js          servidor HTTP e tabela de rotas
  controladores/                 «control» AutenticacaoController, VagaController, CandidaturaController,
                                 DocumentoController, EstagioController
  entidades/                     «entity» Usuario (+ Estudante, Empresa, Coordenador), Vaga, Candidatura,
                                 Documento, Estagio
  db.js                          SQLite, tabelas e dados de exemplo
  util/                          hash de senha, token de sessão, validação, erros
frontend/src/
  telas/                         «boundary» TelaCadastro, TelaLogin, TelaPainel, TelaBuscarVagas, TelaMinhasVagas,
                                 TelaMinhasCandidaturas, TelaCandidatos, TelaMeusDocumentos,
                                 TelaDocumentosPendentes, TelaEstagios
  api.js                         chamadas à API
```
Os nomes de classes e métodos são os do diagrama de classes. Cada tela tem, no topo, a lista dos métodos do diagrama.

## Casos de uso x código
| UC | Tela (aba) | Controlador | Entidades |
|---|---|---|---|
| UC01 Cadastrar-se | TelaCadastro | AutenticacaoController.cadastrar | Usuario |
| UC02 Fazer Login | TelaLogin, TelaPainel | AutenticacaoController.login | Usuario |
| UC03 Buscar Vagas | TelaBuscarVagas | VagaController.buscarVagas | Vaga |
| UC04 Candidatar-se | TelaBuscarVagas | CandidaturaController.candidatar | Vaga, Candidatura |
| UC05 Acompanhar Candidaturas | TelaMinhasCandidaturas | CandidaturaController.acompanharCandidaturas | Candidatura |
| UC06 Enviar Documentos | TelaMeusDocumentos | DocumentoController.enviarDocumento | Candidatura, Documento |
| UC07 Publicar Vaga | TelaMinhasVagas | VagaController.publicarVaga | Vaga |
| UC08 Encerrar Vaga | TelaMinhasVagas | VagaController.encerrarVaga | Vaga |
| UC09 Avaliar Candidatos | TelaCandidatos | CandidaturaController.avaliarCandidato | Candidatura |
| UC10 Validar Documentos | TelaDocumentosPendentes | DocumentoController.validarDocumento | Documento, Estagio |
| UC11 Atualizar Status do Estágio | TelaEstagios | EstagioController.atualizarStatusEstagio | Estagio |

## Decisões do protótipo
- **Sessão:** o token (assinado, válido por 8 h) vai no cabeçalho `Authorization` em toda chamada e vira o objeto `usuario` recebido pelos controladores. Por isso o token não aparece nas assinaturas dos diagramas.
- **Senhas** guardadas com hash (scrypt), nunca em texto puro.
- **Documentos:** só PDF, até 5 MB, guardados em `backend/uploads/`. O estudante envia os dois documentos (Currículo e Termo de Compromisso de Estágio) depois que a candidatura é aprovada.
- **Estágio:** criado automaticamente quando os dois documentos da candidatura são aprovados.
- **Banco:** SQLite no lugar de PostgreSQL, para o professor rodar sem instalar nada. Se o Node for mais antigo que o 22.13, rode `npm install` em `backend/` (instala o `better-sqlite3`).

## Métodos de apoio que não aparecem nos diagramas
`DocumentoController.listarMeusDocumentos` e `abrirArquivo` (o estudante ver seus documentos e o coordenador abrir o PDF),
`Documento.buscarPorId`, `buscarPorCandidaturaETipo`, `buscarPorEstudante`, `caminhoDoArquivo`, e `Estagio.buscarPorId`.
Se o professor perguntar, é só acrescentá-los ao diagrama de classes.

## Divisão do trabalho sugerida
- **A:** autenticação e vagas (UC01, 02, 03, 07, 08): telas Cadastro, Login, Painel, Buscar Vagas e Minhas Vagas.
- **B:** candidaturas (UC04, 05, 09): telas Minhas Candidaturas e Candidatos.
- **C:** documentos e estágio (UC06, 10, 11): telas Meus Documentos, Documentos Pendentes e Estágios.

O back-end já está completo e testado. O trabalho de cada um é revisar a sua fatia no navegador, ajustar o visual e corrigir o que aparecer.

## Para enviar ao professor
1. `npm run build` em `frontend/` (para o zip já abrir o sistema completo).
2. Zip da pasta do projeto **sem** `node_modules` e sem `backend/data/*.db`.
3. No e-mail: o zip, o link do GitHub, as contas de teste e os passos de "Como rodar".
