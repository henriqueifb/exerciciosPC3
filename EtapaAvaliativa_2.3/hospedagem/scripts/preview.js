// O proxy da prévia entrega o React e a API no mesmo endereço.
import { createRequire } from 'node:module'
const front = createRequire(new URL('../frontend/package.json', import.meta.url))
const { createServer } = await import(front.resolve('vite'))
const api = (await import('../backend/src/app.js')).default
const args = process.argv.slice(2)
const arg = (nome) => (args.includes(nome) ? args[args.indexOf(nome) + 1] : undefined)
const porta = Number(arg('--port') || process.env.PORT || 5173)
const server = await createServer({
  root: 'frontend',
  server: {
    host: arg('--host') || '0.0.0.0',
    port: porta,
    strictPort: true,
    allowedHosts: true,
    proxy: {},
  },
  plugins: [
    {
      name: 'api-voyfin',
      configureServer(serv) {
        serv.middlewares.use((req, res, next) =>
          req.url.startsWith('/api/') ? api(req, res, next) : next()
        )
      },
    },
  ],
})
await server.listen()
server.printUrls()
