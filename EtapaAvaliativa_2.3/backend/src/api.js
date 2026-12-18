import { Erro, exigir, Viagem, Despesa, Evento, Pagamento } from './models/Viagem.js'
import { calcularBalanco } from './services/balanco.js'
import { criarExemplo } from './services/exemplo.js'

async function identificar(chave) {
  exigir(/^[a-f0-9]{64}$/.test(chave || ''), 'Chave do navegador ausente ou inválida.', 401)
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chave))
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('')
}

function apresentar(v, acesso) {
  const eu = v.participantes.find((p) => p.acesso === acesso)
  exigir(eu, 'Viagem não encontrada neste navegador.', 404)
  const { codigo, participantes, ...dados } = v
  return {
    ...dados,
    meuId: eu.id,
    codigo: eu.id === v.organizadorId ? codigo : undefined,
    participantes: participantes.map(({ id, nome, email }) => ({ id, nome, email })),
    balanco: calcularBalanco(v),
  }
}

function requerido(lista, id) {
  const item = lista.find((item) => item.id === id)
  exigir(item, 'Registro não encontrado.', 404)
  return item
}

function somenteOrganizador(admin) {
  exigir(admin, 'Apenas o organizador pode fazer essa alteração.', 403)
}

// Cada recurso é filho de uma viagem. O ID da URL determina a qual grupo ele pertence.
function alterarItem(v, recurso, id, metodo, dados, eu) {
  const admin = eu.id === v.organizadorId
  const anterior = id ? requerido(v[recurso], id) : null
  if (recurso === 'participantes') {
    if (!admin) exigir(id === eu.id, 'Somente o organizador pode gerenciar outras pessoas.', 403)
    if (metodo === 'DELETE') v.removerPessoa(id)
    else v.salvarPessoa(dados, anterior)
    return
  }

  if (recurso === 'pagamentos') {
    exigir(metodo !== 'PUT', 'Para corrigir um pagamento, desfaça e registre novamente.', 405)
    const { de, para } = anterior || dados
    exigir(admin || eu.id === de || eu.id === para, 'Você não participa deste acerto.', 403)
    if (metodo === 'POST') {
      const pagamento = new Pagamento(dados)
      const sugestao = calcularBalanco(v).acertos.find((a) => a.de === de && a.para === para)
      exigir(
        sugestao && pagamento.centavos <= sugestao.centavos,
        'Valor superior ao acerto pendente ou acerto inválido.'
      )
      v.pagamentos.unshift(pagamento)
      return
    }
  }

  if (metodo === 'DELETE') {
    v[recurso] = v[recurso].filter((item) => item.id !== id)
    return
  }
  const item = recurso === 'despesas' ? new Despesa(dados, v, id) : new Evento(dados, v, id)
  if (anterior) Object.assign(anterior, item)
  else v[recurso].unshift(item)
}

