import React from 'react'
import { Dropdown } from 'antd'
import { MoreHorizontal, PencilLine, Trash2, Plus, Plane, Users } from 'lucide-react'
import { categorias, dia, reais, nome, inicial } from '../models/formatos'

export function Avatar({ p, v }) {
  const cores = [
    ['#cef3e6', '#076954'],
    ['#dae6ff', '#2b4f9b'],
    ['#ffe4cb', '#9a500f'],
    ['#e9defe', '#6441a3'],
    ['#ffdfed', '#9c3966'],
  ]
  const pos = v.participantes.findIndex((item) => item.id === p.id)
  const [background, color] = cores[pos % cores.length] || cores[0]
  return (
    <span className="avatar" style={{ background, color }} title={p.nome}>
      {inicial(p.nome)}
    </span>
  )
}
export function Grupo({ v }) {
  return (
    <span className="grupo">
      {v.participantes.slice(0, 4).map((p) => (
        <Avatar key={p.id} p={p} v={v} />
      ))}
      {v.participantes.length > 4 && (
        <span className="avatar sobra">+{v.participantes.length - 4}</span>
      )}
    </span>
  )
}

export function Opcoes({ rotulo, editar, apagar, extras = [], classe = '' }) {
  const items = [...extras]
  if (editar)
    items.push({ key: 'editar', label: 'Editar', icon: <PencilLine size={16} />, onClick: editar })
  if (apagar)
    items.push({
      key: 'excluir',
      label: 'Excluir',
      icon: <Trash2 size={16} />,
      danger: true,
      onClick: apagar,
    })
  if (!items.length) return null
  return (
    <Dropdown trigger={['click']} placement="bottomRight" menu={{ items }}>
      <button className={'icone opcoes ' + classe} aria-label={'Opções de ' + rotulo}>
        <MoreHorizontal size={21} />
      </button>
    </Dropdown>
  )
}

export function Vazio({ icone: Icone = Plane, titulo, texto, acao, criar }) {
  return (
    <section className="vazio">
      <Icone size={32} />
      <h3>{titulo}</h3>
      <p>{texto}</p>
      {criar && (
        <button className="btn" onClick={criar}>
          <Plus size={18} />
          {acao}
        </button>
      )}
    </section>
  )
}

export function LinhaDespesa({ item, v, abrir, compacta }) {
  const c = categorias[item.categoria]
  const Icone = c.Icone
  return (
    <div className="linha">
      <button className="abrir-despesa" onClick={() => abrir('detalhe', item)}>
        <span className="quadrado" style={{ background: c.fundo, color: c.tinta }}>
          <Icone size={21} />
        </span>
        <span className="nome-linha">
          <strong>{item.descricao}</strong>
          <small>Pago por {v.meuId === item.pagador ? 'você' : nome(v, item.pagador)}</small>
        </span>
        {!compacta && (
          <span className="pessoas-despesa">
            <Users size={15} />
            {item.dividirEntre.length}
          </span>
        )}
        <span className="valor-linha">
          <strong>{reais(item.centavos)}</strong>
          <small>{dia(item.data)}</small>
        </span>
      </button>
      {!compacta && (
        <Opcoes
          rotulo={item.descricao}
          editar={() => abrir('despesas', item)}
          apagar={() => abrir('excluir', item, 'despesas')}
        />
      )}
    </div>
  )
}
