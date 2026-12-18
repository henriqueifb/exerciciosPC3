import { useEffect, useRef, useState } from 'react'
import { Button, Form, Input, Select, Card, Spin, Alert } from 'antd'
import { EnvironmentOutlined, SearchOutlined, CheckCircleFilled } from '@ant-design/icons'
import { digitos, ufs, regiaoDe } from '../../objetos/pessoas/validar.mjs'
import { cep, obrigatorio, numerico, selecionar } from '../formatos.mjs'
import { Titulo } from '../Comuns'

export default function EnderecoFormEX({ form, aoBuscar }) {
  const [aviso, setAviso] = useState('')
  const [sucesso, setSucesso] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const pedido = useRef(null)
  const uf = Form.useWatch(['endereco', 'uf'], form)
  function aguardando(v) {
    setOcupado(v)
    aoBuscar(v)
  }
  useEffect(
    () => () => {
      pedido.current?.abort()
      pedido.current = null
    },
    []
  )
  function mudarCep(e) {
    pedido.current?.abort()
    pedido.current = null
    aguardando(false)
    setAviso('')
    setSucesso(false)
    if (digitos(e.target.value).length === 8) buscar(e.target.value)
  }
  async function buscar(valor) {
    const codigo = digitos(valor)
    if (codigo.length !== 8) {
      setAviso('Informe os oito dígitos do CEP.')
      return
    }
    // A resposta de um CEP anterior nunca deve substituir a consulta mais recente.
    pedido.current?.abort()
    const atual = new AbortController()
    pedido.current = atual
    const limite = setTimeout(() => atual.abort(), 8000)
    aguardando(true)
    setAviso('')
    setSucesso(false)
    try {
      const resposta = await fetch('https://viacep.com.br/ws/' + codigo + '/json/', {
        signal: atual.signal,
      })
      if (!resposta.ok) throw new Error()
      const dados = await resposta.json()
      if (pedido.current !== atual) return
      if (dados.erro || !dados.uf) {
        setAviso('CEP não encontrado. Confira o número ou preencha o endereço manualmente.')
        return
      }
      form.setFieldsValue({
        endereco: {
          logradouro: dados.logradouro || '',
          bairro: dados.bairro || '',
          cidade: dados.localidade || '',
          uf: dados.uf,
        },
      })
      setSucesso(true)
    } catch {
      if (pedido.current === atual)
        setAviso(
          'Não foi possível consultar o ViaCEP. Tente novamente ou complete o endereço manualmente.'
        )
    } finally {
      clearTimeout(limite)
      if (pedido.current === atual) {
        pedido.current = null
        aguardando(false)
      }
    }
  }
  return (
    <Card>
      <div className="cabecalho-endereco">
        <Titulo icone={EnvironmentOutlined}>Endereço</Titulo>
        <div role="status" aria-live="polite">
          {ocupado ? (
            <>
              <Spin size="small" /> Consultando CEP…
            </>
          ) : sucesso ? (
            <span className="consultado">
              <CheckCircleFilled /> CEP encontrado
            </span>
          ) : null}
        </div>
      </div>
      {aviso && <Alert type="warning" showIcon message={aviso} className="aviso" />}
      <div className="grade">
        <Form.Item
          className="c3"
          name={['endereco', 'cep']}
          label="CEP"
          normalize={cep}
          rules={[obrigatorio, numerico(8)]}
        >
          <Input
            placeholder="00000-000"
            inputMode="numeric"
            onChange={mudarCep}
            suffix={
              <Button
                type="text"
                className="pesquisar"
                title="Consultar CEP"
                aria-label="Consultar CEP"
                disabled={ocupado}
                icon={<SearchOutlined />}
                onClick={() => buscar(form.getFieldValue(['endereco', 'cep']))}
              />
            }
          />
        </Form.Item>
        <Form.Item
          className="c7"
          name={['endereco', 'logradouro']}
          label="Logradouro"
          rules={[obrigatorio]}
        >
          <Input disabled={ocupado} maxLength={120} placeholder="Rua, avenida ou praça" />
        </Form.Item>
        <Form.Item
          className="c2"
          name={['endereco', 'numero']}
          label="Número"
          rules={[obrigatorio]}
        >
          <Input maxLength={16} placeholder="Nº ou S/N" />
        </Form.Item>
        <Form.Item
          className="c6"
          name={['endereco', 'complemento']}
          label="Complemento"
          extra={null}
        >
          <Input maxLength={80} placeholder="Apto, bloco ou referência (opcional)" />
        </Form.Item>
        <Form.Item
          className="c6"
          name={['endereco', 'bairro']}
          label="Bairro"
          rules={[obrigatorio]}
        >
          <Input maxLength={120} disabled={ocupado} placeholder="Bairro" />
        </Form.Item>
        <Form.Item
          className="c6"
          name={['endereco', 'cidade']}
          label="Cidade"
          rules={[obrigatorio]}
        >
          <Input maxLength={120} disabled={ocupado} placeholder="Cidade" />
        </Form.Item>
        <Form.Item className="c2 dupla" name={['endereco', 'uf']} label="UF" rules={[selecionar]}>
          <Select
            disabled={ocupado}
            placeholder="UF"
            showSearch
            options={ufs.map((value) => ({ value, label: value }))}
          />
        </Form.Item>
        <Form.Item label="Região" className="c4 dupla" htmlFor="regiao">
          <Input value={regiaoDe(uf)} id="regiao" readOnly placeholder="Automática" />
        </Form.Item>
      </div>
    </Card>
  )
}
