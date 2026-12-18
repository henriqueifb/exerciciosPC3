import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Button } from 'antd'
import { EditOutlined, PhoneOutlined, EnvironmentOutlined, IdcardOutlined } from '@ant-design/icons'
import { daos } from '../../objetos/dao/index.mjs'
import { NaoEncontrado, Titulo } from '../Comuns'
import { cpf, cnpj, mascara, cep, telefone, dataBR } from '../formatos.mjs'

function Secao({ icone, titulo, campos }) {
  return (
    <Card>
      <Titulo icone={icone}>{titulo}</Titulo>
      <Descriptions
        column={{ xs: 1, sm: 2, md: 3 }}
        layout="vertical"
        colon={false}
        items={campos.map(([label, children]) => ({
          label,
          children: children || '—',
          key: label,
        }))}
      />
    </Card>
  )
}

export default function VisualizaPessoa() {
  const params = useParams(),
    tipo = params.tipo.toLowerCase(),
    id = params.id
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'Detalhes do cadastro | Diretório'
  }, [])
  if (!Object.hasOwn(daos, tipo)) return <NaoEncontrado />
  let p
  try {
    p = daos[tipo].listar().find((item) => String(item.id) === id)
  } catch (e) {
    return <NaoEncontrado erro={e.message} />
  }
  if (!p) return <NaoEncontrado />
  const pf = tipo === 'pf'
  const e = p.endereco ?? {}
  const especificos = pf
    ? [
        ['CPF', cpf(p.cpf)],
        ['Data de nascimento', dataBR(p.dataNascimento)],
        ['Profissão', p.profissao],
        ['Título de eleitor', mascara(p.titulo?.numero, '#### #### ####')],
        ['Zona', p.titulo?.zona],
        ['Seção', p.titulo?.secao],
      ]
    : [
        ['CNPJ', cnpj(p.cnpj)],
        ['Razão social', p.razaoSocial],
        ['Data de abertura', dataBR(p.dataAbertura)],
        ['Inscrição estadual', p.ie?.numero],
        ['UF da inscrição', p.ie?.estado],
        ['Data de registro', dataBR(p.ie?.dataRegistro)],
      ]
  return (
    <div className="detalhes">
      <section className="introducao">
        <div>
          <h1>{p.nome}</h1>
          <p>{pf ? 'Pessoa física' : 'Pessoa jurídica'}</p>
        </div>
        <div className="acoes">
          <Button onClick={() => navigate('/listar', { state: { tipo } })}>Voltar à lista</Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => navigate('/editar/' + tipo + '/' + p.id)}
          >
            Editar
          </Button>
        </div>
      </section>
      <Secao
        icone={IdcardOutlined}
        titulo={pf ? 'Dados pessoais' : 'Dados da empresa'}
        campos={[
          [pf ? 'Nome completo' : 'Nome fantasia', p.nome],
          ['E-mail', p.email],
          ...especificos,
        ]}
      />
      <Secao
        icone={EnvironmentOutlined}
        titulo="Endereço"
        campos={[
          ['CEP', cep(e.cep)],
          ['Logradouro', e.logradouro],
          ['Número', e.numero],
          ['Complemento', e.complemento],
          ['Bairro', e.bairro],
          ['Cidade', e.cidade],
          ['UF', e.uf],
          ['Região', e.regiao],
        ]}
      />
      <Secao
        icone={PhoneOutlined}
        titulo="Telefones"
        campos={(p.telefones ?? []).map((t, i) => [
          'Telefone ' + (i + 1),
          '(' + t.ddd + ') ' + telefone(t.numero),
        ])}
      />
    </div>
  )
}
