import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { atender } from './api.js'

let local
async function conectar() {
  if (process.env.MONGODB_URI) {
    const { MongoDAO } = await import('./daos/MongoDAO.js')
    return MongoDAO.conectar(process.env.MONGODB_URI)
  }
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error('Defina MONGODB_URI no servidor publicado.')
  }
  const { bancoLocal } = await import('./daos/local.js')
  return (local ||= bancoLocal())
}

export function criarApp(obterDAO = conectar) {
  const api = express()
  api.disable('x-powered-by')
  api.disable('etag')
  const origens = (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, ''))
  api.use(cors({ origin: origens, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }))
  api.use(express.json({ limit: '24kb' }))
  api.all('/', (req, res) => res.redirect('/api/saude'))
  api.use('/api', async (req, res) => {
    const { status, corpo } = await atender(
      {
        metodo: req.method,
        caminho: '/api' + req.path,
        chave: req.get('X-Voyfin-Chave'),
        versao: req.get('If-Match'),
        dados: req.body,
      },
      obterDAO
    )
    res.set('Cache-Control', 'no-store').status(status)
    if (status === 204) return res.end()
    res.json(corpo)
  })
  api.use((erro, req, res, next) => {
    res
      .status(erro.status === 413 ? 413 : 400)
      .json({ erro: 'O corpo JSON é inválido ou muito grande.' })
  })
  return api
}
export default criarApp()
