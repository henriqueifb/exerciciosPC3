import worker from '../dist/server/index.js'
import { bancoLocal } from '../backend/src/daos/local.js'
import { strict as assert } from 'node:assert'
import { randomBytes } from 'node:crypto'
const db = bancoLocal(':memory:').db
// Simula as assinaturas assíncronas da hospedagem, sobre SQLite real.
const DB = {
  prepare(sql) {
    const st = db.prepare(sql)
    return {
      async all() {
        return { results: st.all() }
      },
      bind(...p) {
        return {
          async all() {
            return { results: st.all(...p) }
          },
          async run() {
            return { meta: st.run(...p) }
          },
        }
      },
    }
  },
}
const headers = { 'X-Voyfin-Chave': randomBytes(32).toString('hex') }
const req = (path, method = 'GET', dados) =>
  worker.fetch(
    new Request('https://voyfin.test' + path, { method, headers, body: JSON.stringify(dados) }),
    { DB }
  )
const html = await (await req('/')).text()
assert(html.includes('VoyFin'))
for (const [, asset] of html.matchAll(/(?:src|href)="([^"]+)"/g))
  assert.equal((await req(asset)).status, 200)
assert((await (await req('/capas/rio.jpg')).arrayBuffer()).byteLength > 20000)
assert.equal((await (await req('/api/saude')).json()).status, 'ok')
const exemplo = await (await req('/api/exemplo', 'POST')).json()
assert.equal(exemplo.balanco.total, 341600)
assert.equal((await (await req('/api/viagens')).json())[0].id, exemplo.id)
console.log('Aplicação, API, banco e arquivos do frontend validados.')
const pessoa = { nome: 'Rita' }
headers['If-Match'] = '"' + exemplo.versao + '"'
const caminho = '/api/viagens/' + exemplo.id
const salvo = await req(caminho + '/participantes', 'POST', pessoa)
assert.equal(salvo.status, 201)
const alterado = await salvo.json()
assert.equal(alterado.participantes.at(-1).nome,'Rita')
headers['If-Match'] = '"' + alterado.versao + '"'
assert.equal((await req(caminho, 'DELETE')).status, 204)
assert.deepEqual(await (await req('/api/viagens')).json(), [])
console.log('Escrita, leitura e exclusão verificadas na compilação.')
