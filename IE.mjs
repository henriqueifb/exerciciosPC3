import { dataValida, ufs, numeroValido, digitos } from './validar.mjs'
export default class IE {
  #numero = ''
  #estado = ''
  #dataRegistro = ''
  setNumero(v) {
    if (!numeroValido(v, 8, 14)) return false
    this.#numero = digitos(v)
    return true
  }
  getNumero() {
    return this.#numero
  }
  setEstado(v) {
    if (!ufs.includes(v)) return false
    this.#estado = v
    return true
  }
  getEstado() {
    return this.#estado
  }
  setDataRegistro(v) {
    if (!dataValida(v)) return false
    this.#dataRegistro = v
    return true
  }
  getDataRegistro() {
    return this.#dataRegistro
  }
}
