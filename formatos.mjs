import dayjs from 'dayjs'
import { digitos, numeroValido } from '../objetos/pessoas/validar.mjs'
export const mascara = (valor, modelo) => {
  const numeros = digitos(valor)
  let saida = '',
    indice = 0
  for (const char of modelo) {
    if (indice === numeros.length) break
    saida += char === '#' ? numeros[indice++] : char
  }
  return saida
}
export const cpf = (valor) => mascara(valor, '###.###.###-##')
export const cnpj = (valor) => mascara(valor, '##.###.###/####-##')
export const cep = (valor) => mascara(valor, '#####-###')
export const telefone = (valor) =>
  mascara(valor, digitos(valor).length === 9 ? '#####-####' : '####-####')
export const dataBR = (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—')
export const obrigatorio = { required: true, whitespace: true, message: 'Preencha este campo.' }
export const selecionar = { required: true, message: 'Selecione uma opção.' }
export const numerico = (min, max = min) => ({
  validator: (_, v) =>
    !v || numeroValido(v, min, max)
      ? Promise.resolve()
      : Promise.reject(
          new Error(
            min === max ? 'Use ' + min + ' dígitos.' : 'Use de ' + min + ' a ' + max + ' dígitos.'
          )
        ),
})
export const dataProps = {
  format: 'DD/MM/YYYY',
  placeholder: 'dd/mm/aaaa',
  disabledDate: (d) => !!d && d.isAfter(dayjs(), 'day'),
}
export const regraData = { required: true, type: 'object', message: 'Informe a data.' }
export const normalizar = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
