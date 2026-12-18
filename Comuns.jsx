import { Button, Result, Segmented } from 'antd'
import { BankOutlined, UserOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'

export function TipoPessoa({ tipo, aoMudar, fixo = false }) {
  return (
    <Segmented
      aria-label="Tipo de pessoa"
      value={tipo}
      onChange={aoMudar}
      disabled={fixo}
      options={[
        { label: 'Pessoa física', icon: <UserOutlined />, value: 'pf' },
        { label: 'Pessoa jurídica', icon: <BankOutlined />, value: 'pj' },
      ]}
    />
  )
}
export function Titulo({ icone: Icone, children }) {
  return (
    <h2>
      <span className="icone">
        <Icone />
      </span>
      {children}
    </h2>
  )
}
export function NaoEncontrado({ erro }) {
  return (
    <Result
      status={erro ? 'error' : '404'}
      title={erro ? 'Falha ao ler os cadastros' : 'Registro ou página não encontrado'}
      subTitle={erro || 'Confira o endereço ou volte à lista de pessoas.'}
      extra={
        <Link to="/listar">
          <Button type="primary">Ver lista</Button>
        </Link>
      }
    />
  )
}
