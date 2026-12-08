// «control» DocumentoController — UC06 (enviar) e UC10 (validar)
const { Documento, TIPOS_DOCUMENTO } = require('../entidades/Documento');
const { Candidatura } = require('../entidades/Candidatura');
const { Estagio } = require('../entidades/Estagio');
const { ErroNegocio } = require('../util/erros');

const LIMITE_BYTES = 5 * 1024 * 1024;

class DocumentoController {
  // UC06 — Enviar Documentos. arquivo = { nome, conteudo: Buffer }
  static enviarDocumento(usuario, idCandidatura, tipo, arquivo) {
    const candidatura = Candidatura.buscarPorId(idCandidatura);
    if (!candidatura) throw new ErroNegocio('Candidatura não encontrada.', 404);
    if (candidatura.estudanteId !== usuario.id) throw new ErroNegocio('Esta candidatura não é sua.', 403);
    if (!candidatura.estaAprovada()) throw new ErroNegocio('O documento só pode ser enviado depois que a candidatura for aprovada.');
    if (!TIPOS_DOCUMENTO.includes(tipo)) throw new ErroNegocio(`Tipo de documento inválido. Use: ${TIPOS_DOCUMENTO.join(' ou ')}.`);
    if (!DocumentoController.validarArquivo(arquivo)) throw new ErroNegocio('Arquivo inválido: envie um PDF de até 5 MB.');

    const rejeitado = Documento.buscarRejeitado(idCandidatura, tipo);
    if (rejeitado) {                       // reenvio de documento rejeitado
      rejeitado.reenviar(arquivo);
      return rejeitado;
    }
    if (Documento.buscarPorCandidaturaETipo(idCandidatura, tipo)) throw new ErroNegocio('Este documento já foi enviado.', 409);
    return Documento.enviar(idCandidatura, tipo, arquivo);   // primeiro envio
  }

  // Formato PDF (extensão e assinatura do arquivo) e tamanho de até 5 MB
  static validarArquivo(arquivo) {
    if (!arquivo || !Buffer.isBuffer(arquivo.conteudo) || arquivo.conteudo.length === 0) return false;
    if (arquivo.conteudo.length > LIMITE_BYTES) return false;
    if (!String(arquivo.nome || '').toLowerCase().endsWith('.pdf')) return false;
    return arquivo.conteudo.subarray(0, 4).toString('latin1') === '%PDF';
  }

  // Lista da aba "Documentos Pendentes" (coordenador)
  static listarPendentes() {
    return Documento.buscarPendentes();
  }

  // UC10 — Validar Documentos. decisao: 'aprovar' ou 'rejeitar'
  static validarDocumento(usuario, idDocumento, decisao, motivo) {
    const documento = Documento.buscarPorId(idDocumento);
    if (!documento) throw new ErroNegocio('Documento não encontrado.', 404);
    if (documento.status !== 'Pendente') throw new ErroNegocio('Este documento já foi validado.');
    let estagio = null;
    if (decisao === 'rejeitar') {
      if (!motivo || !String(motivo).trim()) throw new ErroNegocio('Informe o motivo da rejeição.');
      documento.atualizarStatus('Rejeitado', String(motivo).trim(), usuario.id);
    } else if (decisao === 'aprovar') {
      documento.atualizarStatus('Aprovado', null, usuario.id);
      if (Documento.todosAprovados(documento.candidaturaId)) estagio = Estagio.criar(documento.candidaturaId);
    } else {
      throw new ErroNegocio('Decisão inválida. Use aprovar ou rejeitar.');
    }
    return { documento, estagioCriado: !!estagio, estagio };
  }

  // ----- apoio às telas (não aparecem nos diagramas) -----
  static listarMeusDocumentos(usuario) {
    return Documento.buscarPorEstudante(usuario.id);
  }

  static abrirArquivo(usuario, idDocumento) {
    const documento = Documento.buscarPorId(idDocumento);
    if (!documento) throw new ErroNegocio('Documento não encontrado.', 404);
    if (usuario.perfil === 'Estudante' && documento.estudanteId !== usuario.id) throw new ErroNegocio('Este documento não é seu.', 403);
    return documento.caminhoDoArquivo();
  }
}

module.exports = { DocumentoController };
