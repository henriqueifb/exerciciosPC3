import React, { useState } from 'react'
import { singular } from '../models/titulos'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import { Input, Select, Checkbox, Alert, DatePicker } from 'antd'
import { Check, Copy, TriangleAlert } from 'lucide-react'
import {
  capas,
  categorias,
  tipos,
  hoje,
  valorEditavel,
  reais,
  centavos,
  nome,
  periodo,
  dia,
} from '../models/formatos'
import { Avatar } from './Comuns'
import { Detalhe } from '../pages/Detalhes'

function inicio(tipo, v, item) {
  if (tipo === 'viagens')
    return item.id
      ? {
          nome: item.nome,
          destino: item.destino,
          capa: item.capa,
          inicio: item.inicio,
          fim: item.fim,
        }
      : {
          nome: '',
          destino: '',
          inicio: '',
          fim: '',
          capa: 'praia',
          autor: localStorage.getItem('voyfin.nome') || '',
        }
  if (tipo === 'despesas')
    return item.id
      ? { ...item, valor: valorEditavel(item.centavos) }
      : {
          descricao: '',
          valor: '',
          categoria: 'alimentacao',
          data: hoje(),
          pagador: v.meuId,
          dividirEntre: v.participantes.map((p) => p.id),
        }
  if (tipo === 'pagamentos') return { valor: valorEditavel(item.centavos), data: hoje() }
  if (tipo === 'eventos')
    return item.id
      ? { ...item }
      : { titulo: '', tipo: 'passeio', local: '', data: v.inicio, hora: '', descricao: '' }
  if (tipo === 'entrar')
    return { codigo: item.codigo || '', nome: localStorage.getItem('voyfin.nome') || '' }
  return { nome: item.nome || '', email: item.email || '' }
}

function Campo({ rotulo, children, htmlFor }) {
  return (
    <div className="campo">
      <label htmlFor={htmlFor}>{rotulo}</label>
      {children}
    </div>
  )
}

function Convite({ v }) {
  const [copiado, setCopiado] = useState('')
  const link = location.origin + location.pathname + '#/convite/' + v.codigo
  async function copiar(valor) {
    try {
      await navigator.clipboard.writeText(valor)
      setCopiado(valor)
    } catch {
      setCopiado('manual')
    }
  }
  return (
    <>
      <p>
        Compartilhe um dos dados abaixo só com o seu grupo. Quem entrar verá os participantes e as
        despesas de <strong>{v.nome}</strong>.
      </p>
      {[
        [v.codigo, 'Código da viagem'],
        [link, 'Link do convite'],
      ].map(([valor, rotulo]) => (
        <Campo key={rotulo} rotulo={rotulo} htmlFor={'copiar' + rotulo[0]}>
          <div className="fila">
            <Input
              readOnly
              id={'copiar' + rotulo[0]}
              value={valor}
              onClick={(e) => e.target.select()}
            />
            <button className="btn clara" type="button" onClick={() => copiar(valor)}>
              {copiado === valor ? (
                <>
                  <Check size={17} />
                  Copiado
                </>
              ) : (
                <>
                  <Copy size={17} />
                  Copiar
                </>
              )}
            </button>
          </div>
        </Campo>
      ))}
      {copiado === 'manual' && (
        <p role="status">Selecione o texto e use o comando de copiar do seu dispositivo.</p>
      )}
    </>
  )
}

function Ajuda() {
  return (
    <div className="ajuda">
      <h3>As viagens deste navegador</h3>
      <p>
        Na primeira visita, o painel abre uma viagem fictícia ao Rio de Janeiro. Você pode editar os
        dados ou criar sua própria viagem em “Nova viagem”.
      </p>
      <p>
        O acesso é vinculado a este navegador. Limpar os dados do site ou trocar de aparelho faz
        você perder a chave de acesso. Use dados fictícios nesta demonstração.
      </p>
      <h3>Participantes e convites</h3>
      <p>
        Use “Novo participante” para dividir gastos com alguém sem acesso ao painel. Para outra
        pessoa entrar pelo próprio navegador, use “Convidar”. Ela deve entrar com um nome ainda
        disponível.
      </p>
      <h3>Despesas e acertos</h3>
      <p>
        Escolha quem pagou e quem divide. Os centavos restantes vão primeiro para as pessoas no
        início da lista de divisão. Clique em uma despesa para conferir as cotas.
      </p>
      <p>
        Em “Balanço”, registre o que já foi pago entre participantes. O aplicativo só acompanha os
        valores. Nenhum dinheiro é transferido.
      </p>
    </div>
  )
}

