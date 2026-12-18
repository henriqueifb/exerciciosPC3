import React from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider } from 'antd'
import ptBR from 'antd/locale/pt_BR'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import '@fontsource-variable/inter'
import App from './App'
import './estilo.css'

dayjs.locale('pt-br')
const tema = {
  token: {
    fontFamily: "'Inter Variable',Arial,sans-serif",
    colorPrimary: '#3655de',
    colorText: '#18253b',
    colorTextSecondary: '#586881',
    colorTextPlaceholder: '#8491a6',
    colorBorder: '#d5dce7',
    colorBgLayout: '#f5f7fb',
    controlHeight: 42,
    borderRadius: 9,
    fontSize: 14,
  },
  components: {
    Form: { itemMarginBottom: 19, labelColor: '#32415a' },
    Card: { borderRadiusLG: 16 },
    Button: { fontWeight: 600 },
    Menu: { activeBarHeight: 3 },
  },
}
createRoot(document.getElementById('root')).render(
  <ConfigProvider locale={ptBR} theme={tema}>
    <AntApp>
      <App />
    </AntApp>
  </ConfigProvider>
)
