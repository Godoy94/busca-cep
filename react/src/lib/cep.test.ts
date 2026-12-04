import { describe, expect, it } from 'vitest'
import { formatCep, isNotFound, isValidCep, onlyDigits } from './cep'

describe('funções de CEP', () => {
  it('aplica a máscara 00000-000', () => {
    expect(formatCep('01001')).toBe('01001')
    expect(formatCep('010010')).toBe('01001-0')
    expect(formatCep('01001000')).toBe('01001-000')
    expect(formatCep('01001-000999')).toBe('01001-000')
    expect(onlyDigits('ab12c')).toBe('12')
  })

  it('valida que o CEP tem 8 dígitos', () => {
    expect(isValidCep('01001-000')).toBe(true)
    expect(isValidCep('0100100')).toBe(false)
    expect(isValidCep('')).toBe(false)
  })

  it('reconhece a resposta de CEP inexistente do ViaCEP', () => {
    expect(isNotFound({ erro: true })).toBe(true)
    expect(isNotFound({ erro: 'true' })).toBe(true)
  })
})
