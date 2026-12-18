import { Form, DatePicker, Input } from 'antd'
import { cpf, obrigatorio, numerico, regraData, dataProps, mascara } from '../formatos.mjs'
export default function PFForm() {
  return (
    <>
      <Form.Item
        label="CPF"
        name="cpf"
        className="c4"
        normalize={cpf}
        rules={[obrigatorio, numerico(11)]}
      >
        <Input inputMode="numeric" placeholder="000.000.000-00" />
      </Form.Item>
      <Form.Item
        label="Data de nascimento"
        className="c4"
        name="dataNascimento"
        rules={[regraData]}
      >
        <DatePicker {...dataProps} />
      </Form.Item>
      <Form.Item
        label="Profissão"
        className="c4"
        name="profissao"
        rules={[obrigatorio, { pattern: /\p{L}/u, message: 'Digite uma profissão.' }]}
      >
        <Input maxLength={80} placeholder="Ex. Professora" />
      </Form.Item>
      <Form.Item
        className="c6"
        label="Título de eleitor"
        name={['titulo', 'numero']}
        normalize={(v) => mascara(v, '#### #### ####')}
        rules={[obrigatorio, numerico(12)]}
      >
        <Input inputMode="numeric" placeholder="0000 0000 0000" />
      </Form.Item>
      <Form.Item
        className="c3 dupla"
        label="Zona"
        name={['titulo', 'zona']}
        rules={[obrigatorio, { pattern: /^(?!0+$)\d{1,3}$/, message: 'Informe uma zona válida.' }]}
      >
        <Input maxLength={3} inputMode="numeric" placeholder="000" />
      </Form.Item>
      <Form.Item
        className="c3 dupla"
        label="Seção"
        name={['titulo', 'secao']}
        rules={[obrigatorio, { pattern: /^(?!0+$)\d{1,4}$/, message: 'Informe uma seção válida.' }]}
      >
        <Input maxLength={4} inputMode="numeric" placeholder="0000" />
      </Form.Item>
    </>
  )
}
