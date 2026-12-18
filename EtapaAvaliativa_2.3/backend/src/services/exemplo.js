import { Viagem, Despesa, Evento } from '../models/Viagem.js'

// Dados fictícios exclusivos de quem abriu a demonstração.
export function criarExemplo(acesso) {
  const v = new Viagem(
    {
      nome: 'Férias no Rio',
      destino: 'Rio de Janeiro, Brasil',
      inicio: '2026-12-14',
      fim: '2026-12-18',
      capa: 'rio',
      organizador: { nome: 'Marina Costa' },
    },
    acesso
  )
  v.exemplo = true
  for (const nome of ['Lucas Silva', 'Ana Lima', 'Pedro Alves']) v.salvarPessoa({ nome })
  const ids = v.participantes.map((p) => p.id)
  const itens = [
    ['Hotel em Copacabana', 'hospedagem', 168000, 0, '14'],
    ['Compras no mercado', 'compras', 15600, 2, '15'],
    ['Bondinho do Pão de Açúcar', 'passeio', 54000, 1, '16'],
    ['Almoço em Ipanema', 'alimentacao', 34800, 2, '16'],
    ['Passeio de barco', 'passeio', 32000, 3, '17'],
    ['Jantar em Santa Teresa', 'alimentacao', 27600, 0, '17'],
    ['Táxi para o hotel', 'transporte', 9600, 1, '18'],
  ]
  for (const [descricao, categoria, centavos, pagador, dia] of itens) {
    v.despesas.unshift(
      new Despesa(
        {
          descricao,
          categoria,
          centavos,
          pagador: ids[pagador],
          data: '2026-12-' + dia,
          dividirEntre: ids,
        },
        v
      )
    )
  }
  for (const [titulo, tipo, data, hora, local] of [
    ['Chegada ao Rio', 'voo', '2026-12-14', '11:20', 'Aeroporto Santos Dumont'],
    ['Check-in no hotel', 'hospedagem', '2026-12-14', '14:00', 'Copacabana'],
    ['Pão de Açúcar', 'passeio', '2026-12-16', '09:00', 'Praia Vermelha, Urca'],
    ['Passeio de barco', 'passeio', '2026-12-17', '10:00', 'Marina da Glória'],
  ])
    v.eventos.push(new Evento({ titulo, tipo, data, hora, local }, v))
  return v
}
