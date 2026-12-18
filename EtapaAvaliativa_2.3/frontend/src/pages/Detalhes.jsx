import React, { useState } from 'react'
import { Select } from 'antd'
import {
  CalendarDays,
  Copy,
  Search,
  Users,
  ReceiptText,
  CheckCircle2,
  MapPin,
  Clock3,
  RotateCcw,
  ArrowRight,
  PencilLine,
  Trash2,
} from 'lucide-react'
import { Avatar, LinhaDespesa, Opcoes, Vazio } from '../components/Comuns'
import { categorias, dia, nome, tipos, reais, porData, eAdmin, pessoas } from '../models/formatos'

export function Despesas({ v, abrir, filtro }) {
  const [termo, setTermo] = useState('')
  const [categoria, setCategoria] = useState(filtro || '')
  const [ordem, setOrdem] = useState('data')
  const texto = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const lista = porData(v).filter(
    (d) =>
      (!categoria || d.categoria === categoria) &&
      texto(d.descricao + ' ' + nome(v, d.pagador)).includes(texto(termo.trim()))
  )
  if (ordem === 'valor') lista.sort((a, b) => b.centavos - a.centavos)
  const soma = lista.reduce((s, d) => s + d.centavos, 0)
  return (
    <section className="painel bloco">
      <div className="tit">
        <h2>Despesas da viagem</h2>
        <strong>{reais(soma)}</strong>
      </div>
      <div className="filtros">
        <label className="campo-busca">
          <Search size={18} />
          <input
            type="search"
            placeholder="Buscar por despesa ou pagador"
            aria-label="Buscar despesas"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
          />
        </label>
        <Select
          aria-label="Filtrar categoria"
          value={categoria}
          onChange={setCategoria}
          options={[
            { value: '', label: 'Todas as categorias' },
            ...Object.entries(categorias).map(([id, c]) => ({ value: id, label: c.nome })),
          ]}
        />
        <Select
          aria-label="Ordenar despesas"
          value={ordem}
          onChange={setOrdem}
          options={[
            { value: 'data', label: 'Mais recentes' },
            { value: 'valor', label: 'Maior valor' },
          ]}
        />
      </div>
      {lista.map((d) => (
        <LinhaDespesa key={d.id} item={d} v={v} abrir={abrir} />
      ))}
      {!lista.length &&
        (v.despesas.length ? (
          <Vazio
            icone={Search}
            titulo="Nenhum resultado"
            texto="Confira o termo de busca e a categoria escolhida."
          />
        ) : (
          <Vazio
            icone={ReceiptText}
            titulo="Nenhuma despesa registrada"
            texto="Adicione um gasto para dividir o valor com o grupo."
            criar={() => abrir('despesas')}
            acao="Nova despesa"
          />
        ))}
    </section>
  )
}

export function Participantes({ v, abrir }) {
  const admin = eAdmin(v)
  return (
    <section className="painel bloco">
      <div className="tit">
        <h2>Participantes da viagem</h2>
        {admin && (
          <button className="link" onClick={() => abrir('convite')}>
            <Copy size={16} />
            Compartilhar convite
          </button>
        )}
      </div>
      {v.participantes.map((p) => {
        const proprio = v.meuId === p.id
        const organizador = v.organizadorId === p.id
        return (
          <div className="linha pessoa" key={p.id}>
            <Avatar p={p} v={v} />
            <div className="nome-linha">
              <strong>
                {p.nome}
                {proprio ? ' (você)' : ''}
              </strong>
              {p.email && <small>{p.email}</small>}
            </div>
            {organizador && <span className="etiqueta">Organizador</span>}
            <Opcoes
              rotulo={p.nome}
              editar={admin || proprio ? () => abrir('participantes', p) : null}
              apagar={admin && !organizador ? () => abrir('excluir', p, 'participantes') : null}
            />
          </div>
        )
      })}
    </section>
  )
}

