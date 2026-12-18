import { Form, DatePicker, Input, Select } from 'antd'
import { cnpj, obrigatorio, numerico, selecionar, regraData, dataProps } from '../formatos.mjs'
import { ufs, digitos } from '../../objetos/pessoas/validar.mjs'
export default function PJForm() {
  return (
    <>
      <Form.Item
        className="c4"
        label="CNPJ"
        name="cnpj"
        normalize={cnpj}
        rules={[obrigatorio, numerico(14)]}
      >
        <Input inputMode="numeric" placeholder="00.000.000/0000-00" />
      </Form.Item>
      <Form.Item className="c5" label="Razão social" name="razaoSocial" rules={[obrigatorio]}>
        <Input placeholder="Razão social da empresa" maxLength={160} />
      </Form.Item>
      <Form.Item className="c3" label="Data de abertura" name="dataAbertura" rules={[regraData]}>
        <DatePicker {...dataProps} />
      </Form.Item>
      <Form.Item
        className="c5"
        label="Inscrição estadual"
        name={['ie', 'numero']}
        normalize={digitos}
        rules={[obrigatorio, numerico(8, 14)]}
      >
        <Input inputMode="numeric" placeholder="Número da inscrição" maxLength={14} />
      </Form.Item>
      <Form.Item
        className="c3"
        label="UF da inscrição"
        name={['ie', 'estado']}
        rules={[selecionar]}
      >
        <Select
          placeholder="Selecione"
          showSearch
          options={ufs.map((value) => ({ value, label: value }))}
        />
      </Form.Item>
      <Form.Item
        className="c4"
        label="Data de registro"
        name={['ie', 'dataRegistro']}
        rules={[regraData]}
      >
        <DatePicker {...dataProps} />
      </Form.Item>
    </>
  )
}
