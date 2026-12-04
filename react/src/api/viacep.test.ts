import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Endereco } from '../lib/cep'
import { VIACEP_URL, buscarPorCep, buscarPorEndereco } from './viacep'

const se: Endereco = {
  cep: '01001-000', logradouro: 'Praça da Sé', complemento: 'lado ímpar', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP', ddd: '11',
}

function mockFetch(body: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({ ok, status, json: () => Promise.resolve(body) })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('API do ViaCEP', () => {
  it('busca o endereço usando só os números do CEP', async () => {
    const fetchMock = mockFetch({ ...se, ibge: '3550308' })
    await expect(buscarPorCep('01001-000')).resolves.toEqual(se)
    expect(fetchMock).toHaveBeenCalledWith(`${VIACEP_URL}/01001000/json/`)
  })

  it('retorna null quando o ViaCEP responde com erro', async () => {
    mockFetch({ erro: 'true' })
    await expect(buscarPorCep('99999999')).resolves.toBeNull()
  })

  it('faz a busca reversa codificando cidade e rua na URL', async () => {
    const fetchMock = mockFetch([se, { ...se, cep: '01310-100' }])
    const lista = await buscarPorEndereco('SP', 'São Paulo', 'Paulista')
    expect(fetchMock).toHaveBeenCalledWith(`${VIACEP_URL}/SP/S%C3%A3o%20Paulo/Paulista/json/`)
    expect(lista.map((e) => e.cep)).toEqual(['01001-000', '01310-100'])
  })

  it('lança erro quando a API falha', async () => {
    mockFetch({}, false, 503)
    await expect(buscarPorCep('01001000')).rejects.toThrow('503')
  })
})
