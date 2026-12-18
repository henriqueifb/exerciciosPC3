import PFDAOLocal from './PFDAOLocal.mjs'
import PJDAOLocal from './PJDAOLocal.mjs'
export const daos = { pf: new PFDAOLocal(), pj: new PJDAOLocal() }
export function buscar(tipo, id) {
  if (!Object.hasOwn(daos, tipo)) return null
  return daos[tipo].listar().find((p) => String(p.id) === String(id)) ?? null
}
