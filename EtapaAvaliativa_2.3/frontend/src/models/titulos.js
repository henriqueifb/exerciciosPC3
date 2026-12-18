export const singular = {
  viagens: 'viagem',
  despesas: 'despesa',
  participantes: 'participante',
  eventos: 'evento',
  pagamentos: 'pagamento',
}
export function tituloForm({ tipo, item = {}, recurso }) {
  if (tipo === 'detalhe') return item.descricao
  if (tipo === 'entrar') return 'Entrar com código'
  if (tipo === 'convite') return 'Convidar para a viagem'
  if (tipo === 'ajuda') return 'Como funciona o VoyFin'
  if (tipo === 'sair') return 'Sair da viagem?'
  if (tipo === 'excluir')
    return (recurso === 'pagamentos' ? 'Desfazer ' : 'Excluir ') + singular[recurso] + '?'
  if (tipo === 'pagamentos') return 'Registrar pagamento'
  if (item.id) return 'Editar ' + singular[tipo]
  return {
    viagens: 'Nova viagem',
    despesas: 'Nova despesa',
    participantes: 'Novo participante',
    eventos: 'Novo evento',
  }[tipo]
}
