import { numeroValido, digitos } from './validar.mjs'
export default class Telefone {
  #ddd = ''
  #numero = ''
  setDDD(v) {
    if (typeof v !== 'string' || !/^[1-9]\d$/.test(v)) return false
    this.#ddd = v
    return true
  }
  getDDD() {
    return this.#ddd
  }
  setNumero(v) {
    if (!numeroValido(v, 8, 9)) return false
    this.#numero = digitos(v)
    return true
  }
  getNumero() {
    return this.#numero
  }
}
