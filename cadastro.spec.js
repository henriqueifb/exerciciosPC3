import { test, expect } from '@playwright/test'

// Valores de exemplo sem finalidade cadastral. Só o CEP é enviado ao ViaCEP.
const dados = [
  {
    tipo: 'pf',
    nome: 'Júlia Martins',
    doc: '12345678901',
    email: 'julia@example.org',
    profissao: 'Arquiteta',
  },
  {
    tipo: 'pf',
    nome: 'Bruno Lima',
    doc: '12345678902',
    email: 'bruno@example.org',
    profissao: 'Professor',
  },
  {
    tipo: 'pj',
    nome: 'Papel e Cor',
    doc: '12345678000101',
    email: 'papel@example.org',
    razao: 'Papel e Cor Ltda.',
  },
  {
    tipo: 'pj',
    nome: 'Ponto Azul',
    doc: '12345678000102',
    email: 'azul@example.org',
    razao: 'Ponto Azul Ltda.',
  },
]
const campo = (p, nome) => p.getByLabel(nome, { exact: true })
const botao = (p, nome) => p.getByRole('button', { name: nome })
const ler = (p, chave) => p.evaluate((key) => JSON.parse(localStorage.getItem(key) || '[]'), chave)
async function data(p, nome, valor) {
  const input = campo(p, nome)
  await input.click()
  await input.fill(valor)
  await input.press('Enter')
  await expect(input).toHaveValue(valor)
}
async function cadastrar(p, d, i) {
  await p.goto('/cadastrar')
  const pf = d.tipo === 'pf'
  if (!pf) await p.getByText('Pessoa jurídica', { exact: true }).click()
  await campo(p, pf ? 'Nome completo' : 'Nome fantasia').fill(d.nome)
  await campo(p, 'E-mail').fill(d.email)
  if (pf) {
    await campo(p, 'CPF').fill(d.doc)
    await data(p, 'Data de nascimento', '12/03/1995')
    await campo(p, 'Profissão').fill(d.profissao)
    await campo(p, 'Título de eleitor').fill('12345678901' + i)
    await campo(p, 'Zona').fill('023')
    await campo(p, 'Seção').fill('0009')
  } else {
    await campo(p, 'CNPJ').fill(d.doc)
    await campo(p, 'Razão social').fill(d.razao)
    await data(p, 'Data de abertura', '01/05/2018')
    await campo(p, 'Inscrição estadual').fill('0730000' + i)
    await campo(p, 'UF da inscrição').click()
    await campo(p, 'UF da inscrição').fill('SP')
    await p.getByText('SP', { exact: true }).last().click()
    await data(p, 'Data de registro', '14/05/2018')
  }
  await campo(p, 'CEP').fill('01001000')
  await expect(campo(p, 'Cidade')).toHaveValue('São Paulo', { timeout: 11000 })
  await expect(campo(p, 'Logradouro')).toHaveValue('Praça da Sé')
  await expect(campo(p, 'Bairro')).toHaveValue('Sé')
  await expect(campo(p, 'Região')).toHaveValue('Sudeste')
  await campo(p, 'Número').fill(String(100 + i))
  await campo(p, 'Complemento').fill('Sala 3')
  await campo(p, 'DDD').fill('11')
  await campo(p, 'Número de telefone').fill('900000011')
  await botao(p, /Adicionar telefone/).click()
  await campo(p, 'DDD').nth(1).fill('61')
  await campo(p, 'Número de telefone').nth(1).fill('30000022')
  await botao(p, /Adicionar telefone/).click()
  await botao(p, 'Remover telefone 3').click()
  await botao(p, /Salvar cadastro/).click()
  await expect(p).toHaveURL(/\/listar$/)
  await expect(p.getByText(d.nome, { exact: true })).toBeVisible()
}

