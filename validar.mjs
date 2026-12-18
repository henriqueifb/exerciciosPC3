// As mesmas regras atendem aos formulários e aos métodos set das classes.
export const regioes = {
  Norte: ['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'],
  Nordeste: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'],
  'Centro-Oeste': ['DF', 'GO', 'MT', 'MS'],
  Sudeste: ['ES', 'MG', 'RJ', 'SP'],
  Sul: ['PR', 'RS', 'SC'],
}
export const ufs = Object.values(regioes).flat().sort()
export const regiaoDe = (uf) => Object.keys(regioes).find((r) => regioes[r].includes(uf)) || ''
export const texto = (v, max = 120) => typeof v === 'string' && !!v.trim() && v.trim().length <= max
export const emailValido = (v) => texto(v, 160) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
export const digitos = (v) => String(v ?? '').replace(/\D/g, '')
export function numeroValido(v, min, max = min) {
  const n = digitos(v)
  return typeof v === 'string' && /^[\d.\s/()-]+$/.test(v) && n.length >= min && n.length <= max
}
export function dataValida(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v)) return false
  const [ano, mes, dia] = v.split('-').map(Number)
  const data = new Date(ano, mes - 1, dia)
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia &&
    data <= new Date()
  )
}
