import React, { useEffect, useRef, useState } from 'react'
import { App as AntApp, Modal, Dropdown, Spin } from 'antd'
import {
  Plane,
  Plus,
  BriefcaseBusiness,
  LayoutGrid,
  Users,
  CalendarDays,
  Scale,
  ReceiptText,
  UserPlus,
  LogOut,
  Ticket,
  CircleHelp,
  RefreshCw,
  MapPin,
  PencilLine,
  ChevronDown,
  UserRound,
} from 'lucide-react'
import { ViagemDAO } from './daos/ViagemDAO'
import { eAdmin, pessoa, periodo } from './models/formatos'
import { Avatar, Grupo, Opcoes } from './components/Comuns'
import { tituloForm } from './models/titulos'
const Formulario = React.lazy(() => import('./components/Formulario'))
import MinhasViagens from './pages/MinhasViagens'
import Resumo from './pages/Resumo'
import { Despesas, Participantes, Balanco, Roteiro } from './pages/Detalhes'

const api = new ViagemDAO()
const abas = {
  resumo: ['Visão geral', LayoutGrid, Resumo],
  despesas: ['Despesas', ReceiptText, Despesas],
  balanco: ['Balanço', Scale, Balanco],
  roteiro: ['Roteiro', CalendarDays, Roteiro],
  participantes: ['Participantes', Users, Participantes],
}
const sucesso = {
  viagens: 'Viagem salva.',
  despesas: 'Despesa salva.',
  eventos: 'Evento salvo.',
  participantes: 'Participante salvo.',
  pagamentos: 'Pagamento registrado.',
  entrar: 'Você entrou na viagem.',
  excluir: 'Registro excluído.',
  sair: 'Você saiu da viagem.',
}

function Cabecalho({ v, visitar, abrir, atualizar }) {
  const eu = v && pessoa(v, v.meuId)
  const menu = [
    ...(eu
      ? [
          {
            key: 'perfil',
            icon: <PencilLine size={16} />,
            label: 'Editar meu nome na viagem',
            onClick: () => abrir('participantes', eu),
          },
        ]
      : []),
    {
      key: 'entrar',
      icon: <Ticket size={16} />,
      label: 'Entrar com código',
      onClick: () => abrir('entrar'),
    },
    {
      key: 'atualizar',
      icon: <RefreshCw size={16} />,
      label: 'Atualizar dados',
      onClick: atualizar,
    },
    {
      key: 'ajuda',
      icon: <CircleHelp size={16} />,
      label: 'Como funciona',
      onClick: () => abrir('ajuda'),
    },
  ]
  return (
    <header className="cabecalho">
      <div className="container barra">
        <button className="marca" aria-label="VoyFin, minhas viagens" onClick={() => visitar()}>
          <span className="logo">
            <Plane size={24} strokeWidth={2.1} />
          </span>
          <span>
            Voy<span>Fin</span>
          </span>
        </button>
        <span className="separador" />
        <button className="minhas" onClick={() => visitar()}>
          <BriefcaseBusiness size={18} />
          Minhas viagens
        </button>
        <button className="btn nova" aria-label="Nova viagem" onClick={() => abrir('viagens')}>
          <Plus size={18} />
          Nova viagem
        </button>
        <Dropdown menu={{ items: menu }} placement="bottomRight" trigger={['click']}>
          <button className="perfil" aria-label="Menu de perfil">
            {eu ? (
              <Avatar p={eu} v={v} />
            ) : (
              <span className="avatar">
                <UserRound size={19} />
              </span>
            )}
            <ChevronDown size={16} />
          </button>
        </Dropdown>
      </div>
    </header>
  )
}