test('duas PF e duas PJ, persistência, filtros, detalhes, alterações e exclusão', async ({
  page: p,
}) => {
  if (process.env.VIACEP_REAL !== '1') {
    await p.route('https://viacep.com.br/ws/01001000/json/', (r) =>
      r.fulfill({
        json: {
          cep: '01001-000',
          localidade: 'São Paulo',
          uf: 'SP',
          logradouro: 'Praça da Sé',
          bairro: 'Sé',
        },
      })
    )
  }
  const erros = []
  p.on('pageerror', (e) => erros.push(e.message))
  for (const [i, d] of dados.entries()) await cadastrar(p, d, i)
  await p.reload()
  for (const [chave, tipo, indice] of [
    ['pessoasFisicas', 'pf', 0],
    ['pessoasJuridicas', 'pj', 2],
  ]) {
    const pf = tipo === 'pf',
      pessoa = dados[indice]
    const lista = await ler(p, chave)
    expect(lista).toHaveLength(2)
    expect(new Set(lista.map((x) => x.id)).size).toBe(2)
    for (const item of lista) {
      expect(item.id).toBeTruthy()
      expect(item.telefones).toHaveLength(2)
      expect(item.endereco.regiao).toBe('Sudeste')
      expect(pf ? item.titulo.zona : item.ie.estado).toBe(pf ? '023' : 'SP')
      expect(pf ? item.dataNascimento : item.dataAbertura).toBe(pf ? '1995-03-12' : '2018-05-01')
      expect(pf ? item.profissao : item.razaoSocial).toBeTruthy()
    }
    await p.getByText(pf ? 'Pessoa física' : 'Pessoa jurídica', { exact: true }).click()
    await campo(p, 'Filtrar por nome').fill(pf ? 'julia' : 'PAPEL')
    await expect(p.locator('tr.ant-table-row')).toHaveCount(1)
    await expect(p.getByText(pf ? 'Arquiteta' : '01/05/2018', { exact: true })).toBeVisible()
    await campo(p, 'Visualizar ' + pessoa.nome).click()
    await expect(p.getByText(pf ? 'Arquiteta' : pessoa.razao, { exact: true })).toBeVisible()
    await expect(p.getByText('Sala 3', { exact: true })).toBeVisible()
    await expect(p.getByText('(61) 3000-0022', { exact: true })).toBeVisible()
    await expect(p.getByText(pf ? '0009' : '14/05/2018', { exact: true })).toBeVisible()
    await botao(p, /Editar/).click()
    await expect(campo(p, pf ? 'Data de nascimento' : 'Data de abertura')).toHaveValue(
      pf ? '12/03/1995' : '01/05/2018'
    )
    if (pf) {
      await campo(p, 'Profissão').fill('Engenheira')
      await data(p, 'Data de nascimento', '21/04/1997')
    } else {
      await campo(p, 'Razão social').fill('Papel Sul Ltda.')
      await data(p, 'Data de abertura', '01/03/2017')
    }
    await botao(p, /Salvar alterações/).click()
    await expect(p).toHaveURL(/\/listar$/)
    expect((await ler(p, chave))[0].id).toBe(lista[0].id)
    await campo(p, 'Visualizar ' + pessoa.nome).click()
    await expect(p.getByText(pf ? 'Engenheira' : 'Papel Sul Ltda.', { exact: true })).toBeVisible()
    await expect(p.getByText(pf ? '21/04/1997' : '01/03/2017', { exact: true })).toBeVisible()
    await botao(p, /Voltar à lista/).click()
    await botao(p, 'Excluir ' + pessoa.nome).click()
    await botao(p, 'Cancelar').click()
    expect(await ler(p, chave)).toHaveLength(2)
    await botao(p, 'Excluir ' + pessoa.nome).click()
    await p.getByRole('button', { name: 'Excluir', exact: true }).click()
    await expect(p.getByText(pessoa.nome, { exact: true })).toHaveCount(0)
    expect(await ler(p, chave)).toHaveLength(1)
  }
  expect(erros).toEqual([])
})

test('menu no celular, validação, CEP inexistente e recuperação manual', async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 800 })
  await p.route('https://viacep.com.br/ws/99999999/json/', (r) =>
    r.fulfill({ json: { erro: true } })
  )
  await p.goto('/')
  await expect(p).toHaveURL(/\/cadastrar$/)
  await botao(p, /Salvar cadastro/).click()
  await expect(p.getByText('Confira os campos destacados.')).toBeVisible()
  await campo(p, 'CEP').fill('99999999')
  await expect(p.getByText(/CEP não encontrado/)).toBeVisible()
  await campo(p, 'Cidade').fill('Brasília')
  await campo(p, 'UF').click()
  await campo(p, 'UF').fill('DF')
  await p.getByText('DF', { exact: true }).last().click()
  await expect(campo(p, 'Região')).toHaveValue('Centro-Oeste')
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  )
  await botao(p, 'Abrir menu').click()
  await p.getByRole('link', { name: 'Lista de pessoas' }).click()
  await expect(p).toHaveURL(/\/listar$/)
  await p.goto('/visualizar/pj/nao-existe')
  await expect(p.getByText('Registro ou página não encontrado')).toBeVisible()
})

test('paginação e retorno à lista depois da busca', async ({ page: p }) => {
  await p.goto('/listar')
  // Faixa de dados para testar a paginação sem repetir o fluxo de cadastro.
  await p.evaluate(() => {
    const pessoas = Array.from({ length: 6 }, (_, i) => ({
      id: String(i + 1),
      nome: 'Exemplo ' + (i + 1),
      cpf: '1234567890' + i,
      profissao: 'Professor',
    }))
    localStorage.setItem('pessoasFisicas', JSON.stringify(pessoas))
  })
  await p.reload()
  await expect(p.locator('tr.ant-table-row')).toHaveCount(5)
  await p.getByTitle('2', { exact: true }).click()
  await expect(p.getByText('Exemplo 6', { exact: true })).toBeVisible()
  await campo(p, 'Filtrar por nome').fill('exemplo 1')
  await expect(p.getByText('Exemplo 1', { exact: true })).toBeVisible()
  await campo(p, 'Filtrar por nome').fill('inexistente')
  await expect(p.getByText('Nenhum resultado para a busca.')).toBeVisible()
  await botao(p, 'Limpar busca').click()
  await expect(p.locator('tr.ant-table-row')).toHaveCount(5)
})
