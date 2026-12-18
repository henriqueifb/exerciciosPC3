import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id))
            return 'react'
          if (
            id.includes('node_modules/rc-motion/') ||
            id.includes('node_modules/rc-util/') ||
            id.includes('node_modules/dayjs/') ||
            id.includes('node_modules/@ant-design/') ||
            id.includes('node_modules/@rc-component/')
          )
            return 'base-ui'
          if (id.includes('node_modules/antd/es/table/') || id.includes('node_modules/rc-table/'))
            return 'tabela'
        },
      },
    },
  },
})
