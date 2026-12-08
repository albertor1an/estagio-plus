// Funções de apoio para validar campos obrigatórios (usadas pelos métodos validarCampos dos controladores).
function faltantes(dados, campos) {
  return campos.filter((c) => dados == null || dados[c] === undefined || dados[c] === null || String(dados[c]).trim() === '');
}
module.exports = { faltantes };
