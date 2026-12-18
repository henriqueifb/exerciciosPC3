import { useState, useEffect } from 'react'
import { Layout, Menu, Drawer, Button, Grid, Popover } from 'antd'
import {
  UserAddOutlined,
  TeamOutlined,
  MenuOutlined,
  DatabaseOutlined,
  DownOutlined,
} from '@ant-design/icons'
import { Link, Outlet, useLocation } from 'react-router-dom'

export default function MainLayout() {
  const [aberto, setAberto] = useState(false)
  const { pathname } = useLocation()
  const { md } = Grid.useBreakpoint()
  const selecionado = pathname === '/cadastrar' ? 'cadastrar' : 'listar'
  useEffect(() => {
    setAberto(false)
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    if (md) setAberto(false)
  }, [md])
  const itens = [
    { key: 'cadastrar', icon: <UserAddOutlined />, label: <Link to="/cadastrar">Cadastro</Link> },
    { key: 'listar', icon: <TeamOutlined />, label: <Link to="/listar">Lista de pessoas</Link> },
  ]
  const menu = (modo) => (
    <Menu mode={modo} items={itens} selectedKeys={[selecionado]} onClick={() => setAberto(false)} />
  )
  return (
    <Layout className="estrutura">
      <Layout.Header className="topo">
        <div className="faixa">
          {!md && (
            <Button
              type="text"
              aria-label="Abrir menu"
              icon={<MenuOutlined />}
              onClick={() => setAberto(true)}
            />
          )}
          <Link className="marca" to="/cadastrar">
            <img src="/diretorio.svg" alt="" />
            Diretório
          </Link>
          {md && <nav aria-label="Menu principal">{menu('horizontal')}</nav>}
          <Popover
            title="Dados locais"
            placement="bottomRight"
            trigger="click"
            content={
              <p className="aviso-local">
                Os registros ficam neste navegador. Se você limpar os dados do site, eles serão
                apagados. Use dados fictícios nesta atividade.
              </p>
            }
          >
            <button className="local" aria-label="Sobre os dados locais">
              <DatabaseOutlined />
              <span>Dados locais</span>
              <DownOutlined />
            </button>
          </Popover>
        </div>
        <Drawer
          open={aberto}
          title="Diretório"
          placement="left"
          width={280}
          onClose={() => setAberto(false)}
        >
          {menu('inline')}
        </Drawer>
      </Layout.Header>
      <Layout.Content className="miolo">
        <Outlet />
      </Layout.Content>
      <Layout.Footer className="rodape">
        Exercício Integrador III <span>·</span> Programação orientada a objetos
      </Layout.Footer>
    </Layout>
  )
}
