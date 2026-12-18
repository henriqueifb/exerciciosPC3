import React, { useState } from 'react'
import { Wallet, ChartPie, Scale, ReceiptText, Tag } from 'lucide-react'
import { categorias, reais, porData } from '../models/formatos'
import { LinhaDespesa, Vazio } from '../components/Comuns'

function Grafico({ v, ir }) {
  const [ativo, setAtivo] = useState(null)
  const { categorias: valores, total } = v.balanco
  if (!total)
    return (
      <Vazio
        icone={Tag}
        titulo="Sem gastos por enquanto"
        texto="O gráfico aparece quando você registrar a primeira despesa."
      />
    )
  const itens = Object.keys(valores).sort((a, b) => valores[b] - valores[a])
  let soma = 0
  const fatias = itens.map((id) => {
    const inicio = soma
    const tamanho = (valores[id] * 100) / total
    soma += tamanho
    return { id, inicio, tamanho, ...categorias[id] }
  })
  const destaque = fatias.find((f) => f.id === ativo)
  return (
    <div className="categorias">
      <div className="rosca">
        <svg viewBox="0 0 120 120" aria-label="Proporção das despesas por categoria" role="img">
          {fatias.map((f) => {
            const espaco = itens.length === 1 ? 0 : Math.min(0.52, f.tamanho * 0.09)
            return (
              <circle
                key={f.id}
                cx="60"
                cy="60"
                r="51"
                pathLength="100"
                stroke={f.cor}
                strokeWidth={f.id === ativo ? 16 : 13.5}
                fill="none"
                strokeDasharray={f.tamanho - espaco + ' ' + (100 - f.tamanho + espaco)}
                strokeDashoffset={-f.inicio}
                transform="rotate(-90 60 60)"
                opacity={destaque && f.id !== ativo ? 0.56 : 1}
                onMouseEnter={() => setAtivo(f.id)}
                onMouseLeave={() => setAtivo(null)}
                onClick={() => ir('despesas', f.id)}
              />
            )
          })}
        </svg>
        <div className="miolo">
          <small>{destaque?.nome || 'Total'}</small>
          <b>
            {destaque
              ? destaque.tamanho.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'
              : total > 9999999
                ? v.despesas.length + ' itens'
                : reais(total)}
          </b>
        </div>
      </div>
      <div className="legenda">
        {fatias.map((f) => (
          <button
            key={f.id}
            onClick={() => ir('despesas', f.id)}
            onMouseEnter={() => setAtivo(f.id)}
            onMouseLeave={() => setAtivo(null)}
            onFocus={() => setAtivo(f.id)}
            onBlur={() => setAtivo(null)}
          >
            <span className="bolinha" style={{ background: f.cor }} />
            {f.nome}
            <strong>{reais(valores[f.id])}</strong>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Totais({ v, ir }) {
  const eu = v.balanco.saldos.find((p) => p.id === v.meuId)
  const status = eu.saldo === 0 ? 'Em dia' : eu.saldo > 0 ? 'A receber' : 'A pagar'
  return (
    <div className="metricas">
      <button className="painel metrica" onClick={() => ir('despesas')}>
        <span className="quadrado verde">
          <Wallet />
        </span>
        <span>
          <small>Total de despesas</small>
          <b>{reais(v.balanco.total)}</b>
        </span>
      </button>
      <button className="painel metrica" onClick={() => ir('balanco')}>
        <span className="quadrado azul">
          <ChartPie />
        </span>
        <span>
          <small>Sua parte</small>
          <b>{reais(eu.parte)}</b>
        </span>
      </button>
      <button
        className={'painel metrica saldo ' + (eu.saldo < 0 ? 'neg' : '')}
        onClick={() => ir('balanco')}
      >
        <span className="quadrado">
          <Scale />
        </span>
        <span>
          <small>Seu saldo</small>
          <b>{reais(Math.abs(eu.saldo))}</b>
        </span>
        <span className="etiqueta">{status}</span>
      </button>
    </div>
  )
}

export default function Resumo({ v, abrir, ir }) {
  return (
    <>
      <Totais v={v} ir={ir} />
      <div className="colunas">
        <section className="painel bloco">
          <div className="tit">
            <h2>Últimas despesas</h2>
            {v.despesas.length > 0 && (
              <button className="link" onClick={() => ir('despesas')}>
                Ver todas
              </button>
            )}
          </div>
          {porData(v)
            .slice(0, 5)
            .map((d) => (
              <LinhaDespesa key={d.id} v={v} item={d} abrir={abrir} compacta />
            ))}
          {!v.despesas.length && (
            <Vazio
              icone={ReceiptText}
              titulo="Nenhuma despesa registrada"
              texto="Adicione o primeiro gasto e escolha quem vai dividir a conta."
              acao="Nova despesa"
              criar={() => abrir('despesas')}
            />
          )}
        </section>
        <section className="painel bloco gastos">
          <div className="tit">
            <h2>Gastos por categoria</h2>
          </div>
          <Grafico v={v} ir={ir} />
        </section>
      </div>
    </>
  )
}
