import { atender } from '../backend/src/api.js'
import { SQLiteDAO } from '../backend/src/daos/SQLiteDAO.js'
import arquivos from './arquivos.embutidos.json'

export default {
  async fetch(request, env) {
    const caminho = new URL(request.url).pathname
    if (caminho === '/api' || caminho.startsWith('/api/')) {
      const headers = {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
      }
      const metodo = request.method
      const chave = request.headers.get('X-Voyfin-Chave')
      const versao = request.headers.get('If-Match')
      let dados = {}
      if (['POST', 'PUT'].includes(metodo)) {
        if (Number(request.headers.get('Content-Length')) > 24576)
          return new Response(null, { status: 413 })
        const texto = await request.text()
        if (texto.length > 24576) return new Response(null, { status: 413 })
        try {
          dados = texto ? JSON.parse(texto) : {}
        } catch {
          return Response.json({ erro: 'JSON inválido.' }, { status: 400, headers })
        }
      }
      const { status, corpo } = await atender(
        { metodo, caminho, dados, chave, versao },
        () => new SQLiteDAO(env.DB, true)
      )
      return new Response(corpo ? JSON.stringify(corpo) : null, { status, headers })
    }
    const url = caminho === '/' ? '/index.html' : caminho
    const arquivo = arquivos[url]
    if (!arquivo) return new Response('Página não encontrada', { status: 404 })
    const [mime, b64] = arquivo
    const raw = atob(b64)
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return new Response(bytes, {
      headers: {
        'Content-Type': mime,
        'Cache-Control': url === '/index.html' ? 'no-cache' : 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    })
  },
}
