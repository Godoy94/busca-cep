import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Endereco } from './cep'
import { HISTORICO_KEY, useHistorico } from './historico'

const endereco = (cep: string): Endereco => ({
  cep, logradouro: 'Rua', complemento: '', bairro: 'Centro', localidade: 'São Paulo', uf: 'SP', ddd: '11',
})

describe('useHistorico', () => {
  beforeEach(() => localStorage.clear())

  it('guarda no máximo 5 CEPs, do mais recente para o mais antigo, sem repetir', () => {
    const { result } = renderHook(() => useHistorico())
    for (const cep of ['00000-001', '00000-002', '00000-003', '00000-004', '00000-005', '00000-006', '00000-003']) {
      act(() => result.current.adicionar(endereco(cep)))
    }
    expect(result.current.itens.map((e) => e.cep)).toEqual(['00000-003', '00000-006', '00000-005', '00000-004', '00000-002'])
    expect(JSON.parse(localStorage.getItem(HISTORICO_KEY)!)).toHaveLength(5)
  })

  it('carrega o histórico salvo e permite limpar', () => {
    localStorage.setItem(HISTORICO_KEY, JSON.stringify([endereco('01001-000')]))
    const { result } = renderHook(() => useHistorico())
    expect(result.current.itens).toHaveLength(1)
    act(() => result.current.limpar())
    expect(result.current.itens).toEqual([])
    expect(localStorage.getItem(HISTORICO_KEY)).toBe('[]')
  })
})
