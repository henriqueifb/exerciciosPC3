import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { criarApp } from '../src/app.js'
import { bancoLocal } from '../src/daos/local.js'
import { dividir } from '../src/services/balanco.js'
import { MongoDAO } from '../src/daos/MongoDAO.js'
import mongoose from 'mongoose'

const chave = () => randomBytes(32).toString('hex')
const ana = chave(),
  bia = chave()
const novo = {
  nome: 'Férias',
  destino: 'Recife',
  inicio: '2027-02-01',
  fim: '2027-02-10',
  organizador: { nome: 'Ana' },
}
let dao, servidor, url
before(async () => {
  dao = process.env.MONGO_TESTE
    ? await MongoDAO.conectar(process.env.MONGO_TESTE)
    : bancoLocal(':memory:')
  servidor = criarApp(() => dao).listen(0, '127.0.0.1')
  await new Promise((resolve) => servidor.once('listening', resolve))
  url = 'http://127.0.0.1:' + servidor.address().port + '/api'
})
after(async () => {
  servidor?.close()
  dao?.db?.close()
  await mongoose.disconnect()
})
async function pedir(metodo, rota, status, dados, v, token = ana) {
  const headers = { 'Content-Type': 'application/json', 'X-Voyfin-Chave': token }
  if (v) headers['If-Match'] = '"' + v.versao + '"'
  const r = await fetch(url + rota, { method: metodo, headers, body: JSON.stringify(dados) })
  const obj = r.status === 204 ? null : await r.json()
  assert.equal(r.status, status, metodo + ' ' + rota + ' ' + JSON.stringify(obj))
  return obj
}