export function Roteiro({ v, abrir }) {
  const eventos = [...v.eventos].sort((a, b) =>
    (a.data + (a.hora || '99')).localeCompare(b.data + (b.hora || '99'))
  )
  return (
    <section className="painel bloco">
      <div className="tit">
        <h2>Roteiro da viagem</h2>
      </div>
      {!eventos.length && (
        <Vazio
          icone={CalendarDays}
          titulo="Roteiro em aberto"
          texto="Registre um voo, uma reserva ou um passeio."
          criar={() => abrir('eventos')}
          acao="Novo evento"
        />
      )}
      {eventos.map((e, i) => {
        const { Icone, nome: tipo } = tipos[e.tipo]
        return (
          <React.Fragment key={e.id}>
            {eventos[i - 1]?.data !== e.data && <h3 className="dia">{dia(e.data, true)}</h3>}
            <div className="linha evento">
              <span className="quadrado verde">
                <Icone size={20} />
              </span>
              <div className="nome-linha">
                <strong>{e.titulo}</strong>
                <div className="info-evento">
                  {tipo}
                  {e.hora && (
                    <span>
                      <Clock3 size={14} />
                      {e.hora}
                    </span>
                  )}
                  {e.local && (
                    <span>
                      <MapPin size={14} />
                      {e.local}
                    </span>
                  )}
                </div>
                {e.descricao && <small>{e.descricao}</small>}
              </div>
              <Opcoes
                rotulo={e.titulo}
                editar={() => abrir('eventos', e)}
                apagar={() => abrir('excluir', e, 'eventos')}
              />
            </div>
          </React.Fragment>
        )
      })}
    </section>
  )
}

export function Balanco({ v, abrir }) {
  const { saldos, acertos } = v.balanco
  const pode = (p) => eAdmin(v) || [p.de, p.para].includes(v.meuId)
  return (
    <div className="colunas balanco">
      <section className="painel bloco">
        <div className="tit">
          <h2>Saldo por participante</h2>
        </div>
        {saldos.map((p, i) => (
          <div key={p.id} className="linha pessoa">
            <Avatar p={v.participantes[i]} v={v} />
            <div className="nome-linha">
              <strong>
                {nome(v, p.id)}
                {v.meuId === p.id ? ' (você)' : ''}
              </strong>
              <small>
                Pagou {reais(p.pago)} · Parte de {reais(p.parte)}
              </small>
            </div>
            <div className="valor-linha">
              <strong className={p.saldo < 0 ? 'debito' : 'credito'}>
                {reais(Math.abs(p.saldo))}
              </strong>
              <small>{p.saldo < 0 ? 'A pagar' : p.saldo > 0 ? 'A receber' : 'Em dia'}</small>
            </div>
          </div>
        ))}
      </section>
      <section className="painel bloco">
        <div className="tit">
          <h2>Acerto de contas</h2>
        </div>
        {!acertos.length && (
          <Vazio
            icone={CheckCircle2}
            titulo="Tudo acertado!"
            texto="Não há pagamentos pendentes."
          />
        )}
        {acertos.map((a) => (
          <div className="linha acerto" key={a.de + a.para}>
            <div className="nome-linha">
              <strong>
                {nome(v, a.de)} <ArrowRight className="indica" size={16} aria-label="paga para" />{' '}
                {nome(v, a.para)}
              </strong>
              <small>{reais(a.centavos)}</small>
            </div>
            {pode(a) && (
              <button className="btn clara menor" onClick={() => abrir('pagamentos', a)}>
                Registrar
              </button>
            )}
          </div>
        ))}
      </section>
      {v.pagamentos.length > 0 && (
        <section className="painel bloco largo">
          <div className="tit">
            <h2>Pagamentos registrados</h2>
          </div>
          {v.pagamentos.map((p) => (
            <div key={p.id} className="linha acerto">
              <div className="nome-linha">
                <strong>
                  {nome(v, p.de)} pagou {reais(p.centavos)} a {nome(v, p.para)}
                </strong>
                <small>{dia(p.data, true)}</small>
              </div>
              {pode(p) && (
                <button className="link" onClick={() => abrir('excluir', p, 'pagamentos')}>
                  <RotateCcw size={16} />
                  Desfazer
                </button>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export function Detalhe({ v, item, abrir }) {
  const { Icone, nome: categoria } = categorias[item.categoria]
  const base = Math.floor(item.centavos / item.dividirEntre.length)
  return (
    <>
      <div className="recibo">
        <Icone size={25} />
        <strong>{reais(item.centavos)}</strong>
        <span>
          {categoria} · {dia(item.data, true)}
        </span>
      </div>
      <p>
        Pago por <strong>{nome(v, item.pagador)}</strong>
      </p>
      <h3>Divisão entre {pessoas(item.dividirEntre.length)}</h3>
      {item.dividirEntre.map((id, i) => (
        <div key={id} className="cota">
          <span>{nome(v, id)}</span>
          <strong>{reais(base + (i < item.centavos % item.dividirEntre.length ? 1 : 0))}</strong>
        </div>
      ))}
      <div className="rodape">
        <button className="btn perigo clara" onClick={() => abrir('excluir', item, 'despesas')}>
          <Trash2 size={16} />
          Excluir
        </button>
        <button className="btn" onClick={() => abrir('despesas', item)}>
          <PencilLine size={16} />
          Editar despesa
        </button>
      </div>
    </>
  )
}
