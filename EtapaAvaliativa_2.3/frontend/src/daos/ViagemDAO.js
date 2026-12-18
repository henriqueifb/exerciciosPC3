// O navegador guarda apenas uma chave anônima e preferências. A API guarda os registros.
function chaveDoNavegador() {
  let chave = localStorage.getItem('voyfin.chave')
  if (!chave) {
    const bytes = crypto.getRandomValues(new Uint8Array(32))
    chave = Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
    localStorage.setItem('voyfin.chave', chave)
  }
  return chave
}

export class ViagemDAO {
  constructor() {
    this.base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api'
  }
  async chamar(metodo, caminho, dados, versao) {
    const headers = { 'X-Voyfin-Chave': chaveDoNavegador() }
    if (versao != null) headers['If-Match'] = '"' + versao + '"'
    if (dados) headers['Content-Type'] = 'application/json'
    let resposta
    try {
      resposta = await fetch(this.base + caminho, {
        method: metodo,
        headers,
        body: JSON.stringify(dados),
        cache: 'no-store',
        signal: AbortSignal.timeout(20000),
      })
    } catch {
      throw new Error('Sem conexão com o servidor. Confira sua internet e tente novamente.')
    }
    if (resposta.status === 204) return null
    const corpo = await resposta.json().catch(() => null)
    if (!resposta.ok || !corpo) {
      const erro = new Error(
        corpo?.erro || 'A API não respondeu corretamente. Confira a configuração do servidor.'
      )
      erro.status = resposta.status
      throw erro
    }
    return corpo
  }
  listar() {
    return this.chamar('GET', '/viagens')
  }
  exemplo() {
    return this.chamar('POST', '/exemplo')
  }
  convite(codigo, participante) {
    return this.chamar('POST', '/convites', { codigo, confirmar: !!participante, participante })
  }
  criar(dados) {
    return this.chamar('POST', '/viagens', dados)
  }
  salvar(v, recurso, id, dados) {
    const base = '/viagens/' + v.id
    const rota = recurso === 'viagens' ? base : base + '/' + recurso + (id ? '/' + id : '')
    return this.chamar(id ? 'PUT' : 'POST', rota, dados, v.versao)
  }
  remover(v, recurso, id) {
    const base = '/viagens/' + v.id
    return this.chamar(
      'DELETE',
      recurso === 'viagens' ? base : base + '/' + recurso + '/' + id,
      undefined,
      v.versao
    )
  }
}
