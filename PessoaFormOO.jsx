import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Form, Input, Card, Button, App, Alert } from 'antd'
import { IdcardOutlined, SaveOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { daos, buscar } from '../../objetos/dao/index.mjs'
import PF from '../../objetos/pessoas/PF.mjs'
import PJ from '../../objetos/pessoas/PJ.mjs'
import Endereco from '../../objetos/pessoas/Endereco.mjs'
import Telefone from '../../objetos/pessoas/Telefone.mjs'
import Titulo from '../../objetos/pessoas/Titulo.mjs'
import IE from '../../objetos/pessoas/IE.mjs'
import { NaoEncontrado, TipoPessoa, Titulo as TituloCartao } from '../Comuns'
import { cpf, cnpj, cep, telefone, mascara, obrigatorio } from '../formatos.mjs'
import EnderecoFormEX from './EnderecoFormEX'
import TelefoneListOO from './TelefoneListOO'
import PFForm from './PFForm'
import PJForm from './PJForm'

function validar(ok, campo) {
  if (!ok) throw new Error('Confira o campo ' + campo + '.')
}
const paraData = (valor) => (valor ? dayjs(valor) : null)
function paraEdicao(p) {
  return {
    ...p,
    cpf: cpf(p.cpf),
    cnpj: cnpj(p.cnpj),
    dataNascimento: paraData(p.dataNascimento),
    dataAbertura: paraData(p.dataAbertura),
    titulo: { ...p.titulo, numero: mascara(p.titulo?.numero, '#### #### ####') },
    ie: { ...p.ie, dataRegistro: paraData(p.ie?.dataRegistro) },
    endereco: { ...p.endereco, cep: cep(p.endereco?.cep) },
    telefones: p.telefones?.length
      ? p.telefones.map((t) => ({ ...t, numero: telefone(t.numero) }))
      : [{}],
  }
}
export default function PessoaFormOO() {
  const { tipo: tipoUrl, id } = useParams()
  const editando = id !== undefined
  const { state } = useLocation()
  const navigate = useNavigate()
  const { message, modal } = App.useApp()
  const [tipo, setTipo] = useState(tipoUrl?.toLowerCase() || (state?.tipo === 'pj' ? 'pj' : 'pf'))
  const [erro, setErro] = useState('')
  const [invalido, setInvalido] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const [chaveEndereco, setChaveEndereco] = useState(0)
  const [form] = Form.useForm()
  const pf = tipo === 'pf'
  const titulo = editando ? 'Editar pessoa' : 'Cadastrar pessoa'
  useEffect(() => {
    document.title = titulo + ' | Diretório'
    if (!editando) return
    try {
      const atual = tipoUrl.toLowerCase()
      const anterior = buscar(atual, id)
      if (!anterior) {
        setInvalido('')
        return
      }
      setTipo(atual)
      setInvalido(null)
      form.setFieldsValue(paraEdicao(anterior))
    } catch (e) {
      setInvalido(e.message)
    }
  }, [tipoUrl, id, editando, form, titulo])

  function onFinish(values) {
    try {
      const pessoa = pf ? new PF() : new PJ()
      validar(pessoa.setNome(values.nome), 'nome')
      validar(pessoa.setEmail(values.email), 'e-mail')
      // O formulário usa dayjs. Os objetos e o armazenamento usam uma data civil ISO.
      if (pf) {
        const t = new Titulo()
        validar(t.setNumero(values.titulo.numero), 'título de eleitor')
        validar(t.setZona(values.titulo.zona), 'zona')
        validar(t.setSecao(values.titulo.secao), 'seção')
        validar(pessoa.setTitulo(t), 'título')
        validar(pessoa.setCPF(values.cpf), 'CPF')
        validar(pessoa.setProfissao(values.profissao), 'profissão')
        validar(
          pessoa.setDataNascimento(values.dataNascimento.format('YYYY-MM-DD')),
          'data de nascimento'
        )
      } else {
        const ie = new IE()
        validar(ie.setNumero(values.ie.numero), 'inscrição estadual')
        validar(ie.setEstado(values.ie.estado), 'UF da inscrição')
        validar(ie.setDataRegistro(values.ie.dataRegistro.format('YYYY-MM-DD')), 'data de registro')
        validar(pessoa.setIE(ie), 'inscrição estadual')
        validar(pessoa.setCNPJ(values.cnpj), 'CNPJ')
        validar(pessoa.setRazaoSocial(values.razaoSocial), 'razão social')
        validar(
          pessoa.setDataAbertura(values.dataAbertura.format('YYYY-MM-DD')),
          'data de abertura'
        )
      }
      const e = new Endereco()
      const a = values.endereco
      validar(e.setCep(a.cep), 'CEP')
      validar(e.setLogradouro(a.logradouro), 'logradouro')
      validar(e.setNumero(a.numero), 'número')
      validar(e.setComplemento(a.complemento ?? ''), 'complemento')
      validar(e.setBairro(a.bairro), 'bairro')
      validar(e.setCidade(a.cidade), 'cidade')
      validar(e.setUf(a.uf), 'UF')
      validar(pessoa.setEndereco(e), 'endereço')
      for (const dados of values.telefones) {
        const t = new Telefone()
        validar(t.setDDD(dados.ddd), 'DDD')
        validar(t.setNumero(dados.numero), 'telefone')
        validar(pessoa.adicionarTelefone(t), 'telefone')
      }
      const dao = daos[tipo]
      if (editando) {
        if (!dao.atualizar(id, pessoa)) throw new Error('Este registro já foi removido.')
      } else dao.salvar(pessoa)
      message.success(editando ? 'Alterações salvas.' : 'Cadastro salvo.')
      navigate('/listar', { state: { tipo } })
    } catch (e) {
      setErro(e.name === 'QuotaExceededError' ? 'Espaço insuficiente no navegador.' : e.message)
    }
  }
  function limpar() {
    modal.confirm({
      title: 'Limpar o formulário?',
      content: 'Os dados que você digitou serão descartados.',
      okText: 'Limpar',
      cancelText: 'Cancelar',
      onOk() {
        form.resetFields()
        setErro('')
        setBuscando(false)
        setChaveEndereco((x) => x + 1)
      },
    })
  }
  if (invalido !== null) return <NaoEncontrado erro={invalido} />
  return (
    <>
      <section className="introducao">
        <div>
          <h1>{titulo}</h1>
          <p>
            {editando
              ? 'Revise os dados e salve as alterações.'
              : 'Preencha os dados de identificação, endereço e contato.'}
          </p>
        </div>
        <TipoPessoa
          tipo={tipo}
          fixo={editando}
          aoMudar={(v) => {
            setTipo(v)
            setErro('')
          }}
        />
      </section>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{ telefones: [{}] }}
        autoComplete="off"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target.closest('.ant-picker')) e.preventDefault()
        }}
        onFinish={onFinish}
        scrollToFirstError={{ block: 'center' }}
        onFinishFailed={() => message.warning('Confira os campos destacados.')}
        onValuesChange={() => setErro('')}
      >
        <Card>
          <TituloCartao icone={IdcardOutlined}>
            {pf ? 'Dados pessoais' : 'Dados da empresa'}
          </TituloCartao>
          <div className="grade">
            <Form.Item
              className="c6"
              label={pf ? 'Nome completo' : 'Nome fantasia'}
              name="nome"
              rules={[obrigatorio]}
            >
              <Input
                maxLength={120}
                placeholder={pf ? 'Digite o nome completo' : 'Nome da empresa'}
              />
            </Form.Item>
            <Form.Item
              className="c6"
              label="E-mail"
              name="email"
              rules={[obrigatorio, { type: 'email', message: 'Digite um e-mail válido.' }]}
            >
              <Input inputMode="email" maxLength={160} placeholder="nome@exemplo.com" />
            </Form.Item>
            {pf ? <PFForm /> : <PJForm />}
          </div>
        </Card>
        <EnderecoFormEX key={chaveEndereco} form={form} aoBuscar={setBuscando} />
        <TelefoneListOO />
        {erro && <Alert role="alert" type="error" message={erro} showIcon />}
        <div className="acoes">
          <Button
            htmlType="button"
            onClick={editando ? () => navigate('/listar', { state: { tipo } }) : limpar}
          >
            {editando ? 'Cancelar' : 'Limpar formulário'}
          </Button>
          <Button htmlType="submit" type="primary" disabled={buscando} icon={<SaveOutlined />}>
            {editando ? 'Salvar alterações' : 'Salvar cadastro'}
          </Button>
        </div>
      </Form>
    </>
  )
}