async function executar({ metodo, caminho, chave, versao, dados = {} }, conectar) {
  const [api, rota, id, recurso, filho, ...resto] = caminho.split('/').filter(Boolean)
  exigir(api === 'api' && !resto.length, 'Rota não encontrada.', 404)
  if ((!rota || rota === 'saude') && !id && metodo === 'GET') {
    const dao = await conectar()
    await dao.verificar()
    return {
      status: 200,
      corpo: {
        nome: 'VoyFin API',
        status: 'ok',
        armazenamento: dao.tipo,
        recursos: [
          '/api/viagens',
          '/api/viagens/:id/participantes',
          '/api/viagens/:id/despesas',
          '/api/viagens/:id/eventos',
          '/api/viagens/:id/pagamentos',
        ],
      },
    }
  }
  const acesso = await identificar(chave)
  exigir(
    dados && typeof dados === 'object' && !Array.isArray(dados),
    'O corpo deve ser um objeto JSON.'
  )
  const dao = await conectar()
  const enviar = (v, status = 200) => ({ status, corpo: apresentar(v, acesso) })
  const conflito = 'A viagem mudou em outra tela. Atualize os dados e tente novamente.'
  async function salvar(v) {
    const anterior = v.versao++
    exigir(JSON.stringify(v).length < 350000, 'Esta viagem chegou ao limite de registros.', 413)
    exigir(await dao.atualizar(v, anterior), conflito, 409)
  }

  if (rota === 'convites' && !id && metodo === 'POST') {
    const codigo = typeof dados.codigo === 'string' ? dados.codigo.trim().toUpperCase() : ''
    const v = /^[0-9A-F]{20}$/.test(codigo) ? await dao.porCodigo(codigo) : null
    exigir(v, 'Código de viagem inválido ou expirado.', 404)
    if (v.participantes.some((p) => p.acesso === acesso)) return enviar(v)
    if (!dados.confirmar) {
      const { nome, destino, inicio, fim, capa } = v
      return { status: 200, corpo: { nome, destino, inicio, fim, capa } }
    }
    Viagem.carregar(v).salvarPessoa(dados.participante || {}, null, acesso)
    await salvar(v)
    return enviar(v, 201)
  }
  if (rota === 'exemplo' && !id && metodo === 'POST') {
    const existentes = await dao.listar(acesso)
    const antigo = existentes.find((v) => v.exemplo && v.participantes[0].acesso === acesso)
    if (antigo) return enviar(antigo)
    const exemplo = criarExemplo(acesso)
    await dao.criar(exemplo)
    return enviar(exemplo, 201)
  }
  exigir(rota === 'viagens', 'Rota não encontrada.', 404)
  if (!id) {
    if (metodo === 'GET') {
      const registros = await dao.listar(acesso)
      return { status: 200, corpo: registros.map((v) => apresentar(v, acesso)) }
    }
    exigir(metodo === 'POST', 'Método inválido.', 405)
    const nova = new Viagem(dados, acesso)
    await dao.criar(nova)
    return enviar(nova, 201)
  }
  const registro = await dao.buscar(id)
  const eu = registro?.participantes.find((p) => p.acesso === acesso)
  exigir(eu, 'Viagem não encontrada neste navegador.', 404)
  const v = Viagem.carregar(registro)
  if (recurso)
    exigir(
      ['participantes', 'despesas', 'eventos', 'pagamentos'].includes(recurso),
      'Rota não encontrada.',
      404
    )
  if (metodo === 'GET') {
    const saida = apresentar(v, acesso)
    const lista = recurso ? saida[recurso] : saida
    return { status: 200, corpo: filho ? requerido(lista, filho) : lista }
  }
  exigir(versao != null, 'Envie a versão atual da viagem em If-Match.', 428)
  exigir(String(versao).replaceAll('"', '') === String(v.versao), conflito, 409)
  if (!recurso) {
    somenteOrganizador(eu.id === v.organizadorId)
    if (metodo === 'DELETE') {
      exigir(await dao.excluir(v.id, v.versao), conflito, 409)
      return { status: 204 }
    }
    exigir(metodo === 'PUT', 'Método inválido.', 405)
    v.editar(dados)
  } else {
    exigir(filho ? ['PUT', 'DELETE'].includes(metodo) : metodo === 'POST', 'Método inválido.', 405)
    alterarItem(v, recurso, filho, metodo, dados, eu)
  }
  await salvar(v)
  if (recurso === 'participantes' && metodo === 'DELETE' && filho === eu.id) return { status: 204 }
  return enviar(v, metodo === 'POST' ? 201 : 200)
}

export async function atender(pedido, conectar) {
  try {
    return await executar(pedido, conectar)
  } catch (erro) {
    if (erro instanceof Erro) return { status: erro.status, corpo: { erro: erro.message } }
    console.error('Falha interna na operação:', erro.name, erro.code || '')
    return {
      status: 503,
      corpo: { erro: 'Não foi possível acessar os dados da viagem. Tente novamente.' },
    }
  }
}
