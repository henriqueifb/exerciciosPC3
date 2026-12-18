import { digitos, numeroValido } from './validar.mjs'
export default class Titulo {
  #numero = ''
  #zona = ''
  #secao = ''
  setNumero(v) {
    if (!numeroValido(v, 12)) return false
    this.#numero = digitos(v)
    return true
  }
  getNumero() {
    return this.#numero
  }
  setZona(v) {
    if (!numeroValido(v, 1, 3) || Number(v) <= 0) return false
    this.#zona = digitos(v)
    return true
  }
  getZona() {
    return this.#zona
  }
  setSecao(v) {
    if (!numeroValido(v, 1, 4) || Number(v) <= 0) return false
    this.#secao = digitos(v)
    return true
  }
  getSecao() {
    return this.#secao
  }
}
