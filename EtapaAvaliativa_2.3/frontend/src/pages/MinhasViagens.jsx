import React from 'react'
import { CalendarDays, MapPin, Ticket, Luggage } from 'lucide-react'
import { Grupo, Opcoes, Vazio } from '../components/Comuns'
import { periodo, reais, eAdmin, pessoas } from '../models/formatos'

export default function MinhasViagens({ viagens, abrir, visitar, exemplo }) {
  return (
    <main className="container pagina-lista">
      <div className="topo-lista">
        <h1>Minhas viagens</h1>
        <button className="btn clara" onClick={() => abrir('entrar')}>
          <Ticket size={19} />
          Entrar com código
        </button>
      </div>
      {!viagens.length && (
        <div className="painel">
          <Vazio
            icone={Luggage}
            titulo="Planeje sua primeira viagem"
            texto="Comece pelo destino e pelas datas. Você pode incluir os participantes depois."
            criar={() => abrir('viagens')}
            acao="Nova viagem"
          />
        </div>
      )}
      <div className="cartoes">
        {viagens.map((v) => (
          <article className="cartao painel" key={v.id}>
            <button className="corpo-cartao" onClick={() => visitar(v.id)}>
              <img alt="" src={'/capas/' + v.capa + '.jpg'} />
              <span className="infos">
                <strong>{v.nome}</strong>
                <span>
                  <MapPin size={16} />
                  {v.destino}
                </span>
                <span>
                  <CalendarDays size={16} />
                  {periodo(v)}
                </span>
                <span className="base-cartao">
                  <Grupo v={v} />
                  <small>{pessoas(v.participantes.length)}</small>
                  <b>{reais(v.balanco.total)}</b>
                </span>
              </span>
            </button>
            {v.exemplo && <small className="rotulo-exemplo">Exemplo</small>}
            {eAdmin(v) && (
              <Opcoes
                classe="canto"
                rotulo={v.nome}
                editar={() => abrir('viagens', v, '', v)}
                apagar={() => abrir('excluir', v, 'viagens', v)}
              />
            )}
          </article>
        ))}
      </div>
      {!viagens.some((v) => v.exemplo && eAdmin(v)) && (
        <button className="link exemplo" onClick={exemplo}>
          Abrir viagem de exemplo
        </button>
      )}
    </main>
  )
}
