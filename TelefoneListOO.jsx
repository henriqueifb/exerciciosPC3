import { Button, Form, Input, Card } from 'antd'
import { PlusOutlined, PhoneOutlined, DeleteOutlined } from '@ant-design/icons'
import { Titulo } from '../Comuns'
import { obrigatorio, numerico, telefone } from '../formatos.mjs'
import { digitos } from '../../objetos/pessoas/validar.mjs'
export default function TelefoneListOO() {
  return (
    <Card>
      <Form.List name="telefones">
        {(campos, { add, remove }) => (
          <>
            <div className="cabecalho-telefones">
              <Titulo icone={PhoneOutlined}>Telefones</Titulo>
              <Button type="link" icon={<PlusOutlined />} onClick={() => add({})}>
                Adicionar telefone
              </Button>
            </div>
            {campos.map(({ key, name }, indice) => (
              <div key={key} className="telefone">
                <Form.Item
                  label="DDD"
                  name={[name, 'ddd']}
                  normalize={digitos}
                  rules={[obrigatorio, { pattern: /^[1-9]\d$/, message: 'Confira o DDD.' }]}
                >
                  <Input inputMode="numeric" maxLength={2} placeholder="00" />
                </Form.Item>
                <Form.Item
                  label="Número de telefone"
                  name={[name, 'numero']}
                  normalize={telefone}
                  rules={[obrigatorio, numerico(8, 9)]}
                >
                  <Input inputMode="tel" placeholder="00000-0000" />
                </Form.Item>
                {campos.length > 1 && (
                  <Button
                    aria-label={'Remover telefone ' + (indice + 1)}
                    title="Remover telefone"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => remove(name)}
                  />
                )}
              </div>
            ))}
          </>
        )}
      </Form.List>
    </Card>
  )
}
