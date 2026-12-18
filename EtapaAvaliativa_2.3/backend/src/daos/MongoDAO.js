import mongoose from 'mongoose'

const { Schema } = mongoose
const embutir = (campos) => new Schema(campos, { _id: false, id: false })
const participante = embutir({ id: String, nome: String, email: String, acesso: String })
const despesa = embutir({
  id: String,
  descricao: String,
  centavos: Number,
  data: String,
  categoria: String,
  pagador: String,
  dividirEntre: [String],
})
const evento = embutir({
  id: String,
  titulo: String,
  data: String,
  hora: String,
  tipo: String,
  local: String,
  descricao: String,
})
const pagamento = embutir({ id: String, de: String, para: String, centavos: Number, data: String })

// Uma viagem e seus registros ficam no mesmo documento. Uma escrita é atômica.
const esquema = new Schema(
  {
    id: { type: String, unique: true },
    codigo: { type: String, unique: true },
    nome: String,
    destino: String,
    inicio: String,
    fim: String,
    capa: String,
    organizadorId: String,
    exemplo: Boolean,
    criadaEm: String,
    versao: Number,
    participantes: [participante],
    despesas: [despesa],
    eventos: [evento],
    pagamentos: [pagamento],
  },
  { versionKey: false, id: false }
)
esquema.index({ 'participantes.acesso': 1 })
const Registro = mongoose.models.Viagem || mongoose.model('Viagem', esquema, 'viagens')
let conexao

export class MongoDAO {
  tipo = 'MongoDB'
  static async conectar(uri) {
    // Reutiliza a conexão entre as invocações de uma função da Vercel.
    if (!conexao) {
      conexao = mongoose
        .connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
        .then(async () => {
          await Registro.init()
          return new MongoDAO()
        })
        .catch((erro) => {
          conexao = null
          throw erro
        })
    }
    return conexao
  }
  verificar() {
    return mongoose.connection.db.command({ ping: 1 })
  }
  listar(acesso) {
    return Registro.find({ 'participantes.acesso': acesso }, '-_id').sort({ criadaEm: -1 }).lean()
  }
  buscar(id) {
    return Registro.findOne({ id }, '-_id').lean()
  }
  porCodigo(codigo) {
    return Registro.findOne({ codigo }, '-_id').lean()
  }
  criar(v) {
    return Registro.create({ ...v })
  }
  async atualizar(v, versao) {
    const r = await Registro.replaceOne({ id: v.id, versao }, { ...v })
    return r.matchedCount === 1
  }
  async excluir(id, versao) {
    const r = await Registro.deleteOne({ id, versao })
    return r.deletedCount === 1
  }
}
