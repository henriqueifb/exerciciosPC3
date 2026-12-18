// Adaptador para execução local com node:sqlite e para a demonstração com D1.
export class SQLiteDAO {
  constructor(db, remoto = false) {
    this.db = db
    this.remoto = remoto
    this.tipo = remoto ? 'D1 / SQLite' : 'SQLite local'
  }
  async consultar(sql, ...params) {
    const st = this.db.prepare(sql)
    const linhas = this.remoto
      ? (await (params.length ? st.bind(...params) : st).all()).results
      : st.all(...params)
    return linhas.map((linha) => JSON.parse(linha.conteudo))
  }
  async gravar(sql, ...params) {
    const st = this.db.prepare(sql)
    const mudancas = this.remoto
      ? (await st.bind(...params).run()).meta.changes
      : st.run(...params).changes
    return mudancas === 1
  }
  verificar() {
    return this.consultar('SELECT conteudo FROM viagens LIMIT 0')
  }
  listar(acesso) {
    return this.consultar(
      `SELECT conteudo FROM viagens WHERE EXISTS
      (SELECT 1 FROM json_each(viagens.conteudo, '$.participantes')
       WHERE json_extract(value, '$.acesso') = ?) ORDER BY rowid DESC`,
      acesso
    )
  }
  async buscar(id) {
    return (await this.consultar('SELECT conteudo FROM viagens WHERE id=?', id))[0]
  }
  async porCodigo(codigo) {
    return (await this.consultar('SELECT conteudo FROM viagens WHERE codigo=?', codigo))[0]
  }
  criar(v) {
    return this.gravar(
      'INSERT INTO viagens (id,codigo,versao,conteudo) VALUES (?,?,?,?)',
      v.id,
      v.codigo,
      v.versao,
      JSON.stringify(v)
    )
  }
  atualizar(v, versao) {
    return this.gravar(
      'UPDATE viagens SET conteudo=?,versao=? WHERE id=? AND versao=?',
      JSON.stringify(v),
      v.versao,
      v.id,
      versao
    )
  }
  excluir(id, versao) {
    return this.gravar('DELETE FROM viagens WHERE id=? AND versao=?', id, versao)
  }
}
