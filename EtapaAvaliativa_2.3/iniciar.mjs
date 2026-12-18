// Iniciador local opcional. O frontend e o backend também funcionam separadamente.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const raiz = fileURLToPath(new URL('.', import.meta.url))
const windows = process.platform === 'win32'
function npm(pasta, ...args) {
  const opcoes = {cwd: join(raiz, pasta), stdio: 'inherit'}
  const r = windows
    ? spawnSync('cmd.exe', ['/d','/c','npm', ...args], opcoes)
    : spawnSync('npm', args, opcoes)
  if (r.error || r.status !== 0) {
    console.error('Falha em '+pasta+'. Verifique se instalou o Node.js 24 com npm e se tem internet.')
    process.exit(1)
  }
}
if (Number(process.versions.node.split('.')[0]) < 22) {
  console.error('Instale o Node.js 24 e tente de novo.')
  process.exit(1)
}
for (const pasta of ['backend','frontend']) {
  if (!existsSync(join(raiz,pasta,'node_modules','.package-lock.json'))) {
    console.log('Instalando as dependências de ' + pasta + '...')
    npm(pasta,'ci','--no-fund','--no-audit')
  }
}
npm('frontend','run','build')
process.chdir(join(raiz,'backend'))
const require = createRequire(new URL('./backend/package.json', import.meta.url))
const express = require('express')
const {default: api} = await import('./backend/src/app.js')
const app = express()
app.use(express.static(join(raiz,'frontend','dist')))
app.use(api)
const porta = Number(process.env.PORT || 3001)
app.listen(porta,'127.0.0.1',() => {
  console.log('\nAbra http://127.0.0.1:' + porta + ' no navegador.')
  console.log('Mantenha esta janela aberta. Use Ctrl+C para encerrar.')
}).on('error', erro=>{
  console.error(erro.code === 'EADDRINUSE' ? 'A porta já está ocupada. Verifique se o VoyFin já está aberto.' : erro.message)
  process.exitCode=1
})
