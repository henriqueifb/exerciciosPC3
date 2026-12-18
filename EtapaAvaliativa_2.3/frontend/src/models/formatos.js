import {
  BedDouble,
  Utensils,
  CarFront,
  Ticket,
  ShoppingBag,
  Shapes,
  Plane,
  MapPin,
  CalendarClock,
} from 'lucide-react'

export const categorias = {
  hospedagem: {
    nome: 'Hospedagem',
    Icone: BedDouble,
    cor: '#00a37e',
    tinta: '#00765c',
    fundo: '#def7ee',
  },
  passeio: { nome: 'Passeios', Icone: Ticket, cor: '#8974dc', tinta: '#7454c1', fundo: '#f0ebff' },
  alimentacao: {
    nome: 'Alimentação',
    Icone: Utensils,
    cor: '#f9ad47',
    tinta: '#bd6507',
    fundo: '#fff2de',
  },
  transporte: {
    nome: 'Transporte',
    Icone: CarFront,
    cor: '#4c91ea',
    tinta: '#336fc9',
    fundo: '#e8f1ff',
  },
  compras: {
    nome: 'Compras',
    Icone: ShoppingBag,
    cor: '#e77992',
    tinta: '#bf4865',
    fundo: '#ffebf1',
  },
  outros: { nome: 'Outros', Icone: Shapes, cor: '#8293a7', tinta: '#4a6178', fundo: '#edf1f7' },
}
export const tipos = {
  voo: { nome: 'Voo', Icone: Plane },
  hospedagem: categorias.hospedagem,
  passeio: { nome: 'Passeio', Icone: MapPin },
  reserva: { nome: 'Reserva', Icone: CalendarClock },
  transporte: categorias.transporte,
  outro: { nome: 'Outro', Icone: Shapes },
}
export const capas = {
  praia: 'Praia',
  rio: 'Rio de Janeiro',
  lago: 'Lago',
  balao: 'Balões',
  montanha: 'Montanhas',
  cidade: 'Cidade',
  japao: 'Japão',
  mar: 'Pôr do sol',
}

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const reais = (n) => BRL.format(n / 100)
export const valorEditavel = (n) => (n ? (n / 100).toFixed(2).replace('.', ',') : '')
export function centavos(valor) {
  const s = String(valor)
    .trim()
    .replace(/^R\$\s*/, '')
  const numero =
    s.includes(',') && /^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s) ? s.replaceAll('.', '') : s
  if (!/^\d{1,8}([.,]\d{1,2})?$/.test(numero))
    throw new Error('Informe o valor em reais, por exemplo 45,90.')
  const [inteiro, fracao = ''] = numero.split(/[.,]/)
  const soma = Number(inteiro) * 100 + Number(fracao.padEnd(2, '0'))
  if (soma <= 0) throw new Error('Informe um valor acima de zero.')
  return soma
}

export function hoje() {
  const data = new Date()
  return [
    data.getFullYear(),
    String(data.getMonth() + 1).padStart(2, '0'),
    String(data.getDate()).padStart(2, '0'),
  ].join('-')
}
export function dia(iso, ano = false) {
  const formato = { day: '2-digit', month: 'short', year: ano ? 'numeric' : undefined }
  return new Date(iso + 'T12:00:00')
    .toLocaleDateString('pt-BR', formato)
    .replaceAll(' de ', ' ')
    .replace('.', '')
}
export function periodo({ inicio, fim }) {
  if (inicio === fim) return dia(fim, true)
  const de =
    inicio.slice(0, 7) === fim.slice(0, 7)
      ? inicio.slice(-2)
      : dia(inicio, inicio.slice(0, 4) !== fim.slice(0, 4))
  return de + ' a ' + dia(fim, true).replace(/ (.{3}) (\d{4})$/, ' de $1. de $2')
}
export const pessoa = (v, id) => v.participantes.find((p) => p.id === id)
export const nome = (v, id) => pessoa(v, id)?.nome || 'Participante'
export const inicial = (str) =>
  str
    .trim()
    .split(/\s+/)
    .filter((s, i, a) => i === 0 || i === a.length - 1)
    .map((s) => s[0])
    .join('')
    .toUpperCase()
export const eAdmin = (v) => v.organizadorId === v.meuId
export const pessoas = (n) => (n === 1 ? '1 pessoa' : n + ' pessoas')
export const curto = (nome) => nome.split(' ')[0]
export const porData = (v) => [...v.despesas].sort((a, b) => b.data.localeCompare(a.data))
