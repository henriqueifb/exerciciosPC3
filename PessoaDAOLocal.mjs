// PF e PJ compartilham as operações. Cada subclasse completa toPlain com seus campos.
export default class PessoaDAOLocal {
  constructor(chave, documento, armazenamento) {
    this.chave = chave
    this.documento = documento
    this.armazenamento = armazenamento
  }
  get banco() {
    return this.armazenamento ?? window.localStorage
  }
  listar() {
    const json = this.banco.getItem(this.chave)
    if (json === null) return []
    let lista
    try {
      lista = JSON.parse(json)
    } catch {
      throw new Error('Não foi possível ler os cadastros salvos.')
    }
    if (!Array.isArray(lista)) throw new Error('O formato da lista de cadastros é inválido.')
    return lista
  }
  gerarId() {
    return (
      globalThis.crypto?.randomUUID?.() ??
      Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
    )
  }
  toPlain(pessoa) {
    const e = pessoa.getEndereco()
    return {
      nome: pessoa.getNome(),
      email: pessoa.getEmail(),
      endereco: e
        ? {
            cep: e.getCep(),
            logradouro: e.getLogradouro(),
            numero: e.getNumero(),
            complemento: e.getComplemento(),
            bairro: e.getBairro(),
            cidade: e.getCidade(),
            uf: e.getUf(),
            regiao: e.getRegiao(),
          }
        : null,
      telefones: pessoa.getTelefones().map((t) => ({ ddd: t.getDDD(), numero: t.getNumero() })),
    }
  }
  gravar(lista) {
    this.banco.setItem(this.chave, JSON.stringify(lista))
  }
  verificarDocumento(lista, registro) {
    const campo = this.documento
    if (!registro[campo] || !registro.nome) throw new Error('Preencha o nome e o documento.')
    if (lista.some((p) => p[campo] === registro[campo] && String(p.id) !== String(registro.id))) {
      throw new Error('Já existe um cadastro com esse ' + campo.toUpperCase() + '.')
    }
  }
  salvar(pessoa) {
    const lista = this.listar()
    const registro = { id: this.gerarId(), ...this.toPlain(pessoa) }
    this.verificarDocumento(lista, registro)
    this.gravar([...lista, registro])
    return registro
  }
  atualizar(id, novo) {
    const lista = this.listar()
    const pos = lista.findIndex((p) => String(p.id) === String(id))
    if (pos < 0) return false
    const registro = { id: lista[pos].id, ...this.toPlain(novo) }
    this.verificarDocumento(lista, registro)
    lista[pos] = registro
    this.gravar(lista)
    return true
  }
  excluir(id) {
    const lista = this.listar()
    const outros = lista.filter((p) => String(p.id) !== String(id))
    if (outros.length === lista.length) return false
    this.gravar(outros)
    return true
  }
}
