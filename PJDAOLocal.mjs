import PessoaDAOLocal from './PessoaDAOLocal.mjs'
import PJ from '../pessoas/PJ.mjs'
export default class PJDAOLocal extends PessoaDAOLocal {
  constructor(banco) {
    super('pessoasJuridicas', 'cnpj', banco)
  }
  toPlain(pj) {
    if (!(pj instanceof PJ)) throw new TypeError('Informe uma pessoa jurídica.')
    const ie = pj.getIE()
    return {
      ...super.toPlain(pj),
      cnpj: pj.getCNPJ(),
      razaoSocial: pj.getRazaoSocial(),
      dataAbertura: pj.getDataAbertura(),
      ie: ie
        ? { numero: ie.getNumero(), estado: ie.getEstado(), dataRegistro: ie.getDataRegistro() }
        : null,
    }
  }
}
