import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { App, Button, Card, Empty, Input, Popconfirm, Table, Tooltip, Grid } from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { TipoPessoa, NaoEncontrado } from '../Comuns'
import { daos } from '../../objetos/dao/index.mjs'
import { normalizar, cpf, cnpj, dataBR } from '../formatos.mjs'

export default function ListaPessoas() {
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { md } = Grid.useBreakpoint()
  const tipo = state?.tipo === 'pj' ? 'pj' : 'pf'
  const [termo, setTermo] = useState('')
  const [pagina, setPagina] = useState(1)
  const [lista, setLista] = useState([])
  const [erro, setErro] = useState('')
  const pf = tipo === 'pf'
  useEffect(() => {
    document.title = 'Lista de pessoas | Diretório'
    function ler() {
      try {
        setLista(daos[tipo].listar())
        setErro('')
      } catch (e) {
        setErro(e.message)
      }
    }
    ler()
    window.addEventListener('storage', ler)
    return () => window.removeEventListener('storage', ler)
  }, [tipo])
  function excluir(id) {
    try {
      const apagado = daos[tipo].excluir(id)
      setLista(daos[tipo].listar())
      if (apagado) message.success('Cadastro excluído.')
      else message.warning('Este cadastro já não existe.')
    } catch (e) {
      message.error(e.message)
    }
  }
  if (erro) return <NaoEncontrado erro={erro} />
  const filtro = normalizar(termo)
  const encontrados = lista.filter(
    (p) =>
      normalizar(p.nome).includes(filtro) || (!pf && normalizar(p.razaoSocial).includes(filtro))
  )
  function acoes(p) {
    return (
      <div className="acoes-tabela">
        <Tooltip title="Visualizar">
          <Link
            aria-label={'Visualizar ' + p.nome}
            className="botao-icone"
            to={'/visualizar/' + tipo + '/' + p.id}
          >
            <EyeOutlined />
          </Link>
        </Tooltip>
        <Tooltip title="Editar">
          <Link
            aria-label={'Editar ' + p.nome}
            className="botao-icone"
            to={'/editar/' + tipo + '/' + p.id}
          >
            <EditOutlined />
          </Link>
        </Tooltip>
        <Popconfirm
          title="Excluir cadastro?"
          description="Essa ação não pode ser desfeita."
          okText="Excluir"
          okButtonProps={{ danger: true }}
          cancelText="Cancelar"
          onConfirm={() => excluir(p.id)}
        >
          <Button
            danger
            type="text"
            aria-label={'Excluir ' + p.nome}
            title="Excluir"
            icon={<DeleteOutlined />}
          />
        </Popconfirm>
      </div>
    )
  }
  const documento = (p) => (pf ? cpf(p.cpf) : cnpj(p.cnpj))
  const novoAtributo = (p) => (pf ? p.profissao : dataBR(p.dataAbertura))
  const nomeColuna = pf ? 'Profissão' : 'Data de abertura'
  const colunas = [
    {
      title: pf ? 'Nome completo' : 'Nome fantasia',
      key: 'pessoa',
      render: (_, p) => (
        <div className="identidade">
          <strong>{p.nome}</strong>
          <span>{p.email}</span>
          {!md && (
            <>
              <span>
                {pf ? 'CPF' : 'CNPJ'} {documento(p)}
              </span>
              <span>
                {nomeColuna} · {novoAtributo(p)}
              </span>
            </>
          )}
        </div>
      ),
    },
    ...(md
      ? [
          { title: pf ? 'CPF' : 'CNPJ', key: 'documento', render: (_, p) => documento(p) },
          { title: nomeColuna, key: 'atributo', render: (_, p) => novoAtributo(p) },
        ]
      : []),
    {
      title: 'Ações',
      key: 'acoes',
      align: 'center',
      width: md ? 158 : 108,
      render: (_, p) => acoes(p),
    },
  ]
  return (
    <>
      <section className="introducao">
        <div>
          <h1>Lista de pessoas</h1>
          <p>Consulte e atualize os cadastros deste navegador.</p>
        </div>
        <Button
          type="primary"
          onClick={() => navigate('/cadastrar', { state: { tipo } })}
          icon={<PlusOutlined />}
        >
          Novo cadastro
        </Button>
      </section>
      <Card className="listagem">
        <div className="filtros">
          <TipoPessoa
            tipo={tipo}
            aoMudar={(v) => {
              setTermo('')
              setPagina(1)
              navigate(pathname, { replace: true, state: { tipo: v } })
            }}
          />
          <Input
            prefix={<SearchOutlined />}
            aria-label="Filtrar por nome"
            placeholder={pf ? 'Buscar por nome' : 'Buscar por nome ou razão social'}
            allowClear
            value={termo}
            onChange={(e) => {
              setTermo(e.target.value)
              setPagina(1)
            }}
          />
        </div>
        <Table
          rowKey="id"
          dataSource={encontrados}
          columns={colunas}
          tableLayout="fixed"
          pagination={{
            pageSize: 5,
            showSizeChanger: false,
            current: Math.min(pagina, Math.max(1, Math.ceil(encontrados.length / 5))),
            onChange: setPagina,
            showTotal: (n) => (n === 1 ? '1 registro' : n + ' registros'),
          }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  filtro ? 'Nenhum resultado para a busca.' : 'Nenhum cadastro deste tipo.'
                }
              >
                {filtro ? (
                  <Button onClick={() => setTermo('')}>Limpar busca</Button>
                ) : (
                  <Link to="/cadastrar" state={{ tipo }}>
                    Criar primeiro cadastro
                  </Link>
                )}
              </Empty>
            ),
          }}
        />
      </Card>
    </>
  )
}
