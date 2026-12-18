import Endereco from './Endereco.mjs'
import Telefone from './Telefone.mjs'
import { texto, emailValido } from './validar.mjs'
export default class Pessoa {
  #nome = ''
  #email = ''
  #endereco = null
  #telefones = []
  setNome(v) {
    if (!texto(v)) return false
    this.#nome = v.trim()
    return true
  }
  getNome() {
    return this.#nome
  }
  setEmail(v) {
    if (!emailValido(v)) return false
    this.#email = v.trim()
    return true
  }
  getEmail() {
    return this.#email
  }
  setEndereco(v) {
    if (!(v instanceof Endereco)) return false
    this.#endereco = v
    return true
  }
  getEndereco() {
    return this.#endereco
  }
  adicionarTelefone(t) {
    if (!(t instanceof Telefone)) return false
    this.#telefones.push(t)
    return true
  }
  getTelefones() {
    return [...this.#telefones]
  }
}
