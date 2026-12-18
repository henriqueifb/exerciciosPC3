import test from 'node:test'
import assert from 'node:assert/strict'
import Pessoa from '../src/objetos/pessoas/Pessoa.mjs'
import PF from '../src/objetos/pessoas/PF.mjs'
import PJ from '../src/objetos/pessoas/PJ.mjs'
import Titulo from '../src/objetos/pessoas/Titulo.mjs'
import IE from '../src/objetos/pessoas/IE.mjs'
import Endereco from '../src/objetos/pessoas/Endereco.mjs'
import Telefone from '../src/objetos/pessoas/Telefone.mjs'
import PFDAO from '../src/objetos/dao/PFDAOLocal.mjs'
import PJDAO from '../src/objetos/dao/PJDAOLocal.mjs'
import { ufs, regiaoDe } from '../src/objetos/pessoas/validar.mjs'

const banco = () => {
  const dados = new Map()
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v) }
}
test('encapsulamento, herança e rejeição sem sobrescrever o valor válido', () => {
  const f = new PF(),
    j = new PJ()
  assert.ok(f instanceof Pessoa && j instanceof Pessoa)
  assert.equal(f.setProfissao('Dentista'), true)
  assert.equal(f.setProfissao('  '), false)
  assert.equal(f.getProfissao(), 'Dentista')
  assert.equal(f.setDataNascimento('2000-02-29'), true)
  assert.equal(f.setDataNascimento('2025-02-29'), false)
  assert.equal(j.setDataAbertura('2020-03-10'), true)
  assert.equal(j.setDataAbertura('3000-01-01'), false)
  assert.equal(j.getDataAbertura(), '2020-03-10')
  assert.equal(j.setRazaoSocial('Loja Ltda.'), true)
  assert.equal(j.setRazaoSocial(22), false)
  assert.equal(JSON.stringify(f), '{}')
})
test('associações, CPF e CNPJ, telefone, título e inscrição', () => {
  const f = new PF(),
    j = new PJ()
  assert.equal(f.setCPF('123'), false)
  assert.equal(j.setCNPJ('12.345.678/0001-23'), true)
  assert.equal(f.setTitulo(new IE()), false)
  assert.equal(j.setIE(new Titulo()), false)
  assert.equal(f.setEndereco({}), false)
  assert.equal(j.adicionarTelefone({}), false)
  const t = new Telefone()
  assert.equal(t.setDDD('0'), false)
  assert.equal(t.setNumero('90000-0011'), true)
  assert.equal(f.adicionarTelefone(t), true)
  f.getTelefones().pop()
  assert.equal(f.getTelefones().length, 1)
})
test('27 UFs, cinco regiões e correção manual', () => {
  assert.equal(new Set(ufs).size, 27)
  assert.equal(new Set(ufs.map(regiaoDe)).size, 5)
  const e = new Endereco()
  assert.equal(e.setUf('SP'), true)
  assert.equal(e.getRegiao(), 'Sudeste')
  assert.equal(e.setUf('DF'), true)
  assert.equal(e.getRegiao(), 'Centro-Oeste')
  assert.equal(e.setUf('XX'), false)
})
for (const tipo of ['pf', 'pj']) {
  test('CRUD ' + tipo + ' com conversão, ID estável, duplicidade e exclusão', () => {
    const db = banco(),
      fisica = tipo === 'pf'
    const dao = fisica ? new PFDAO(db) : new PJDAO(db)
    const p = fisica ? new PF() : new PJ()
    p.setNome('Teste')
    p.setEmail('teste@example.org')
    if (fisica) {
      p.setCPF('12345678900')
      p.setProfissao('Médica')
      p.setDataNascimento('1996-05-19')
      const t = new Titulo()
      t.setNumero('123456789012')
      t.setZona('007')
      t.setSecao('0048')
      p.setTitulo(t)
    } else {
      p.setCNPJ('12345678000112')
      p.setDataAbertura('2010-01-02')
      p.setRazaoSocial('Teste Ltda.')
      const ie = new IE()
      ie.setNumero('07300001')
      ie.setEstado('DF')
      ie.setDataRegistro('2011-01-02')
      p.setIE(ie)
    }
    const r = dao.salvar(p)
    assert.ok(r.id)
    assert.deepEqual(JSON.parse(db.getItem(fisica ? 'pessoasFisicas' : 'pessoasJuridicas')), [r])
    assert.equal(r.titulo?.zona ?? r.ie.estado, fisica ? '007' : 'DF')
    assert.throws(() => dao.salvar(p), /Já existe/)
    if (fisica) p.setProfissao('Arquiteta')
    else p.setDataAbertura('2011-01-01')
    assert.equal(dao.atualizar(r.id, p), true)
    const novo = dao.listar()[0]
    assert.equal(novo.id, r.id)
    assert.equal(novo.profissao ?? novo.dataAbertura, fisica ? 'Arquiteta' : '2011-01-01')
    assert.equal(dao.excluir('ausente'), false)
    assert.equal(dao.excluir(r.id), true)
    assert.deepEqual(dao.listar(), [])
  })
}
test('não apaga uma lista danificada', () => {
  const db = banco(),
    dao = new PFDAO(db)
  db.setItem('pessoasFisicas', '{')
  assert.throws(() => dao.listar())
  assert.equal(db.getItem('pessoasFisicas'), '{')
})