function Painel({ v, abrir, aba, ir, filtro }) {
  const admin = eAdmin(v)
  const Pagina = abas[aba][2]
  const acao =
    aba === 'roteiro'
      ? ['eventos', 'Novo evento']
      : aba === 'participantes' && admin
        ? ['participantes', 'Novo participante']
        : ['despesas', 'Nova despesa']
  return (
    <main className="container painel-viagem">
      <div
        className={'capa capa-' + v.capa}
        style={{ backgroundImage: 'url(/capas/' + v.capa + '.jpg)' }}
      >
        <div className="sombrinha" />
        <div className="dados-viagem">
          <span className="destino">
            <MapPin size={16} />
            {v.destino}
          </span>
          <h1>{v.nome}</h1>
          <div className="linha-capa">
            <span>
              <CalendarDays size={17} />
              {periodo(v)}
            </span>
            <i />
            <button className="ver-grupo" onClick={() => ir('participantes')}>
              <Grupo v={v} />
              <Users className="mini-usuarios" size={16} />
              {v.participantes.length}{' '}
              {v.participantes.length === 1 ? 'participante' : 'participantes'}
            </button>
          </div>
        </div>
        <div className="acoes-capa">
          {admin && (
            <button className="btn vidro" onClick={() => abrir('convite')}>
              <UserPlus size={17} />
              Convidar
            </button>
          )}
          <Opcoes
            rotulo="viagem"
            classe="vidro"
            editar={admin ? () => abrir('viagens', v) : null}
            apagar={admin ? () => abrir('excluir', v, 'viagens') : null}
            extras={
              !admin
                ? [
                    {
                      key: 'sair',
                      label: 'Sair da viagem',
                      danger: true,
                      icon: <LogOut size={16} />,
                      onClick: () => abrir('sair', pessoa(v, v.meuId), 'participantes'),
                    },
                  ]
                : []
            }
          />
        </div>
      </div>
      <div className="navegacao">
        <nav aria-label="Seções da viagem">
          {Object.entries(abas).map(([id, [texto, Icone]]) => (
            <button
              key={id}
              className={id === aba ? 'ativa' : ''}
              aria-current={id === aba ? 'page' : undefined}
              onClick={() => ir(id)}
            >
              <Icone size={18} />
              {texto}
            </button>
          ))}
        </nav>
        <button className="btn adicionar" onClick={() => abrir(acao[0])}>
          <Plus size={19} />
          {acao[1]}
        </button>
      </div>
      <Pagina v={v} abrir={abrir} ir={ir} filtro={filtro} key={aba + v.id + filtro} />
    </main>
  )
}

