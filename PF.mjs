import Pessoa from './Pessoa.mjs'
import Titulo from './Titulo.mjs'
import { numeroValido, digitos, texto, dataValida } from './validar.mjs'
export default class PF extends Pessoa {
  #cpf = ''
  #titulo = null
  #dataNascimento = ''
  #profissao = ''
  setCPF(v) {
    if (!numeroValido(v, 11)) return false
    this.#cpf = digitos(v)
    return true
  }
  getCPF() {
    return this.#cpf
  }
  setTitulo(t) {
    if (!(t instanceof Titulo)) return false
    this.#titulo = t
    return true
  }
  getTitulo() {
    return this.#titulo
  }
  setDataNascimento(v) {
    if (!dataValida(v)) return false
    this.#dataNascimento = v
    return true
  }
  getDataNascimento() {
    return this.#dataNascimento
  }
  setProfissao(v) {
    if (!texto(v, 80) || !/\p{L}/u.test(v)) return false
    this.#profissao = v.trim()
    return true
  }
  getProfissao() {
    return this.#profissao
  }
}
