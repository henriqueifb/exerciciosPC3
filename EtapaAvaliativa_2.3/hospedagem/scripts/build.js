import { createRequire } from 'node:module'
import { readdir, readFile, mkdir, copyFile, rm, cp } from 'node:fs/promises'
import { extname } from 'node:path'
const front = createRequire(new URL('../frontend/package.json', import.meta.url))
const { build } = front('esbuild')
const tipos = {
  '.js': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
}
const arquivos = {}
for (const f of await readdir('frontend/dist', { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue
  const path = f.parentPath + '/' + f.name
  const mime = tipos[extname(f.name)]
  if (!mime) throw new Error('Tipo de arquivo desconhecido ' + f.name)
  arquivos[path.slice('frontend/dist'.length)] = [mime, (await readFile(path)).toString('base64')]
}
await rm('dist', { recursive: true, force: true })
await mkdir('dist/.openai', { recursive: true })
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json')
await cp('drizzle', 'dist/drizzle', { recursive: true })
await build({
  entryPoints: ['scripts/worker.js'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/server/index.js',
  plugins: [
    {
      name: 'arquivos',
      setup(build) {
        build.onResolve({ filter: /arquivos\.embutidos\.json/ }, () => ({
          path: 'dados',
          namespace: 'memoria',
        }))
        build.onLoad({ filter: /.*/, namespace: 'memoria' }, () => ({
          contents: JSON.stringify(arquivos),
          loader: 'json',
        }))
      },
    },
  ],
})