export default function App() {
  const [viagens, setViagens] = useState(null)
  const [modal, setModal] = useState(null)
  const [falha, setFalha] = useState('')
  const [rota, setRota] = useState(location.hash)
  const { message } = AntApp.useApp()
  const sequencia = useRef(0)
  const [, tipoRota, id, secao, categoria] = rota.split('/')
  const v = viagens?.find((item) => item.id === id && tipoRota === 'viagem')
  const aba = Object.hasOwn(abas, secao) ? secao : 'resumo'
  const alvo = modal?.viagem || v
  const abrir = (tipo, item = {}, recurso, viagem) => setModal({ tipo, item, recurso, viagem })
  const fechar = () => setModal(null)

  function mudar(hash, substituir = false) {
    if (substituir) history.replaceState(null, '', hash)
    else if (location.hash !== hash) history.pushState(null, '', hash)
    setRota(hash)
    window.scrollTo(0, 0)
  }
  const visitar = (id) => mudar(id ? '#/viagem/' + id + '/resumo' : '#/viagens')
  function ir(secao, filtro = '') {
    const y = Math.min(window.scrollY, document.querySelector('.navegacao')?.offsetTop || 0)
    mudar('#/viagem/' + v.id + '/' + secao + (filtro ? '/' + filtro : ''))
    window.scrollTo(0, y)
  }
  // O exemplo é criado pela API só na primeira visita. Uma lista vazia depois de excluir é válida.
  async function carregar(primeira = false, avisar = false) {
    const numero = ++sequencia.current
    try {
      let lista = await api.listar()
      if (
        primeira &&
        !lista.length &&
        !localStorage.getItem('voyfin.inicio') &&
        !location.hash.startsWith('#/convite/')
      ) {
        lista = [await api.exemplo()]
      }
      if (numero !== sequencia.current) return
      localStorage.setItem('voyfin.inicio', '1')
      setViagens(lista)
      setFalha('')
      if (primeira) {
        if (location.hash.startsWith('#/convite/')) {
          abrir('entrar', { codigo: location.hash.split('/')[2] })
          mudar('#/viagens', true)
        } else if (!location.hash) {
          mudar(lista.length === 1 ? '#/viagem/' + lista[0].id + '/resumo' : '#/viagens', true)
        }
      }
      if (avisar) message.success('Dados atualizados.')
    } catch (e) {
      if (numero !== sequencia.current) return
      if (!viagens) setFalha(e.message)
      else message.error(e.message)
    }
  }

  useEffect(() => {
    carregar(true)
    const voltar = () => {
      fechar()
      if (location.hash.startsWith('#/convite/')) {
        abrir('entrar', { codigo: location.hash.split('/')[2] })
        mudar('#/viagens', true)
      } else setRota(location.hash)
    }
    window.addEventListener('hashchange', voltar)
    return () => window.removeEventListener('hashchange', voltar)
  }, [])
  useEffect(() => {
    if (!viagens || modal) return
    const atualizar = () => {
      if (!document.hidden) carregar()
    }
    window.addEventListener('focus', atualizar)
    return () => window.removeEventListener('focus', atualizar)
  }, [viagens, modal])
  useEffect(() => {
    document.title = (v ? v.nome + ' • ' + abas[aba][0] : 'Minhas viagens') + ' | VoyFin'
  }, [v, aba])

  function receber(registro) {
    sequencia.current++
    setViagens((lista) =>
      [registro, ...lista.filter((x) => x.id !== registro.id)].sort((a, b) =>
        b.criadaEm.localeCompare(a.criadaEm)
      )
    )
  }
  async function exemplo() {
    try {
      const viagem = await api.exemplo()
      receber(viagem)
      visitar(viagem.id)
    } catch (e) {
      message.error(e.message)
    }
  }
  // Depois de salvar, a API devolve a viagem com o balanço recalculado.
  async function executar(dados) {
    const { tipo, item, recurso } = modal
    let resultado
    const nova = tipo === 'viagens' && !item.id
    try {
      if (tipo === 'entrar') {
        resultado = await api.convite(dados.codigo, dados.participante)
        if (!resultado.id) return resultado
      } else if (nova) resultado = await api.criar(dados)
      else if (tipo === 'excluir' || tipo === 'sair')
        resultado = await api.remover(alvo, recurso, item.id)
      else resultado = await api.salvar(alvo, tipo, item.id, dados)
    } catch (e) {
      if (e.status === 409 && e.message.startsWith('A viagem mudou')) {
        fechar()
        await carregar()
        message.warning('Outra pessoa atualizou a viagem. Confira os dados e repita a operação.')
        return
      }
      throw e
    }
    fechar()
    if (resultado) {
      receber(resultado)
      if (nova || tipo === 'entrar') {
        localStorage.setItem('voyfin.nome', pessoa(resultado, resultado.meuId).nome)
        visitar(resultado.id)
      }
      if (tipo === 'despesas' && categoria && categoria !== dados.categoria) ir('despesas')
    } else {
      sequencia.current++
      setViagens((lista) => lista.filter((x) => x.id !== alvo.id))
      visitar()
    }
    message.success(sucesso[tipo])
  }
  if (!viagens)
    return (
      <div className="carregando">
        {falha ? (
          <>
            <h2>Não foi possível abrir o VoyFin</h2>
            <p>{falha}</p>
            <button
              className="btn"
              onClick={() => {
                setFalha('')
                carregar(true)
              }}
            >
              Tentar novamente
            </button>
          </>
        ) : (
          <>
            <Spin size="large" />
            <span>Abrindo suas viagens…</span>
          </>
        )}
      </div>
    )
  return (
    <>
      <Cabecalho v={v} visitar={visitar} abrir={abrir} atualizar={() => carregar(false, true)} />
      {v ? (
        <Painel v={v} aba={aba} ir={ir} abrir={abrir} filtro={categoria || ''} />
      ) : (
        <MinhasViagens viagens={viagens} abrir={abrir} visitar={visitar} exemplo={exemplo} />
      )}
      <footer className="container final">
        <span>VoyFin</span>
        <button className="link" onClick={() => abrir('ajuda')}>
          <CircleHelp size={16} />
          Como funciona
        </button>
      </footer>
      {modal && (
        <Modal
          open
          width={510}
          centered
          footer={null}
          title={tituloForm(modal)}
          onCancel={fechar}
          maskClosable={false}
        >
          <React.Suspense fallback={<Spin />}>
            <Formulario
              key={modal.tipo}
              modal={modal}
              v={alvo}
              abrir={abrir}
              fechar={fechar}
              executar={executar}
            />
          </React.Suspense>
        </Modal>
      )}
    </>
  )
}
