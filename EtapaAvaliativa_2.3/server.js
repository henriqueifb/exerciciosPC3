import app from './src/app.js'
const porta = Number(process.env.PORT || 3001)
app.listen(porta, '127.0.0.1', () =>
  console.log('VoyFin em http://127.0.0.1:' + porta + '/api/saude')
)
