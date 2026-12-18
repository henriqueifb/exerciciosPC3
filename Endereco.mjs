import { numeroValido, digitos, texto, regiaoDe } from './validar.mjs'

export default class Endereco {
  #cep = ''
  #logradouro = ''
  #numero = ''
  #complemento = ''
  #bairro = ''
  #cidade = ''
  #uf = ''
  setCep(v) {
    if (!numeroValido(v, 8)) return false
    this.#cep = digitos(v)
    return true
  }
  getCep() {
    return this.#cep
  }
  setLogradouro(v) {
    if (!texto(v)) return false
    this.#logradouro = v.trim()
    return true
  }
  getLogradouro() {
    return this.#logradouro
  }
  setNumero(v) {
    if (!texto(v, 16)) return false
    this.#numero = v.trim()
    return true
  }
  getNumero() {
    return this.#numero
  }
  setComplemento(v) {
    if (typeof v !== 'string' || v.trim().length > 80) return false
    this.#complemento = v.trim()
    return true
  }
  getComplemento() {
    return this.#complemento
  }
  setBairro(v) {
    if (!texto(v)) return false
    this.#bairro = v.trim()
    return true
  }
  getBairro() {
    return this.#bairro
  }
  setCidade(v) {
    if (!texto(v)) return false
    this.#cidade = v.trim()
    return true
  }
  getCidade() {
    return this.#cidade
  }
  setUf(v) {
    if (!regiaoDe(v)) return false
    this.#uf = v
    return true
  }
  getUf() {
    return this.#uf
  }
  // A região acompanha a UF mesmo quando o endereço é corrigido à mão.
  getRegiao() {
    return regiaoDe(this.#uf)
  }
}