test('dividir em centavos sempre preserva o total', () => {
  assert.deepEqual(
    dividir(1000, ['a', 'b', 'c']).map((c) => c.centavos),
    [334, 333, 333]
  )
  for (let n = 1; n <= 60; n++) {
    const partes = dividir(
      123481,
      Array.from({ length: n }, (_, i) => i)
    )
    assert.equal(
      partes.reduce((t, c) => t + c.centavos, 0),
      123481
    )
  }
})
test('saúde da API e proteção dos dados de cada navegador', async () => {
  assert.equal((await pedir('GET', '/saude', 200)).armazenamento, dao.tipo)
  await pedir('GET', '/viagens', 401, undefined, null, '')
  assert.deepEqual(await pedir('GET', '/viagens', 200), [])
})
test('valida campos e datas civis inclusive fevereiro', async () => {
  for (const inicio of ['2027-02-29', '2027-02-11', ''])
    await pedir('POST', '/viagens', 400, { ...novo, inicio })
  await pedir('POST', '/viagens', 400, { ...novo, nome: '  ' })
})
test('cria, lista, edita e remove viagem com controle de versão', async () => {
  const v = await pedir('POST', '/viagens', 201, novo)
  const rota = '/viagens/' + v.id
  assert.equal((await pedir('GET', '/viagens', 200))[0].nome, 'Férias')
  await pedir('GET', rota, 404, undefined, null, bia)
  await pedir('PUT', rota, 428, novo)
  const v2 = await pedir('PUT', rota, 200, { ...novo, nome: 'Férias em família' }, v)
  assert.equal((await pedir('GET', rota, 200)).nome, 'Férias em família')
  await pedir('DELETE', rota, 409, undefined, v)
  await pedir('DELETE', rota, 204, undefined, v2)
  await pedir('GET', rota, 404)
})
test('participantes, despesas, edição, rateio, acerto parcial, estorno e exclusão', async () => {
  let v = await pedir('POST', '/viagens', 201, novo)
  const raiz = '/viagens/' + v.id
  const pessoas = raiz + '/participantes',
    gastos = raiz + '/despesas',
    pagamentos = raiz + '/pagamentos'
  await pedir('DELETE', pessoas + '/' + v.meuId, 409, undefined, v)
  v = await pedir('POST', pessoas, 201, { nome: 'Bia' }, v)
  const id = v.participantes[1].id
  v = await pedir('PUT', pessoas + '/' + id, 200, { nome: 'Beatriz' }, v)
  assert.equal((await pedir('GET', pessoas + '/' + id, 200)).nome, 'Beatriz')
  await pedir('POST', pessoas, 409, { nome: 'Beatriz' }, v)
  const despesa = {
    descricao: 'Transporte',
    categoria: 'transporte',
    centavos: 10000,
    pagador: v.meuId,
    dividirEntre: [v.meuId, id],
    data: '2027-02-02',
  }
  for (const invalido of [
    { pagador: 'outro' },
    { dividirEntre: [] },
    { dividirEntre: [id, id] },
    { dividirEntre: ['fora'] },
    { centavos: 0 },
    { centavos: -1 },
    { centavos: 0.25 },
  ]) {
    await pedir('POST', gastos, 400, { ...despesa, ...invalido }, v)
  }
  v = await pedir('POST', gastos, 201, despesa, v)
  const item = gastos + '/' + v.despesas[0].id
  assert.deepEqual(
    v.balanco.saldos.map((p) => p.saldo),
    [5000, -5000]
  )
  assert.equal((await pedir('GET', item, 200)).descricao, 'Transporte')
  await pedir('DELETE', pessoas + '/' + id, 409, undefined, v)
  v = await pedir('PUT', item, 200, { ...despesa, centavos: 12000 }, v)
  const pagar = { ...v.balanco.acertos[0], data: '2027-02-03' }
  assert.equal(pagar.centavos, 6000)
  await pedir('POST', pagamentos, 400, { ...pagar, centavos: 6001 }, v)
  v = await pedir('POST', pagamentos, 201, { ...pagar, centavos: 1000 }, v)
  assert.equal(v.balanco.acertos[0].centavos, 5000)
  v = await pedir('POST', pagamentos, 201, { ...pagar, centavos: 5000 }, v)
  assert.deepEqual(
    v.balanco.saldos.map((p) => p.saldo),
    [0, 0]
  )
  for (const p of v.pagamentos)
    v = await pedir('DELETE', pagamentos + '/' + p.id, 200, undefined, v)
  v = await pedir('DELETE', item, 200, undefined, v)
  v = await pedir('DELETE', pessoas + '/' + id, 200, undefined, v)
  assert.equal(v.participantes.length, 1)
  await pedir('DELETE', raiz, 204, undefined, v)
})
test('roteiro respeita as datas da viagem e mantém as alterações', async () => {
  let v = await pedir('POST', '/viagens', 201, novo)
  const raiz = '/viagens/' + v.id,
    rota = raiz + '/eventos'
  const evento = { titulo: 'Praia', data: '2027-02-02', tipo: 'passeio' }
  await pedir('POST', rota, 400, { ...evento, data: '2027-02-15' }, v)
  v = await pedir('POST', rota, 201, evento, v)
  const item = rota + '/' + v.eventos[0].id
  await pedir('PUT', raiz, 409, { ...novo, inicio: '2027-02-03' }, v)
  v = await pedir('PUT', item, 200, { ...evento, hora: '09:00' }, v)
  assert.equal((await pedir('GET', item, 200)).hora, '09:00')
  v = await pedir('DELETE', item, 200, undefined, v)
  assert.deepEqual(v.eventos, [])
  await pedir('DELETE', raiz, 204, undefined, v)
})
test('convite, acesso limitado do convidado e saída', async () => {
  const v = await pedir('POST', '/viagens', 201, novo)
  const rota = '/viagens/' + v.id
  await pedir('POST', '/convites', 404, { codigo: 'errado' }, null, bia)
  const convite = { codigo: v.codigo }
  const previa = await pedir('POST', '/convites', 200, convite, null, bia)
  assert.ok(!previa.participantes && !previa.despesas)
  const convidado = await pedir(
    'POST',
    '/convites',
    201,
    { ...convite, confirmar: true, participante: { nome: 'Bia' } },
    null,
    bia
  )
  assert.ok(!convidado.codigo && !convidado.participantes.some((p) => p.acesso))
  await pedir('DELETE', rota, 403, undefined, convidado, bia)
  await pedir('DELETE', rota + '/participantes/' + convidado.meuId, 204, undefined, convidado, bia)
  await pedir('GET', rota, 404, undefined, null, bia)
  await pedir('DELETE', rota, 204, undefined, await pedir('GET', rota, 200))
})
test('exemplo repetido é reutilizado, saldos fecham e a exclusão remove os itens', async () => {
  const v = await pedir('POST', '/exemplo', 201)
  assert.equal((await pedir('POST', '/exemplo', 200)).id, v.id)
  assert.equal(
    v.balanco.saldos.reduce((s, p) => s + p.saldo, 0),
    0
  )
  assert.equal(v.balanco.total, 341600)
  assert.deepEqual(await pedir('GET', '/viagens', 200, undefined, null, bia), [])
  await pedir('DELETE', '/viagens/' + v.id, 204, undefined, v)
  await pedir('GET', '/viagens/' + v.id + '/despesas', 404)
})
