import React from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider } from 'antd'
import ptBR from 'antd/locale/pt_BR'
import '@fontsource-variable/plus-jakarta-sans'
import './estilo.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <ConfigProvider
    locale={ptBR}
    theme={{
      token: {
        fontFamily: "'Plus Jakarta Sans Variable', sans-serif",
        colorPrimary: '#008466',
        colorText: '#142d36',
        colorBorder: '#d8e2e4',
        borderRadius: 10,
        controlHeight: 43,
        fontSize: 15,
      },
    }}
  >
    <AntApp>
      <App />
    </AntApp>
  </ConfigProvider>
)
