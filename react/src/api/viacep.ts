import { isNotFound, onlyDigits, type Endereco, type ViaCepResponse } from '../lib/cep'

export const VIACEP_URL = 'https://viacep.com.br/ws'

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Falha na requisição (${response.status})`)
  return (await response.json()) as T
}

function toEndereco(data: Endereco): Endereco {
  const { cep, logradouro, complemento, bairro, localidade, uf, ddd } = data
  return { cep, logradouro, complemento, bairro, localidade, uf, ddd }
}

/** Busca um endereço pelo CEP. Retorna `null` quando o CEP não existe. */
export async function buscarPorCep(cep: string): Promise<Endereco | null> {
  const data = await getJson<ViaCepResponse>(`${VIACEP_URL}/${onlyDigits(cep)}/json/`)
  return isNotFound(data) ? null : toEndereco(data as Endereco)
}

/** Busca reversa: lista os CEPs de um logradouro em uma cidade/UF. */
export async function buscarPorEndereco(uf: string, cidade: string, logradouro: string): Promise<Endereco[]> {
  const path = [uf, cidade.trim(), logradouro.trim()].map(encodeURIComponent).join('/')
  const data = await getJson<Endereco[]>(`${VIACEP_URL}/${path}/json/`)
  return Array.isArray(data) ? data.map(toEndereco) : []
}
