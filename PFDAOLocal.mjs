import PessoaDAOLocal from './PessoaDAOLocal.mjs'
import PF from '../pessoas/PF.mjs'
export default class PFDAOLocal extends PessoaDAOLocal {
  constructor(banco) {
    super('pessoasFisicas', 'cpf', banco)
  }
  toPlain(pf) {
    if (!(pf instanceof PF)) throw new TypeError('Informe uma pessoa física.')
    const t = pf.getTitulo()
    return {
      ...super.toPlain(pf),
      cpf: pf.getCPF(),
      profissao: pf.getProfissao(),
      dataNascimento: pf.getDataNascimento(),
      titulo: t ? { numero: t.getNumero(), zona: t.getZona(), secao: t.getSecao() } : null,
    }
  }
}