export default function Formulario({ modal, v, fechar, abrir, executar }) {
  const { tipo, item = {}, recurso } = modal
  const [f, definir] = useState(() => inicio(tipo, v, item))
  const [previa, setPrevia] = useState(null)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const muda = (k, x) => definir((atual) => ({ ...atual, [k]: x }))
  const campo = (id, rotulo, props = {}) => (
    <Campo rotulo={rotulo} htmlFor={id}>
      {props.type === 'date' ? (
        <DatePicker
          id={id}
          value={f[id] ? dayjs(f[id]) : null}
          format="DD/MM/YYYY"
          placeholder="dd/mm/aaaa"
          minDate={dayjs(props.min || '1900-01-01')}
          maxDate={dayjs(props.max || '2200-12-31')}
          onChange={(d) => muda(id, d ? d.format('YYYY-MM-DD') : '')}
        />
      ) : (
        <Input
          required
          maxLength={80}
          id={id}
          value={f[id] || ''}
          onChange={(e) => muda(id, e.target.value)}
          {...props}
        />
      )}
    </Campo>
  )
  const select = (id, rotulo, obj) => (
    <Campo rotulo={rotulo} htmlFor={id}>
      <Select
        id={id}
        value={f[id]}
        onChange={(x) => muda(id, x)}
        options={Object.entries(obj).map(([value, { nome }]) => ({ label: nome, value }))}
      />
    </Campo>
  )
  const valor = () =>
    campo('valor', 'Valor (R$)', { inputMode: 'decimal', maxLength: 14, placeholder: '0,00' })
  if (tipo === 'convite') return <Convite v={v} />
  if (tipo === 'ajuda') return <Ajuda />
  if (tipo === 'detalhe') return <Detalhe v={v} item={item} abrir={abrir} />

  const apagando = ['excluir', 'sair'].includes(tipo)
  const descricao = item.descricao || item.nome || item.titulo
  const botoes = {
    sair: 'Sair da viagem',
    excluir: recurso === 'pagamentos' ? 'Desfazer pagamento' : 'Excluir ' + singular[recurso],
    entrar: previa ? 'Entrar na viagem' : 'Buscar viagem',
    pagamentos: 'Confirmar pagamento',
  }
  const enviar =
    botoes[tipo] ||
    (item.id
      ? 'Salvar alterações'
      : {
          viagens: 'Criar viagem',
          participantes: 'Adicionar participante',
          despesas: 'Adicionar despesa',
          eventos: 'Adicionar evento',
        }[tipo])
  async function submeter(e) {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      let dados = { ...f }
      if (tipo === 'viagens' && (!f.inicio || !f.fim))
        throw new Error('Informe o início e o término da viagem.')
      if (['eventos', 'pagamentos', 'despesas'].includes(tipo) && !f.data)
        throw new Error('Informe a data.')
      if (tipo === 'viagens' && !item.id) dados.organizador = { nome: f.autor }
      if (tipo === 'despesas' || tipo === 'pagamentos') dados.centavos = centavos(f.valor)
      if (tipo === 'despesas' && !f.dividirEntre.length)
        throw new Error('Selecione pelo menos uma pessoa para a divisão.')
      if (tipo === 'pagamentos') dados = { ...dados, de: item.de, para: item.para }
      if (tipo === 'entrar' && previa) dados.participante = { nome: f.nome }
      const res = await executar(dados)
      if (res) setPrevia(res)
    } catch (e) {
      setErro(e.message)
    } finally {
      setSalvando(false)
    }
  }
  let cota = 0,
    resto = 0
  if (tipo === 'despesas' && f.dividirEntre.length) {
    try {
      const total = centavos(f.valor)
      cota = Math.floor(total / f.dividirEntre.length)
      resto = total % f.dividirEntre.length
    } catch {
      /* O formulário valida o valor completo ao salvar. */
    }
  }

  return (
    <form onSubmit={submeter}>
      {tipo === 'viagens' && (
        <>
          {campo('nome', 'Nome da viagem', { placeholder: 'Ex. Férias em Salvador' })}
          {campo('destino', 'Destino', { placeholder: 'Cidade, país' })}
          <div className="par">
            {campo('inicio', 'Data de início', { type: 'date', max: '2200-12-31' })}
            {campo('fim', 'Data de término', {
              type: 'date',
              min: f.inicio || '1900-01-01',
              max: '2200-12-31',
            })}
          </div>
          {!item.id &&
            campo('autor', 'Seu nome', { placeholder: 'Como o grupo chama você?', maxLength: 60 })}
          <fieldset>
            <legend>Capa da viagem</legend>
            <div className="capas">
              {Object.entries(capas).map(([id, nome]) => (
                <button
                  key={id}
                  type="button"
                  title={nome}
                  aria-label={nome}
                  aria-pressed={f.capa === id}
                  onClick={() => muda('capa', id)}
                >
                  <img src={'/capas/' + id + '.jpg'} alt="" />
                  {f.capa === id && <Check size={16} />}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}
      {tipo === 'despesas' && (
        <>
          {campo('descricao', 'Descrição', { placeholder: 'Ex. Jantar no centro', maxLength: 100 })}
          <div className="par">
            {valor()}
            {campo('data', 'Data', { type: 'date' })}
          </div>
          <div className="par">
            {select('categoria', 'Categoria', categorias)}
            {select(
              'pagador',
              'Quem pagou',
              Object.fromEntries(v.participantes.map((p) => [p.id, p]))
            )}
          </div>
          <fieldset className="rateio">
            <legend>Dividir entre</legend>
            <button
              type="button"
              className="link"
              onClick={() =>
                muda(
                  'dividirEntre',
                  f.dividirEntre.length === v.participantes.length
                    ? []
                    : v.participantes.map((p) => p.id)
                )
              }
            >
              {f.dividirEntre.length === v.participantes.length
                ? 'Desmarcar todos'
                : 'Selecionar todos'}
            </button>
            <div className="opcoes-rateio">
              {v.participantes.map((p) => {
                const pos = f.dividirEntre.indexOf(p.id)
                return (
                  <Checkbox
                    key={p.id}
                    checked={pos >= 0}
                    onChange={(e) => {
                      const ids = e.target.checked
                        ? [...f.dividirEntre, p.id]
                        : f.dividirEntre.filter((id) => id !== p.id)
                      muda(
                        'dividirEntre',
                        v.participantes.filter((p) => ids.includes(p.id)).map((p) => p.id)
                      )
                    }}
                  >
                    <Avatar p={p} v={v} />
                    <span>{p.nome}</span>
                    {pos >= 0 && <b>{reais(cota + (pos < resto ? 1 : 0))}</b>}
                  </Checkbox>
                )
              })}
            </div>
          </fieldset>
        </>
      )}
      {tipo === 'participantes' && (
        <>
          {campo('nome', 'Nome', { maxLength: 60, placeholder: 'Nome do participante' })}
          {campo('email', 'E-mail (opcional)', {
            required: false,
            type: 'email',
            placeholder: 'nome@exemplo.com',
            maxLength: 150,
          })}
          {!item.id && (
            <p className="ajuda-menor">
              Esse cadastro permite dividir despesas. Para alguém acessar o painel pelo próprio
              navegador, use “Convidar” em vez de cadastrá-lo aqui.
            </p>
          )}
        </>
      )}
      {tipo === 'eventos' && (
        <>
          {campo('titulo', 'Título', { placeholder: 'Ex. Check-in no hotel', maxLength: 100 })}
          {select('tipo', 'Tipo de evento', tipos)}
          <div className="par">
            {campo('data', 'Data', { type: 'date', min: v.inicio, max: v.fim })}
            {campo('hora', 'Horário (opcional)', { type: 'time', required: false })}
          </div>
          {campo('local', 'Local (opcional)', { maxLength: 120, required: false })}
          <Campo htmlFor="descricao" rotulo="Observações (opcional)">
            <Input.TextArea
              id="descricao"
              rows={2}
              maxLength={400}
              value={f.descricao}
              onChange={(e) => muda('descricao', e.target.value)}
            />
          </Campo>
        </>
      )}
      {tipo === 'pagamentos' && (
        <>
          <p>
            <b>{nome(v, item.de)}</b> paga a <b>{nome(v, item.para)}</b>. O valor pendente é{' '}
            {reais(item.centavos)}.
          </p>
          <div className="par">
            {valor()}
            {campo('data', 'Data do acerto', { type: 'date' })}
          </div>
          <p className="ajuda-menor">
            Registre somente o valor já pago. O VoyFin não transfere dinheiro.
          </p>
        </>
      )}
      {tipo === 'entrar' &&
        (!previa ? (
          campo('codigo', 'Código da viagem', {
            placeholder: 'Cole o código do organizador',
            autoComplete: 'off',
          })
        ) : (
          <>
            <div className="previa">
              <img src={'/capas/' + previa.capa + '.jpg'} alt="" />
              <div>
                <b>{previa.nome}</b>
                <small>
                  {previa.destino} · {periodo(previa)}
                </small>
              </div>
            </div>
            {campo('nome', 'Seu nome', { maxLength: 60, placeholder: 'Como o grupo chama você?' })}
          </>
        ))}
      {apagando && (
        <div className="aviso">
          <TriangleAlert size={22} />
          {tipo === 'sair' ? (
            <p>
              Você perderá o acesso a <b>{v.nome}</b>. Para retornar, use o convite do organizador.
            </p>
          ) : recurso === 'viagens' ? (
            <p>
              Ao excluir <b>{v.nome}</b>, você remove todas as despesas, participantes, pagamentos e
              eventos do grupo. Essa ação é permanente.
            </p>
          ) : recurso === 'pagamentos' ? (
            <p>
              O pagamento de {reais(item.centavos)} de {nome(v, item.de)} a {nome(v, item.para)} em{' '}
              {dia(item.data, true)} será desfeito. Os saldos serão recalculados.
            </p>
          ) : (
            <p>
              Deseja excluir <b>{descricao}</b> desta viagem? Essa ação é permanente.
            </p>
          )}
        </div>
      )}
      {erro && <Alert message={erro} type="error" showIcon role="alert" />}
      <div className="rodape">
        <button type="button" className="btn clara" disabled={salvando} onClick={fechar}>
          Cancelar
        </button>
        <button type="submit" className={'btn ' + (apagando ? 'perigo' : '')} disabled={salvando}>
          {salvando ? 'Aguarde…' : enviar}
        </button>
      </div>
    </form>
  )
}
