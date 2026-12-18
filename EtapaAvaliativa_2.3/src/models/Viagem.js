// O domínio é JavaScript puro. As mesmas regras atendem a API e os testes.
export class Erro extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem)
    this.status = status
  }
}

export function exigir(condicao, mensagem, status) {
  if (!condicao) throw new Erro(mensagem, status)
}

export const categorias = [
  'hospedagem',
  'alimentacao',
  'transporte',
  'passeio',
  'compras',
  'outros',
]
const capas = ['rio', 'praia', 'lago', 'montanha', 'balao', 'cidade', 'japao', 'mar']
const tipos = ['voo', 'hospedagem', 'passeio', 'reserva', 'transporte', 'outro']
export const novoId = () => crypto.randomUUID()

function texto(str, rotulo, limite = 80, obrigatorio = true) {
  if (!obrigatorio && str == null) return ''
  exigir(
    typeof str === 'string' && (!obrigatorio || str.trim().length),
    'Preencha o campo ' + rotulo + '.'
  )
  exigir(str.trim().length <= limite, rotulo + ' deve ter até ' + limite + ' caracteres.')
  return str.trim()
}

function data(valor) {
  exigir(
    typeof valor === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(valor) &&
      !isNaN(Date.parse(valor)) &&
      new Date(valor).toISOString().slice(0, 10) === valor &&
      valor >= '1900-01-01' &&
      valor <= '2200-12-31',
    'Informe uma data válida.'
  )
  return valor // Uma data civil não tem hora. A string ISO evita mudar de dia pelo fuso.
}

function dinheiro(valor) {
  exigir(
    Number.isSafeInteger(valor) && valor > 0 && valor <= 9999999999,
    'Use um valor positivo de até R$ 99.999.999,99.'
  )
  return valor
}

export class Participante {
  constructor(dados, id = novoId(), acesso = null) {
    this.id = id
    this.nome = texto(dados.nome, 'Nome', 60)
    this.email = texto(dados.email, 'E-mail', 150, false).toLowerCase()
    exigir(!this.email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email), 'Confira o e-mail.')
    this.acesso = acesso // Hash da chave do navegador. Nunca vai na resposta da API.
  }
}

export class Despesa {
  constructor(dados, viagem, id = novoId()) {
    this.id = id
    this.descricao = texto(dados.descricao, 'Descrição', 100)
    this.centavos = dinheiro(dados.centavos)
    this.data = data(dados.data)
    exigir(categorias.includes(dados.categoria), 'Escolha a categoria da despesa.')
    this.categoria = dados.categoria
    const existe = (pid) => viagem.participantes.some((p) => p.id === pid)
    exigir(existe(dados.pagador), 'Escolha quem pagou nesta viagem.')
    this.pagador = dados.pagador
    const ids = dados.dividirEntre
    exigir(
      Array.isArray(ids) && ids.length > 0 && ids.every(existe) && new Set(ids).size === ids.length,
      'Selecione os participantes da divisão, sem repetir nomes.'
    )
    this.dividirEntre = [...ids]
  }
}

export class Evento {
  constructor(dados, viagem, id = novoId()) {
    this.id = id
    this.titulo = texto(dados.titulo, 'Título', 100)
    this.data = data(dados.data)
    exigir(
      this.data >= viagem.inicio && this.data <= viagem.fim,
      'O evento precisa ocorrer durante a viagem.'
    )
    this.hora = texto(dados.hora, 'Horário', 5, false)
    exigir(!this.hora || /^([01]\d|2[0-3]):[0-5]\d$/.test(this.hora), 'Confira o horário.')
    this.local = texto(dados.local, 'Local', 120, false)
    this.descricao = texto(dados.descricao, 'Observações', 400, false)
    exigir(tipos.includes(dados.tipo), 'Escolha o tipo de evento.')
    this.tipo = dados.tipo
  }
}

export class Pagamento {
  constructor(dados) {
    this.id = novoId()
    this.de = dados.de
    this.para = dados.para
    this.centavos = dinheiro(dados.centavos)
    this.data = data(dados.data)
  }
}

export class Viagem {
  constructor(dados, acesso) {
    this.id = novoId()
    this.versao = 1
    this.codigo = novoId().replaceAll('-', '').slice(0, 20).toUpperCase()
    this.criadaEm = new Date().toISOString()
    this.despesas = []
    this.eventos = []
    this.pagamentos = []
    const criador = new Participante(dados.organizador || {}, novoId(), acesso)
    this.organizadorId = criador.id
    this.participantes = [criador]
    this.editar(dados)
  }

  static carregar(registro) {
    return Object.assign(Object.create(Viagem.prototype), registro)
  }

  editar(dados) {
    this.nome = texto(dados.nome, 'Nome da viagem')
    this.destino = texto(dados.destino, 'Destino')
    this.inicio = data(dados.inicio)
    this.fim = data(dados.fim)
    exigir(this.inicio <= this.fim, 'A data final precisa ser igual ou posterior à data inicial.')
    exigir(
      this.eventos.every((e) => e.data >= this.inicio && e.data <= this.fim),
      'Há eventos fora das novas datas. Ajuste o roteiro antes de salvar.',
      409
    )
    this.capa = dados.capa || 'praia'
    exigir(capas.includes(this.capa), 'Selecione uma das capas disponíveis.')
  }

  salvarPessoa(dados, anterior, acesso = null) {
    const pessoa = new Participante(dados, anterior?.id, anterior ? anterior.acesso : acesso)
    const outros = this.participantes.filter((p) => p.id !== pessoa.id)
    exigir(
      !outros.some(
        (p) =>
          p.nome.toLowerCase() === pessoa.nome.toLowerCase() ||
          (pessoa.email && pessoa.email === p.email)
      ),
      'Já existe um participante com esse nome ou e-mail.',
      409
    )
    if (anterior) Object.assign(anterior, pessoa)
    else {
      exigir(outros.length < 60, 'Esta viagem já tem 60 participantes.')
      this.participantes.push(pessoa)
    }
    return pessoa
  }

  removerPessoa(id) {
    exigir(id !== this.organizadorId, 'O organizador precisa continuar na viagem.', 409)
    const emUso =
      this.despesas.some((d) => d.pagador === id || d.dividirEntre.includes(id)) ||
      this.pagamentos.some((p) => p.de === id || p.para === id)
    exigir(
      !emUso,
      'Este participante está vinculado a despesas ou pagamentos. Ajuste esses registros antes de removê-lo.',
      409
    )
    this.participantes = this.participantes.filter((p) => p.id !== id)
  }
}
