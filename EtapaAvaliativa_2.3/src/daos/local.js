import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { SQLiteDAO } from './SQLiteDAO.js'

export function bancoLocal(arquivo = 'dados/voyfin.sqlite') {
  if (arquivo !== ':memory:') mkdirSync(dirname(arquivo), { recursive: true })
  const db = new DatabaseSync(arquivo)
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  return new SQLiteDAO(db)
}
