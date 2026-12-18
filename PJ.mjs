import Pessoa from './Pessoa.mjs'
import IE from './IE.mjs'
import { numeroValido, digitos, texto, dataValida } from './validar.mjs'
export default class PJ extends Pessoa {
  #cnpj = ''
  #ie = null
  #razaoSocial = ''
  #dataAbertura = ''
  setCNPJ(v) {
    if (!numeroValido(v, 14)) return false
    this.#cnpj = digitos(v)
    return true
  }
  getCNPJ() {
    return this.#cnpj
  }
  setIE(ie) {
    if (!(ie instanceof IE)) return false
    this.#ie = ie
    return true
  }
  getIE() {
    return this.#ie
  }
  setRazaoSocial(v) {
    if (!texto(v, 160)) return false
    this.#razaoSocial = v.trim()
    return true
  }
  getRazaoSocial() {
    return this.#razaoSocial
  }
  setDataAbertura(v) {
    if (!dataValida(v)) return false
    this.#dataAbertura = v
    return true
  }
  getDataAbertura() {
    return this.#dataAbertura
  }
}
