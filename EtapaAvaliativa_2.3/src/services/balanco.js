// R$ 10,00 entre três pessoas vira 334 + 333 + 333 centavos.
export function dividir(centavos, ids) {
  const base = Math.floor(centavos / ids.length)
  const resto = centavos % ids.length
  return ids.map((id, i) => ({ id, centavos: base + (i < resto ? 1 : 0) }))
}

export function calcularBalanco(viagem) {
  const pessoas = new Map(
    viagem.participantes.map((p) => [p.id, { id: p.id, pago: 0, parte: 0, saldo: 0 }])
  )
  let total = 0
  const categorias = {}
  for (const d of viagem.despesas) {
    total += d.centavos
    categorias[d.categoria] = (categorias[d.categoria] || 0) + d.centavos
    const pagador = pessoas.get(d.pagador)
    pagador.pago += d.centavos
    pagador.saldo += d.centavos
    for (const cota of dividir(d.centavos, d.dividirEntre)) {
      const pessoa = pessoas.get(cota.id)
      pessoa.parte += cota.centavos
      pessoa.saldo -= cota.centavos
    }
  }
  for (const p of viagem.pagamentos) {
    pessoas.get(p.de).saldo += p.centavos
    pessoas.get(p.para).saldo -= p.centavos
  }
  const saldos = [...pessoas.values()]
  return { total, categorias, saldos, acertos: sugerirAcertos(saldos) }
}

// A simulação consome cópias. Os saldos exibidos só mudam com pagamentos reais.
function sugerirAcertos(saldos) {
  const pendentes = saldos.map((p) => ({ ...p })).sort((a, b) => a.saldo - b.saldo)
  const acertos = []
  let i = 0
  let j = pendentes.length - 1
  while (i < j && pendentes[i].saldo < 0 && pendentes[j].saldo > 0) {
    const de = pendentes[i]
    const para = pendentes[j]
    const centavos = Math.min(-de.saldo, para.saldo)
    acertos.push({ de: de.id, para: para.id, centavos })
    de.saldo += centavos
    para.saldo -= centavos
    if (!de.saldo) i++
    if (!para.saldo) j--
  }
  return acertos
}
